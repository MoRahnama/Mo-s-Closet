import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problems, suggest, allOutfits } from '../public/js/engine.js';
import { LOOKS, ITEMS, SLOTS } from '../public/js/data.js';

const ctxFor = {
  'Interview': { weather: 'cold', occasion: 'interview' },
  'Smart daytime': { weather: 'cold', occasion: 'smart' },
  'Weekend trip': { weather: 'mild', occasion: 'everyday' },
  'Casual dinner': { weather: 'mild', occasion: 'date' },
};

test('every saved look passes the rules in its own setting', () => {
  for (const l of LOOKS) {
    const ctx = ctxFor[l.name] || { weather: 'cold', occasion: 'everyday' };
    assert.deepEqual(problems(l.o, ctx), [], l.name);
  }
});

test('saved looks only use items that exist in the right slot', () => {
  for (const l of LOOKS)
    for (const s of SLOTS)
      if (l.o[s]) assert.equal(ITEMS[l.o[s]]?.slot, s, `${l.name}: ${s}`);
});

test('tan Clarks never go with black pants', () => {
  for (const o of allOutfits())
    if (o.shoes === 'clarks' && ITEMS[o.pants].black) assert.ok(problems(o).length, JSON.stringify(o));
});

test('brown leather straps never go with black leather shoes', () => {
  const r = suggest({ watch: 'fb', shoes: 'aldo' }, { weather: 'cold', occasion: 'everyday' });
  assert.equal(r.outfits.length, 0);
  assert.match(r.blocked[0], /leather/);
});

test('suggestions always include the locked pieces', () => {
  const locked = { top: 'red', jacket: 'coat' };
  const { outfits } = suggest(locked, { weather: 'cold', occasion: 'date' });
  assert.ok(outfits.length > 0);
  for (const r of outfits) {
    assert.equal(r.o.top, 'red');
    assert.equal(r.o.jacket, 'coat');
  }
});

test('snow means winter boots and a snow-ready jacket', () => {
  const { outfits } = suggest({}, { weather: 'snow', occasion: 'everyday' }, 10);
  assert.ok(outfits.length > 0);
  for (const r of outfits) {
    assert.ok(ITEMS[r.o.shoes].snow, r.o.shoes);
    assert.ok(ITEMS[r.o.jacket].wet);
  }
});

test('interview outfits use the coat, dress shoes and the white shirt', () => {
  const { outfits } = suggest({}, { weather: 'cold', occasion: 'interview' }, 10);
  assert.ok(outfits.length > 0);
  for (const r of outfits) {
    assert.equal(r.o.jacket, 'coat');
    assert.equal(r.o.shoes, 'dress');
    assert.ok(r.o.top === 'white' || r.o.under === 'u_white');
  }
});

test('the suede bomber is explained away in snow', () => {
  const r = suggest({ jacket: 'camel' }, { weather: 'snow', occasion: 'everyday' });
  assert.equal(r.outfits.length, 0);
  assert.ok(r.blocked.some((m) => m.includes('suede bomber')));
});

test('suggestions are varied, not one outfit with a different watch', () => {
  const { outfits } = suggest({}, { weather: 'cold', occasion: 'everyday' }, 6);
  for (let i = 0; i < outfits.length; i++)
    for (let j = i + 1; j < outfits.length; j++) {
      const d = SLOTS.filter((s) => (outfits[i].o[s] ?? null) !== (outfits[j].o[s] ?? null)).length;
      assert.ok(d >= 2);
    }
});

test('a shirt cannot be both the top and the layer underneath', () => {
  const r = suggest({ top: 'dshirt', under: 'u_dshirt' }, { weather: 'cold', occasion: 'everyday' });
  assert.equal(r.outfits.length, 0);
  assert.match(r.blocked[0], /both the top and the shirt underneath/);
});

test('beige winter boots work in snow', () => {
  const r = suggest({ shoes: 'high' }, { weather: 'snow', occasion: 'everyday' });
  assert.ok(r.outfits.length > 0);
});
