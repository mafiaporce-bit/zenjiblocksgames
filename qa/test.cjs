// Execute from the source root using Node 20+ and Playwright.
// Serve only local files through Playwright's request interceptor, then disable
// the network and the file interceptor to exercise the real service worker.
'use strict';
const {chromium}=require('playwright'), path=require('path'), assert=require('node:assert/strict'), fs=require('fs');
const root=path.resolve(__dirname,'../zenji');
const origin='https://zenji.test/';
async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const ctx=await browser.newContext({viewport:{width:1280,height:800},hasTouch:true});
    const errors=[],blocked=[];
    let allow=true;
    await ctx.route('**/*',async r=>{
      const u=r.request().url();
      if(!allow||!u.startsWith(origin)) {blocked.push(u);return r.abort();}
      const file=path.join(root,new URL(u).pathname.slice(1)||'index.html');
      if(!file.startsWith(root+'/')||!fs.existsSync(file)) return r.fulfill({status:404,body:'missing'});
      return r.fulfill({path:file});
    });
    const p=await ctx.newPage();
    p.setDefaultTimeout(6500);
    p.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
    await p.addInitScript(()=>{
      window.plays=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        window.plays.push([args[1],args[2],this.buffer?.duration,this.context.state]);
        return start.apply(this,args);
      };
    });
    const tap=s=>p.locator(s).first().tap();
    const nav=v=>tap('#dock [data-view="'+v+'"]');
    const read=s=>p.locator(s).first().innerText();
    const pick=async n=>{await p.locator('#search').fill(String(n));await tap('#go');};
    const number=async n=>{
      assert.equal(await read('.id-line .numeral'),String(n));
      assert.equal(await p.locator('#actor [data-block]').count(),n);
      assert.equal(await read('#equation'),n+' = '+(n-n%10)+' + '+n%10);
    };
    await p.goto(origin);
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await p.evaluate(async()=>{await navigator.serviceWorker.ready;await document.fonts.ready});
    assert.equal(await p.locator('[data-distance="0"]').innerText(),'37');
    const cache=await p.evaluate(async()=> (await (await caches.open((await caches.keys())[0])).keys()).map(a=>a.url));
    assert.equal(cache.length,20);
    const manifest=await p.evaluate(async()=>await(await fetch('manifest.webmanifest')).json());
    assert.equal(manifest.name,'ZENJI BLOCKS GAMES');
    assert.equal(manifest.display,'fullscreen');
    assert.equal(manifest.orientation,'landscape');
    for (const f of manifest.icons) {
      const width=await p.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth},f.src);
      assert.equal(width,+f.sizes.split('x')[0]);
    }
    console.log('PASS service worker installed, 20 cached entries, 3 install icons, landscape manifest');
    allow=false;
    await ctx.setOffline(true);
    await p.reload({waitUntil:'load'});
    await p.waitForSelector('#track .friend');
    await p.evaluate(async()=>{await document.fonts.ready; await Promise.all(['desert','snow','beach','night'].map(async scene=>{let i=new Image();i.src='assets/'+scene+'.webp';await i.decode()}))});
    console.log('PASS offline reload with network disabled, all backgrounds decode');
    if(process.argv.includes('--games')){
      const rounds=await require('./activities.cjs')(p);
      assert.deepEqual(errors,[]);
      assert.deepEqual(blocked,[]);
      console.log('PASS '+rounds.length+' integrated rounds offline, no browser errors or network requests');
      return;
    }
    for(const scene of ['snow','beach','night','desert']){
      await tap('[data-world="'+scene+'"]');
      assert((await p.locator('#land').evaluate(el=>getComputedStyle(el).backgroundImage)).includes(scene+'.webp'));
    }
    await tap('[data-open="37"]');
    await number(37);
    await p.waitForFunction(()=>window.plays.length>0);
    assert(await p.evaluate(()=>{
      const s=window.plays.at(-1);
      if(s[0]!==ZenjiClips.offsets[37][0]||s[3]!=='running')return false;
      let prev=0;
      for(let i=0;i<=100;i++){const [start,d]=ZenjiClips.offsets[i];if(d<=0||start<prev||start+d>s[2])return false;prev=start+d;}
      return true;
    }));
    await tap('#wave');await tap('#jump');await tap('#repeat');
    await tap('#favorite');await nav('heart');
    await tap('.tile[data-open="37"]');await number(37);
    await tap('#sound');
    let last=await p.evaluate(()=>window.plays.length);
    await tap('#repeat');
    assert.equal(await p.evaluate(()=>window.plays.length),last);
    await tap('#sound');
    await tap('#settings');
    await tap('#voice');await tap('#listen');
    assert.equal(await p.evaluate(()=>window.plays.length),last);
    await tap('#effects');await tap('#calm');await tap('#reducedMotion');
    await p.locator('#volume').press('Home');await p.locator('#volume').press('ArrowRight');
    assert.equal(await read('output'),'5%');
    await p.reload();
    await tap('#settings');
    for(const q of ['voice','effects','calm','reducedMotion'])assert.equal(await p.locator('#'+q).isChecked(),['calm','reducedMotion'].includes(q));
    assert.equal(await read('output'),'5%');
    assert.equal(await p.locator('#game.calm.still').count(),1);
    if(await p.locator('#fullscreen').isVisible()) {
      await tap('#fullscreen');await p.waitForFunction(()=>!!document.fullscreenElement);
      await tap('#fullscreen');await p.waitForFunction(()=>!document.fullscreenElement);
      console.log('PASS enter and exit full screen');
    }
    await tap('#voice');await tap('#effects');await tap('#calm');
    await p.locator('#volume').press('End');await tap('#listen');await tap('#done');
    await nav('heart');await tap('.tile[data-open="37"]');await tap('#favorite');await nav('heart');
    assert.equal(await p.locator('.tile').count(),0);
    await tap('.empty button');await number(37);
    console.log('PASS scenes, favorites, local preferences after reload, voice clip timing, Web Audio playback, mute, voice and effects controls');
    for(const n of [1,36,37,38,39,100]){
      await pick(n);await number(n);
      await p.waitForFunction(v=>window.plays.at(-1)?.[0]===window.ZenjiClips.offsets[v][0],n);
      await nav('map');
      assert.equal(await read('[data-distance="0"]'),String(n));
      await tap('[data-open="'+n+'"]');await number(n);
    }
    await pick('٣٧');await number(37);
    await tap('.next');await number(38);await tap('.prev');await number(37);
    await tap('#logo');
    await tap('.next');await p.waitForFunction(()=>document.querySelector('[data-distance="0"]').dataset.open==='38');
    await tap('.prev');await p.waitForFunction(()=>document.querySelector('[data-distance="0"]').dataset.open==='37');
    const cdp=await ctx.newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:930,y:441}]});
    for(let i=1;i<=10;i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:930-i*34,y:441}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.waitForFunction(()=>+document.querySelector('[data-distance="0"]').dataset.open>37);
    await p.waitForTimeout(550);
    const scrolled=await p.locator('#trail').evaluate(el=>el.scrollLeft);
    await p.mouse.move(410,390);await p.mouse.down();await p.mouse.move(795,390,{steps:12});await p.mouse.up();
    assert(await p.locator('#trail').evaluate(el=>el.scrollLeft)<scrolled);
    console.log('PASS 1, 36–39 and 100, Arabic digits, map navigation, touch swipe, mouse drag');
    await pick(37);
    for(let n=1;n<=37;n++)await tap('#actor [data-block="'+n+'"]');
    assert.equal(await read('#score'),'37 / 37');
    await tap('#repeat');await tap('#countNext');await tap('#actor [data-block="1"]');
    assert.equal(await read('#score'),'1 / 37');
    await tap('#reshape');
    assert.equal(await p.locator('#actor .touched').count(),1);
    await tap('#repeat');
    assert.equal(await read('#score'),'0 / 37');
    await nav('gallery');
    const nums=await p.locator('.tile').evaluateAll(bs=>bs.map(b=>[Number(b.dataset.open),b.querySelectorAll('[data-block]').length]));
    assert.deepEqual(nums,Array.from({length:100},(_,i)=>[i+1,i+1]));
    for(const n of [91,51,31,1]){
      await tap('[data-row="'+n+'"]');
      await p.locator('.tile[data-open="'+n+'"]').waitFor();
      assert(await p.locator('.tile[data-open="'+n+'"]').evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
    }
    console.log('PASS every gallery number exactly once and in order, row jumps, 37 direct square taps and no repeat counting');
    // Use actual DOM buttons. Reopen the gallery before each pick to exercise the entire flow.
    const summary=await p.evaluate(async()=>{
      let total=0,arrangements=0;
      const q=s=>document.querySelector(s);
      const check=(flag,msg)=>{if(!flag)throw Error(msg);};
      for(let n=1;n<=100;n++){
        if(!q('#roster'))q('#dock [data-view=gallery]').click();
        q('.tile[data-open="'+n+'"]').click();
        check(q('.id-line .numeral').textContent===String(n),'open '+n);
        check(q('#equation').textContent===n+' = '+(n-n%10)+' + '+(n%10),'number bond '+n);
        for(let shape=0;shape<(n===1?1:n===2?2:3);shape++){
          if(shape)q('#reshape').click();
          const cells=Array.from(document.querySelectorAll('#actor [data-block]'));
          check(cells.length===n,'count '+n);
          check(new Set(cells.map(c=>c.getAttribute('x')+','+c.getAttribute('y'))).size===n,'overlap '+n);
          check(cells.every((c,i)=>+c.dataset.block===i+1&&+c.dataset.group===Math.floor(i/10)),'ids '+n);
          const rect=q('#stage').getBoundingClientRect();
          for (const c of cells){
            const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
            check(r.width>0&&Math.abs(r.height-r.width)<.02&&y>rect.top&&y<rect.bottom,'square '+n);
            check(document.elementFromPoint(x,y)===c,'blocked hit '+n+' shape '+shape+' cell '+c.dataset.block);
          }
          total+=n;arrangements++;
        }
        if(n%10===0)await new Promise(requestAnimationFrame);
      }
      return {arrangements,total};
    });
    console.log('PASS gallery → Free Play for 100/100. Unique coordinates and unobstructed cell centers',summary);
    await nav('map');
    const mapCount=await p.evaluate(async()=>{
      const trail=document.querySelector('#trail'),step=parseFloat(trail.style.getPropertyValue('--step'));
      for(let n=1;n<=100;n++){
        trail.scrollLeft=(n-1)*step;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const node=document.querySelector('[data-distance="0"]');
        if(+node.dataset.open!==n||node.querySelectorAll('[data-block]').length!==n)throw Error('map position '+n);
      }
      return 100;
    });
    assert.equal(mapCount,100);
    assert.deepEqual(errors,[]);
    assert.deepEqual(blocked,[]);
    console.log('PASS all 100 map positions and contents, no browser errors or network requests while offline');
  } finally {await browser.close();}
}
run().catch(err=>{console.error(err);process.exitCode=1});
