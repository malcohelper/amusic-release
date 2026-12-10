// Render a frame of the web demo (js/tui.js) to a static SVG for the README,
// where scripts can't run. Same source as the three.js terminal — no screenshots.
//
//   node docs/tools/terminal-svg.mjs <scene> <seconds> > docs/assets/terminal.svg
import { screen, Player, COLS, ROWS, C } from '../js/tui.js';

const [scene = 3, t = 5.2] = process.argv.slice(2).map(Number);
const lines = screen(Player.at(scene, t), t);

const FS = 14, CW = 8.4, LH = 20;       // 0.6em cells
const PX = 22, TOP = 46, PB = 18;
const W = Math.round(PX * 2 + COLS * CW), H = TOP + ROWS * LH + PB;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const out = [];
const box = [];
lines.forEach((line, r) => {
  const y0 = TOP + r * LH, base = y0 + LH * 0.72;
  let c = 0;
  while (c < line.length) {
    const cell = line[c];
    if (cell.caret) { out.push(`<rect x="${(PX + c * CW).toFixed(1)}" y="${y0 + 3}" width="${CW.toFixed(1)}" height="${LH - 6}" fill="${C.text}" opacity=".85"/>`); c++; continue; }
    if ('─━│╭╮╰╯'.includes(cell.ch)) { box.push([cell.ch, PX + c * CW, y0, cell.fg || C.line]); c++; continue; }
    // group a run of cells with the same style into one <text>
    let e = c + 1;
    const same = (a, b) => a.fg === b.fg && a.bold === b.bold && a.bg === b.bg && a.ul === b.ul && !b.caret && !'─━│╭╮╰╯'.includes(b.ch);
    while (e < line.length && same(cell, line[e])) e++;
    const text = line.slice(c, e).map((x) => x.ch).join('');
    const x = PX + c * CW, w = (e - c) * CW;
    if (cell.bg) out.push(`<rect x="${x.toFixed(1)}" y="${y0 + 2}" width="${w.toFixed(1)}" height="${LH - 4}" rx="2" fill="${cell.bg}"/>`);
    // one <text> per word, pinned to its grid column (viewers collapse spaces)
    for (const m of text.matchAll(/\S+/g)) {
      const wx = x + m.index * CW, ww = [...m[0]].length * CW;
      out.push(`<text x="${wx.toFixed(1)}" y="${base.toFixed(1)}" textLength="${ww.toFixed(1)}" lengthAdjust="spacingAndGlyphs" fill="${cell.fg || C.text}"${cell.bold ? ' font-weight="700"' : ''}>${esc(m[0])}</text>`);
    }
    if (cell.ul && text.trim()) out.push(`<line x1="${x.toFixed(1)}" x2="${(x + w).toFixed(1)}" y1="${base + 3}" y2="${base + 3}" stroke="${cell.fg || C.text}"/>`);
    c = e;
  }
});

// box-drawing as strokes so lines join cleanly whatever font the viewer has
const paths = box.map(([ch, x, y0, col]) => {
  const mx = x + CW / 2, my = y0 + LH / 2, x1 = x + CW, y1 = y0 + LH, R = 4;
  const d = {
    '─': `M${x} ${my}H${x1}`, '━': `M${x} ${my}H${x1}`, '│': `M${mx} ${y0}V${y1}`,
    '╭': `M${x1} ${my}H${mx + R}Q${mx} ${my} ${mx} ${my + R}V${y1}`,
    '╮': `M${x} ${my}H${mx - R}Q${mx} ${my} ${mx} ${my + R}V${y1}`,
    '╰': `M${mx} ${y0}V${my - R}Q${mx} ${my} ${mx + R} ${my}H${x1}`,
    '╯': `M${mx} ${y0}V${my - R}Q${mx} ${my} ${mx - R} ${my}H${x}`,
  }[ch];
  return `<path d="${d}" stroke="${col}" stroke-width="${ch === '━' ? 3 : 1.2}" fill="none"/>`;
});

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <title>amusic — giao diện trong Terminal</title>
  <defs>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.red}"/><stop offset=".35" stop-color="${C.orange}"/>
      <stop offset=".7" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/>
    </linearGradient>
  </defs>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="#0B0B0E" stroke="url(#edge)" stroke-width="1.5"/>
  <path d="M1.5 34H${W - 1.5}" stroke="#ffffff14"/>
  <circle cx="20" cy="17" r="6" fill="#FF5F57"/><circle cx="40" cy="17" r="6" fill="#FEBC2E"/><circle cx="60" cy="17" r="6" fill="#28C840"/>
  <text x="${W / 2}" y="21.5" text-anchor="middle" fill="${C.dim}" font-family="-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12.5">amusic — zsh — ${COLS}×${ROWS}</text>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace" font-size="${FS}" xml:space="preserve">
    ${out.join('\n    ')}
  </g>
  <g stroke-linecap="round">
    ${paths.join('\n    ')}
  </g>
</svg>
`);
