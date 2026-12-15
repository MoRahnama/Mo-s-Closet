// Outfit rules. Pure functions, no DOM, so they can be tested with node --test.
import { ITEMS, SLOTS, LOOKS, OCCASIONS } from './data.js';

const ids = (slot) => Object.keys(ITEMS).filter((k) => ITEMS[k].slot === slot);

export function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

// Every possible combination, before any rules.
export function* allOutfits() {
  for (const jacket of ids('jacket'))
    for (const top of ids('top'))
      for (const under of [null, ...ids('under')])
        for (const pants of ids('pants'))
          for (const shoes of ids('shoes'))
            for (const watch of ids('watch'))
              yield { jacket, top, under, pants, shoes, watch };
}

// Hard rules. Returns the reasons an outfit doesn't work (empty = fine).
export function problems(o, ctx = {}) {
  const J = ITEMS[o.jacket], T = ITEMS[o.top], U = o.under && ITEMS[o.under];
  const P = ITEMS[o.pants], S = ITEMS[o.shoes], W = ITEMS[o.watch];
  const out = [];
  const add = (m) => out.push(m);

  // Layering
  if (U) {
    if (U.same === o.top) add(`You picked the ${T.name.toLowerCase()} as both the top and the shirt underneath.`);
    else if (T.kind !== 'sweater') add(`A shirt underneath only works with a sweater on top, and the ${T.name.toLowerCase()} isn't a sweater.`);
    else if (!U.over.includes(o.top)) add(`The ${U.name.toLowerCase()} doesn't suit the ${T.name} as a collar layer.`);
  }

  // Shoes and pants
  if (o.shoes === 'clarks' && P.black) add('Tan Clarks with black pants clash. Black pants need black shoes.');
  if (P.dress && S.casual) add(`Dress pants with the ${S.name.toLowerCase()} look mismatched.`);
  if (o.shoes === 'dress' && !P.dress) add('Black dress shoes need dress pants, not jeans.');

  // Jacket and pants
  if (o.jacket === 'camel' && o.pants === 'bp') add('Black dress pants are too formal for the suede bomber.');
  if (o.jacket === 'puffer' && P.dress) add('The puffer is too casual for dress pants.');

  // Colour
  if (o.top === 'tan' && o.pants === 'lj') add('Tan sweater with light jeans looks washed out. Wear dark pants.');
  if (J.denim && (T.denim || (U && U.same === 'dshirt'))) add('Denim jacket over a denim shirt in the same dark wash needs more contrast.');

  // Watch strap follows shoe leather
  if (W.strap === 'brown' && S.leather === 'black') add('A brown leather watch strap clashes with black leather shoes. Match leather to leather.');
  if (W.strap === 'blue' && S.leather) add('The blue Fossil strap is for casual outfits, not leather shoes.');
  if (o.watch === 'gb' && o.shoes === 'dress') add('The black silicone Garmin strap is too sporty for dress shoes.');

  // Weather
  if (ctx.weather === 'snow') {
    const changeAtVenue = o.shoes === 'dress' && ['interview', 'smart'].includes(ctx.occasion);
    if (!S.snow && !changeAtVenue) add(`${S.name} won't survive snow and slush. Wear the Aldo or beige winter boots.`);
    if (!J.wet) add(`The ${J.name.toLowerCase()} isn't made for snow.`);
  }
  if (ctx.weather === 'cold' && J.warmth < 2) add(`The ${J.name.toLowerCase()} isn't warm enough for winter.`);

  // Occasion
  if (ctx.occasion === 'everyday' && (P.dress || o.shoes === 'dress')) add('Dress pants and dress shoes are too formal for everyday.');
  if (ctx.occasion === 'interview') {
    if (o.jacket !== 'coat') add('For an interview, wear the black overcoat.');
    if (!P.dress) add('For an interview, wear dress pants.');
    if (o.shoes !== 'dress') add('For an interview, wear the black dress shoes.');
    if (o.top !== 'white' && o.under !== 'u_white') add('For an interview, wear the white shirt.');
  }
  return out;
}

const same = (a, b) => SLOTS.every((s) => (a[s] ?? null) === (b[s] ?? null));
export const lookFor = (o) => LOOKS.find((l) => same(l.o, o));

// Soft rules. Higher is better. Reasons explain the score to the user.
export function score(o, ctx = {}) {
  const J = ITEMS[o.jacket], T = ITEMS[o.top], P = ITEMS[o.pants], S = ITEMS[o.shoes], W = ITEMS[o.watch];
  let s = 0;
  const why = [], warn = [];

  const look = lookFor(o);
  if (look) { s += 12; why.push(`From your plan: ${look.name}`); }

  // Balance: something dark to anchor the outfit, never everything pale
  const L = { j: lum(J.hex), t: lum(T.hex), p: lum(P.hex), s: lum(S.hex) };
  if (L.p < 0.06 || L.s < 0.06) { s += 6; why.push('Dark pants or shoes anchor the outfit'); }
  if (L.j > 0.2 && L.t > 0.2 && L.p > 0.2) { s -= 15; warn.push('Lots of pale colours together'); }

  // Formality should be consistent across pieces and fit the occasion
  const fs = [J.f, T.f, P.f, S.f];
  const spread = Math.max(...fs) - Math.min(...fs);
  if (spread > 1.2) s -= 8 * (spread - 1.2);
  const avg = fs.reduce((a, b) => a + b, 0) / fs.length;
  const target = (OCCASIONS[ctx.occasion] || OCCASIONS.everyday).target;
  s -= 6 * Math.abs(avg - target);

  // Colour pairings backed by menswear guides
  if (o.jacket === 'camel' && o.top === 'green') { s += 5; why.push('Olive and camel are a classic pair'); }
  if (o.top === 'red' && (P.black || o.pants === 'lj')) { s += 4; why.push('Red stands out against black or denim'); }
  if (o.jacket === 'coat') { s += 2; why.push('A black overcoat goes with everything'); }
  if (o.top === 'dshirt' && o.pants === 'lj') { s += 3; why.push('Dark shirt, light jeans: denim with contrast'); }
  if (o.under) { s += 2; why.push('Collar out adds warmth and a sharper frame'); }

  // Watch
  if (W.strap === 'brown' && S.leather === 'brown') { s += 6; why.push('Watch strap matches the shoes'); }
  if (W.strap === 'metal') { s += 3; why.push('Steel watch works with anything'); }
  if (W.strap === 'rubber' && avg > 2.2) s -= 5;
  if (W.strap === 'brown' && o.jacket === 'camel' && !S.leather) s += 2;

  // Weather and comfort
  if (ctx.weather === 'mild' && o.jacket === 'puffer') s -= 10;
  if (ctx.weather === 'mild' && o.jacket === 'denimj') { s += 4; why.push('Good weather for the denim jacket'); }
  if (ctx.weather === 'snow' && o.shoes === 'dress') warn.push('Walk there in the Aldo boots and change into the dress shoes');
  if (ctx.weather === 'cold' && o.jacket === 'camel' && !S.snow) warn.push('Check for slush before wearing suede');
  if (S.uncomfortable) {
    warn.push('Tan Clarks: only for sit-down events, not much walking');
    if (ctx.occasion !== 'smart') s -= 20;
  }
  if (o.jacket === 'denimj' && ctx.weather === 'mild' && o.top !== 'hoodie') warn.push('Add the hoodie underneath on cool days');
  if (o.jacket === 'camel' && S.leather === 'black' && W.strap === 'brown') s -= 5;

  return { score: Math.round(s * 10) / 10, why, warn };
}

const diff = (a, b) => SLOTS.filter((s) => (a[s] ?? null) !== (b[s] ?? null)).length;

// locked: { slot: itemId } the user picked. Returns ranked, varied outfits.
export function suggest(locked = {}, ctx = {}, n = 6) {
  const fits = (o) => Object.entries(locked).every(([slot, id]) => (o[slot] ?? null) === id);
  const ranked = [];
  const blockers = new Map();
  let seen = 0;
  for (const o of allOutfits()) {
    if (!fits(o)) continue;
    seen++;
    const p = problems(o, ctx);
    if (p.length) {
      for (const r of p) blockers.set(r, (blockers.get(r) || 0) + 1);
      continue;
    }
    ranked.push({ o, ...score(o, ctx) });
  }
  ranked.sort((a, b) => b.score - a.score);
  const picked = [];
  for (const r of ranked) {
    if (picked.every((p) => diff(p.o, r.o) >= 2)) picked.push(r);
    if (picked.length === n) break;
  }
  // When nothing fits, explain why: first the reasons that apply to every
  // combination with the locked pieces, otherwise the most common ones.
  let blocked = [];
  if (!picked.length) {
    const sorted = [...blockers.entries()].sort((a, b) => b[1] - a[1]);
    const always = sorted.filter(([, c]) => c === seen).map(([r]) => r);
    blocked = (always.length ? always : sorted.slice(0, 3).map(([r]) => r)).slice(0, 3);
  }
  return { outfits: picked, blocked, total: ranked.length };
}
