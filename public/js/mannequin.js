// The mannequin: an inline SVG figure wearing the outfit, layer by layer.
// Pure function (no DOM) so it can be tested with node --test.
import { ITEMS } from './data.js';

const BODY = '#e4dbcd';      // dress-form beige
const EDGE = 'rgba(0,0,0,.18)';
const W = 240;               // viewBox width; the right side mirrors the left

// Darken (amt < 0) or lighten (amt > 0) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const fill = (id) => (ITEMS[id].pattern || id === 'u_ging' ? 'url(#mq-ging)' : ITEMS[id].hex);
const path = (d, f, extra = '') => `<path d="${d}" fill="${f}" stroke="${EDGE}" stroke-width="1" stroke-linejoin="round"${extra}/>`;
const line = (d, c, w = 1.5, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
// Draw a left-side shape and its mirror on the right.
const both = (svg) => `${svg}<g transform="translate(${W},0) scale(-1,1)">${svg}</g>`;

// Base figure, drawn first and covered by clothes.
const ARM = 'M82,98 Q70,104 68,130 L58,270 L74,272 L88,150 Z';
const body = () => [
  both(path(ARM, BODY)),
  path('M80,96 Q120,86 160,96 L154,232 L86,232 Z', BODY),
  path('M86,226 L154,226 L158,418 L126,418 L120,268 L114,418 L82,418 Z', BODY),
  `<path d="M111,66 L111,94 L129,94 L129,66 Z" fill="${BODY}"/>`,
  `<ellipse cx="120" cy="48" rx="21" ry="26" fill="${BODY}" stroke="${EDGE}"/>`,
].join('');
const hands = () => both(`<ellipse cx="65" cy="283" rx="8.5" ry="13" fill="${BODY}" stroke="${EDGE}"/>`);
const feet = () => both(path('M82,416 L116,416 L117,432 Q117,442 106,442 L80,442 Q71,442 73,435 Q75,428 82,425 Z', BODY));

function pants(id) {
  const P = ITEMS[id], c = P.hex;
  let s = path('M84,222 L156,222 L160,420 L125,420 L120,266 L115,420 L80,420 Z', c);
  s += line('M85,232 L155,232', shade(c, -0.3), 1);
  if (P.dress) {
    s += line('M101,236 L99,418 M139,236 L141,418', shade(c, 0.12), 1); // creases
  } else {
    const stitch = P.denim ? '#d8a64a' : shade(c, 0.25);
    s += line('M120,234 L120,258 Q118,262 113,262', stitch, 1, ' stroke-dasharray="2 2"'); // fly
    s += both(line('M87,236 Q98,244 104,233', stitch, 1, ' stroke-dasharray="2 2"'));  // pocket
  }
  return s;
}

function shoes(id) {
  const S = ITEMS[id], c = S.hex;
  const low = 'M80,418 L116,418 L117,432 Q117,442 106,442 L79,442 Q70,442 72,435 Q74,428 80,426 Z';
  const boot = 'M82,390 L117,390 L117,432 Q117,442 106,442 L79,442 Q70,442 72,435 Q76,428 82,424 Z';
  let one;
  if (id === 'dress') {
    one = path(low, c) + line('M84,429 Q96,425 110,428', shade(c, 0.35), 1.2);
  } else if (id === 'clarks') {
    one = path(low, c) + line('M82,430 Q98,424 114,430', shade(c, -0.3), 1, ' stroke-dasharray="2 2"');
  } else {
    one = path(boot, c)
      + line('M92,400 L106,400 M92,408 L106,408 M92,416 L106,416', shade(c, S.casual ? -0.25 : 0.3), 1.2)
      + (S.casual ? path('M80,388 L119,388 L119,396 L80,396 Z', shade(c, 0.4)) : '')
      + `<path d="M72,438 Q90,444 117,440" fill="none" stroke="${shade(c, -0.4)}" stroke-width="3"/>`;
  }
  return both(one);
}

// A shirt or sweater body. hem: how low it sits; cuff: where the sleeve ends.
function topShape(id, { hem, cuff }) {
  const T = ITEMS[id], c = fill(id), dark = shade(T.hex, -0.25);
  const sleeve = T.short
    ? 'M80,96 Q66,102 66,130 L62,172 L87,176 L90,150 Z'           // ends above the elbow
    : `M80,96 Q66,102 66,130 L56,${cuff} L74,${cuff + 2} L90,150 Z`;
  const neck = T.kind === 'shirt' || T.slot === 'under' ? 'L106,84 L120,98 L134,84' : 'L106,88 Q120,102 134,88';
  let s = both(path(sleeve, c));
  s += path(`M78,94 ${neck} L162,94 L157,${hem} L83,${hem} Z`, c);
  if (T.kind === 'sweater') {
    s += line('M106,89 Q120,103 134,89', dark, 4);                                   // ribbed crewneck
    s += path(`M84,${hem - 9} L156,${hem - 9} L157,${hem} L83,${hem} Z`, dark);       // ribbed hem
    s += both(line(`M57,${cuff - 7} L74,${cuff - 5}`, dark, 4));                      // cuffs
  } else if (T.kind === 'hoodie') {
    s += path('M98,96 Q92,76 120,76 Q148,76 142,96 Q120,108 98,96 Z', dark);         // hood
    s += line('M113,100 L112,132 M127,100 L128,130', shade(T.hex, 0.6), 1.5);       // drawstrings
    s += path(`M96,${hem - 46} L144,${hem - 46} L151,${hem - 12} L89,${hem - 12} Z`, 'none'); // pocket
    s += path(`M84,${hem - 8} L156,${hem - 8} L157,${hem} L83,${hem} Z`, dark);
  } else if (T.kind === 'shirt') {
    s += both(path('M106,82 L120,99 L101,106 L99,90 Z', c));                          // collar
    s += line(`M120,100 L120,${hem}`, dark, 1);                                       // placket
    if (T.short) s += both(line('M62,170 L87,174', dark, 2));                         // sleeve hem
    for (let y = 118; y < hem - 6; y += 24) s += `<circle cx="123" cy="${y}" r="1.6" fill="${dark}"/>`;
  }
  return s;
}

function jacket(id) {
  const J = ITEMS[id], c = J.hex, dark = shade(c, -0.3), light = shade(c, 0.18);
  const hem = { coat: 330, puffer: 244, camel: 242, denimj: 236 }[id] ?? 240;
  const edge = id === 'puffer' ? 114 : 110;     // how far the open front reaches in
  const flare = id === 'coat' ? 74 : 80;
  const sleeve = 'M76,94 Q61,100 61,130 L52,260 L76,264 L92,150 Z';
  const panel = `M74,92 Q88,86 106,86 L${edge},${hem} L${flare},${hem} Z`;
  let s = both(path(sleeve, c) + path(panel, c));

  if (id === 'coat') {
    s += both(path('M106,86 L94,136 L104,140 L110,160 L112,150 L109,92 Z', shade(c, 0.12))); // lapels
    s += both(`<circle cx="104" cy="${200}" r="2.4" fill="${light}"/><circle cx="104" cy="${250}" r="2.4" fill="${light}"/>`);
    s += both(line('M84,232 L100,232', light, 1.2));                                   // pocket flaps
  } else if (id === 'puffer') {
    for (let y = 112; y < hem; y += 22) s += both(line(`M76,${y} L${edge - 1},${y + 2}`, dark, 1.2));
    for (let y = 120; y < 260; y += 26) s += both(line(`M70,${y - 10} L88,${y}`, dark, 1.2));
    s += path('M102,72 L138,72 L140,98 L100,98 Z', c);                                // stand collar
    s += both(line(`M${edge},96 L${edge},${hem}`, shade(c, 0.35), 1.2));             // zipper
  } else if (id === 'camel') {
    s += both(path(`M80,${hem - 10} L${edge},${hem - 10} L${edge},${hem} L80,${hem} Z`, dark)); // rib waistband
    s += both(line('M54,252 L76,256', dark, 5));                                       // rib cuffs
    s += path('M100,84 Q120,96 140,84 L138,92 Q120,104 102,92 Z', dark);             // rib collar
  } else if (id === 'denimj') {
    s += both(path('M86,124 L104,124 L104,136 L86,136 Z', light));                    // chest flaps
    s += both(line('M95,140 L95,210', shade(c, 0.3), 1, ' stroke-dasharray="2 2"'));  // seams
    s += both(line(`M80,${hem - 12} L${edge},${hem - 12}`, '#d8a64a', 1, ' stroke-dasharray="2 2"'));
    s += both(path('M106,84 L94,110 L104,112 L110,96 Z', light));                      // collar points
  }
  return s;
}

function watch(id) {
  const Wt = ITEMS[id];
  const caseC = Wt.strap === 'metal' ? '#c9cdd2' : Wt.strap === 'rubber' ? '#2a2c30' : '#b9bcc0';
  return `<g>
    <rect x="165" y="261" width="18" height="10" rx="2.5" fill="${Wt.hex}" stroke="${EDGE}"/>
    <circle cx="174" cy="266" r="7" fill="${caseC}" stroke="${EDGE}"/>
    <circle cx="174" cy="266" r="5" fill="${Wt.dial}"/>
  </g>`;
}

// o: { jacket, top, under, pants, shoes, watch }, any of them may be missing.
export function mannequin(o = {}, label = 'Outfit on a mannequin') {
  const has = (slot) => o[slot] && ITEMS[o[slot]]?.slot === slot;
  const coat = o.jacket === 'coat';
  const parts = [body()];
  if (has('pants')) parts.push(pants(o.pants));
  parts.push(has('shoes') ? shoes(o.shoes) : feet());
  if (has('under')) parts.push(topShape(o.under, { hem: 244, cuff: 266 }));
  if (has('top')) parts.push(topShape(o.top, { hem: ITEMS[o.top].kind === 'shirt' ? 232 : 238, cuff: 262 }));
  if (has('jacket') && !coat) parts.push(jacket(o.jacket));
  if (coat) parts.push(jacket('coat'));
  parts.push(hands());
  if (has('watch')) parts.push(watch(o.watch));
  const esc = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return `<svg class="mq" viewBox="0 0 ${W} 452" role="img" aria-label="${esc}" xmlns="http://www.w3.org/2000/svg">
  <defs><pattern id="mq-ging" width="8" height="8" patternUnits="userSpaceOnUse">
    <rect width="8" height="8" fill="#f3efe9"/><rect width="4" height="8" fill="#b3242b" opacity=".45"/><rect width="8" height="4" fill="#1f2a44" opacity=".4"/>
  </pattern></defs>
  <ellipse cx="120" cy="444" rx="62" ry="6" fill="rgba(0,0,0,.08)"/>
  ${parts.join('\n  ')}
</svg>`;
}
