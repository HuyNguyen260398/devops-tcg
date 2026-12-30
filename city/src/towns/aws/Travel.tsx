import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import type { CameraControls } from "@/components/useCamera";
import type { Walker } from "@/components/useWalker";
import type { CityScene } from "@/scene/CityScene";
import { lent } from "@/towns/lent";
import type { Place, Town, TownId } from "@/towns/town";
import { SpeedReadout } from "./SpeedReadout";
import { awsBlocks, awsBounds, frontOf, loadAws, middleOf } from "./far";
import { AWS_GROUND, AWS_NAME } from "./place";
import { addTown, makeRoomFor, showSkyline } from "./stand";

// The way between the two cities: the button on the map, loading the second
// one when somebody heads there, and putting the right one in front.

interface TravelProps {
  readonly controls: CameraControls;
  // The 3D city, once it is there.
  readonly scene: CityScene | null;
  // The city in front, whose buildings can be touched.
  readonly town: Town;
  readonly selectedId: string | null;
  // A building to open once its city is in front.
  readonly bound: string | null;
  readonly setBound: (id: string | null) => void;
  // The city Back or Forward leads to.
  readonly summons: { readonly to: TownId } | null;
  // Whether the page is opening on the second city, behind a cover, and how
  // often somebody pressed Try again there.
  readonly arriving: boolean;
  readonly setArriving: (arriving: boolean) => void;
  readonly setStuck: (stuck: boolean) => void;
  readonly retries: number;
  // Puts the second city in front, or with null the first.
  readonly setAway: (place: Place | null) => void;
  readonly moveTo: Walker["moveTo"];
  // Closes the open card.
  readonly leave: () => void;
  readonly say: (announcement: string) => void;
  // Where the robot is walking to, and whether the camera follows it.
  readonly heading: MutableRefObject<string | null>;
  readonly following: MutableRefObject<boolean>;
  // Under reduced motion nothing glides or fades.
  readonly atOnce: boolean;
}

// A journey glides for 1600ms (--fly in globals.css). Halfway it is over the
// empty desert, where one city can take the other's place unseen.
export const HALFWAY = 800;

// Stands the second city up in a scene. It stays there, so once is enough,
// unless it failed.
type Bench = {
  blocks: ReturnType<typeof showSkyline>;
  done?: Promise<unknown>;
  // Stops the unpacking, once the scene has ended.
  stop: AbortController;
};
const benches = new WeakMap<CityScene, Bench>();
const benchIn = (scene: CityScene): Bench => {
  const known = benches.get(scene);
  if (known) return known;
  makeRoomFor(scene.workshop, AWS_GROUND);
  const bench = {
    blocks: showSkyline(scene.workshop, awsBlocks),
    stop: new AbortController(),
  };
  benches.set(scene, bench);
  return bench;
};
const standIn = async (scene: CityScene, town: Town, atOnce: boolean) => {
  const bench = benchIn(scene);
  bench.done ??= import(/* webpackChunkName: "town-aws" */ "@/scene/unpack")
    .then(({ unpackAws }) => unpackAws(bench.stop.signal))
    .then((parts) =>
      addTown(scene.workshop, town, parts, bench.blocks, atOnce),
    );
  try {
    await bench.done;
  } catch (error) {
    bench.done = undefined;
    throw error;
  }
};

export function Travel({
  controls: { camera, viewport, travelTo },
  scene,
  town,
  selectedId,
  bound,
  setBound,
  summons,
  arriving,
  setArriving,
  setStuck,
  retries,
  setAway,
  moveTo,
  leave,
  say,
  heading,
  following,
  atOnce,
}: TravelProps) {
  // The city the middle of the map is at, there already or not.
  const [near, setNear] = useState<TownId>("devops");
  useEffect(() => {
    if (!camera || !viewport) return;
    setNear((now) => frontOf(middleOf(camera, viewport), now));
  }, [camera, viewport]);

  // How often somebody has headed for the second city without finding it.
  const [asked, ask] = useState(0);
  // The second city, once it is loaded and, in 3D, stands there. A scene that
  // comes after that changes nothing here: until the city stands in it too,
  // or if it never does, its drawing is there.
  const [place, setPlace] = useState<Place | null>(null);
  // The same, from the moment it is loaded, so it is loaded once.
  const loaded = useRef<Place | null>(null);
  // The scene it stands in.
  const [stoodIn, setStoodIn] = useState<CityScene | null>(null);
  const [failed, setFailed] = useState(false);
  // Whether somebody picked a service or was brought home, who wants to hear
  // how that goes wherever the map is.
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    if (!scene) return;
    const bench = benchIn(scene);
    // A new one each time: in development React runs every effect twice.
    bench.stop = new AbortController();
    return () => bench.stop.abort();
  }, [scene]);
  // Whether the button started the journey that is still under way, whose
  // traveller is not left over grey blocks. Whoever panned there, or has
  // panned back, keeps the map where it is.
  const sentBy = useRef(false);
  const stranded = useRef(false);
  stranded.current = sentBy.current && near === "aws" && !place;
  const covered = useRef(arriving);
  covered.current = arriving;
  useEffect(() => {
    if (!asked) return;
    let live = true;
    setFailed(false);
    setStuck(false);
    const load = async () => {
      const found = (loaded.current ??= await loadAws());
      if (scene) await standIn(scene, found.town, atOnce);
      if (!live) return;
      setStoodIn(scene);
      // The scene knows its buildings' shapes only now, and does not say so. A
      // drawing that is new to the map makes it look again.
      setPlace(scene ? { ...found, drawing: { ...found.drawing } } : found);
      setPicked(false);
      sentBy.current = false;
    };
    load().catch((error) => {
      if (!live) return;
      console.warn(`${AWS_NAME} did not load:`, error);
      setFailed(true);
      // Behind the cover it is still where the visitor is going.
      if (covered.current) setStuck(true);
      else setBound(null);
      if (stranded.current) {
        setPicked(true);
        travelTo(lent.devops.bounds);
      }
      sentBy.current = false;
    });
    return () => {
      live = false;
    };
  }, [asked, scene, atOnce, setBound, setStuck, travelTo]);
  const awaited = bound?.startsWith("aws/") && !place;
  useEffect(() => {
    if (!awaited && !arriving) return;
    // The cover has its own words for how it goes.
    if (!arriving) setPicked(true);
    ask((times) => times + 1);
  }, [awaited, bound, arriving, retries]);
  // An address of no service leads to the city.
  useEffect(() => {
    if (place && bound?.startsWith("aws/") && !place.town.byId(bound))
      setBound(null);
  }, [place, bound, setBound]);

  // Whoever opens another building has given up on a service that did not come.
  useEffect(() => {
    if (selectedId) setPicked(false);
  }, [selectedId]);

  const leftAt = useRef(-Infinity);
  const goingTo: TownId =
    near === "aws" && (place || !failed) ? "devops" : "aws";
  const travel = useCallback(
    (to: TownId) => {
      leftAt.current = performance.now();
      if (to === "aws" && (!place || failed)) ask((times) => times + 1);
      travelTo(to === "aws" ? awsBounds : lent.devops.bounds);
    },
    [place, failed, travelTo],
  );
  const go = () => {
    if (selectedId) leave();
    // Closing a card forgets a picked building, as heading home does, but a
    // service picked on the way there still opens.
    setBound(goingTo === "aws" ? bound : null);
    if (goingTo === "devops") setPicked(false);
    sentBy.current = goingTo === "aws";
    travel(goingTo);
  };
  const answered = useRef(summons);
  useEffect(() => {
    if (answered.current === summons) return;
    answered.current = summons;
    if (summons) travel(summons.to);
  }, [summons, travel]);
  // Panning over there asks for it too, but only a press tries again.
  useEffect(() => {
    if (near === "aws") ask((times) => times || 1);
  }, [near]);

  // A picked building brings its city to the front, and an open card keeps
  // it there.
  const front = arriving
    ? place
      ? "aws"
      : town.id
    : bound
      ? awaited
        ? town.id
        : bound.startsWith("aws/")
          ? "aws"
          : "devops"
      : selectedId
        ? town.id
        : near === "aws" && place
          ? "aws"
          : "devops";
  const enter = useCallback(() => {
    // The building in focus is about to leave the page.
    if (town.id !== front && document.activeElement?.closest("[data-building]"))
      document.querySelector<SVGElement>(".city-map")?.focus();
    setAway(front === "aws" ? place : null);
  }, [front, place, town.id, setAway]);
  useEffect(() => {
    if (front === "devops" && town.id === "devops") return;
    const wait = atOnce ? 0 : leftAt.current + HALFWAY - performance.now();
    if (town.id === front || wait <= 0) {
      enter();
      return;
    }
    const id = setTimeout(enter, wait);
    return () => clearTimeout(id);
  }, [front, town.id, enter, atOnce]);

  // However a city came to the front, the robot is there waiting, and the
  // sun shines on it.
  const was = useRef(town.id);
  useLayoutEffect(() => {
    if (was.current === town.id) return;
    was.current = town.id;
    if (arriving) {
      // Nobody saw the first city, so there is no journey to show.
      travelTo(awsBounds, true);
      setNear("aws");
      setArriving(false);
    }
    heading.current = null;
    following.current = false;
    moveTo(town.spawn);
    say(`Arrived in ${town.name}.`);
  }, [town, moveTo, say, heading, following, arriving, setArriving, travelTo]);
  useEffect(() => {
    if (!scene) return;
    scene.workshop.shineOn(town.ground);
    scene.refresh();
    // Again once the second city stands there, for its shadows.
  }, [scene, town, stoodIn]);
  // A service opened before the 3D came has no ring there yet.
  const open = useRef(selectedId);
  open.current = selectedId;
  useEffect(() => {
    if (open.current) stoodIn?.lift([open.current], [open.current]);
  }, [stoodIn]);

  const [measures] = useState(() => /[?&]fps=1\b/.test(window.location.search));
  const label = `Go to ${goingTo === "aws" ? AWS_NAME : lent.devops.name}`;
  const news =
    (near === "devops" && !picked) || place
      ? ""
      : failed
        ? `${AWS_NAME} could not load. Check your connection and try again.`
        : `${AWS_NAME} is loading…`;
  return (
    <>
      <p role="status" className="travel-news">
        {news}
      </p>
      <button
        type="button"
        className="map-button"
        aria-label={label}
        title={label}
        onClick={go}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M10 2v16M10 4h5l2 2-2 2h-5M10 10H5l-2 2 2 2h5" />
        </svg>
      </button>
      {measures ? <SpeedReadout scene={scene} /> : null}
    </>
  );
}
