// Procedural sky dome: vertical colour gradient, lit layered clouds, stars, a sun or moon with a glow.
// Why: the HDRI backgrounds are 1k photos with no clouds and no colour of their own; the references have deep teal night skies with
// clouds and orange sunsets with haze. The HDRI still lights and reflects (scene.environment); this dome is only what the camera sees.
// Drawn first, no depth write, follows the camera, so fog/DOF treat it as infinitely far. Radiance is linear HDR (the sun disc is > 1 and blooms).
import * as THREE from 'three';

const VERT = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }`;
const FRAG = `
precision highp float; varying vec3 vDir;
uniform vec3 zenith, horizon, ground, cloudLit, cloudShade, sunCol, sunDir, haze; uniform float cover, stars, sunSize, glow, uT, softness, sunIsMoon, hazeAmt, cloudH;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,9.2); a*=0.5; } return s; }
float cloudDen(vec2 p){ float base = fbm(p*0.55 + vec2(uT*0.004,0.0)); float detail = fbm(p*2.1 + vec2(uT*0.01,3.0)); return smoothstep(1.0-cover, 1.0-cover+softness, base*0.8 + detail*0.35); }
void main(){
  vec3 d = normalize(vDir); float up = d.y;
  vec3 col = up > 0.0 ? mix(horizon, zenith, pow(clamp(up,0.0,1.0), 0.55)) : mix(horizon, ground, clamp(-up*4.0,0.0,1.0));
  float sd = max(dot(d, normalize(sunDir)), 0.0);
  // wide glow around the sun/moon, warm halo near the horizon
  col += sunCol * (pow(sd, 6.0)*0.35*glow + pow(sd, 64.0)*0.9*glow);
  col = mix(col, haze, hazeAmt * exp(-max(up,0.0)*6.0));
  // stars: only where the sky is dark and not under clouds
  if (stars > 0.0 && up > 0.02) { vec2 sp = d.xz/(d.y+0.2)*200.0; float s = step(0.9982, h21(floor(sp))) * (0.4 + 0.6*h21(floor(sp)+7.0)); col += vec3(0.85,0.9,1.0) * s * stars * smoothstep(0.02,0.25,up); }
  // clouds on a plane overhead; lit from the sun side by sampling the density a step toward the sun
  if (up > 0.01) {
    vec2 cp = d.xz / (up + 0.18) * cloudH; float den = cloudDen(cp);
    vec2 toSun = normalize(sunDir.xz + 1e-4) * 0.09; float dl = cloudDen(cp + toSun*6.0);
    float lit = clamp(1.0 - (dl - den*0.2)*1.6, 0.0, 1.0);
    vec3 cc = mix(cloudShade, cloudLit, lit); cc += sunCol * pow(sd, 8.0) * 0.5 * (1.0 - den*0.4) * glow;   // silver lining toward the sun
    float fade = smoothstep(0.01, 0.22, up); col = mix(col, cc, den * fade * 0.96);
  }
  // sun / moon disc
  float disc = smoothstep(sunSize, sunSize*0.82, acos(clamp(dot(d, normalize(sunDir)),-1.0,1.0)));
  col += sunCol * disc * (sunIsMoon > 0.5 ? 2.2 : 14.0) * step(0.0, up + 0.02);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const C = h => new THREE.Color(h);
// per mood sky look. glow scales the halo, cover is cloud amount 0..1, cloudH is cloud scale (smaller = bigger clouds)
export const DOMES = {
  night:  { zenith: 0x040b1c, horizon: 0x16384a, ground: 0x050910, cloudLit: 0x335f78, cloudShade: 0x0a1626, sunCol: 0xb8d4ff, haze: 0x1b3d52, cover: 0.52, softness: 0.3, stars: 1.0, sunSize: 0.045, glow: 0.8, moon: true, hazeAmt: 0.45, cloudH: 3.2 },
  horror: { zenith: 0x02060f, horizon: 0x10303f, ground: 0x04070d, cloudLit: 0x2a5068, cloudShade: 0x070f1a, sunCol: 0xa8c4ff, haze: 0x12303f, cover: 0.58, softness: 0.28, stars: 0.8, sunSize: 0.05, glow: 0.7, moon: true, hazeAmt: 0.5, cloudH: 3.0 },
  dusk:   { zenith: 0x1d2b5c, horizon: 0xff7a3d, ground: 0x2a1a22, cloudLit: 0xffa070, cloudShade: 0x4a2f55, sunCol: 0xffb070, haze: 0xff8a50, cover: 0.5, softness: 0.3, stars: 0.1, sunSize: 0.06, glow: 1.4, moon: false, hazeAmt: 0.6, cloudH: 3.4 },
  golden: { zenith: 0x35609e, horizon: 0xffb27a, ground: 0x4a3a2a, cloudLit: 0xffd8b0, cloudShade: 0x8a6a7a, sunCol: 0xffd090, haze: 0xffc090, cover: 0.45, softness: 0.3, stars: 0, sunSize: 0.06, glow: 1.2, moon: false, hazeAmt: 0.4, cloudH: 3.6 },
  day:    { zenith: 0x2a74d0, horizon: 0xbfdcf5, ground: 0x6b7a5a, cloudLit: 0xffffff, cloudShade: 0x9fb3c9, sunCol: 0xfff3d8, haze: 0xd9ecff, cover: 0.46, softness: 0.3, stars: 0, sunSize: 0.045, glow: 0.8, moon: false, hazeAmt: 0.25, cloudH: 3.8 },
};
DOMES.dusk_town = DOMES.dusk; DOMES.nocturne = DOMES.night;
export function makeSky(moodName, mood) {
  const d = DOMES[moodName]; if (!d) return null;
  const el = (mood.el * Math.PI) / 180, dir = new THREE.Vector3(Math.sin(mood.az) * Math.cos(el), Math.sin(el), Math.cos(mood.az) * Math.cos(el));
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: true,
    uniforms: { zenith: { value: C(d.zenith) }, horizon: { value: C(d.horizon) }, ground: { value: C(d.ground) }, cloudLit: { value: C(d.cloudLit) }, cloudShade: { value: C(d.cloudShade) }, sunCol: { value: C(d.sunCol) }, haze: { value: C(d.haze) }, sunDir: { value: dir },
      cover: { value: d.cover }, softness: { value: d.softness }, stars: { value: d.stars }, sunSize: { value: d.sunSize }, glow: { value: d.glow }, uT: { value: 0 }, sunIsMoon: { value: d.moon ? 1 : 0 }, hazeAmt: { value: d.hazeAmt }, cloudH: { value: d.cloudH } } });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m); sky.scale.setScalar(300); sky.renderOrder = -1000; sky.frustumCulled = false; sky.name = 'skydome';
  sky.onBeforeRender = (r, s, camera) => sky.position.copy(camera.position);
  return sky;
}
