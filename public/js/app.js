import { ITEMS, SLOTS, SLOT_NAMES, WEATHER, OCCASIONS, LOOKS, OPTIONAL } from './data.js';
import { suggest, problems, score, lookFor, availability, NONE } from './engine.js';
import { figureHTML } from './figure.js';
import { SOURCES } from './sources.js';

const $ = (id) => document.getElementById(id);
const KEY = 'mos-closet';

let state = { weather: 'cold', occasion: 'everyday', locked: {} };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const NONE_NAME = { jacket: 'No jacket', under: 'Nothing underneath' };
const swatch = (id) => {
  if (!id || id === NONE) return '<div class="sw none"></div>';
  const it = ITEMS[id];
  return it.slot === 'watch'
    ? `<div class="sw" style="background:${it.hex}"><div class="dial" style="background:${it.dial}"></div></div>`
    : `<div class="sw" style="background:${it.hex}"></div>`;
};

function chips(el, options, key) {
  el.innerHTML = Object.entries(options).map(([k, v]) =>
    `<button class="chip" type="button" data-k="${k}" aria-pressed="${state[key] === k}">${typeof v === 'string' ? v : v.name}</button>`).join('');
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state[key] = b.dataset.k;
    save();
    render();
  };
}

// Pieces that can't make a working outfit with the current picks are greyed
// out. Tapping one shows the rule that blocks it instead of picking it.
let note = null; // { slot, id } of the greyed-out piece last tapped
function picker() {
  const ctx = { weather: state.weather, occasion: state.occasion };
  const avail = availability(state.locked, ctx);
  $('picker').innerHTML = SLOTS.map((slot) => {
    const ids = Object.keys(ITEMS).filter((k) => ITEMS[k].slot === slot);
    if (OPTIONAL.includes(slot)) ids.unshift(NONE);
    const shown = note && note.slot === slot && avail[slot][note.id];
    return `<div class="slot"><h3>${SLOT_NAMES[slot]}</h3><div class="items">${ids.map((id) => {
      const { ok, reason } = avail[slot][id];
      const picked = id === NONE ? state.locked[slot] === null : state.locked[slot] === id;
      const name = id === NONE ? NONE_NAME[slot] : ITEMS[id].name;
      const tip = reason ? ` title="${reason.msg.replace(/"/g, '&quot;')}"` : '';
      return `<button class="item${ok ? '' : ' off'}" type="button" data-slot="${slot}" data-id="${id}" aria-pressed="${picked}"${ok || picked ? '' : ' aria-disabled="true"'}${tip}>${swatch(id)}<span>${name}</span></button>`;
    }).join('')}</div>${shown && shown.reason ? `<p class="why-off">${shown.reason.msg}${cite(shown.reason.src)}</p>` : ''}</div>`;
  }).join('');
}

$('picker').onclick = (e) => {
  const b = e.target.closest('.item');
  if (!b) return;
  const { slot, id } = b.dataset;
  if (b.getAttribute('aria-disabled') === 'true') {
    note = note && note.slot === slot && note.id === id ? null : { slot, id };
    picker();
    return;
  }
  note = null;
  const value = id === NONE ? null : id;
  if (state.locked[slot] === value) delete state.locked[slot];
  else state.locked[slot] = value;
  save();
  render();
};

// Other parts of the page (like the mannequin preview) can listen for
// 'closet:picks' on document; detail is { locked, weather, occasion }.
const announce = () => document.dispatchEvent(new CustomEvent('closet:picks', {
  detail: { locked: { ...state.locked }, weather: state.weather, occasion: state.occasion },
}));

$('clear').onclick = () => { state.locked = {}; note = null; save(); render(); };

const cite = (src) => {
  const S = SOURCES[src];
  if (!S) return '';
  return S.url
    ? ` <span class="src">Source: <a href="${S.url}" target="_blank" rel="noopener" title="${S.fact.replace(/"/g, '&quot;')}">${S.name}</a></span>`
    : ` <span class="src" title="${S.fact.replace(/"/g, '&quot;')}">Source: ${S.name}</span>`;
};
const li = (r) => `<li>${r.msg}${cite(r.src)}</li>`;

function card(o, title, why, warn, button) {
  const top = o.under
    ? `<div class="sw"><i style="background:${ITEMS[o.top].hex}"></i><i style="background:${ITEMS[o.under].hex}"></i></div>`
    : swatch(o.top);
  const topLabel = ITEMS[o.top].name + (o.under ? ` + ${ITEMS[o.under].name.toLowerCase()}` : '');
  const cell = (sw, lb) => `<div>${sw}<div class="lb">${lb}</div></div>`;
  return `<article class="card">
    <div class="top"><h3>${title}</h3></div>
    <div class="row">
      ${cell(swatch(o.jacket), o.jacket ? ITEMS[o.jacket].name : 'No jacket')}
      ${cell(top, topLabel)}
      ${cell(swatch(o.pants), ITEMS[o.pants].name)}
      ${cell(swatch(o.shoes), ITEMS[o.shoes].name)}
      ${cell(swatch(o.watch), ITEMS[o.watch].name)}
    </div>
    ${why.length ? `<ul class="why">${why.map(li).join('')}</ul>` : ''}
    ${warn.length ? `<ul class="warn">${warn.map(li).join('')}</ul>` : ''}
    ${button ? `<div class="btns">${button}</div>` : ''}
  </article>`;
}

function suggestions() {
  const ctx = { weather: state.weather, occasion: state.occasion };
  const { outfits, blocked, total } = suggest(state.locked, ctx, 6);
  const n = Object.keys(state.locked).length;
  $('sugTitle').textContent = n ? 'Goes with your picks' : 'Suggested outfits';
  $('count').textContent = total ? `${total} combinations work` : '';
  $('blocked').hidden = !blocked.length;
  $('blocked').innerHTML = blocked.length
    ? `<b>Nothing works with these picks</b><ul>${blocked.map(li).join('')}</ul>`
    : '';
  cards = outfits.map((r, i) => {
    const look = lookFor(r.o);
    return { o: r.o, title: look ? look.name : i === 0 ? 'Best match' : `Option ${i + 1}` };
  });
  $('suggestions').innerHTML = outfits.map((r, i) =>
    card(r.o, cards[i].title, r.why.filter((w) => w.src !== 'plan'), r.warn,
      `<button class="use try" type="button" data-i="${i}">Put on mannequin</button>`)).join('');
}

function looks() {
  const ctx = { weather: state.weather, occasion: state.occasion };
  $('looks').innerHTML = LOOKS.map((l, i) => {
    const p = problems(l.o, ctx);
    const s = score(l.o, ctx);
    return card(l.o, l.name, [], [...p, ...s.warn],
      `<button class="use try" type="button" data-i="${i}">Put on mannequin</button><button class="use" type="button" data-i="${i}">Wear this</button>`);
  }).join('');
}

// Lock every piece of an outfit as your picks.
function wear(o) {
  state.locked = {};
  for (const s of SLOTS) if (o[s] || s === 'jacket') state.locked[s] = o[s] ?? null;
  trying = null;
  note = null;
  save();
  render();
}

// Put an outfit on the mannequin without changing your picks.
function tryOn(o, title) {
  trying = { o, title };
  figure();
  $('figure').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

$('suggestions').onclick = (e) => {
  const b = e.target.closest('.try');
  if (b) tryOn(cards[b.dataset.i].o, cards[b.dataset.i].title);
};

$('looks').onclick = (e) => {
  const b = e.target.closest('.use');
  if (!b) return;
  const l = LOOKS[b.dataset.i];
  if (b.classList.contains('try')) return tryOn(l.o, l.name);
  wear(l.o);
  $('sugTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
};

let trying = null; // { o, title } while an outfit is tried on
let cards = [];    // the suggestions on screen, for "Put on mannequin"
function figure() {
  $('figure').innerHTML = figureHTML({ locked: state.locked, trying });
}
$('figure').onclick = (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  if (b.dataset.act === 'wear') wear(trying.o);
  else { trying = null; figure(); }
};

function render() {
  chips($('weather'), WEATHER, 'weather');
  chips($('occasion'), OCCASIONS, 'occasion');
  picker();
  suggestions();
  looks();
  trying = null;
  figure();
  announce();
}

$('research').innerHTML = Object.values(SOURCES).map((S) =>
  `<div class="box"><h3>${S.rule}</h3><p>${S.fact}</p><p class="by">${S.url ? `<a href="${S.url}" target="_blank" rel="noopener">${S.name}</a>` : S.name}</p></div>`).join('');

// Season theme switcher, same as rahnama.top
const SEASONS = ['auto', 'winter', 'spring', 'summer', 'autumn'];
let season = 'auto';
try { season = localStorage.getItem('mos-closet-season') || 'auto'; } catch {}
function applySeason() {
  const m = new Date().getMonth();
  const auto = m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  document.documentElement.dataset.season = season === 'auto' ? auto : season;
  $('seasons').innerHTML = SEASONS.map((s) =>
    `<button type="button" data-s="${s}" aria-pressed="${season === s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('');
}
$('seasons').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  season = b.dataset.s;
  try { localStorage.setItem('mos-closet-season', season); } catch {}
  applySeason();
};
applySeason();
render();
