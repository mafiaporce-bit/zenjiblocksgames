// Run this on the single-file preview while completely offline.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const file=process.argv[2]||'Zenji-Blocks-Games.html';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    const c=await browser.newContext({hasTouch:true,offline:true});
    const p=await c.newPage(),errors=[],external=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().startsWith('http'))external.push(r.url())});
    await p.addInitScript(()=>{
      const start=AudioBufferSourceNode.prototype.start;
      window.calls=[];
      AudioBufferSourceNode.prototype.start=function(...args){window.calls.push(args[1]);return start.apply(this,args)};
    });
    await p.goto(pathToFileURL(file).href);
    await p.waitForFunction(()=>window.ZENJI_LOCAL&&window.ZenjiClips&&window.Blocks);
    await p.locator('[data-open="37"]').tap();
    await p.waitForFunction(()=>window.calls.at(-1)===window.ZenjiClips.offsets[37][0]);
    await p.locator('[data-view="games"]').tap();
    await p.locator('[data-view="math"]').tap();
    await p.waitForFunction(()=>window.calls.at(-2)===window.ZenjiClips.offsets.plus[0]);
    await p.locator('[data-za="minus"]').tap();
    await p.waitForFunction(()=>window.calls.at(-2)===window.ZenjiClips.offsets.minus[0]);
    console.log('PASS local HTML, no network, recorded 37, plus and minus');
    const sizes=[[1280,800],[844,390],[568,320],[390,844],[768,1024],[320,568],[1024,768],[1920,1080],[800,1280],[915,412]];
    for(const [width,height] of sizes) {
      await p.setViewportSize({width,height});
      const issues=await p.evaluate(async()=>{
        const problems=[],q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
        function check(selector,label){
          for (const b of all(selector)){
            if(!b.getClientRects().length) continue;
            const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            if(!hit || !b.contains(hit))problems.push([label,b.id||b.getAttribute('data-block')||b.tagName,hit?.id||hit?.tagName]);
          }
        }
        const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        q('#settings').click();
        if(!q('#reducedMotion').checked)q('#reducedMotion').click();
        await frame();
        for(const view of ['map','free','games','settings','gallery']){
          q((view==='settings'?'':'#dock ')+'[data-view='+view+']').click();
          await frame();
          check('#bar button,#dock button,#bar input,.toy,.side,.jumps button,.sheet-head button,#favorite,#countNext,#games-list button,#actor [data-block]',view);
        }
        for(const view of ['find','build','trace','count','order','math']){
          q('#dock [data-view=games]').click();
          q('[data-view='+view+']').click();
          await frame();
          check('.za button',view);
        }
        return problems;
      });
      assert.equal(issues.length,0,width+'x'+height+' covered targets '+JSON.stringify(issues.slice(0,4)));
      console.log('PASS '+width+'x'+height);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
