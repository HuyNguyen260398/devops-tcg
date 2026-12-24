import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three";
import { CITY_SIZE } from "@/data/cityGrid";
import type { Camera, Viewport } from "@/lib/camera";
import { standUp } from "./arrays";
import { lightFor, type Light } from "./light";
import type { CityModel, MeshData } from "./modelFormat";
import { VIEW, Z_SCALE, poseFor } from "./pose";
import { firstDensity } from "./quality";
import {
  HEIGHT_VERTEX,
  LIGHT_SUM,
  PAINT_FRAGMENT_COLOUR,
  PAINT_LIGHT_SUM,
  PAINT_VERTEX_COLOUR,
  PAINT_VERTEX_HEAD,
  PAINT_VERTEX_PLACE,
  SHADE_VERTEX,
  heightFragment,
  paintFragmentHead,
  shadeFragment,
  type Area,
} from "./shaders";

// The sunlit city, drawn with Three.js under the map. This is the only file
// that imports it, so nothing before the first picture pays for it. The SVG
// map (components/CityMap.tsx) keeps the camera, every button and every
// label; the scene asks it where to look and draws what is there.

export interface CityScene {
  // Asked before every picture, so the scene is never a frame behind the map.
  follow(camera: () => Camera | null): void;
  setViewport(viewport: Viewport): void;
  // Draws again, and keeps drawing for `forMs`, as while the map glides.
  refresh(forMs?: number): void;
  onLost(callback: () => void): void;
  dispose(): void;
}

const EDGE = 5; // tiles of shade picture beyond the city
const AREA: Area = {
  x: -EDGE,
  z: -EDGE,
  width: CITY_SIZE.cols + EDGE * 2,
  depth: CITY_SIZE.rows + EDGE * 2,
  top: 9 * Z_SCALE,
};
const SHADE_SIZE = 1024;
const SAND_SIZE = 1600;
// Just under the city's ground, so the two never fight for a pixel.
const SAND_DEPTH = -0.012;

// Where the sun stands: over the map's left shoulder.
const SUN = new Vector3(-0.45, 0.9, 0.62);
const SUN_DISTANCE = 40;
// Three.js divides every light by pi. This gives it back, so a strength of 1
// shows a colour as it was painted.
const FULL_STRENGTH = Math.PI;

const PHONE_SIDE = 700;

const geometryOf = (mesh: MeshData): BufferGeometry => {
  const arrays = standUp(mesh);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(arrays.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(arrays.normal, 3, true));
  geometry.setAttribute("color", new BufferAttribute(arrays.colour, 3, true));
  geometry.setAttribute("material", new BufferAttribute(arrays.material, 1));
  geometry.setAttribute("part", new BufferAttribute(arrays.part, 1));
  geometry.setIndex(new BufferAttribute(arrays.index, 1));
  return geometry;
};

// Splices text into a Three.js shader, and fails loudly if an upgrade has
// moved the place it goes.
const splice = (shader: string, at: string, text: string): string => {
  if (!shader.includes(at)) throw new Error(`the shader has lost "${at}"`);
  return shader.replace(at, text);
};
const after = (shader: string, at: string, text: string) =>
  splice(shader, at, `${at}\n${text}`);

// How much sky each spot sees, as a picture from above. Worked out once: it
// saves the phone eight look-ups for every pixel of every frame.
const drawShade = (
  renderer: WebGLRenderer,
  solids: readonly BufferGeometry[],
): WebGLRenderTarget => {
  const target = () =>
    new WebGLRenderTarget(SHADE_SIZE, SHADE_SIZE, {
      magFilter: LinearFilter,
      minFilter: LinearFilter,
    });
  const heights = target();
  const above = new OrthographicCamera(
    AREA.x,
    AREA.x + AREA.width,
    -AREA.z,
    -(AREA.z + AREA.depth),
    0,
    40,
  );
  above.position.set(0, 20, 0);
  above.up.set(0, 0, -1);
  above.lookAt(0, 0, 0);
  const tall = new ShaderMaterial({
    side: DoubleSide,
    vertexShader: HEIGHT_VERTEX,
    fragmentShader: heightFragment(AREA),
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

  const shade = target();
  const sheet = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      vertexShader: SHADE_VERTEX,
      fragmentShader: shadeFragment(AREA),
      uniforms: { heights: { value: heights.texture } },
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
  return shade;
};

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
  const phone = Math.min(screen.width, screen.height) < PHONE_SIDE;
  renderer.setPixelRatio(firstDensity(window.devicePixelRatio, phone));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // The buildings never move, so their shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;

  const uniforms = {
    shade: { value: null as Texture | null },
    lamps: { value: 0 },
    time: { value: 0 },
    // Up to four buildings can be on their way up or down at a time.
    liftedParts: { value: new Vector4(-1, -1, -1, -1) },
    liftedBy: { value: new Vector4() },
  };
  const paint = new MeshLambertMaterial({
    vertexColors: true,
    shadowSide: DoubleSide,
  });
  paint.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    let vertex = shader.vertexShader;
    vertex = after(vertex, "#include <common>", PAINT_VERTEX_HEAD);
    vertex = after(vertex, "#include <color_vertex>", PAINT_VERTEX_COLOUR);
    vertex = after(vertex, "#include <begin_vertex>", PAINT_VERTEX_PLACE);
    shader.vertexShader = vertex;
    let fragment = shader.fragmentShader;
    fragment = after(fragment, "#include <common>", paintFragmentHead(AREA));
    fragment = after(
      fragment,
      "#include <color_fragment>",
      PAINT_FRAGMENT_COLOUR,
    );
    fragment = splice(fragment, LIGHT_SUM, PAINT_LIGHT_SUM);
    shader.fragmentShader = fragment;
  };

  const scene = new Scene();
  const city = new Mesh(geometryOf(model.city), paint);
  city.castShadow = true;
  city.receiveShadow = true;
  const casters = new Mesh(
    geometryOf(model.casters),
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  casters.castShadow = true;

  // The map's own background, so the two match to the last grain.
  const sandColour = new Color(
    getComputedStyle(canvas).getPropertyValue("--sand").trim(),
  );
  const sand = new Mesh(
    new PlaneGeometry(SAND_SIZE, SAND_SIZE).rotateX(-Math.PI / 2),
    new MeshLambertMaterial({ color: sandColour }),
  );
  sand.position.y = SAND_DEPTH;
  sand.receiveShadow = true;
  // After the city, which hides much of it.
  sand.renderOrder = 1;
  scene.add(city, casters, sand);

  const shade = drawShade(renderer, [city.geometry, casters.geometry]);
  uniforms.shade.value = shade.texture;

  const sun = new DirectionalLight(0xffffff, FULL_STRENGTH);
  const sky = new HemisphereLight(0xffffff, 0xffffff, FULL_STRENGTH);
  sun.castShadow = true;
  sun.target.position.set(CITY_SIZE.cols / 2, 0, CITY_SIZE.rows / 2);
  sun.position.copy(sun.target.position).addScaledVector(SUN, SUN_DISTANCE);
  Object.assign(sun.shadow.camera, {
    left: -29,
    right: 29,
    top: 26,
    bottom: -26,
    near: 1,
    far: 100,
  });
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = phone ? 1.5 : 2.5;
  scene.add(sun, sun.target, sky);

  const shine = (light: Light) => {
    sun.color.setRGB(...light.sun);
    sky.color.setRGB(...light.sky);
    sky.groundColor.setRGB(...light.bounce);
    uniforms.lamps.value = light.lamps;
  };
  shine(lightFor("day"));

  const eye = new OrthographicCamera(-1, 1, 1, -1, 1, 400);
  const view = new Vector3(...VIEW);
  let where: () => Camera | null = () => null;
  let viewport: Viewport | null = null;
  let frame = 0;
  let until = 0;

  const look = (camera: Camera, size: Viewport) => {
    const { target, halfWidth, halfHeight } = poseFor(camera, size);
    eye.left = -halfWidth;
    eye.right = halfWidth;
    eye.top = halfHeight;
    eye.bottom = -halfHeight;
    eye.position.set(...target).addScaledVector(view, 150);
    eye.lookAt(...target);
    eye.updateProjectionMatrix();
  };

  const draw = (now: number) => {
    const camera = where();
    if (!camera || !viewport) return;
    look(camera, viewport);
    uniforms.time.value = now / 1000;
    renderer.render(scene, eye);
    canvas.dataset.camera = `${camera.x},${camera.y},${camera.zoom}`;
  };
  const tick = (now: number) => {
    frame = 0;
    draw(now);
    if (now < until) request();
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  renderer.shadowMap.needsUpdate = true;
  await renderer.compileAsync(scene, eye);

  let lost = () => {};
  const onLost = (event: Event) => {
    event.preventDefault();
    lost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    follow(camera) {
      where = camera;
      request();
    },
    setViewport(next) {
      viewport = next;
      renderer.setSize(next.width, next.height, false);
      // A resized canvas is blank until it is drawn on, so do it at once.
      draw(performance.now());
    },
    refresh(forMs = 0) {
      until = Math.max(until, performance.now() + forMs);
      request();
    },
    onLost(callback) {
      lost = callback;
    },
    dispose() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          (object.geometry as BufferGeometry).dispose();
          (object.material as Material).dispose();
        }
      });
      shade.dispose();
      renderer.dispose();
    },
  };
};
