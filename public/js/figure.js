// The mannequin card next to the picker. app.js fires 'closet:picks' after
// every render; this redraws the figure with the picks plus the best match.
import { ITEMS, SLOTS, SLOT_NAMES } from './data.js';
import { suggest, lookFor } from './engine.js';
import { mannequin } from './mannequin.js';

// Picks first, then the top suggestion fills the empty slots.
export function preview(locked = {}, ctx = {}) {
  const best = suggest(locked, ctx, 1).outfits[0];
  const o = best ? { ...best.o } : { ...locked };
  const look = best && lookFor(best.o);
  const n = Object.keys(locked).length;
  const title = look ? look.name : !best ? 'Nothing works yet' : n ? 'Your picks' : 'Best match';
  return { o, title, complete: !!best };
}

export function figureHTML(locked, ctx) {
  const { o, title, complete } = preview(locked, ctx);
  const rows = SLOTS.filter((s) => o[s]).map((s) => {
    const it = ITEMS[o[s]];
    const tag = locked[s] ? '<b>Picked</b>' : '<i>Suggested</i>';
    return `<li><span class="dot" style="background:${it.pattern || o[s] === 'u_ging' ? 'repeating-linear-gradient(45deg,#b3242b 0 3px,#f3efe9 3px 6px)' : it.hex}"></span><span>${SLOT_NAMES[s]}: ${it.name}</span>${tag}</li>`;
  }).join('');
  const names = SLOTS.filter((s) => o[s]).map((s) => ITEMS[o[s]].name.toLowerCase()).join(', ');
  return `<div class="fig-art">${mannequin(o, `Mannequin wearing ${names || 'nothing yet'}`)}</div>
    <div class="fig-info">
      <p class="eyebrow">On the mannequin</p>
      <h3>${title}</h3>
      ${complete ? '' : '<p class="fig-note">Only your picks are shown. Change a pick to see a full outfit.</p>'}
      <ul class="fig-list">${rows}</ul>
    </div>`;
}

if (typeof document !== 'undefined') {
  document.addEventListener('closet:picks', (e) => {
    const el = document.getElementById('figure');
    if (!el) return;
    const { locked, weather, occasion } = e.detail;
    el.innerHTML = figureHTML(locked, { weather, occasion });
  });
}
