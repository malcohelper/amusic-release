// tui.js — rebuilds amusic's terminal UI (cmd/amusic/view.go) as coloured
// character cells, so the page can draw it live (three.js texture) and the
// README can get a vector SVG of the same screens. No DOM, no screenshots.

export const COLS = 96;
export const ROWS = 26;
const W = COLS - 2; // 1-col gutter each side, like the app

export const C = {
  red: '#FA2D48', orange: '#FF8A3D', cyan: '#3DDCFF', blue: '#5B6CFF',
  text: '#F5F5F7', sub: '#A1A1A6', dim: '#6E6E73', line: '#2C2C2E',
  panel: '#1C1C1E', green: '#30D158', yellow: '#FFD60A',
};

const STOPS = [C.red, C.orange, C.cyan, C.blue].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));

export function gradAt(t) {
  t = Math.max(0, Math.min(1, t));
  const seg = t * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(seg));
  const f = seg - i;
  const [a, b] = [STOPS[i], STOPS[i + 1]];
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ── cells ──────────────────────────────────────────────────────────────
// A line is an array of cells {ch, fg, bold, bg, ul, caret}.
const chars = (s) => Array.from(s.normalize('NFC'));
const S = (s, fg = C.text, o = {}) => chars(s).map((ch) => ({ ch, fg, ...o }));
const B = (s, fg = C.text) => S(s, fg, { bold: true });
const D = (s) => S(s, C.dim);
const Sub = (s) => S(s, C.sub);
const G = (s, span = 1, bold = true) => {
  const cs = chars(s);
  return cs.map((ch, i) => ({ ch, bold, fg: gradAt(cs.length > 1 ? (i / (cs.length - 1)) * span : 0) }));
};
const sp = (n) => S(' '.repeat(Math.max(0, n)));
const cat = (...xs) => xs.flat();
const fit = (l, w) => (l.length > w ? l.slice(0, w - 1).concat(D('…')) : l);
const pad = (l, w) => (l.length >= w ? l.slice(0, w) : l.concat(sp(w - l.length)));
const spread = (l, r, w) => (l.length + r.length >= w ? fit(cat(l, sp(1), r), w) : cat(l, sp(w - l.length - r.length), r));
const join = (parts, sep) => parts.flatMap((p, i) => (i ? [...sep, ...p] : p));

const SPIN = ['◐', '◓', '◑', '◒'];
const spin = (T) => S(SPIN[Math.floor(T * 8) % 4], C.red);

function badge(label) {
  const m = {
    'Hi-Res': [C.orange, '#000', true], Lossless: [C.red, '#fff', true],
    Atmos: [C.cyan, '#000', true], E: [C.dim, '#000', false],
  }[label] || [C.line, C.sub, false];
  return S(` ${label} `, m[1], { bg: m[0], bold: m[2] });
}
const badges = (ls) => join(ls.map(badge), sp(1));

function box(lines, w, border, padX = 1) {
  const bc = (s) => S(s, border);
  const inner = w - 2 - padX * 2;
  return [
    cat(bc('╭' + '─'.repeat(w - 2) + '╮')),
    ...lines.map((l) => cat(bc('│'), sp(padX), pad(fit(l, inner), inner), sp(padX), bc('│'))),
    cat(bc('╰' + '─'.repeat(w - 2) + '╯')),
  ];
}
const panel = (title, body, w = W) => box([G(title, 0.6), [], ...body], w, C.line);
const k = (key, desc) => cat(B(key, C.sub), sp(1), D(desc));

// ── fixed chrome ───────────────────────────────────────────────────────
function header(st) {
  const left = cat(G('◉', 1), sp(1), B('amusic'), D('  ·  Apple Music downloader'));
  let right = cat(S('●', C.green), sp(1), Sub('sẵn sàng · vn'));
  if (st.flac !== false) right = cat(right, D('  ·  → FLAC'));
  return [spread(left, right, W)];
}

function tabs(kind) {
  const labels = ['Bài hát', 'Album', 'Nghệ sĩ'];
  let top = [], under = [];
  labels.forEach((l, i) => {
    const cell = `  ${l}  `;
    const n = chars(cell).length;
    top = cat(top, i === kind ? B(cell) : D(cell));
    under = cat(under, i === kind ? G('━'.repeat(n), 1) : S('─'.repeat(n), C.line));
  });
  return [spread(top, D('tab ⇄'), W), cat(under, S('─'.repeat(W - under.length), C.line))];
}

function input(st, T) {
  const focus = st.focus !== 'queue' && !st.overlay;
  const text = st.query || '';
  let body;
  if (!text) body = cat(G('›', 1), sp(1), focus ? [{ ch: ' ', caret: true }] : [], D('Tìm bài hát, album, nghệ sĩ… hoặc dán link Apple Music'));
  else {
    const typed = S(text, C.text, st.composing ? { ul: true } : {});
    body = cat(G('›', 1), sp(1), typed, focus ? [{ ch: ' ', caret: true }] : []);
  }
  if (st.searching) body = spread(body, spin(T), W - 4);
  return box([body], W, focus ? C.red : C.line);
}

function footer(st) {
  const toast = st.toast ? S(st.toast.text, st.toast.err ? C.red : C.green) : [];
  return [fit(toast, W), fit(join(st.help || [], D(' · ')), W)];
}

// ── bodies ─────────────────────────────────────────────────────────────
function welcome() {
  const tip = (a, b) => cat(sp(2), B(a, C.sub), sp(2), Sub(b));
  const lines = [
    cat(G('✻', 0), sp(1), B('Chào mừng đến với amusic!')), [],
    tip('gõ', 'để tìm ngay — kết quả có sẵn nhãn chất lượng'),
    cat(sp(6), badges(['Hi-Res', 'Lossless', 'Atmos', 'E'])),
    tip('enter', 'chọn bài / mở album để chọn từng bài / xem album của nghệ sĩ'),
    tip('dán link', 'album, bài hát, playlist, nghệ sĩ… rồi enter'),
    tip('ctrl+t', 'xem hàng đợi — vẫn tìm & thêm bài trong lúc đang tải'),
  ];
  return box(lines, Math.min(W, 78), C.red, 2);
}

function resultRow(it, selected, box) {
  const cur = selected ? G('❯ ', 0) : sp(2);
  const name = selected ? B(it.name) : S(it.name);
  let sub, right = badges(it.badges || []);
  if (it.kind === 'song') {
    sub = it.artist + (it.album ? ' — ' + it.album : '');
    right = cat(right, sp(1), D(it.dur.padStart(5)));
  } else {
    sub = `${it.artist} · ${it.year} · ${it.tracks} bài`;
  }
  return spread(cat(cur, box, name, sp(2), D(sub)), right, W);
}

function results(st) {
  const v = st.view;
  const picked = st.picked || {};
  const n = Object.values(picked).filter(Boolean).length;
  let title = Sub(v.title);
  if (n) title = cat(title, D('  ·  '), S(`đã chọn ${n}`, C.red));
  const boxes = st.listNav || n > 0;
  const rows = v.items.map((it, i) => {
    const bx = !boxes ? [] : picked[i] ? cat(S('●', C.red), sp(1)) : cat(D('○'), sp(1));
    return resultRow(it, i === st.cursor, bx);
  });
  return [title, [], ...rows];
}

function quality(st, T) {
  const o = st.q;
  const lines = [cat(B(o.title), D(' · ' + o.subtitle)), []];
  const opts = [
    { label: st.flac ? 'Lossless (ALAC → FLAC)' : 'Lossless (ALAC)', desc: '24-bit/96kHz · Hi-Res', col: C.orange },
    { label: 'Dolby Atmos', desc: 'có bản Atmos', col: C.cyan },
    { label: 'AAC', desc: '256 kbps', col: C.sub },
  ];
  opts.forEach((op, i) => {
    const sel = i === (o.cursor || 0);
    const desc = st.probing ? cat(spin(T), D(' đang kiểm tra…')) : S(op.desc, op.col);
    lines.push(cat(sel ? G('❯ ', 0) : sp(2), D(`${i + 1}.`), sp(1), (sel ? B : S)(op.label.padEnd(24)), sp(2), desc));
  });
  const fl = st.flac
    ? cat(S('FLAC (.flac)', C.green), D('  ·  bấm f → ALAC (.m4a)'))
    : cat(S('ALAC (.m4a)'), D('  ·  bấm f → FLAC'));
  lines.push([], cat(B('f', C.sub), sp(1), Sub('Lưu bản Lossless dạng: '), fl));
  lines.push([], D('↑↓ chọn · enter thêm vào hàng đợi · f đổi FLAC/ALAC · esc huỷ'));
  return panel('Chọn chất lượng', lines);
}

function bar(pct, w) {
  const f = Math.round(Math.max(0, Math.min(1, pct)) * w);
  return Array.from({ length: w }, (_, i) => ({ ch: '━', fg: i < f ? gradAt(i / (w - 1)) : C.line }));
}

function queue(st, T) {
  const jobs = st.jobs;
  const cnt = (s) => jobs.filter((j) => j.state === s).length;
  const stats = [];
  if (cnt('run')) stats.push(S(`${cnt('run')} đang tải`, C.orange));
  if (cnt('wait')) stats.push(Sub(`${cnt('wait')} chờ`));
  if (cnt('done')) stats.push(S(`${cnt('done')} xong`, C.green));
  const focus = st.focus === 'queue';
  const title = cat(G(focus ? ' Hàng đợi ● ' : ' Hàng đợi ', 0.5), D('· '), join(stats, D(' · ')), sp(1));
  const out = [cat(S('──', C.line), title, S('─'.repeat(Math.max(0, W - title.length - 2)), C.line))];
  jobs.forEach((j, i) => {
    const cur = focus && i === st.sel ? G('❯ ', 0) : sp(2);
    const sub = D(' · ' + j.artist);
    const ql = D(j.q);
    if (j.state === 'run') {
      out.push(spread(cat(cur, spin(T), sp(1), B(j.title), sub), ql, W));
      const detail = `${j.seen}/${j.total} · ${j.cur} · ${j.stage}`;
      out.push(fit(cat(sp(4), bar(j.pct, 32), sp(1), B(`${String(Math.round(j.pct * 100)).padStart(3)}%`), sp(2), D(detail)), W));
    } else if (j.state === 'wait') {
      out.push(spread(cat(cur, D('◌ '), S(j.title), sub), cat(D('chờ'), sp(2), ql), W));
    } else {
      out.push(spread(cat(cur, S('✓ ', C.green), S(j.title), sub), cat(D(j.info), sp(2), ql), W));
    }
  });
  return out;
}

// ── screen ─────────────────────────────────────────────────────────────
export function screen(st, T) {
  const top = [...header(st), ...tabs(st.kind || 0), ...input(st, T), []];
  const foot = footer(st);
  const q = st.jobs && st.jobs.length ? [[], ...queue(st, T)] : [];
  const bodyH = Math.max(3, ROWS - top.length - foot.length - q.length);
  let body;
  if (st.overlay === 'quality') body = quality(st, T);
  else if (st.searching) body = [cat(spin(T), D(' đang tìm…'))];
  else if (st.view) body = results(st);
  else body = welcome();
  body = body.slice(0, bodyH);
  while (body.length < bodyH) body.push([]);
  return [...top, ...body, ...q, ...foot].map((l) => cat(sp(1), pad(l, W), sp(1)));
}

// ── demo data ──────────────────────────────────────────────────────────
const SONGS = [
  { kind: 'song', name: 'Khói', artist: 'Lam Phong', album: 'Mùa Mưa', dur: '3:52', badges: ['Hi-Res', 'Lossless'] },
  { kind: 'song', name: 'Khói Chiều', artist: 'Hà Vy', album: 'Phố Cũ', dur: '4:10', badges: ['Lossless'] },
  { kind: 'song', name: 'Khói Sương', artist: 'Lam Phong', album: 'Phố Đêm', dur: '3:31', badges: ['Atmos', 'Lossless'] },
  { kind: 'song', name: 'Như Khói', artist: 'The Night Owls', album: 'Lowlight', dur: '2:58', badges: ['Lossless'] },
  { kind: 'song', name: 'Khói Thuốc Đêm', artist: 'Minh Khang', album: 'Đêm Trắng', dur: '4:44', badges: ['Lossless', 'E'] },
  { kind: 'song', name: 'Khói Lam', artist: 'Hà Vy', album: 'Khói Lam (Single)', dur: '3:17', badges: ['Hi-Res', 'Lossless'] },
];
const ALBUMS = [
  { kind: 'album', name: 'Mùa Mưa', artist: 'Lam Phong', year: 2024, tracks: 12, badges: ['Hi-Res', 'Lossless'] },
  { kind: 'album', name: 'Phố Đêm', artist: 'Lam Phong', year: 2022, tracks: 10, badges: ['Atmos', 'Lossless'] },
  { kind: 'album', name: 'Bản Mộc (Live)', artist: 'Lam Phong', year: 2021, tracks: 8, badges: ['Lossless'] },
  { kind: 'album', name: 'Gió Bấc', artist: 'Lam Phong', year: 2019, tracks: 11, badges: ['Lossless'] },
  { kind: 'album', name: 'Khói', artist: 'Lam Phong', year: 2018, tracks: 1, badges: ['Hi-Res', 'Lossless'] },
];
const ALBUM_VIEW = { title: 'Lam Phong · 5 album', items: ALBUMS };
const TRACKS = ['Mưa Đầu Mùa', 'Hiên Nhà', 'Gió Qua Phố', 'Khói', 'Chậm Lại', 'Ô Cửa', 'Ngõ Nhỏ', 'Lá Vàng', 'Đêm Dài', 'Tạnh', 'Nắng Mới', 'Về'];

const HELP_DEFAULT = [k('enter', 'chọn'), k('↓', 'rồi space để chọn nhiều'), k('tab', 'loại'), k('ctrl+t', 'hàng đợi'), k('ctrl+s', 'nơi lưu'), k('ctrl+c', 'thoát')];
const HELP_NAV = [k('space', 'chọn'), k('ctrl+a', 'chọn tất cả'), k('enter', 'mở'), k('ctrl+d', 'tải cả album'), k('↑↓', 'di chuyển'), D('gõ chữ để tìm tiếp')];
const helpPicked = (n) => [k('enter', `tải ${n} mục đã chọn`), k('space', 'chọn/bỏ'), k('ctrl+a', 'tất cả'), k('esc', 'bỏ chọn'), k('↑↓', 'di chuyển')];
const HELP_Q = [k('↑↓', 'chọn'), k('enter', 'tải'), k('f', 'FLAC/ALAC'), k('esc', 'huỷ')];
const HELP_QUEUE = [k('↑↓', 'chọn'), k('x', 'huỷ/xoá'), k('r', 'thử lại'), k('o', 'mở file'), k('c', 'dọn mục xong'), k('esc', 'về tìm kiếm')];

const toast = (st, text, t, err = false) => { st.toast = { text, err, at: t }; };
const fadeToast = (st, t) => { if (st.toast && t - st.toast.at > 2.6) st.toast = null; };

// Each scene: dur (s), init() → state, events [[t, keyLabel|null, fn(state, t)]],
// tick(state, t) for continuous changes. The engine replays them in order.
export const SCENES = [
  {
    id: 'search', dur: 9.5,
    init: () => ({ kind: 0, query: '', help: [k('enter', 'chọn'), k('tab', 'loại'), k('ctrl+t', 'hàng đợi'), k('ctrl+l', 'đăng nhập'), k('ctrl+c', 'thoát')] }),
    events: [
      [0.9, 'K', (s) => { s.query = 'K'; s.composing = true; }],
      [1.15, 'h', (s) => { s.query = 'Kh'; }],
      [1.4, 'o', (s) => { s.query = 'Kho'; }],
      [1.65, 'i', (s) => { s.query = 'Khoi'; }],
      [1.95, 's', (s) => { s.query = 'Khói'; }],
      [2.3, null, (s) => { s.composing = false; s.searching = true; }],
      [2.9, null, (s) => { s.searching = false; s.view = { title: 'Bài hát · 6 kết quả', items: SONGS }; s.cursor = 0; s.help = HELP_DEFAULT; }],
      [4.4, '↓', (s) => { s.cursor = 1; }],
      [5.0, '↓', (s) => { s.cursor = 2; }],
      [5.6, '↓', (s) => { s.cursor = 3; }],
      [6.6, '↑', (s) => { s.cursor = 2; }],
      [7.2, '↑', (s) => { s.cursor = 1; }],
      [7.8, '↑', (s) => { s.cursor = 0; }],
    ],
  },
  {
    id: 'pick', dur: 9,
    init: () => ({ kind: 2, query: 'Lam Phong', view: ALBUM_VIEW, cursor: 0, listNav: true, picked: {}, help: HELP_NAV }),
    events: [
      [1.0, 'space', (s) => { s.picked[0] = true; s.cursor = 1; }],
      [1.8, 'space', (s) => { s.picked[1] = true; s.cursor = 2; }],
      [2.5, '↓', (s) => { s.cursor = 3; }],
      [3.2, 'space', (s) => { s.picked[3] = true; s.cursor = 4; }],
      [5.4, 'ctrl+a', (s) => { ALBUMS.forEach((_, i) => (s.picked[i] = true)); }],
    ],
    tick: (s) => {
      const n = Object.values(s.picked).filter(Boolean).length;
      s.help = n ? helpPicked(n) : HELP_NAV;
    },
  },
  {
    id: 'quality', dur: 9.5,
    init: () => ({ kind: 2, query: 'Lam Phong', view: ALBUM_VIEW, cursor: 0, overlay: 'quality', flac: true, probing: true,
      q: { title: 'Mùa Mưa', subtitle: 'Lam Phong · 12 bài', cursor: 0 }, help: HELP_Q }),
    events: [
      [1.0, null, (s) => { s.probing = false; }],
      [3.0, 'f', (s, t) => { s.flac = false; toast(s, 'Bản Lossless sẽ lưu dạng ALAC (.m4a)', t); }],
      [5.6, 'f', (s, t) => { s.flac = true; toast(s, 'Bản Lossless sẽ lưu dạng FLAC (.flac)', t); }],
      [7.6, 'enter', (s, t) => {
        s.overlay = null; s.help = HELP_DEFAULT;
        s.jobs = [{ state: 'run', title: 'Mùa Mưa', artist: 'Lam Phong', q: '24-bit/96kHz FLAC', pct: 0.02, seen: 1, total: 12, cur: TRACKS[0], stage: 'đang tải' }];
        toast(s, 'Đã thêm: Mùa Mưa — 24-bit/96kHz FLAC', t);
      }],
    ],
    tick: fadeToast,
  },
  {
    id: 'queue', dur: 12,
    init: () => ({ kind: 2, query: 'Lam Phong', view: ALBUM_VIEW, cursor: 0, help: HELP_DEFAULT, focus: 'search', sel: 1, jobs: [] }),
    events: [
      [3.4, 'ctrl+t', (s) => { s.focus = 'queue'; s.sel = 1; s.help = HELP_QUEUE; }],
      [4.4, '↓', (s) => { s.sel = 2; }],
      [5.2, '↓', (s) => { s.sel = 3; }],
      [6.2, '↑', (s) => { s.sel = 2; }],
      [9.6, 'esc', (s) => { s.focus = 'search'; s.help = HELP_DEFAULT; }],
    ],
    tick: (s, t) => {
      const run = (title, n, t0, len, q) => {
        const p = (t - t0) / len;
        if (p <= 0) return { state: 'wait', title, artist: 'Lam Phong', q };
        if (p >= 1) return { state: 'done', title, artist: 'Lam Phong', q, info: `${n} bài · ${n === 12 ? '1m12s' : '58s'}` };
        const seen = Math.min(n, 1 + Math.floor(p * n));
        return { state: 'run', title, artist: 'Lam Phong', q, pct: p, seen, total: n, cur: TRACKS[(seen - 1) % TRACKS.length], stage: p > 0.93 ? 'chuyển FLAC' : 'đang tải' };
      };
      s.jobs = [
        { state: 'done', title: 'Khói', artist: 'Lam Phong', q: '24-bit/48kHz FLAC', info: '1 bài · 9s' },
        run('Mùa Mưa', 12, -0.6, 7, '24-bit/96kHz FLAC'),
        run('Phố Đêm', 10, 6.4, 6.5, '16-bit/44.1kHz FLAC'),
        run('Gió Bấc', 11, 99, 1, '24-bit/48kHz FLAC'),
      ];
    },
  },
];

// Scene player: advances a scene's state to time t (restarting when t loops).
export class Player {
  constructor(onKey) { this.onKey = onKey; this.set(0); }
  set(i) { this.i = i; this.reset(); }
  reset() { this.st = SCENES[this.i].init(); this.next = 0; this.t = 0; }
  advance(dt) {
    const sc = SCENES[this.i];
    this.t += dt;
    if (this.t > sc.dur) this.reset();
    while (this.next < sc.events.length && sc.events[this.next][0] <= this.t) {
      const [, key, fn] = sc.events[this.next++];
      fn(this.st, this.t);
      if (key && this.onKey) this.onKey(key);
    }
    if (sc.tick) sc.tick(this.st, this.t);
  }
  // Fast-forward helper (SVG export): state of scene i at time t.
  static at(i, t) {
    const p = new Player(null);
    p.set(i);
    for (let x = 0; x < t; x += 1 / 30) p.advance(1 / 30);
    return p.st;
  }
}
