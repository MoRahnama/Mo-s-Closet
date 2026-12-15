// Outfit rules. Pure functions, no DOM, so they can be tested with node --test.
// Every message carries src: a key into SOURCES (sources.js) with the research behind it.
import { ITEMS, SLOTS, LOOKS, OCCASIONS, OPTIONAL } from './data.js';

const ids = (slot) => Object.keys(ITEMS).filter((k) => ITEMS[k].slot === slot);
const lower = (s) => s.toLowerCase();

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
  for (const jacket of [null, ...ids('jacket')])
    for (const top of ids('top'))
      for (const under of [null, ...ids('under')])
        for (const pants of ids('pants'))
          for (const shoes of ids('shoes'))
            for (const watch of ids('watch'))
              yield { jacket, top, under, pants, shoes, watch };
}

// Hard rules: combinations that never work. Returns [{ msg, src }], empty = fine.
export function problems(o, ctx = {}) {
  const J = o.jacket ? ITEMS[o.jacket] : null, T = ITEMS[o.top], U = o.under && ITEMS[o.under];
  const P = ITEMS[o.pants], S = ITEMS[o.shoes], W = ITEMS[o.watch];
  const out = [];
  const add = (msg, src) => out.push({ msg, src });

  // Layering
  if (U) {
    if (U.same === o.top) add(`You picked the ${lower(T.name)} as both the top and the shirt underneath.`, 'collar');
    else if (T.kind !== 'sweater') add(`A shirt underneath only works with a sweater on top, and the ${lower(T.name)} isn't a sweater.`, 'collar');
    else if (!U.over.includes(o.top)) add(`The ${lower(U.name)} doesn't suit the ${T.name} as a layer underneath.`, 'collar');
  }

  // Shoes and pants
  if (o.shoes === 'clarks' && P.black) add('Tan Clarks with black pants clash. Black pants need black shoes.', 'blackPants');
  if (P.dress && S.casual) add(`Dress pants with the ${lower(S.name)} look mismatched.`, 'formality');
  if (o.shoes === 'dress' && o.pants === 'lj') add('Dress shoes only work with dark jeans, not light ones.', 'dressJeans');

  // Jacket and pants
  if (o.jacket === 'camel' && o.pants === 'bp') add('Black dress pants are too formal for the suede bomber.', 'formality');
  if (o.jacket === 'puffer' && P.dress) add('The puffer is too casual for dress pants.', 'formality');

  // Colour
  if (o.top === 'tan' && o.pants === 'lj') add('Tan sweater with light jeans looks washed out. Wear dark pants.', 'contrast');
  if (J && J.denim && (T.denim || (U && U.same === 'dshirt'))) add('Denim jacket over a denim shirt in the same dark wash needs more contrast.', 'denim');

  // Watch: strict only with dress shoes; casual mismatches are scored down instead
  if (o.shoes === 'dress') {
    if (W.strap === 'brown') add('A brown leather watch strap clashes with black dress shoes. Match leather to leather.', 'leather');
    if (W.strap === 'blue') add('The blue Fossil strap is too casual for black dress shoes.', 'leather');
    if (W.strap === 'rubber') add('The black silicone Garmin strap is too sporty for dress shoes.', 'sporty');
  }

  // Weather
  if (ctx.weather === 'snow') {
    const changeAtVenue = o.shoes === 'dress' && ['interview', 'smart'].includes(ctx.occasion);
    if (!S.snow && !changeAtVenue) add(`${S.name} won't survive snow and slush. Wear the Aldo or beige winter boots.`, o.shoes === 'clarks' ? 'suede' : 'weather');
    if (J && !J.wet) add(`The ${lower(J.name)} isn't made for snow.`, o.jacket === 'camel' ? 'suede' : 'weather');
  }
  if (!J && (ctx.weather === 'snow' || ctx.weather === 'cold')) add(`It's too cold to go without a jacket.`, 'weather');
  if (ctx.weather === 'cold' && J && J.warmth < 2) add(`The ${lower(J.name)} isn't warm enough for winter.`, 'weather');

  // Occasion
  if (ctx.occasion === 'everyday' && (P.dress || o.shoes === 'dress')) add('Dress pants and dress shoes are too formal for everyday.', 'occasion');
  if (ctx.occasion === 'interview') {
    if (o.jacket !== 'coat') add('For an interview, wear the black overcoat.', 'occasion');
    if (!P.dress) add('For an interview, wear dress pants.', 'occasion');
    if (o.shoes !== 'dress') add('For an interview, wear the black dress shoes.', 'occasion');
    if (o.top !== 'white' && o.under !== 'u_white') add('For an interview, wear the white shirt.', 'occasion');
  }
  return out;
}

const same = (a, b) => SLOTS.every((s) => (a[s] ?? null) === (b[s] ?? null));
export const lookFor = (o) => LOOKS.find((l) => same(l.o, o));

// Soft rules: points up or down. why/warn are [{ msg, src }] shown to the user.
export function score(o, ctx = {}) {
  const J = o.jacket ? ITEMS[o.jacket] : null, T = ITEMS[o.top], P = ITEMS[o.pants], S = ITEMS[o.shoes], W = ITEMS[o.watch];
  let s = 0;
  const why = [], warn = [];
  const good = (pts, msg, src) => { s += pts; why.push({ msg, src }); };
  const bad = (pts, msg, src) => { s -= pts; if (msg) warn.push({ msg, src }); };

  const look = lookFor(o);
  if (look) good(12, `From your plan: ${look.name}`, 'plan');

  // Contrast: something dark to anchor the outfit, never everything pale
  const L = { j: J ? lum(J.hex) : 1, // no jacket: top and pants decide paleness
    t: lum(T.hex), p: lum(P.hex), s: lum(S.hex) };
  if (L.p < 0.06 || L.s < 0.06) good(6, 'Dark pants or shoes anchor the outfit', 'contrast');
  if (L.j > 0.2 && L.t > 0.2 && L.p > 0.2) bad(15, 'Lots of pale colours together', 'contrast');

  // Formality: consistent across pieces, and right for the occasion
  const fs = [J?.f, T.f, P.f, S.f].filter((f) => f != null);
  const spread = Math.max(...fs) - Math.min(...fs);
  if (spread > 1.2) bad(8 * (spread - 1.2), spread > 1.6 ? 'Mixes very casual and very dressy pieces' : null, 'formality');
  const avg = fs.reduce((a, b) => a + b, 0) / fs.length;
  const target = (OCCASIONS[ctx.occasion] || OCCASIONS.everyday).target;
  s -= 6 * Math.abs(avg - target);

  // Colour pairings
  if (o.jacket === 'camel' && o.top === 'green') good(5, 'Olive and camel are a classic pair', 'olive');
  if (o.jacket === 'camel' && (P.black || o.pants === 'lj')) good(2, 'Camel looks best with black or light jeans', 'camel');
  if (o.top === 'red' && (P.black || o.pants === 'lj')) good(4, 'Red stands out against black or denim', 'red');
  if (o.jacket === 'coat') good(2, 'A black overcoat goes with everything', 'blackCoat');
  if (o.top === 'dshirt' && o.pants === 'lj') good(3, 'Dark shirt, light jeans: denim with contrast', 'denim');
  if (o.under) good(2, 'A shirt under the sweater adds warmth and polish', 'collar');
  if (o.shoes === 'clarks' && o.pants === 'np') warn.push({ msg: 'Tan with navy is smart-casual. Not for formal events', src: 'tanNavy' });

  // Watch
  if (W.strap === 'brown' && S.leather === 'brown') good(6, 'Watch strap matches the shoes', 'leather');
  if (W.strap === 'brown' && S.leather === 'black') bad(10, 'Brown strap with black boots: fine casually, better matched', 'leatherRelaxed');
  if (W.strap === 'blue' && S.leather) bad(6, null, 'leatherRelaxed');
  if (W.strap === 'metal') good(3, 'Steel watch works with anything', 'silver');
  if (W.strap === 'rubber' && avg > 2.2) bad(5, null, 'sporty');

  // Weather and comfort
  if (ctx.weather === 'mild' && o.jacket === 'puffer') s -= 10;
  if (ctx.weather === 'mild' && o.jacket === 'denimj') good(4, 'Good weather for the denim jacket', 'weather');
  if (ctx.weather === 'cold' && o.jacket === 'camel') warn.push({ msg: 'Suede: check for slush and salt first', src: 'suede' });
  if (ctx.weather === 'snow' && o.shoes === 'dress') warn.push({ msg: 'Walk there in winter boots and change into the dress shoes', src: 'weather' });
  if (o.jacket === 'denimj' && ctx.weather === 'mild' && o.top !== 'hoodie') warn.push({ msg: 'Add the hoodie underneath on cool days', src: 'weather' });
  if (S.uncomfortable) bad(ctx.occasion === 'smart' ? 0 : 20, 'Tan Clarks: only for sit-down events, not much walking', 'comfort');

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
      for (const r of p) {
        const b = blockers.get(r.msg) || { ...r, n: 0 };
        b.n++;
        blockers.set(r.msg, b);
      }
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
    const sorted = [...blockers.values()].sort((a, b) => b.n - a.n);
    const always = sorted.filter((b) => b.n === seen);
    blocked = (always.length ? always : sorted.slice(0, 3)).slice(0, 3).map(({ msg, src }) => ({ msg, src }));
  }
  return { outfits: picked, blocked, total: ranked.length };
}

// For the picker: which pieces still lead to at least one outfit that passes
// the hard rules, given the other picks. A slot's own pick is ignored, so the
// other pieces in that slot show whether they could replace it.
// Returns { slot: { itemId: { ok, reason } } }; reason is the { msg, src } that
// blocks every outfit with that piece (or the most common one), null when ok.
// Key used for "none" in optional slots (no jacket, no shirt underneath).
export const NONE = 'none';

// For each slot and piece: can it still make a working outfit with the picks?
// Optional slots also get a NONE entry. Returns { slot: { id: { ok, reason } } }.
export function availability(locked = {}, ctx = {}) {
  const tally = {};
  for (const slot of SLOTS) {
    tally[slot] = {};
    const keys = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === slot);
    if (OPTIONAL.includes(slot)) keys.unshift(NONE);
    for (const id of keys) tally[slot][id] = { ok: false, seen: 0, why: new Map() };
  }
  const lockedSlots = Object.keys(locked);
  for (const o of allOutfits()) {
    const off = lockedSlots.filter((s) => (o[s] ?? null) !== locked[s]);
    if (off.length > 1) continue;
    // Which (slot, item) pairs this outfit speaks for: every slot when it
    // matches all picks, otherwise only the one slot it differs in.
    const key = (s) => o[s] ?? NONE;
    const targets = (off.length ? off : SLOTS).filter((s) => tally[s][key(s)]);
    if (!targets.length) continue;
    const p = problems(o, ctx);
    for (const s of targets) {
      const t = tally[s][key(s)];
      t.seen++;
      if (!p.length) t.ok = true;
      else for (const r of p) {
        const b = t.why.get(r.msg) || { ...r, n: 0 };
        b.n++;
        t.why.set(r.msg, b);
      }
    }
  }
  const out = {};
  for (const slot of SLOTS) {
    out[slot] = {};
    for (const [id, t] of Object.entries(tally[slot])) {
      let reason = null;
      if (!t.ok) {
        const sorted = [...t.why.values()].sort((a, b) => b.n - a.n);
        const r = sorted.find((b) => b.n === t.seen) || sorted[0];
        reason = r ? { msg: r.msg, src: r.src } : null;
      }
      out[slot][id] = { ok: t.ok, reason };
    }
  }
  return out;
}
