import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  LinearFilter,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three";
import { CITY_SIZE, type TileRect } from "@/data/cityGrid";
import { placements, worldTile } from "@/data/placements";
import { FAR_ZOOM, MIN_ZOOM, type Camera, type Viewport } from "@/lib/camera";
import {
  HIGHWAY_CARS,
  advanceHighway,
  highwayStance,
  startHighway,
  type Highway,
} from "@/lib/highway";
import { WELCOME } from "@/lib/outskirts";
import { LOOK_IDS, bodyOf } from "@/lib/fleet";
import { CARS, carAt, inCloudCity } from "@/lib/traffic";
import { STEP, type Facing } from "@/lib/walk";
import { toScreen, type Footprint, type TilePoint } from "@/lib/iso";
import { standUp, type SceneArrays } from "./arrays";
import { EDGE_FLOOR, edgesOf } from "./edges";
import {
  GLOW,
  blendLight,
  lightFor,
  type Light,
  type TimeOfDay,
} from "./light";
import type { CityModel, MeshData } from "./modelFormat";
import { VIEW, Z_SCALE, poseFor, toWorld } from "./pose";
import { outlinesOf } from "./outlines";
import { firstDensity, nextDensity } from "./quality";
import {
  HEIGHT_FRAGMENT,
  HEIGHT_VERTEX,
  LIFT_HEAD,
  LIFT_PLACE,
  LIGHT_SUM,
  PAINT_FRAGMENT_COLOUR,
  PAINT_FRAGMENT_HEAD,
  PAINT_LIGHT_SUM,
  PAINT_VERTEX_COLOUR,
  PAINT_VERTEX_HEAD,
  PAINT_VERTEX_PLACE,
  SHADE_FRAGMENT,
  SHADE_VERTEX,
} from "./shaders";

// The sunlit city, drawn with Three.js under the map. This is the only file
// that imports it, so nothing before the first picture pays for it. The SVG
// map (components/CityMap.tsx) keeps the camera, every button and every
// label; the scene asks it where to look and draws what is there.

export interface RobotStance {
  // The top corner of the tile it stands on.
  readonly at: TilePoint;
  readonly facing: Facing;
  readonly walking: boolean;
}

export interface CityScene {
  // Asked before every picture, so the scene is never a frame behind the map.
  follow(camera: () => Camera | null): void;
  setViewport(viewport: Viewport): void;
  // Whether the cars, the sails and the water move, going on from where they
  // are after so many `seconds`. When they do not, nothing is drawn until
  // something changes.
  setMoving(moving: boolean, seconds: number): void;
  followRobot(stance: () => RobotStance): void;
  // The buildings that stand raised, and those with a ring round their plot,
  // by concept id.
  lift(raised: readonly string[], ringed: readonly string[]): void;
  // Draws again, and keeps drawing for `forMs`, as while the map glides.
  refresh(forMs?: number): void;
  // The light changes over a moment, or at once.
  setTime(time: TimeOfDay, atOnce: boolean): void;
  // Each building's shape on the map, by concept id: where it takes a tap.
  readonly outlines: ReadonlyMap<string, string>;
  // What a second city is built with (towns/aws/stand.ts).
  readonly workshop: Workshop;
  onLost(callback: () => void): void;
  dispose(): void;
}

export interface Plot {
  readonly part: number;
  readonly tile: TilePoint;
  readonly footprint: Footprint;
}

// The scene's own tools, for the code of a second city. That is loaded only on
// the way there, and has no Three.js of its own.
export interface Workshop {
  readonly scene: Scene;
  // Every building that can be raised or ringed, by id. More can be added.
  readonly plots: Map<string, Plot>;
  readonly outlines: Map<string, string>;
  readonly home: SceneTown;
  readonly highway: Highway;
  // What the map is seen through. `far` is how deep it sees.
  readonly eye: OrthographicCamera;
  shape(arrays: SceneArrays): BufferGeometry;
  place(shape: BufferGeometry, material: Material): Mesh<BufferGeometry>;
  raiseTown(
    solid: BufferGeometry,
    unseen: BufferGeometry,
    ground: TileRect,
  ): SceneTown;
  // Draws lines round a city's shapes, given as pairs of its corners.
  lineRound(town: SceneTown, index: Uint32Array): void;
  lightLamps(lamps: readonly TilePoint[]): void;
  // Aims the sun at a city, and draws its shadows. Only one has them.
  shineOn(ground: TileRect): void;
  // Asks for another picture.
  request(): void;
  // Whether the scene has ended.
  over(): boolean;
}

// Where the eye stands between the nearest and the farthest it sees.
const EYE_BACK = 0.375;

const DEVOPS_GROUND: TileRect = { col: 0, row: 0, ...CITY_SIZE };
const EDGE = 5; // tiles of shade picture beyond the city
const SHADE_SIZE = 1024;
const SAND_SIZE = 1600;
// Just under the city's ground, so the two never fight for a pixel.
const SAND_DEPTH = -0.012;

// Where the sun stands: over the map's left shoulder.
const SUN = new Vector3(-0.45, 0.9, 0.62);
const SUN_DISTANCE = 40;
// Half the ground its shadows cover, for a city as wide as DevOps City.
const SUN_REACH = { across: 29, along: 26, far: 100 };
// Three.js divides every light by pi. This gives it back, so a strength of 1
// shows a colour as it was painted.
const FULL_STRENGTH = Math.PI;

const PHONE_SIDE = 700;

// The drawn edges: thin and faint, just in front of what they edge.
const EDGE_STRENGTH = 0.3;
const EDGE_GAP = 0.02;

// The map raises a building by 4 of its pixels, 32 to a tile of height, over
// 150ms.
const LIFT = (4 / 32) * Z_SCALE;
const LIFT_TIME = 0.15;
const MOST_LIFTED = 4;

// Just above the kerbs round a plot.
const RING_HEIGHT = 0.09;
const RING_WIDTH = 0.09;

const SAIL_TURN = 9; // seconds
// The sails' distance in front of the hub, clear of the windmill's cap.
const SAIL_GAP = 0.05;

// The soft shade under a car or the robot, just above the road.
const SHADE_HEIGHT = 0.03;
// How far it spreads, for a body one tile long and one wide.
const SHADE_LONG = 0.85;
const SHADE_WIDE = 1.09;
// Lamp light: the pool on the ground, just over the kerbs, and the halo round
// the lamp's head, a tile up and a little nearer the viewer than the post.
const POOL = { height: 0.075, radius: 1.9, strength: 0.6 };
const HALO = { height: Z_SCALE, size: 1.1, nearer: 0.4, strength: 0.9 };
const BEAM = { height: 0.05, ahead: 0.64, long: 1, wide: 0.5, strength: 0.65 };
const DUSK_TIME = 0.6; // seconds for the light to change

const BOB = (1.5 / 32) * Z_SCALE;
const BOB_TIME = 0.64;

// A page that has been asleep goes on from where it was.
const LONGEST_STEP = 0.1; // seconds
const ASLEEP = 1000; // ms between pictures
const MEASURE_FOR = 2000; // ms of drawing to judge the speed by

const shape = (arrays: SceneArrays): BufferGeometry => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(arrays.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(arrays.normal, 3, true));
  geometry.setAttribute("color", new BufferAttribute(arrays.colour, 3, true));
  geometry.setAttribute("material", new BufferAttribute(arrays.material, 1));
  geometry.setAttribute("part", new BufferAttribute(arrays.part, 1));
  geometry.setIndex(new BufferAttribute(arrays.index, 1));
  return geometry;
};
const geometryOf = (mesh: MeshData) => shape(standUp(mesh));

// Splices text into a Three.js shader, and fails loudly if an upgrade has
// moved the place it goes.
const splice = (shader: string, at: string, text: string): string => {
  if (!shader.includes(at)) throw new Error(`the shader has lost "${at}"`);
  return shader.replace(at, text);
};
const after = (shader: string, at: string, text: string) =>
  splice(shader, at, `${at}\n${text}`);

const shadeTarget = () =>
  new WebGLRenderTarget(SHADE_SIZE, SHADE_SIZE, {
    magFilter: LinearFilter,
    minFilter: LinearFilter,
  });

// How much sky each spot sees, as a picture from above. Worked out once: it
// saves the phone eight look-ups for every pixel of every frame.
const drawShade = (
  renderer: WebGLRenderer,
  shade: WebGLRenderTarget,
  solids: readonly BufferGeometry[],
  area: Vector4,
) => {
  const { x, y: z, z: width, w: depth } = area;
  const heights = shadeTarget();
  const above = new OrthographicCamera(x, x + width, -z, -(z + depth), 0, 40);
  above.position.set(0, 20, 0);
  above.up.set(0, 0, -1);
  above.lookAt(0, 0, 0);
  const tall = new ShaderMaterial({
    side: DoubleSide,
    vertexShader: HEIGHT_VERTEX,
    fragmentShader: HEIGHT_FRAGMENT,
  });
  const model = new Scene();
  solids.forEach((geometry) => {
    const mesh = new Mesh(geometry, tall);
    mesh.frustumCulled = false;
    model.add(mesh);
  });
  renderer.setClearColor(0, 1);
  renderer.setRenderTarget(heights);
  renderer.render(model, above);

  const sheet = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      vertexShader: SHADE_VERTEX,
      fragmentShader: SHADE_FRAGMENT,
      uniforms: { heights: { value: heights.texture }, area: { value: area } },
    }),
  );
  sheet.frustumCulled = false;
  const page = new Scene();
  page.add(sheet);
  renderer.setRenderTarget(shade);
  renderer.render(page, above);
  renderer.setRenderTarget(null);

  tall.dispose();
  sheet.geometry.dispose();
  sheet.material.dispose();
  heights.dispose();
};

// The welcome sign's words, laid out as the SVG lays them out: a tile is 32
// drawing units along the board and 32 up it.
const drawWelcome = (ink: string, font: string): Mesh => {
  const { col, row, z, width, depth, height } = WELCOME;
  const unit = 32;
  const sharpness = 4;
  const board = document.createElement("canvas");
  board.width = width * unit * sharpness;
  board.height = Math.round(height * unit * sharpness);
  const context = board.getContext("2d")!;
  context.scale(sharpness, sharpness);
  context.fillStyle = ink;
  const top = height * unit - (1.55 - z) * unit;
  context.font = `700 9px ${font}`;
  context.fillText("WELCOME TO", 0.2 * unit, top);
  context.font = `700 13px ${font}`;
  context.fillText("DevOps City", 0.2 * unit, top + 13);

  const words = new CanvasTexture(board);
  words.colorSpace = SRGBColorSpace;

  // Just off the board, facing down the rows.
  const v = row + depth + 0.03;
  const corners = [
    { u: col, v, z },
    { u: col + width, v, z },
    { u: col + width, v, z: z + height },
    { u: col, v, z: z + height },
  ];
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(corners.flatMap(toWorld)), 3),
  );
  geometry.setAttribute(
    "uv",
    new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return new Mesh(
    geometry,
    new MeshBasicMaterial({
      map: words,
      transparent: true,
      depthWrite: false,
    }),
  );
};

// A round, soft-edged spot, for shade and light on the ground.
const drawSpot = (): Texture => {
  const size = 64;
  const picture = document.createElement("canvas");
  picture.width = picture.height = size;
  const context = picture.getContext("2d")!;
  const half = size / 2;
  const fade = context.createRadialGradient(half, half, 0, half, half, half);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.35, "rgba(255,255,255,0.45)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = fade;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(picture);
};

// One city, standing in the scene.
export interface SceneTown {
  readonly ground: TileRect;
  readonly city: Mesh<BufferGeometry>;
  readonly paint: MeshLambertMaterial;
  // Draws its soft shade, which takes a frame of its own.
  shadeIn(): void;
  // The lines round its shapes, once they are drawn.
  edges: LineSegments | null;
}

interface Disposable {
  dispose(): void;
}

// Frees everything the scene holds on the graphics chip. `kept` is what no
// object in it may be holding just now.
const clearAway = (
  renderer: WebGLRenderer,
  scene: Scene,
  kept: readonly Disposable[],
) => {
  scene.traverse((object) => {
    if (object instanceof Mesh || object instanceof LineSegments) {
      (object.geometry as BufferGeometry).dispose();
      const material = object.material as Material & { map?: Texture | null };
      material.map?.dispose();
      material.dispose();
    }
    if (object instanceof InstancedMesh || object instanceof DirectionalLight)
      object.dispose();
  });
  kept.forEach((thing) => thing.dispose());
  renderer.dispose();
};

// Resolves once the city has really been drawn, and rejects if anything went
// wrong on the way there, leaving nothing behind: the map gives up its own
// drawing on the strength of this.
export const createScene = async (
  canvas: HTMLCanvasElement,
  model: CityModel,
): Promise<CityScene> => {
  // Throws where there is no WebGL 2.
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  // Three.js only logs a shader that a device refuses.
  let refused = false;
  renderer.debug.onShaderError = (gl, _program, _vertex, fragment) => {
    refused = true;
    console.warn("a shader was refused:", gl.getShaderInfoLog(fragment));
  };
  // The browser can take the graphics chip away at any moment, also now.
  let gone = false;
  let tell = () => {};
  const onGone = (event: Event) => {
    event.preventDefault();
    gone = true;
    tell();
  };
  canvas.addEventListener("webglcontextlost", onGone);

  const scene = new Scene();
  const kept: Disposable[] = [];
  const end = () => {
    canvas.removeEventListener("webglcontextlost", onGone);
    clearAway(renderer, scene, kept);
  };
  let stop = () => {};
  try {
    const parts = await build(renderer, scene, kept, canvas, model);
    stop = parts.stop;
    if (gone || renderer.getContext().isContextLost())
      throw new Error("the graphics context was lost while starting");
    if (refused) throw new Error("this device refused a shader");
    return {
      ...parts,
      onLost(callback) {
        tell = callback;
      },
      dispose() {
        stop();
        end();
      },
    };
  } catch (error) {
    stop();
    end();
    // The canvas stays on the page, so its memory is handed back by force.
    renderer.forceContextLoss();
    throw error;
  }
};

const build = async (
  renderer: WebGLRenderer,
  scene: Scene,
  kept: Disposable[],
  canvas: HTMLCanvasElement,
  model: CityModel,
): Promise<
  Omit<CityScene, "onLost" | "dispose"> & { readonly stop: () => void }
> => {
  const phone = Math.min(screen.width, screen.height) < PHONE_SIDE;
  renderer.setPixelRatio(firstDensity(window.devicePixelRatio, phone));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // The buildings never move, so their shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;

  // What every city's paint shares.
  const uniforms = {
    lamps: { value: 0 },
    time: { value: 0 },
    // Up to four buildings can be on their way up or down at a time.
    liftedParts: { value: new Vector4(-1, -1, -1, -1) },
    liftedBy: { value: new Vector4() },
  };
  const paintWith = (shade: Texture, area: Vector4) => {
    const paint = new MeshLambertMaterial({
      vertexColors: true,
      shadowSide: DoubleSide,
    });
    paint.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, {
        shade: { value: shade },
        area: { value: area },
      });
      let vertex = shader.vertexShader;
      vertex = after(vertex, "#include <common>", PAINT_VERTEX_HEAD);
      vertex = after(vertex, "#include <color_vertex>", PAINT_VERTEX_COLOUR);
      vertex = after(vertex, "#include <begin_vertex>", PAINT_VERTEX_PLACE);
      shader.vertexShader = vertex;
      let fragment = shader.fragmentShader;
      fragment = after(fragment, "#include <common>", PAINT_FRAGMENT_HEAD);
      fragment = after(
        fragment,
        "#include <color_fragment>",
        PAINT_FRAGMENT_COLOUR,
      );
      fragment = splice(fragment, LIGHT_SUM, PAINT_LIGHT_SUM);
      shader.fragmentShader = fragment;
    };
    return paint;
  };

  // Stands a city up on its ground.
  const casting = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: DoubleSide,
  });
  const place = (geometry: BufferGeometry, material: Material) => {
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);
    return mesh;
  };
  const towns: SceneTown[] = [];
  const raiseTown = (
    solid: BufferGeometry,
    unseen: BufferGeometry,
    ground: TileRect,
  ): SceneTown => {
    const area = new Vector4(
      ground.col - EDGE,
      ground.row - EDGE,
      ground.cols + EDGE * 2,
      ground.rows + EDGE * 2,
    );
    const shade = shadeTarget();
    kept.push(shade);
    const paint = paintWith(shade.texture, area);
    const city = place(solid, paint);
    city.castShadow = true;
    city.receiveShadow = true;
    place(unseen, casting).castShadow = true;
    const town: SceneTown = {
      ground,
      city,
      paint,
      shadeIn: () => drawShade(renderer, shade, [solid, unseen], area),
      edges: null,
    };
    towns.push(town);
    return town;
  };

  const view = new Vector3(...VIEW);
  // Whether things move by themselves, and for how long they have.
  let moving = false;
  let clock = 0;

  const home = raiseTown(
    geometryOf(model.city),
    geometryOf(model.casters),
    DEVOPS_GROUND,
  );
  const { city, paint } = home;
  home.shadeIn();

  const style = getComputedStyle(canvas);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const sand = new Mesh(
    new PlaneGeometry(SAND_SIZE, SAND_SIZE).rotateX(-Math.PI / 2),
    new MeshLambertMaterial({ color: new Color(token("--sand")) }),
  );
  sand.position.y = SAND_DEPTH;
  sand.receiveShadow = true;
  // After the city, which hides much of it.
  sand.renderOrder = 1;
  scene.add(sand, drawWelcome(token("--ink"), style.fontFamily));

  const sun = new DirectionalLight(0xffffff, FULL_STRENGTH);
  const sky = new HemisphereLight(0xffffff, 0xffffff, FULL_STRENGTH);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = phone ? 1.5 : 2.5;
  scene.add(sun, sun.target, sky);
  // Aims the sun at a city, and draws that city's shadows once.
  const shineOn = ({ col, row, cols, rows }: TileRect) => {
    const size = Math.max(1, cols / CITY_SIZE.cols);
    const { across, along, far } = SUN_REACH;
    sun.target.position.set(col + cols / 2, 0, row + rows / 2);
    sun.position
      .copy(sun.target.position)
      .addScaledVector(SUN, SUN_DISTANCE * size);
    Object.assign(sun.shadow.camera, {
      left: -across * size,
      right: across * size,
      top: along * size,
      bottom: -along * size,
      near: 1,
      far: far * size,
    });
    sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };
  shineOn(home.ground);

  let light = lightFor("day");
  const shine = (next: Light) => {
    light = next;
    sun.color.setRGB(...light.sun);
    sky.color.setRGB(...light.sky);
    sky.groundColor.setRGB(...light.bounce);
    uniforms.lamps.value = light.lamps;
    glows.forEach(({ material, strength }) => {
      material.opacity = strength * light.lamps;
      material.visible = light.lamps > 0;
    });
  };

  // The edges take a while to find, so they come in when the browser has a
  // moment, a little at a time.
  let resting = 0;
  const lineRound = (town: SceneTown, index: Uint32Array) => {
    const { position, part } = town.city.geometry.attributes;
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", position);
    geometry.setAttribute("part", part);
    geometry.setIndex(new BufferAttribute(index, 1));
    const material = new LineBasicMaterial({
      color: new Color(token("--outline")),
      transparent: true,
      opacity: EDGE_STRENGTH,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = after(
        after(shader.vertexShader, "#include <common>", LIFT_HEAD),
        "#include <begin_vertex>",
        LIFT_PLACE,
      );
    };
    town.edges = new LineSegments(geometry, material);
    town.edges.position.set(...VIEW).multiplyScalar(EDGE_GAP);
    scene.add(town.edges);
    request();
  };
  const drawEdges = () => {
    const position = city.geometry.attributes.position.array as Float32Array;
    // A copy, since making room for a second city changes the scene's.
    const index = city.geometry.index!.array.slice() as Uint32Array;
    const work = edgesOf(
      { position, index },
      (x, y, z) =>
        y > EDGE_FLOOR &&
        x > 0 &&
        x < CITY_SIZE.cols &&
        z > 0 &&
        z < CITY_SIZE.rows,
    );
    const goOn = () => {
      const step = work.next();
      if (!step.done) {
        resting = window.setTimeout(goOn, 16);
        return;
      }
      resting = 0;
      lineRound(home, step.value);
      canvas.dataset.edges = "";
    };
    goOn();
  };

  // --- What moves. ---

  const spot = drawSpot();
  const flat = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  kept.push(spot, flat);
  // What shines after dark. `shine` turns them all up together.
  const glows: { material: MeshBasicMaterial; strength: number }[] = [];
  const glowing = (color: string, strength: number) => {
    const material = new MeshBasicMaterial({
      map: spot,
      color: new Color(color),
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    glows.push({ material, strength });
    return material;
  };
  const pool = glowing(GLOW.lampPool, POOL.strength);
  const halo = glowing(GLOW.lampHalo, HALO.strength);
  const round = new PlaneGeometry(HALO.size, HALO.size).lookAt(view);
  const lightLamps = (lamps: readonly TilePoint[]) => {
    const pools = new InstancedMesh(flat, pool, lamps.length);
    const halos = new InstancedMesh(round, halo, lamps.length);
    const at = new Matrix4();
    lamps.forEach(({ col, row }, i) => {
      at.makeScale(POOL.radius, 1, POOL.radius);
      pools.setMatrixAt(i, at.setPosition(col, POOL.height, row));
      const head = new Vector3(col, HALO.height, row);
      at.identity().setPosition(head.addScaledVector(view, HALO.nearer));
      halos.setMatrixAt(i, at);
    });
    pools.frustumCulled = halos.frustumCulled = false;
    scene.add(pools, halos);
  };
  lightLamps(model.lamps);
  const headlight = glowing(GLOW.headlight, BEAM.strength);

  const underneath = new MeshBasicMaterial({
    map: spot,
    color: new Color(token("--shade")),
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });
  // A body that turns by changing its shape, over its own patch of shade.
  const mover = (
    shapes: Record<Facing, BufferGeometry>,
    size: [number, number],
  ) => {
    const body = new Mesh(shapes.se, paint);
    body.receiveShadow = true;
    const under = new Mesh(flat, underneath);
    under.position.y = SHADE_HEIGHT;
    const group = new Group();
    group.add(under, body);
    scene.add(group);
    const stand = ({ col, row }: TilePoint, facing: Facing) => {
      group.position.set(col, 0, row);
      body.geometry = shapes[facing];
      const [long, wide] = size;
      const alongColumns = facing === "se" || facing === "nw";
      under.scale.set(
        alongColumns ? long : wide,
        1,
        alongColumns ? wide : long,
      );
    };
    return { group, body, stand };
  };
  const eachFacing = <T>(
    from: Record<Facing, T>,
    make: (one: T) => BufferGeometry,
  ) =>
    Object.fromEntries(
      Object.entries(from).map(([facing, one]) => [facing, make(one)]),
    ) as Record<Facing, BufferGeometry>;

  const looks = LOOK_IDS.map((_, i) =>
    eachFacing(model.cars, (cars) => geometryOf(cars[i])),
  );
  const vehicles = [...CARS, ...HIGHWAY_CARS].map(({ id, look }) => {
    const { length, width } = bodyOf(look);
    const car = mover(looks[LOOK_IDS.indexOf(look)], [
      length * SHADE_LONG,
      width * SHADE_WIDE,
    ]);
    const ahead = length / 2 + BEAM.ahead;
    const beam = new Mesh(flat, headlight);
    car.group.add(beam);
    const stand = (at: TilePoint, facing: Facing) => {
      car.stand(at, facing);
      const { col, row } = STEP[facing];
      beam.position.set(col * ahead, BEAM.height, row * ahead);
      beam.scale.set(
        col ? BEAM.long : BEAM.wide,
        1,
        row ? BEAM.long : BEAM.wide,
      );
    };
    return { group: car.group, stand, cloudCity: inCloudCity({ id }) };
  });
  const highway = startHighway();
  const drive = (seconds: number) => {
    advanceHighway(highway, seconds);
    vehicles.forEach(({ group, stand, cloudCity }, i) => {
      // Cloud City's cars wait until it stands.
      group.visible = towns.length > 1 || !cloudCity;
      const { at, facing } =
        i < CARS.length
          ? carAt(CARS[i], seconds)
          : highwayStance(highway, i - CARS.length);
      stand(at, facing);
    });
  };

  const robotShapes = eachFacing(model.robot, geometryOf);
  [...looks, robotShapes].forEach((shapes) =>
    kept.push(...Object.values(shapes)),
  );
  const robot = mover(robotShapes, [0.34, 0.34]);
  robot.group.visible = false;
  let stanceOfRobot: (() => RobotStance) | null = null;
  const placeRobot = (seconds: number) => {
    if (!stanceOfRobot) return;
    const { at, facing, walking } = stanceOfRobot();
    robot.group.visible = true;
    robot.stand({ col: at.col + 0.5, row: at.row + 0.5 }, facing);
    robot.body.position.y =
      walking && moving
        ? (BOB * (1 - Math.cos((seconds * 2 * Math.PI) / BOB_TIME))) / 2
        : 0;
  };

  const sails = new Mesh(geometryOf(model.sails), paint);
  const mill = model.sails.parts[0];
  // They are raised with the windmill here, not in the shader, whose up is
  // the sails' own.
  (sails.geometry.attributes.part.array as Uint16Array).fill(0);
  // They turn about the line of sight, so facing the viewer exactly keeps
  // their light the same all the way round.
  const cloth = sails.geometry.attributes.normal;
  for (let i = 0; i < cloth.count; i += 1)
    cloth.setXYZ(i, VIEW[0], VIEW[1], VIEW[2]);
  const hub = new Vector3(...toWorld(model.hub)).addScaledVector(
    new Vector3(...VIEW),
    SAIL_GAP,
  );
  scene.add(sails);
  const turnSails = (seconds: number) => {
    // Anticlockwise, as the viewer sees it.
    sails.quaternion.setFromAxisAngle(
      view,
      (seconds * 2 * Math.PI) / SAIL_TURN,
    );
    sails.position.copy(hub);
    sails.position.y += raised.get(mill) ?? 0;
  };

  const plots = new Map<string, Plot>(
    placements.map((placement) => [
      placement.conceptId,
      {
        part: model.partIds.indexOf(placement.conceptId) + model.firstPart,
        tile: worldTile(placement),
        footprint: placement.footprint,
      },
    ]),
  );
  const rings = new Group();
  scene.add(rings);
  const ringColour = new Color(token("--ring"));
  const ringFill = new MeshBasicMaterial({
    color: ringColour,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const ringLine = new MeshBasicMaterial({ color: ringColour });
  kept.push(ringFill, ringLine);
  const ringPlots = (ids: readonly string[]) => {
    rings.clear();
    new Set(ids).forEach((id) => {
      const plot = plots.get(id);
      if (!plot) return;
      const { col, row } = plot.tile;
      const { cols, rows } = plot.footprint;
      const lay = (
        x: number,
        z: number,
        width: number,
        depth: number,
        material: MeshBasicMaterial,
      ) => {
        const sheet = new Mesh(flat, material);
        // `flat` is two tiles across.
        sheet.scale.set(width / 2, 1, depth / 2);
        sheet.position.set(x, RING_HEIGHT, z);
        rings.add(sheet);
      };
      const middle = { x: col + cols / 2, z: row + rows / 2 };
      lay(middle.x, middle.z, cols, rows, ringFill);
      [col, col + cols].forEach((x) =>
        lay(x, middle.z, RING_WIDTH, rows + RING_WIDTH, ringLine),
      );
      [row, row + rows].forEach((z) =>
        lay(middle.x, z, cols + RING_WIDTH, RING_WIDTH, ringLine),
      );
    });
  };

  // How high each building that is up, or on its way, stands.
  const raised = new Map<number, number>();
  let wanted: readonly number[] = [];
  const raise = (seconds: number) => {
    wanted.forEach((part) => raised.set(part, raised.get(part) ?? 0));
    const step = moving ? (LIFT * seconds) / LIFT_TIME : LIFT;
    raised.forEach((height, part) => {
      const next = wanted.includes(part)
        ? Math.min(LIFT, height + step)
        : height - step;
      if (next <= 0 && !wanted.includes(part)) raised.delete(part);
      else raised.set(part, next);
    });
    // The newest ones, if there are more than the shader has room for.
    const some = [...raised].slice(-MOST_LIFTED);
    const pick = (i: number) => some[i] ?? [-1, 0];
    uniforms.liftedParts.value.fromArray([0, 1, 2, 3].map((i) => pick(i)[0]));
    uniforms.liftedBy.value.fromArray([0, 1, 2, 3].map((i) => pick(i)[1]));
  };
  // From one light to the next.
  let dusk: { from: Light; to: Light; t: number } | null = null;
  const dim = (seconds: number) => {
    if (!dusk) return;
    dusk.t += seconds / DUSK_TIME;
    shine(blendLight(dusk.from, dusk.to, dusk.t));
    if (dusk.t >= 1) dusk = null;
  };

  const settled = () =>
    !dusk &&
    raised.size === wanted.length &&
    wanted.every((part) => raised.get(part) === LIFT);

  const eye = new OrthographicCamera(-1, 1, 1, -1, 1, 400);
  let where: () => Camera | null = () => null;
  let viewport: Viewport | null = null;
  let frame = 0;
  let until = 0;
  let last = -1;
  let ended = false;

  // How fast the drawing goes, over a stretch with nothing else to do.
  let frames = 0;
  let since = -1;
  let slow = 0;
  const measure = (now: number, gap: number) => {
    if (!moving || resting || gap > ASLEEP) {
      since = -1;
      return;
    }
    if (since < 0) {
      since = now;
      frames = 0;
      return;
    }
    frames += 1;
    if (now - since < MEASURE_FOR) return;
    const density = renderer.getPixelRatio();
    const next = nextDensity(density, (frames * 1000) / (now - since));
    since = -1;
    if (next === density) {
      slow = 0;
      return;
    }
    // One slow stretch may be a hitch. Two are the device.
    slow += 1;
    if (slow < 2) return;
    slow = 0;
    renderer.setPixelRatio(next);
    canvas.dataset.density = `${next}`;
  };

  const look = (camera: Camera, size: Viewport) => {
    const { target, halfWidth, halfHeight } = poseFor(camera, size);
    eye.left = -halfWidth;
    eye.right = halfWidth;
    eye.top = halfHeight;
    eye.bottom = -halfHeight;
    eye.position.set(...target).addScaledVector(view, eye.far * EYE_BACK);
    eye.lookAt(...target);
    eye.updateProjectionMatrix();
  };

  const draw = () => {
    const camera = where();
    if (!camera || !viewport) return;
    look(camera, viewport);
    towns.forEach(({ edges }) => {
      if (edges) edges.visible = camera.zoom > FAR_ZOOM;
    });
    uniforms.time.value = clock;
    drive(clock);
    placeRobot(clock);
    turnSails(clock);
    renderer.render(scene, eye);
    canvas.dataset.camera = `${camera.x},${camera.y},${camera.zoom}`;
  };
  const tick = (now: number) => {
    frame = 0;
    const gap = last < 0 ? 0 : now - last;
    const seconds = Math.min(gap / 1000, LONGEST_STEP);
    last = now;
    if (moving) clock += seconds;
    raise(seconds);
    dim(seconds);
    measure(now, gap);
    draw();
    if (moving || now < until || !settled()) request();
    else last = -1;
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  await renderer.compileAsync(scene, eye);
  // Three.js looks at whether a shader worked when it first draws with it, so
  // draw the whole city once, unseen, with the glows of the night on.
  const { clientWidth: width, clientHeight: height } = canvas;
  if (width && height) {
    const middle = toScreen({
      col: CITY_SIZE.cols / 2,
      row: CITY_SIZE.rows / 2,
    });
    renderer.setSize(width, height, false);
    look(
      {
        x: width / 2 - middle.x * MIN_ZOOM,
        y: height / 2 - middle.y * MIN_ZOOM,
        zoom: MIN_ZOOM,
      },
      { width, height },
    );
    renderer.render(scene, eye);
  }
  shine(light);

  drawEdges();

  const shapes = outlinesOf(model.city, model.partIds.length, model.firstPart);
  const outlines = new Map(model.partIds.map((id, i) => [id, shapes[i]]));

  return {
    outlines,
    workshop: {
      scene,
      plots,
      outlines,
      home,
      highway,
      eye,
      shape,
      place,
      raiseTown,
      lineRound,
      lightLamps,
      shineOn,
      request,
      over: () => ended,
    },
    follow(camera) {
      where = camera;
      request();
    },
    setViewport(next) {
      viewport = next;
      renderer.setSize(next.width, next.height, false);
      // A resized canvas is blank until it is drawn on, so do it at once.
      draw();
    },
    refresh(forMs = 0) {
      until = Math.max(until, performance.now() + forMs);
      request();
    },
    setMoving(on, seconds) {
      moving = on;
      clock = Math.max(clock, seconds);
      request();
    },
    followRobot(stance) {
      stanceOfRobot = stance;
      request();
    },
    lift(ids, ringed) {
      wanted = [...new Set(ids.flatMap((id) => plots.get(id)?.part ?? []))];
      ringPlots(ringed);
      request();
    },
    setTime(time, atOnce) {
      dusk = { from: light, to: lightFor(time), t: atOnce ? 1 : 0 };
      request();
    },
    stop() {
      ended = true;
      cancelAnimationFrame(frame);
      clearTimeout(resting);
    },
  };
};
