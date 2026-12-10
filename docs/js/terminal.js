// terminal.js — draws the amusic TUI (tui.js) into a canvas every frame and
// shows it as a floating glass window in a three.js scene.
import * as THREE from 'three';
import { screen, Player, COLS, ROWS, C, gradAt } from './tui.js';

const TEX_W = 2048;
const PAD_X = 44, BAR_H = 86, PAD_B = 40;
const CW = (TEX_W - PAD_X * 2) / COLS;          // cell width
const FS = CW / 0.6;                             // JetBrains Mono advance = 0.6em
const LH = Math.round(FS * 1.42);                // line height
const TEX_H = Math.ceil(BAR_H + ROWS * LH + PAD_B);
const MONO = '"JetBrains Mono", "SF Mono", Menlo, monospace';

export function drawTerminal(ctx, lines, T, title) {
  ctx.fillStyle = '#0B0B0E';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  // title bar
  const g = ctx.createLinearGradient(0, 0, 0, BAR_H);
  g.addColorStop(0, '#1d1d21'); g.addColorStop(1, '#141417');
  ctx.fillStyle = g; ctx.fillRect(0, 0, TEX_W, BAR_H);
  ctx.fillStyle = '#26262b'; ctx.fillRect(0, BAR_H - 2, TEX_W, 2);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => {
    ctx.beginPath(); ctx.arc(52 + i * 44, BAR_H / 2, 13, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
  });
  ctx.font = `500 ${Math.round(FS * 0.78)}px ${MONO}`;
  ctx.fillStyle = C.dim; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, TEX_W / 2, BAR_H / 2 + 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

  const blink = Math.floor(T * 1.8) % 2 === 0;
  let font = '';
  lines.forEach((line, row) => {
    const y0 = BAR_H + 18 + row * LH;
    const base = y0 + LH * 0.72;
    line.forEach((c, col) => {
      const x = PAD_X + col * CW;
      if (c.bg) { ctx.fillStyle = c.bg; ctx.fillRect(x, y0 + LH * 0.1, CW + 0.6, LH * 0.8); }
      if (c.caret) {
        if (blink) { ctx.fillStyle = C.text; ctx.fillRect(x + 1, y0 + LH * 0.12, CW * 0.16, LH * 0.76); }
        return;
      }
      if (c.ch === ' ') return;
      const f = `${c.bold ? 700 : 400} ${FS}px ${MONO}`;
      if (f !== font) { ctx.font = f; font = f; }
      ctx.fillStyle = c.fg || C.text;
      // box-drawing glyphs: stretch slightly so lines join without gaps
      if ('─━│╭╮╰╯'.includes(c.ch)) drawBox(ctx, c.ch, x, y0, c.fg);
      else ctx.fillText(c.ch, x, base);
      if (c.ul) { ctx.fillRect(x, base + FS * 0.16, CW + 0.6, 3); }
    });
  });
}

// Box-drawing characters drawn as strokes: crisper than font glyphs at any size.
function drawBox(ctx, ch, x, y0, color) {
  const cx = x + CW / 2, cy = y0 + LH / 2, r = CW / 2;
  ctx.strokeStyle = color; ctx.lineWidth = ch === '━' ? 6 : 2.6; ctx.lineCap = 'butt';
  ctx.beginPath();
  switch (ch) {
    case '─': case '━': ctx.moveTo(x, cy); ctx.lineTo(x + CW + 0.5, cy); break;
    case '│': ctx.moveTo(cx, y0); ctx.lineTo(cx, y0 + LH + 0.5); break;
    case '╭': ctx.moveTo(x + CW + 0.5, cy); ctx.arcTo(cx, cy, cx, cy + r, r); ctx.lineTo(cx, y0 + LH + 0.5); break;
    case '╮': ctx.moveTo(x, cy); ctx.arcTo(cx, cy, cx, cy + r, r); ctx.lineTo(cx, y0 + LH + 0.5); break;
    case '╰': ctx.moveTo(cx, y0); ctx.arcTo(cx, cy, cx + r, cy, r); ctx.lineTo(x + CW + 0.5, cy); break;
    case '╯': ctx.moveTo(cx, y0); ctx.arcTo(cx, cy, cx - r, cy, r); ctx.lineTo(x, cy); break;
  }
  ctx.stroke();
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAG_SCREEN = /* glsl */ `
  uniform sampler2D map; uniform vec2 uSize; uniform float uTime; uniform float uFlash;
  varying vec2 vUv;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  vec3 brand(float t) {
    vec3 a = vec3(0.98,0.18,0.28), b = vec3(1.0,0.54,0.24), c = vec3(0.24,0.86,1.0), d = vec3(0.36,0.42,1.0);
    t = clamp(t, 0.0, 1.0) * 3.0;
    return t < 1.0 ? mix(a,b,t) : t < 2.0 ? mix(b,c,t-1.0) : mix(c,d,t-2.0);
  }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = rbox(p, uSize * 0.5, 0.035);
    float px = fwidth(d);
    float alpha = 1.0 - smoothstep(-px, px, d);
    vec3 col = texture2D(map, vUv).rgb;
    // glass glare sweeping diagonally + soft top sheen
    float sweep = smoothstep(0.08, 0.0, abs(vUv.x + vUv.y * 0.6 - mod(uTime * 0.12, 3.0) + 0.5));
    col += sweep * 0.035 + smoothstep(0.75, 1.0, vUv.y) * 0.025;
    col += uFlash * 0.08;
    // gradient hairline border
    float ang = atan(p.y, p.x) / 6.2832 + 0.5;
    float edge = smoothstep(2.5 * px, 0.0, abs(d + 1.2 * px));
    col = mix(col, brand(fract(ang + uTime * 0.04)), edge * 0.85);
    gl_FragColor = vec4(col, alpha);
  }`;

const FRAG_GLOW = /* glsl */ `
  uniform float uTime; uniform float uAmp; varying vec2 vUv;
  vec3 brand(float t) {
    vec3 a = vec3(0.98,0.18,0.28), b = vec3(1.0,0.54,0.24), c = vec3(0.24,0.86,1.0), d = vec3(0.36,0.42,1.0);
    t = clamp(t, 0.0, 1.0) * 3.0;
    return t < 1.0 ? mix(a,b,t) : t < 2.0 ? mix(b,c,t-1.0) : mix(c,d,t-2.0);
  }
  void main() {
    vec2 p = vUv - 0.5; p.x *= 1.2;
    float r = length(p), a = atan(p.y, p.x);
    float t = 0.5 - 0.5 * cos(a + uTime * 0.25);
    float ring = exp(-pow((r - 0.33) / 0.09, 2.0));
    float halo = exp(-pow(r / 0.36, 2.0)) * 0.35;
    vec3 col = brand(t) * (ring * 0.9 + halo) * uAmp;
    // fade to nothing well inside the quad, so the canvas edge never cuts the glow
    vec2 e = min(vUv, 1.0 - vUv);
    col *= smoothstep(0.0, 0.22, e.x) * smoothstep(0.0, 0.22, e.y);
    gl_FragColor = vec4(col, 1.0);
  }`;

export function mountTerminal(host, { onKey } = {}) {
  const cvs = document.createElement('canvas');
  cvs.width = TEX_W; cvs.height = TEX_H;
  const ctx = cvs.getContext('2d');
  const player = new Player(onKey);
  const aspect = TEX_W / TEX_H;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    renderer = null;
  }

  const api = { setScene: (i) => { if (player.i !== i) { player.set(i); flash = 1; } }, player };
  let flash = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!renderer) { // no WebGL: show the drawn canvas itself
    cvs.className = 'term-fallback';
    host.appendChild(cvs);
    let last = performance.now();
    const loop = (now) => {
      player.advance(Math.min(0.1, (now - last) / 1000)); last = now;
      drawTerminal(ctx, screen(player.st, now / 1000), now / 1000, 'amusic — zsh — 96×26');
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return api;
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  const tex = new THREE.CanvasTexture(cvs);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const group = new THREE.Group();
  scene.add(group);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(aspect * 1.3, 1.7),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_GLOW, uniforms: { uTime: { value: 0 }, uAmp: { value: 0.9 } },
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  glow.position.z = -0.35;
  group.add(glow);

  const screenMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG_SCREEN, transparent: true,
    uniforms: { map: { value: tex }, uSize: { value: new THREE.Vector2(aspect, 1) }, uTime: { value: 0 }, uFlash: { value: 0 } },
  });
  const term = new THREE.Mesh(new THREE.PlaneGeometry(aspect, 1), screenMat);
  group.add(term);

  // pointer tilt
  const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    tgt.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tgt.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  host.addEventListener('pointerleave', () => { tgt.x = 0; tgt.y = 0; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const needH = Math.max(1, aspect / camera.aspect) * 1.1;
    camera.position.z = needH / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(host);

  let last = performance.now(), acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const T = now / 1000;
    player.advance(dt);
    acc += dt;
    if (acc > 1 / 30) { // the TUI only needs ~30 fps
      acc = 0;
      drawTerminal(ctx, screen(player.st, T), T, 'amusic — zsh — 96×26');
      tex.needsUpdate = true;
    }
    const k = reduce ? 1 : 1 - Math.pow(0.002, dt);
    cur.x += (tgt.x - cur.x) * k; cur.y += (tgt.y - cur.y) * k;
    const idle = reduce ? 0 : Math.sin(T * 0.5) * 0.02;
    group.rotation.y = -0.16 + cur.x * 0.14 + idle;
    group.rotation.x = 0.05 + cur.y * 0.08;
    group.position.y = reduce ? 0 : Math.sin(T * 0.8) * 0.012;
    flash *= Math.pow(0.02, dt);
    screenMat.uniforms.uTime.value = T;
    screenMat.uniforms.uFlash.value = flash;
    glow.material.uniforms.uTime.value = T;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
  return api;
}
