'use strict';

// Running page required: Chromium, hasTouch:true. All controls are operated
// through the rendered UI. Geometry reads only locate the drawing guides.
const assert = require('node:assert/strict');

module.exports = async function testActivities(page) {
  const root = page.locator('.za');
  const stage = root.locator('.za-stage');
  const at = key => root.locator('[data-za="' + key + '"]');
  const tap = key => at(key).tap();
  const choice = (key, value) => root.locator('[data-za="' + key + '"][data-value="' + value + '"]');
  const completed = async done => {
    await page.locator('.za[data-complete="'+done+'"]').waitFor({timeout:1800});
    assert.equal(await root.getAttribute('data-complete'), String(done), 'Round completion');
  };
  const status = () => root.locator('.za-hint').innerText();
  const data = async key => Number(await stage.getAttribute('data-' + key));
  const values = key => at(key).evaluateAll(rows => rows.map(row => Number(row.dataset.value)));
  const cdp = await page.context().newCDPSession(page);
  const results = [];
  const targets = [1, 37, 100];

  async function swipe(points) {
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints});
    await send('touchStart', [points[0]]);
    try {
      for (const point of points.slice(1)) await send('touchMove', [point]);
    } finally {
      await send('touchEnd', []);
      // Let Chromium finish dispatching its gesture and release pointer capture.
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    }
  }
  async function center(locator) {
    const box = await locator.boundingBox();
    assert(box && box.width > 0 && box.height > 0, 'Control needs visible dimensions');
    return {x:box.x + box.width/2, y:box.y + box.height/2};
  }
  async function drag(from, to) {
    const a = await center(from), b = await center(to);
    await swipe(Array.from({length:9}, (_,i) => ({
      x:a.x+(b.x-a.x)*i/8, y:a.y+(b.y-a.y)*i/8
    })));
  }
  async function wrongThenRight(key, expected) {
    const options = await values(key);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert(options.every(n => Number.isInteger(n) && n >= (key==='friend'?1:0) && n <= 100));
    assert(options.includes(expected), 'No correct option for ' + expected);
    const before = await status();
    await choice(key, options.find(v => v !== expected)).tap();
    await completed(false);
    assert.notEqual(await status(), before, 'Provide feedback after an incorrect choice');
    await choice(key, expected).tap();
    await completed(true);
    assert.equal(await root.locator('.za-chosen').getAttribute('data-value'),String(expected));
  }

  async function find(n) {
    for (const v of await values('friend')) {
      const friend = choice('friend',v);
      assert.equal(await friend.locator('.za-num').innerText(), String(v));
      assert.equal(await friend.locator('[data-block]').count(), v);
    }
    await wrongThenRight('friend',n);
    await choice('friend',n).tap();
    await completed(true);
  }

  async function build(n) {
    assert.equal(await root.locator('.za-board g').count(), n);
    assert.equal(await data('total'), 0);
    assert(await at('undo').isDisabled());
    const tens = Math.floor(n/10), ones = n % 10;
    for (let k=0; k<tens; k++) await tap('ten');
    assert.equal(await data('total'), tens*10);
    if (ones) {
      const before = await status();
      await tap('ten'); // Adding too many is gently rejected.
      await completed(false);
      assert.notEqual(await status(), before);
      assert.equal(await data('total'), tens*10);
      for (let k=0; k<ones; k++) await tap('one');
    }
    await completed(true);
    assert.equal(await data('total'), n);
    assert(await at('ten').isDisabled() && await at('one').isDisabled());
    await tap('undo');
    await completed(false);
    assert.equal(await data('total'), n-(ones?1:10));
    await tap(ones?'one':'ten');
    assert.equal(await root.locator('.za-board g rect[stroke-dasharray]').count(), 0);
    assert.equal(await root.locator('.za-total strong').innerText(),String(n));
  }

  async function count(n) {
    assert.equal(await data('total'), 0);
    for (let base=0; base<n; base+=10) {
      const batch = Math.min(n-base, 10);
      const tiles = at('tile');
      assert.equal(await tiles.count(), batch);
      assert(await at('group').isHidden());
      // Count in reverse order, with a repeat of the first tapped block.
      for (let i=batch-1; i>=0; i--) {
        const tile = tiles.nth(i);
        await tile.tap();
        if (i===batch-1) await tile.tap();
        const total = base + batch - i;
        assert.equal(await tile.getAttribute('data-counted'), String(total));
        assert.equal(await data('total'), total, 'A counted tile must never add twice');
        assert.equal(await root.locator('progress').getAttribute('value'), String(total));
      }
      if (base + batch < n) {
        await completed(false);
        assert(await at('group').isVisible());
        await tap('group');
      }
    }
    assert(await at('group').isHidden());
    assert.equal(await data('total'),n);
  }

  async function order(n) {
    const sorted = Array.from({length:4}, (_,i)=>Math.min(n,97)+i);
    const mixed = await values('sort');
    assert.notDeepEqual(mixed,sorted);
    assert.deepEqual([...mixed].sort((a,b)=>a-b),sorted);
    await choice('sort',sorted[1]).tap();
    assert.equal(await root.locator('.za-placed').count(),0);
    assert((await status()).includes(String(sorted[0])), 'Hint should identify the next number');
    const slots = root.locator('.za-slot');
    // Test an incorrect drag, then recover with an out-of-order correct drop.
    await drag(choice('sort',sorted[3]),slots.nth(1));
    assert.equal(await root.locator('.za-placed').count(),0);
    await drag(choice('sort',sorted[3]),slots.nth(3));
    assert.equal(await slots.nth(3).innerText(),String(sorted[3]));
    for (const value of sorted.slice(0,3)) await choice('sort',value).tap();
    assert.deepEqual(await slots.allInnerTexts(),sorted.map(String));
    assert.equal(await at('sort').count(),0);
  }

  async function trace(n) {
    const strokes = await root.locator('.za-ink').evaluateAll(paths => paths.map(path => {
      const length = path.getTotalLength(), segments = Math.ceil(length/12);
      return Array.from({length:segments+1}, (_,i) => {
        const pt = path.getPointAtLength(length*i/segments).matrixTransform(path.getScreenCTM());
        return {x:pt.x,y:pt.y};
      });
    }));
    assert.equal(strokes.length,String(n).length);
    assert.equal(await data('progress'),0);
    // A tap on the guide is useful participation but not a finished trace.
    await page.touchscreen.tap(strokes[0][0].x,strokes[0][0].y);
    await completed(false);
    assert((await data('progress'))>0);
    await tap('again');
    assert.equal(await data('progress'),0);
    for (const [i,points] of strokes.entries()) {
      await swipe(i%2 ? points.reverse() : points);
      await completed(i===strokes.length-1);
    }
    assert.equal(await data('progress'),100);
    assert.equal(await root.locator('.za-ink[opacity="1"]').count(), strokes.length);
  }

  async function math(n) {
    for (const op of ['plus','minus']) {
      await tap(op);
      await completed(false);
      assert.equal(await at(op).getAttribute('aria-pressed'),'true');
      const sum = await root.locator('.za-sum').innerText();
      const equation = sum.match(/^(\d+)\s*([+−-])\s*(\d+)\s*=\s*\?$/);
      assert(equation,'Expected an unsolved equation, got '+sum);
      const a = Number(equation[1]), b = Number(equation[3]), adding = op==='plus';
      assert.equal(equation[2]==='+',adding);
      const expected = adding ? a+b : a-b;
      assert(expected>=0 && expected<=100);
      assert.equal(await root.locator('.za-token').count(),adding ? expected : a);
      assert.equal(await data('answer'), expected);
      if (!adding) assert.equal(a,n);
      await tap('speak');
      await wrongThenRight('answer',expected);
      assert.equal(await root.locator('.za-sum b').innerText(),String(expected));
      if (!adding) {
        const faded = await root.locator('.za-token').evaluateAll(nodes => nodes.filter(el=>el.style.opacity && +el.style.opacity<.5).length);
        assert.equal(faded,b);
      }
    }
    await tap('plus');
    await completed(false);
    await choice('answer',await data('answer')).tap();
  }

  try {
    for (const play of [find,build,trace,count,order,math]) {
      const mode = play.name;
      if(process.env.MODES&&!process.env.MODES.split(",").includes(mode)) continue;
      await page.locator('button[data-view="games"]').first().tap();
      await page.locator('button[data-view="'+mode+'"]').first().tap();
      await root.waitFor({state:'visible'});
      assert.equal(await root.getAttribute('data-activity'),mode);
      for (const n of targets) {
        try {
          await page.locator('#search').fill(String(n));
          await page.locator('#search').press('Enter');
          await root.waitFor({state:'visible'});
          assert.equal(await root.getAttribute('data-activity'),mode);
          assert.equal(await root.getAttribute('data-target'),String(n));
          await completed(false);
          await tap('speak');
          await play(n);
          await completed(true);
          await tap('again');
          await completed(false);
          assert.equal(await root.getAttribute('data-target'),String(n));
          await tap('next');
          assert.equal(await root.getAttribute('data-target'),String((mode==='order'?Math.min(97,n)+3:n)%100+1));
          await completed(false);
          results.push(mode+' '+n);
        } catch (err) {
          console.error(mode,n,await root.getAttribute("data-target"),await status());
          err.message = mode+' '+n+': '+err.message;
          throw err;
        }
      }
      console.log('PASS '+mode+' for '+targets.join(', '));
    }
    return results;
  } finally {
    await cdp.detach();
  }
};
