/** Radius of the loop and thickness of its tube, in scene units. */
export const RADIUS = 1.5
export const TUBE = 0.34

/* The mesh is a flat grid: position.x runs along the loop, y around the tube and
   z from the tube's core to its surface. The shader rolls it into the ring, so
   the gap can change without rebuilding anything. The normal attribute only
   says which part a point is on: x is 0 for the tube, -1 and 1 for the cuts. */
export const RING_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uGap;
uniform float uRipple;
uniform float uPitch;
varying float vEnd;
varying float vCore;
varying float vValley;

const float R = ${RADIUS.toFixed(3)};
const float T = ${TUBE.toFixed(3)};
const float TAU = 6.2831853;

float loopLength() {
  return (TAU - uGap) * R;
}

// Distance to the nearer end of the loop.
float endDistance(float u) {
  return min(u, 1.0 - u) * loopLength();
}

// The recording pressed into the ring: loud phrases, quiet pauses, and no two
// neighbouring ridges quite the same. One height per ridge.
float loudness(float ridge) {
  float at = ridge * uPitch;
  float phrase = 0.5 + 0.5 * sin(at * 2.3 + 0.6) * sin(at * 0.9 + 1.9);
  float syllable = 0.5 + 0.5 * sin(at * 7.9 + 1.3 * sin(at * 3.1));
  float grain = fract(sin(ridge * 12.9898 + 4.1) * 437.585);
  return smoothstep(0.12, 0.85, phrase) * (0.35 + 0.65 * syllable) * (0.6 + 0.4 * grain);
}

float voice(float ridge) {
  float at = ridge * uPitch;
  return 0.5 + 0.5 * sin(at * 9.0 - uTime * 2.6) * sin(at * 3.7 + uTime * 1.5);
}

float ridgeShape(float u) {
  float phase = (u - 0.5) * loopLength() / uPitch;
  return pow(abs(sin(phase * 3.1415927)), 0.8);
}

float tubeRadius(float u) {
  // Counted from the middle of the loop, so ridges stay put as the gap moves.
  float phase = (u - 0.5) * loopLength() / uPitch;
  float ridge = floor(phase);
  float height = 0.1 + loudness(ridge) * (0.26 + uRipple * 0.7 * voice(ridge));
  // Close to the gap both ends share the same ridges, so the two cuts match.
  float shared = 0.13 + 0.14 * loudness(floor(abs(phase)) + 0.5);
  height = mix(shared, height, smoothstep(0.12, 0.7, endDistance(u)));
  return T * (0.82 + ridgeShape(u) * height);
}

vec3 ringPoint(float u, float around, float fromCore) {
  float angle = uGap * 0.5 + u * (TAU - uGap);
  float r = tubeRadius(u) * fromCore;
  float reach = R + r * cos(around);
  return vec3(cos(angle) * reach, sin(angle) * reach, r * sin(around));
}

vec3 ringNormal(float u, float around, float cut) {
  if (cut != 0.0) {
    float angle = uGap * 0.5 + u * (TAU - uGap);
    return cut * vec3(-sin(angle), cos(angle), 0.0);
  }
  float du = 0.0004;
  float dv = 0.01;
  vec3 alongLoop = ringPoint(min(u + du, 1.0), around, 1.0) - ringPoint(max(u - du, 0.0), around, 1.0);
  vec3 aroundTube = ringPoint(u, around + dv, 1.0) - ringPoint(u, around - dv, 1.0);
  return normalize(cross(alongLoop, aroundTube));
}
`

export const RING_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uGlow;
varying float vEnd;
varying float vCore;
varying float vValley;
`

/** The cuts glow like hot metal, brightest at the core. On the outside the light
    fades over the last few ridges and lingers in the valleys between them. */
export const RING_EMISSIVE = /* glsl */ `
#include <emissivemap_fragment>
float isCut = step(vCore, 0.9999);
vec3 hot = uColor * (1.0 - 0.3 * vCore * vCore) + vec3(0.0, 0.2, 0.13) * exp(-vCore * vCore * 5.0);
float leak = exp(-vEnd / 0.13) * (0.35 + 0.65 * vValley) + 0.12 * exp(-vEnd / 0.4);
totalEmissiveRadiance += uGlow * mix(uColor * leak, hot, isCut);
// Hot metal gives off its own light rather than reflecting the room.
diffuseColor.rgb *= 1.0 - 0.9 * isCut * uGlow;
`
