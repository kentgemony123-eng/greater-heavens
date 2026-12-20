// Small icons, drawn in SVG, for things that have no painting yet.
const star = (x, y, r, n = 7, k = .42) => 'M' + Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * k : r;
  return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
}).join('L') + 'Z';

const GLYPH = {
  slash: '<path d="M14 74Q60 64 88 12Q70 70 22 86Z" fill="#d4f5ff"/><path d="M30 40Q54 34 66 10Q60 42 34 50Z" fill="#8fd8ee"/>',
  shield: `<path d="M50 8L86 20V50Q82 78 50 94Q18 78 14 50V20Z" fill="#dcb76e"/><path d="M50 18L77 27V50Q74 71 50 83Z" fill="#6f1629"/><path d="M50 18L23 27V50Q26 71 50 83Z" fill="#96203a"/><path d="${star(50, 48, 18)}" fill="#d4f5ff"/>`,
  clock: '<circle cx="50" cy="50" r="38" fill="#143646" stroke="#dcb76e" stroke-width="6"/><path d="M50 50V22M50 50L70 60" stroke="#d4f5ff" stroke-width="6" stroke-linecap="round"/><path d="M50 12V20M50 80V88M12 50H20M80 50H88" stroke="#dcb76e" stroke-width="4"/>',
  stars: `<path d="M92 4L58 62L42 46Z" fill="#8fd8ee" opacity=".7"/><path d="M70 0L34 60L24 48Z" fill="#8fd8ee" opacity=".4"/><path d="${star(44, 62, 30)}" fill="#e6faff"/>`,
  lances: [22, 50, 78].map((x, i) => `<path d="M${x} ${6 + i % 2 * 8}L${x + 9} 50L${x} ${88 + i % 2 * 6}L${x - 9} 50Z" fill="${i % 2 ? '#e6faff' : '#8fd8ee'}"/>`).join(''),
  steel: '<path d="M18 88L70 22L88 8L82 30L28 94Z" fill="#dfe6ec"/><path d="M28 94L82 30L88 8L50 56Z" fill="#8795a3"/><path d="M14 64L42 92" stroke="#dcb76e" stroke-width="8"/><path d="M60 60L76 66L66 72L80 84" fill="none" stroke="#ffd98a" stroke-width="4"/>',
  heal: '<path d="M50 92Q8 60 18 30Q34 8 50 32Q66 8 82 30Q92 60 50 92Z" fill="#7fcf9d"/><path d="M50 92Q92 60 82 30Q66 8 50 32Z" fill="#4c9a6d"/><path d="M50 40V70M35 55H65" stroke="#f4fff8" stroke-width="8" stroke-linecap="round"/>',
  needle: '<g stroke="#eef3f7" stroke-width="5" stroke-linecap="round"><path d="M12 80L84 30M20 94L92 48M8 62L72 16"/></g><circle cx="84" cy="30" r="5" fill="#8fd8ee"/><circle cx="92" cy="48" r="5" fill="#8fd8ee"/><circle cx="72" cy="16" r="5" fill="#8fd8ee"/>',
  fire: '<path d="M50 4Q88 44 78 70Q70 96 48 96Q20 94 20 66Q22 44 36 34Q36 48 44 50Q56 30 50 4Z" fill="#ff7a35"/><path d="M50 46Q68 64 62 80Q56 92 46 90Q32 88 36 70Q44 66 50 46Z" fill="#ffd98a"/>'
};
const glyph = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${GLYPH[k]}</svg>`;
const bottle = (c, d) => `<path d="M40 14H60V36Q84 48 82 70Q78 94 50 94Q22 94 18 70Q16 48 40 36Z" fill="#fff3" stroke="#dcb76e" stroke-width="4"/><path d="M22 62H78Q80 90 50 90Q20 90 22 62Z" fill="${c}"/><path d="M50 62H78Q80 90 50 90Z" fill="${d}"/><path d="M38 4H62V18H38Z" fill="#dcb76e"/>`;
const blade = (a, b) => `<g transform="rotate(40 50 50)"><path d="M44 62V10L50 0L56 10V62Z" fill="${a}"/><path d="M50 0L56 10V62H50Z" fill="${b}"/><path d="M28 60H72V68H28Z" fill="#dcb76e"/><path d="M46 68H54V92H46Z" fill="#6f1629"/><circle cx="50" cy="95" r="6" fill="#dcb76e"/></g>`;
const ICON = {
  elixir: bottle('#e2566f', '#a82b48'), starwater: bottle('#a6e8fa', '#4fb2d4'), phial: bottle('#ffab55', '#e0602a'),
  rust: blade('#b98b70', '#855b46'), dawnfall: blade('#e6faff', '#7fd0ea'),
  signet: '<circle cx="50" cy="62" r="28" fill="none" stroke="#dcb76e" stroke-width="10"/><path d="M28 20L50 8L72 20L66 42H34Z" fill="#8fd8ee" stroke="#dcb76e" stroke-width="4"/>',
  oathshield: GLYPH.shield, halberd: '<path d="M20 92L72 24" stroke="#7a4a32" stroke-width="7"/><path d="M62 10Q96 14 90 48Q76 36 64 46L54 34Q68 24 62 10Z" fill="#cfd8e0"/><path d="M84 4L78 24L70 18Z" fill="#8795a3"/>',
  grimoire: '<path d="M18 14H74Q84 14 84 24V88H28Q18 88 18 78Z" fill="#efe8e2"/><path d="M18 14H32V88H28Q18 88 18 78Z" fill="#7ea888"/><path d="M58 32Q74 50 58 70Q42 50 58 32Z" fill="#b9cfc2" stroke="#dcb76e" stroke-width="3"/>',
  moonstaff: `<path d="M50 44V98" stroke="#e8dfd2" stroke-width="8"/><path d="M70 12A26 26 0 1 1 30 12A20 20 0 1 0 70 12Z" fill="#f3f4ea"/><path d="${star(50, 20, 10)}" fill="#8fd8ee"/>`,
  cinders: '<path d="M16 88Q20 40 50 10Q46 54 28 92Z" fill="#524a50"/><path d="M50 10Q46 54 28 92L24 90Q40 50 50 10Z" fill="#ff9a4d"/><path d="M84 88Q80 40 54 12Q56 54 72 92Z" fill="#3a3236"/><path d="M54 12Q56 54 72 92L76 90Q60 50 54 12Z" fill="#ff9a4d"/>',
  ashmaker: '<path d="M44 68Q32 52 46 40Q58 28 46 4Q72 24 62 44Q52 56 60 68Z" fill="#2a2226" stroke="#ff8a45" stroke-width="4"/><path d="M32 66H70V74H32ZM46 74H56V96H46Z" fill="#dcb76e"/>',
  forge: '<path d="M10 40H70Q88 40 92 26V52Q80 64 62 64V76H74V90H30V76H42V64Q18 62 10 40Z" fill="#aeb9c4"/><path d="M52 40H70Q88 40 92 26V52Q80 64 62 64V76H74V90H52Z" fill="#74818e"/>',
  infirmary: GLYPH.heal, walls: '<path d="M8 90V30H22V42H36V30H50V42H64V30H78V42H92V90Z" fill="#a88f95"/><path d="M50 42H64V30H78V42H92V90H50Z" fill="#7d646c"/><path d="M38 90V72Q50 56 62 72V90Z" fill="#2a0817"/>',
  observatory: `<path d="M14 92V58H86V92Z" fill="#8c7a96"/><path d="M14 58A36 36 0 0 1 86 58Z" fill="#dcb76e"/><path d="M46 58L78 12L88 20L62 58Z" fill="#2a1638"/><path d="${star(24, 18, 12)}" fill="#8fd8ee"/>`
};
const icon = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${ICON[k]}</svg>`;
