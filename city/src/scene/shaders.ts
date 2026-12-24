import { LAMP_LIGHT, WINDOW_LIGHT, type Rgb } from "./light";
import { LAMP, WATER, WINDOW } from "./modelFormat";

// What the city's one material adds to Three.js's own: soft shade where
// things stand close together, moving water, and lamps and windows that light
// up after dark. All plain text, spliced into the Lambert shader.

// The part of the world the shade picture covers, in tiles, with room round
// the city's edge.
export interface Area {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  // The tallest thing it can hold, in scene units.
  readonly top: number;
}

const float = (n: number) => n.toFixed(4);
const colour = (rgb: Rgb) => `vec3(${rgb.map(float).join(", ")})`;

// Wall heights the shade is worked out for, in scene units. Between two of
// them it is blended.
const LEVELS = [0, 0.5, 1.4] as const;
const FADED = 3;

// --- The shade picture, drawn once when the scene is made. ---

export const HEIGHT_VERTEX = `
varying float height;
void main() {
  height = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
export const heightFragment = (area: Area) => `
varying float height;
void main() { gl_FragColor = vec4(height / ${float(area.top)}, 0.0, 0.0, 1.0); }`;

export const SHADE_VERTEX = `
varying vec2 at;
void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// For every spot seen from above: how much of the sky its neighbours hide
// from whatever is on top there (red), and from a wall there at each level.
export const shadeFragment = (area: Area) => `
varying vec2 at;
uniform sampler2D heights;
const float REACH = 0.95;
void main() {
  float own = texture2D(heights, at).r * ${float(area.top)};
  vec4 levels = vec4(own, ${LEVELS.map(float).join(", ")});
  vec4 hidden = vec4(0.0);
  for (int i = 0; i < 32; i++) {
    float turn = float(i) * 2.399963;
    float far = REACH * sqrt((float(i) + 0.5) / 32.0);
    vec2 step = vec2(cos(turn), sin(turn)) * far;
    float height = texture2D(heights, at + step / vec2(${float(area.width)}, ${float(area.depth)})).r * ${float(area.top)};
    hidden += clamp((height - levels - 0.04) / (far + 0.15), 0.0, 1.4) / 1.4;
  }
  gl_FragColor = hidden / 32.0;
}`;

// --- The city's material. ---

// Raises a building that is hovered or open. The drawn edges rise with it.
export const LIFT_HEAD = `
attribute float part;
uniform vec4 liftedParts;
uniform vec4 liftedBy;`;
export const LIFT_PLACE = `
transformed.y += dot(vec4(equal(liftedParts, vec4(part))), liftedBy);`;

export const PAINT_VERTEX_HEAD = `
${LIFT_HEAD}
attribute float material;
varying vec3 vPlace;
varying vec3 vFacing;
flat varying int vMaterial;`;

export const PAINT_VERTEX_COLOUR = `
vColor.rgb *= vColor.rgb;
vMaterial = int(material + 0.5);
vFacing = normal;`;

export const PAINT_VERTEX_PLACE = `
${LIFT_PLACE}
vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;`;

export const paintFragmentHead = (area: Area) => `
varying vec3 vPlace;
varying vec3 vFacing;
flat varying int vMaterial;
uniform sampler2D shade;
uniform float lamps;
uniform float time;
float openSky() {
  vec2 spot = vPlace.xz + vFacing.xz * 0.12;
  vec2 at = (spot - vec2(${float(area.x)}, ${float(area.z)})) / vec2(${float(area.width)}, ${float(area.depth)});
  vec4 hidden = texture2D(shade, vec2(at.x, 1.0 - at.y));
  if (vFacing.y > 0.5) return 1.0 - 0.6 * hidden.r;
  float y = vPlace.y;
  float wall = y < ${float(LEVELS[1])}
    ? mix(hidden.g, hidden.b, y / ${float(LEVELS[1])})
    : y < ${float(LEVELS[2])}
      ? mix(hidden.b, hidden.a, (y - ${float(LEVELS[1])}) / ${float(LEVELS[2] - LEVELS[1])})
      : hidden.a * clamp((${float(FADED)} - y) / ${float(FADED - LEVELS[2])}, 0.0, 1.0);
  return 1.0 - 0.6 * wall;
}`;

export const PAINT_FRAGMENT_COLOUR = `
if (vMaterial == ${WATER}) {
  float wave = sin(vPlace.x * 9.0 + time * 1.3) * sin(vPlace.z * 7.0 - time)
    + 0.5 * sin((vPlace.x + vPlace.z) * 17.0 + time * 2.0);
  diffuseColor.rgb *= 1.0 + 0.12 * wave;
}`;

// Three.js adds its light up in this line, which the city's replaces.
export const LIGHT_SUM =
  "vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;";
// About two windows in three are lit, picked by where they are.
export const PAINT_LIGHT_SUM = `
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse * openSky();
if (vMaterial == ${LAMP}) {
  outgoingLight = mix(outgoingLight, ${colour(LAMP_LIGHT)}, lamps * 0.85);
}
if (vMaterial == ${WINDOW}) {
  float home = step(0.35, fract(sin(dot(floor(vPlace.xz * 0.5), vec2(12.99, 78.23))) * 43758.5));
  outgoingLight = mix(outgoingLight, ${colour(WINDOW_LIGHT)}, lamps * home * 0.9);
}`;
