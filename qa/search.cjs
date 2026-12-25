// Use the same standalone file as a parent. No HTTP or local server.
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1024,height:768}});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    await p.addInitScript(()=>{
      const start=AudioBufferSourceNode.prototype.start;
      window.calls=[];
      AudioBufferSourceNode.prototype.start=function(...args){window.calls.push([args[1],args[2]]);return start.apply(this,args)};
    });
    await p.goto(pathToFileURL(process.argv[2]||'Zenji-Blocks-Games.html').href);
    await p.locator('[data-open="37"]').tap();
    await p.waitForFunction(()=>window.calls.length);
    const result=await p.evaluate(async()=>{
      const q=sel=>document.querySelector(sel);
      let blocks=0;
      for(let n=1;n<=100;n++){
        q('#search').value=String(n);
        q('#search').dispatchEvent(new Event('input',{bubbles:true}));
        q('#go').click();
        await Promise.resolve();
        const count=document.querySelectorAll('#actor [data-block]').length;
        const clip=window.calls.at(-1);
        if(count!==n||q('#actor svg').dataset.number!==String(n)||q('.id-line .numeral').textContent!==String(n))throw Error('Number '+n);
        if(!clip||clip[0]!==ZenjiClips.offsets[n][0]||clip[1]!==ZenjiClips.offsets[n][1])throw Error('Speech '+n);
        blocks+=count;
        if(n%10===0)await new Promise(requestAnimationFrame);
      }
      return blocks;
    });
    assert.equal(result,5050);
    assert.deepEqual(errors,[]);
    console.log('PASS offline search for 1–100, 5,050 squares, every numeral and matching recording started');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
