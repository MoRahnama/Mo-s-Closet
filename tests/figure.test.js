import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mannequin, shade } from '../public/js/mannequin.js';
import { figureHTML, wornFrom } from '../public/js/figure.js';
import { problems } from '../public/js/engine.js';
import { LOOKS, ITEMS, SLOTS } from '../public/js/data.js';

test('mannequin draws every piece of every saved look in its colour', () => {
  for (const l of LOOKS) {
    const svg = mannequin(l.o);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), l.name);
    assert.ok(!/undefined|NaN/.test(svg), l.name);
    for (const s of SLOTS) {
      const id = l.o[s];
      if (!id) continue;
      const colour = ITEMS[id].pattern || id === 'u_ging' ? 'url(#mq-ging)' : ITEMS[id].hex;
      assert.ok(svg.includes(colour), `${l.name}: ${s}`);
    }
  }
});

test('mannequin with nothing picked is just the bare figure', () => {
  const svg = mannequin({});
  assert.ok(svg.startsWith('<svg') && !/undefined|NaN/.test(svg));
  const drawn = svg.replace(/<defs>[\s\S]*<\/defs>/, '');
  for (const id of Object.keys(ITEMS)) assert.ok(!drawn.includes(ITEMS[id].hex), id);
});

test('shade darkens and lightens colours', () => {
  assert.equal(shade('#808080', -0.5), '#404040');
  assert.equal(shade('#000000', 0.5), '#808080');
});

test('mannequin wears only the picks, nothing forced', () => {
  const locked = { jacket: null, top: 'aqua', pants: 'lj' };
  assert.deepEqual(wornFrom(locked), { top: 'aqua', pants: 'lj' });
  const html = figureHTML({ locked });
  assert.match(html, /No jacket/);
  assert.match(html, /Not picked: shoes, watch/);
  assert.ok(!html.includes(ITEMS.coat.hex) && !html.includes(ITEMS.aldo.hex));
});

test('mannequin with nothing picked asks you to pick', () => {
  assert.match(figureHTML({ locked: {} }), /Nothing picked yet/);
});

test('trying on a suggestion shows it without changing the picks', () => {
  const o = LOOKS[0].o;
  const html = figureHTML({ locked: { top: 'green' }, trying: { o, title: 'Best match' } });
  assert.match(html, /Trying on/);
  assert.match(html, /Best match/);
  assert.match(html, /data-act="wear"/);
  assert.match(html, /Top: Green Scotch & Soda<\/span><b>Picked<\/b>/);
  assert.ok(html.includes(ITEMS[o.jacket].hex));
});

test('short-sleeve shirts are drawn with short sleeves', () => {
  for (const id of ['ging', 'lblue', 'aqua']) assert.ok(ITEMS[id].short, id);
  const short = mannequin({ top: 'lblue', pants: 'bj' });
  const long = mannequin({ top: 'white', pants: 'bj' });
  assert.ok(short.includes('L62,172') && !long.includes('L62,172'));
});
