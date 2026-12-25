import { clamp, ease, mix } from './util.ts';

// Makes the still model picture live: blinking, small head movements, breathing and a smile. Her own picture is bent
// on the graphics chip, nothing is downloaded. All places are in pixels of model-*.webp (1001 x 1379); the four sarees share them.
const W = 1001, H = 1379;

const VERT = `#version 300 es
in vec2 a; out vec2 p; void main() { p = vec2(a.x * .5 + .5, .5 - a.y * .5) * vec2(${W}., ${H}.); gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform sampler2D pic;
uniform float soft, tilt, yaw, nod, breath, smile, shut, swing;
// soft: how much smaller than the picture the canvas is
vec4 at(vec2 q) { return textureLod(pic, q / vec2(${W}., ${H}.), soft); }
float hump(vec2 q, vec2 c, vec2 s) { vec2 d = (q - c) / s; return exp(-.5 * dot(d, d)); }
// a curve through three points
float arc(float x, vec2 a, vec2 b, vec2 c) {
  return a.y * (x - b.x) * (x - c.x) / ((a.x - b.x) * (a.x - c.x)) + b.y * (x - a.x) * (x - c.x) / ((b.x - a.x) * (b.x - c.x)) + c.y * (x - a.x) * (x - b.x) / ((c.x - a.x) * (c.x - b.x));
}
// The upper lid comes down over the eye: skin in the tone found under the same eye, then the lash line, then the lashes.
// Three points each for the fold above the lid (f), the edge of the open lid (u) and the lower lid (l). way: outer side, -1 left, 1 right.
void lid(inout vec3 col, vec2 q, vec2 f0, vec2 f1, vec2 f2, vec2 u0, vec2 u1, vec2 u2, vec2 l0, vec2 l1, vec2 l2, float way) {
  if (shut < .01 || q.x < u0.x - 2. || q.x > u2.x + 2. || q.y < 262. || q.y > 330.) return;
  float fold = arc(q.x, f0, f1, f2), open = arc(q.x, u0, u1, u2), low = arc(q.x, l0, l1, l2), edge = mix(open, low - .6, shut);
  float n = clamp((q.x - u0.x) / (u2.x - u0.x), 0., 1.), out1 = way > 0. ? n : 1. - n, side = smoothstep(0., .09, n) * smoothstep(0., .09, 1. - n), on = smoothstep(0., .14, shut);
  float v = clamp((q.y - fold) / max(edge - fold, 1.), 0., 1.);
  vec3 skin = textureLod(pic, vec2(q.x, 334. + (q.y - 292.) * .15) / vec2(${W}., ${H}.), 2.5).rgb * vec3(.80, .675, .61);
  skin *= (.60 + .40 * smoothstep(0., .45, v)) * (1. + .13 * exp(-pow((v - .58) / .2, 2.) - pow((n - .5) / .26, 2.))) * (1. - .28 * smoothstep(.7, 1., v)) * (1. - .42 * smoothstep(.5, 1., out1)) * (1. - .14 * smoothstep(.6, 1., 1. - out1));
  col = mix(col, skin, smoothstep(fold - .6, fold + 2.4, q.y) * (1. - smoothstep(edge - .8, edge + .6, q.y)) * side * smoothstep(0., .26, 1. - out1) * on);
  float d = q.y - edge, thick = 1.5 + 1.3 * sin(n * 3.14);
  vec3 dark = vec3(.085, .045, .04);
  col = mix(col, dark, smoothstep(-thick - 1.2, -thick + .6, d) * (1. - smoothstep(.1, 1.3, d)) * side * on * .93);
  float len = (4.5 + 4.5 * out1) * sqrt(max(side, 0.)), x = q.x - way * d * (.15 + .75 * out1);
  float hair = pow(.5 + .5 * cos(x * 2.05 + sin(x * .7) * .9), 2.2);
  col = mix(col, dark, step(0., d) * clamp(1. - d / max(len, .1), 0., 1.) * hair * smoothstep(.35, .95, shut) * .8);
}
void main() {
  vec2 q = p, c = vec2(445., 0.);
  // breathing: chest, shoulders and head rise together and the shoulders widen a hair; the hands stay
  float up = 1. - smoothstep(930., 1230., q.y);
  q.y += breath * up; q.x -= sign(q.x - 445.) * breath * .5 * smoothstep(150., 330., abs(q.x - 445.)) * smoothstep(560., 700., q.y) * up;
  if (q.y < 660.) {
    // the head turns on the neck; the bend fades out softly down the neck, and the shoulders stay
    float w = (1. - smoothstep(470., 640., q.y)) * (1. - smoothstep(105., 190., abs(q.x - 445.)) * smoothstep(515., 560., q.y));
    vec2 r = q - vec2(445., 590.);
    q -= w * vec2(-tilt * r.y - .5 * tilt * tilt * r.x, tilt * r.x - .5 * tilt * tilt * r.y);
    float deep = hump(q, vec2(443., 372.), vec2(82., 105.)) + .3 * hump(q, vec2(443., 376.), vec2(17., 26.));
    q -= vec2(yaw * (deep + .25 * w), nod * (deep * .8 + .45 * w));
    // earrings and forehead pendant hang straight while the head tilts, and swing a little after it
    float ear = (1. - smoothstep(25., 40., abs(q.x - 311.))) + (1. - smoothstep(25., 40., abs(q.x - 588.)));
    q.x -= ear * swing * max(q.y - 370., 0.) * (1. - smoothstep(506., 535., q.y));
    q.x -= .55 * swing * max(q.y - 120., 0.) * (1. - smoothstep(20., 36., abs(q.x - 441.))) * (1. - smoothstep(212., 232., q.y));
    // smile: corners out and up, cheeks and lower lids up
    vec2 m = vec2(0.); float lit = 0.;
    m += vec2(-6.5, -7.5) * hump(q, vec2(392., 424.), vec2(17., 13.)) + vec2(6.5, -7.5) * hump(q, vec2(498., 421.), vec2(17., 13.));
    m += vec2(0., 1.6) * hump(q, vec2(443., 446.), vec2(24., 10.)) + vec2(0., 1.2) * hump(q, vec2(443., 414.), vec2(22., 7.));
    m += vec2(-1., -4.) * hump(q, vec2(384., 384.), vec2(22., 20.)) + vec2(1., -4.) * hump(q, vec2(505., 382.), vec2(22., 20.));
    m += vec2(0., -2.6) * (hump(q, vec2(380., 311.), vec2(19., 6.)) + hump(q, vec2(507., 309.), vec2(19., 6.)));
    lit += -.14 * (hump(q, vec2(384., 419.), vec2(4., 6.)) + hump(q, vec2(506., 416.), vec2(4., 6.)));
    lit += .05 * (hump(q, vec2(384., 378.), vec2(15., 11.)) + hump(q, vec2(505., 376.), vec2(15., 11.))) - .05 * hump(q, vec2(443., 461.), vec2(20., 4.));
    q -= m * smile;
    // the brows come down a touch with the lids
    q.y -= shut * .9 * (hump(q, vec2(378., 266.), vec2(26., 8.)) + hump(q, vec2(512., 264.), vec2(26., 8.)));
    o = at(q); o.rgb *= 1. + lit * smile;
    lid(o.rgb, q, vec2(350., 291.), vec2(381., 276.5), vec2(412., 303.), vec2(352., 297.), vec2(379., 284.), vec2(413., 306.), vec2(352., 298.), vec2(381., 308.5), vec2(413., 307.), -1.);
    lid(o.rgb, q, vec2(475., 302.), vec2(508., 275.5), vec2(538., 287.), vec2(474.5, 306.), vec2(512., 284.), vec2(537., 295.), vec2(474.5, 307.), vec2(505., 306.), vec2(537., 296.), 1.);
    return;
  }
  o = at(q);
}`;

const NAMES = ['tilt', 'yaw', 'nod', 'breath', 'smile', 'shut', 'swing'] as const;
export type Pose = Record<typeof NAMES[number], number>;
export type Portrait = { readonly lost: boolean; draw: (pose: Pose, sharp?: number) => void };

// A drawing of one picture on a canvas. draw(pose) bends it; without WebGL 2 it is null and the still picture stays.
export async function portrait(canvas: HTMLCanvasElement, img: HTMLImageElement): Promise<Portrait | null> {
  await img.decode();
  const map = await createImageBitmap(img, { premultiplyAlpha: 'premultiply' });
  const g = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' }); if (!g) return null;
  const s = g.createProgram();
  ([[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const).forEach(([k, text]) => { const x = g.createShader(k)!; g.shaderSource(x, text); g.compileShader(x); g.attachShader(s, x); });
  g.linkProgram(s); if (!g.getProgramParameter(s, g.LINK_STATUS)) return null;
  g.useProgram(s);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(s, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, map); g.generateMipmap(g.TEXTURE_2D); map.close();
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const u = Object.fromEntries(NAMES.map((n) => [n, g.getUniformLocation(s, n)])), soft = g.getUniformLocation(s, 'soft');
  return {
    get lost() { return g.isContextLost(); },
    // sharp: 1, or less on a slow phone
    draw(pose, sharp = 1) {
      const h = Math.min(H, Math.round(canvas.offsetHeight * Math.min(devicePixelRatio || 1, 2) * sharp)) || H;
      if (canvas.height !== h) { canvas.height = h; canvas.width = Math.round(h * W / H); }
      g.viewport(0, 0, canvas.width, canvas.height); NAMES.forEach((n) => g.uniform1f(u[n], pose[n] || 0)); g.uniform1f(soft, Math.max(0, Math.log2(H / canvas.height) - .5)); g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}

// How she moves: one life for all four sarees, so a change of look does not start it again. next(t) gives the pose at t ms.
export function life() {
  let blink = 0, twice = false, last = 0, hang = 0, speed = 0;
  const lids = (d: number) => (d < 0 ? 0 : d < 80 ? ease(d / 80) : d < 115 ? 1 : d < 290 ? 1 - ease((d - 115) / 175) : 0);
  return function next(t: number): Omit<Pose, 'smile'> {
    if (!last || t - last > 1000) { blink = t + 1200; twice = false; } // she has just come into view
    const s = t / 1000, dt = Math.min(.05, (t - last) / 1000); last = t;
    if (t > blink + 290) { twice = !twice && Math.random() < .16; blink = t + (twice ? 90 : 2900 + Math.random() * 3000); }
    const tilt = .023 * (.75 * Math.sin(s * .62) + .45 * Math.sin(s * .37 + 1.3)), shut = lids(t - blink);
    // the earrings: a pendulum that wants to hang straight down
    const want = tilt; speed += ((want - hang) * 38 - speed * 2.2) * dt; hang += speed * dt;
    return {
      tilt, shut, swing: clamp(hang, -.05, .05),
      yaw: 4.6 * Math.sin(s * .47 + .6) + 1.7 * Math.sin(s * .9),
      nod: 2.3 * Math.sin(s * .53 + 2) + .9 * Math.sin(s * 1.1) + shut * .5,
      breath: 2.6 * (.5 - .5 * Math.cos(s * 1.55)),
    };
  };
}

// The smile grows a second after she comes to the middle, then breathes between a smaller and a fuller one. t: ms since then.
export const smileAt = (t: number) => ease(clamp((t - 800) / 1100, 0, 1)) * mix(1.05, .7, .5 - .5 * Math.cos(Math.max(0, t - 3500) / 2100));
