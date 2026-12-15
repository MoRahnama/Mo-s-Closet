// The mannequin card next to the picker. Pure (no DOM) so it can be tested.
// It wears exactly what you picked, nothing forced, or an outfit you chose
// to try on from the suggestions or saved looks.
import { ITEMS, SLOTS, SLOT_NAMES } from './data.js';
import { lookFor } from './engine.js';
import { mannequin } from './mannequin.js';

const NONE_LABEL = { jacket: 'No jacket', under: 'Nothing underneath' };
const dot = (id) => ITEMS[id].pattern || id === 'u_ging'
  ? 'repeating-linear-gradient(45deg,#b3242b 0 3px,#f3efe9 3px 6px)'
  : ITEMS[id].hex;

// The outfit the mannequin wears: the picks only, with "none" picks dropped.
export function wornFrom(locked = {}) {
  const o = {};
  for (const s of SLOTS) if (locked[s]) o[s] = locked[s];
  return o;
}

// view: { locked } for your picks, or { locked, trying: { o, title } } to try one on.
export function figureHTML({ locked = {}, trying = null } = {}) {
  const o = trying ? trying.o : wornFrom(locked);
  const picked = Object.keys(locked).length;
  const look = !trying && lookFor(o);
  const title = trying ? trying.title : look ? look.name : picked ? 'Your picks' : 'Nothing picked yet';

  const rows = SLOTS.map((s) => {
    const id = o[s];
    const noneByChoice = trying ? s === 'jacket' && !id : locked[s] === null;
    if (!id && !noneByChoice) return '';
    const name = id ? `${SLOT_NAMES[s]}: ${ITEMS[id].name}` : NONE_LABEL[s];
    const style = id ? `background:${dot(id)}` : '';
    const tag = !trying || (s in locked && locked[s] === (id ?? null)) ? '<b>Picked</b>' : '';
    return `<li><span class="dot${id ? '' : ' none'}" style="${style}"></span><span>${name}</span>${tag}</li>`;
  }).join('');

  const open = trying ? [] : SLOTS.filter((s) => !(s in locked) && s !== 'under').map((s) => SLOT_NAMES[s].toLowerCase());
  const note = trying
    ? ''
    : !picked
      ? '<p class="fig-note">Tap pieces to dress the mannequin, or try on a suggestion below.</p>'
      : open.length ? `<p class="fig-note">Not picked: ${open.join(', ')}.</p>` : '';
  const buttons = trying
    ? `<div class="fig-btns"><button class="use" type="button" data-act="wear">Wear this</button><button class="ghost small" type="button" data-act="back">Back to my picks</button></div>`
    : '';
  const names = SLOTS.filter((s) => o[s]).map((s) => ITEMS[o[s]].name.toLowerCase()).join(', ');

  return `<div class="fig-art">${mannequin(o, `Mannequin wearing ${names || 'nothing yet'}`)}</div>
    <div class="fig-info">
      <p class="eyebrow">${trying ? 'Trying on' : 'On the mannequin'}</p>
      <h3>${title}</h3>
      ${note}
      ${rows ? `<ul class="fig-list">${rows}</ul>` : ''}
      ${buttons}
    </div>`;
}
