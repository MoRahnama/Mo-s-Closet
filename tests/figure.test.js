import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mannequin, shade } from '../public/js/mannequin.js';
import { preview, figureHTML } from '../public/js/figure.js';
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

test('preview keeps the picks and fills the rest with a valid outfit', () => {
  const ctx = { weather: 'cold', occasion: 'everyday' };
  const locked = { jacket: 'coat', top: 'red' };
  const { o, complete } = preview(locked, ctx);
  assert.ok(complete);
  assert.equal(o.jacket, 'coat');
  assert.equal(o.top, 'red');
  for (const s of ['pants', 'shoes', 'watch']) assert.ok(o[s], s);
  assert.deepEqual(problems(o, ctx), []);
});

test('preview shows only the picks when nothing works with them', () => {
  const locked = { shoes: 'clarks', pants: 'bj' };
  const { o, complete } = preview(locked, { weather: 'cold', occasion: 'everyday' });
  assert.equal(complete, false);
  assert.deepEqual(o, locked);
  assert.match(figureHTML(locked, {}), /Nothing works yet/);
});

test('figure card labels picked and suggested pieces', () => {
  const html = figureHTML({ jacket: 'camel' }, { weather: 'cold', occasion: 'everyday' });
  assert.match(html, /Jacket: Camel suede bomber<\/span><b>Picked<\/b>/);
  assert.match(html, /<i>Suggested<\/i>/);
});
