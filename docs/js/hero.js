// hero.js — the glowing ring field behind the hero (one full-screen shader).
import * as THREE from 'three';

const FRAG = /* glsl */ `
  uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uScroll;
  varying vec2 vUv;

  vec3 brand(float t) {
    vec3 a = vec3(0.98,0.18,0.28), b = vec3(1.0,0.54,0.24), c = vec3(0.24,0.86,1.0), d = vec3(0.36,0.42,1.0);
    t = clamp(t, 0.0, 1.0) * 3.0;
    return t < 1.0 ? mix(a,b,t) : t < 2.0 ? mix(b,c,t-1.0) : mix(c,d,t-2.0);
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  // blurred, streaky light rings; the three radii give a slight chromatic split
  vec3 rings(vec2 p) {
    float r = length(p), a = atan(p.y, p.x);
    vec2 u = p / max(r, 1e-4); // unit circle: noise sampled here has no seam where atan wraps
    vec3 rr = vec3(r + 0.006, r, r - 0.006);
    vec3 col = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float n = fbm(u * 1.6 + vec2(fi * 3.1, uTime * 0.07 + fi));
      float R = 0.36 + fi * 0.075 + 0.05 * sin(a * 2.0 + uTime * 0.21 + fi * 1.7) + 0.07 * (n - 0.5) + uScroll * (0.25 + fi * 0.05);
      float w = 0.0025 + 0.004 * fi + 0.02 * smoothstep(0.4, 1.0, n);
      vec3 d = abs(rr - R);
      vec3 glow = w / (d + w * 0.6);
      glow = glow * glow * 0.12 + exp(-d * d / (w * w * 18.0)) * 0.55;
      // each ring is bright on part of its sweep, like a motion-blurred light trail
      float arc = smoothstep(-0.2, 0.9, sin(a + fi * 2.2 + uTime * (0.09 + 0.03 * fi)));
      float streak = 0.55 + 0.45 * noise(u * 7.0 + vec2(fi * 7.0 + uTime * 0.25, fi * 3.0));
      float t = 0.5 - 0.5 * cos(a - 0.5 + 0.25 * sin(uTime * 0.13) + fi * 0.12);
      col += brand(t) * glow * arc * streak * (0.75 - fi * 0.06);
    }
    return col;
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    p += uMouse * 0.025;
    p *= 1.0 + uScroll * 0.15;
    vec3 col = rings(p);
    col = 1.0 - exp(-col * 1.25);                 // soft tone-map so highlights bloom instead of clip
    col *= smoothstep(0.05, 0.42, length(p));     // keep the centre dark for the wordmark
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.025; // film grain
    col *= 1.0 - uScroll * 0.85;
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }`;

export function mountHero(host) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' }); }
  catch { host.classList.add('no-gl'); return null; }
  const scale = Math.min(devicePixelRatio, 2) * 0.6; // soft glow: render low-res, let CSS upscale
  renderer.setPixelRatio(scale);
  host.appendChild(renderer.domElement);

  const uniforms = {
    uRes: { value: new THREE.Vector2() }, uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2() }, uScroll: { value: 0 },
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: FRAG, uniforms,
  }));
  const scene = new THREE.Scene(); scene.add(mesh);
  const cam = new THREE.Camera();

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w * scale, h * scale);
  };
  new ResizeObserver(resize).observe(host); resize();

  const m = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { m.x = e.clientX / innerWidth - 0.5; m.y = 0.5 - e.clientY / innerHeight; });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now();
  const api = { scroll: 0 };
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) return;
    const T = (now - t0) / 1000;
    uniforms.uTime.value = reduce ? 12 + T * 0.1 : 12 + T;
    uniforms.uMouse.value.x += (m.x - uniforms.uMouse.value.x) * 0.04;
    uniforms.uMouse.value.y += (m.y - uniforms.uMouse.value.y) * 0.04;
    uniforms.uScroll.value += (api.scroll - uniforms.uScroll.value) * 0.15;
    renderer.render(scene, cam);
  })(t0);
  return api;
}
