import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problems, suggest, allOutfits, score } from '../public/js/engine.js';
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

test('brown leather straps never go with black dress shoes', () => {
  const r = suggest({ watch: 'fb', shoes: 'dress' }, { weather: 'cold', occasion: 'smart' });
  assert.equal(r.outfits.length, 0);
  assert.match(r.blocked[0].msg, /leather/);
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
  assert.ok(r.blocked.some((b) => b.msg.includes('suede bomber')));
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
  assert.match(r.blocked[0].msg, /both the top and the shirt underneath/);
});

test('beige winter boots work in snow', () => {
  const r = suggest({ shoes: 'high' }, { weather: 'snow', occasion: 'everyday' });
  assert.ok(r.outfits.length > 0);
});

test('every rule message points at a known source', async () => {
  const { SOURCES } = await import('../public/js/sources.js');
  const ctxs = [{}, { weather: 'snow' }, { weather: 'cold' }, { weather: 'mild' }, { occasion: 'everyday' }, { occasion: 'interview' }, { occasion: 'smart' }];
  for (const c of ctxs)
    for (const o of allOutfits()) {
      for (const p of problems(o, c)) assert.ok(SOURCES[p.src], p.msg);
      const s = score(o, c);
      for (const r of [...s.why, ...s.warn]) assert.ok(SOURCES[r.src], r.msg);
    }
});

test('dress shoes work with black jeans but not light jeans', () => {
  assert.ok(suggest({ shoes: 'dress', pants: 'bj' }, { weather: 'cold', occasion: 'date' }).outfits.length > 0);
  assert.equal(suggest({ shoes: 'dress', pants: 'lj' }, { weather: 'cold', occasion: 'date' }).outfits.length, 0);
});

test('picker: every piece left open can still make a working outfit', async () => {
  const { availability } = await import('../public/js/engine.js');
  const ctx = { weather: 'cold', occasion: 'everyday' };
  const locked = { pants: 'bj', top: 'red' };
  const a = availability(locked, ctx);
  for (const slot of SLOTS)
    for (const [id, { ok, reason }] of Object.entries(a[slot])) {
      const picks = { ...locked, [slot]: id === 'none' ? null : id };
      assert.equal(ok, suggest(picks, ctx, 1).outfits.length > 0, `${slot}:${id}`);
      assert.equal(ok, reason === null, `${slot}:${id}`);
    }
});

test('picker: black pants grey out the tan Clarks with the black-pants rule', async () => {
  const { availability } = await import('../public/js/engine.js');
  const a = availability({ pants: 'bj' }, { weather: 'cold', occasion: 'smart' });
  assert.equal(a.shoes.clarks.ok, false);
  assert.equal(a.shoes.clarks.reason.src, 'blackPants');
  assert.ok(a.shoes.aldo.ok);
  assert.ok(a.pants.lj.ok, 'other pants stay open so the pick can be swapped');
});

test('picker: snow greys out the suede bomber even with no picks', async () => {
  const { availability } = await import('../public/js/engine.js');
  const a = availability({}, { weather: 'snow', occasion: 'everyday' });
  assert.equal(a.jacket.camel.ok, false);
  assert.match(a.jacket.camel.reason.msg, /suede bomber/);
});

test('jacket is optional: shirt and pants alone work on a mild day', () => {
  const ctx = { weather: 'mild', occasion: 'everyday' };
  const { outfits } = suggest({ jacket: null, top: 'aqua' }, ctx, 3);
  assert.ok(outfits.length);
  for (const r of outfits) {
    assert.equal(r.o.jacket, null);
    assert.equal(r.o.under, null);
  }
  assert.deepEqual(problems({ jacket: null, top: 'ging', under: null, pants: 'bj', shoes: 'aldo', watch: 'cit' }, ctx), []);
});

test('no jacket in cold or snow is blocked, with the weather source', () => {
  for (const weather of ['cold', 'snow']) {
    const p = problems({ jacket: null, top: 'red', under: null, pants: 'bj', shoes: 'aldo', watch: 'gb' }, { weather, occasion: 'everyday' });
    assert.ok(p.some((r) => r.src === 'weather' && /without a jacket/.test(r.msg)), weather);
  }
});

test('sweater over a shirt with no jacket works when mild', () => {
  const ctx = { weather: 'mild', occasion: 'everyday' };
  assert.deepEqual(problems({ jacket: null, top: 'green', under: 'u_white', pants: 'bj', shoes: 'aldo', watch: 'cit' }, ctx), []);
});

test('picker offers "No jacket", blocked in winter, open when mild', async () => {
  const { availability } = await import('../public/js/engine.js');
  assert.equal(availability({}, { weather: 'cold', occasion: 'everyday' }).jacket.none.ok, false);
  assert.equal(availability({}, { weather: 'mild', occasion: 'everyday' }).jacket.none.ok, true);
});
