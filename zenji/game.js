(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const {character,defs}=window.Blocks;
  const numbers=Array.from({length:100},(_,i)=>i+1);
  const modes={find:'Find the Number',build:'Build a Number',trace:'Number Tracing',count:'Counting Adventure',order:'Number Order',math:'Add & Subtract'};
  const views={map:'Explore',gallery:'Numbers',games:'Games',free:'Free Play',heart:'Favorites'};
  const scenes={desert:'Desert',snow:'Snow',beach:'Beach',night:'Night'};
  const prefs={volume:65,voice:true,effects:true,muted:false,calm:false,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,world:'desert',favorites:[]};
  const storageKey='zenji.preferences.1';
  try {
    const stored=JSON.parse(localStorage.getItem(storageKey));
    if (stored) for (const key of Object.keys(prefs)) if (typeof stored[key]===typeof prefs[key]) prefs[key]=stored[key];
  } catch {}
  if(!Object.hasOwn(scenes,prefs.world)) prefs.world='desert';
  prefs.favorites=numbers.filter(n=>Array.isArray(prefs.favorites)&&prefs.favorites.includes(n));
  const save=()=>{try {localStorage.setItem(storageKey,JSON.stringify(prefs));} catch{}};
  const audio=gameAudio(prefs);
  const stage=$('#stage'), search=$('#search');
  let current=37, view='map', prior='map', shape=0, counted=new Set(), teardown, installRequest;
  const still=()=>prefs.reducedMotion||prefs.calm;
  const arrow=(left=false)=>`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${left?'M20 6L10 16L20 26':'M12 6L22 16L12 26'}" stroke="currentColor" fill="none" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const sideButtons=()=>`<button class="side prev" aria-label="Previous number" data-move="-1">${arrow(true)}</button><button class="side next" aria-label="Next number" data-move="1">${arrow()}</button>`;
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const announce=s=>{$('#announce').textContent=s};
  $('#game').insertAdjacentHTML('afterbegin',defs());
  $('#go').innerHTML=arrow();
  $('#settings').innerHTML=icon('settings');
  $('#worlds').innerHTML=Object.entries(scenes).map(([key,name])=>`<button aria-label="${name}" data-world="${key}">${icon(key)}<span>${name}</span></button>`).join('');
  $('#dock').innerHTML=Object.entries(views).map(([key,name])=>`<button data-view="${key}">${icon(key)}<span>${name}</span></button>`).join('');
  function sync() {
    const game=$('#game');
    game.dataset.scene=prefs.world;
    game.classList.toggle('still',still());
    game.classList.toggle('calm',prefs.calm);
    $('#sound').innerHTML=icon(prefs.muted?'mute':'sound');
    $('#sound').setAttribute('aria-label',prefs.muted?'Turn sound on':'Mute sound');
    $('#sound').setAttribute('aria-pressed',!prefs.muted);
    for (const button of all('[data-world]')) button.setAttribute('aria-pressed',button.dataset.world===prefs.world);
    audio.adjust();
  }
  function choose(n) {
    if(!Number.isInteger(n)||n<1||n>100) return;
    current=n;
    $('#game').dataset.number=n;
  }
  function show(next,n=current) {
    if(next==='settings'&&view!=='settings') prior=view;
    if(teardown) teardown();
    teardown=null;
    window.Activities.destroy();
    audio.stop();
    choose(n);
    view=next;
    stage.replaceChildren();
    stage.className='page-'+view;
    $('#game').dataset.page=view;
    for(const b of all('#dock button')) {
      if(b.dataset.view===(modes[view]?'games':view)) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
    switch(view) {
      case 'map': return map();
      case 'gallery': case 'heart': return gallery();
      case 'free': return free();
      case 'games': return games();
      case 'settings': return settings();
      default:
        window.Activities.mount(stage,view,{n:current,character,icon,say:audio.say,sfx:audio.sfx,select:choose,settings:prefs});
    }
  }
  function map() {
    stage.innerHTML=`<div id="trail" role="region" aria-label="Scroll to explore numbers 1 to 100"><div id="track"></div></div>${sideButtons()}`;
    const trail=$('#trail'), track=$('#track');
    let step=0, focus=-1, drag, moved=false, frame, target;
    const pool=new Map();
    function position(n) {
      const number=Math.max(1,Math.min(100,n));
      if(focus===number) return;
      focus=number;
      choose(focus);
      for(const [v,btn] of pool) if(Math.abs(v-focus)>4){btn.remove();pool.delete(v);}
      const subset=numbers.slice(Math.max(0,focus-5),focus+4);
      for (const v of subset) {
        if(!pool.has(v)) {
          const b=document.createElement('button');
          b.className='wanderer';
          b.setAttribute('aria-label','Play with '+v);
          b.dataset.open=v;
          b.style.setProperty('--i',v-1);
          b.style.setProperty('--delay',(-v%7)*.55+'s');
          b.innerHTML=`<div class="pedestal"></div><div class="portrait"><span class="numeral">${v}</span>${character(v)}</div>`;
          track.insertBefore(b, pool.get(v+1)||null);
          pool.set(v,b);
        }
        const b=pool.get(v);
        b.dataset.distance=Math.min(3,Math.abs(focus-v));
        b.tabIndex=Math.abs(focus-v)<=2?0:-1;
      }
      $('.side.prev').disabled=focus===1;
      $('.side.next').disabled=focus===100;
    }
    function layout() {
      const w=trail.clientWidth;
      if(!w) return;
      step=Math.round(w*(w<550?.306:w<720&&innerHeight>innerWidth?.272:.181));
      trail.style.setProperty('--step',step+'px');
      track.style.width=(99*step+w)+'px';
      track.style.setProperty('--mid',w/2+'px');
      trail.scrollLeft=(current-1)*step;
      position(current);
    }
    function onScroll() {
      if(!step||frame) return;
      frame=requestAnimationFrame(()=>{frame=null;position(1+Math.round(trail.scrollLeft/step));});
    }
    function move(delta) {
      target=Math.min(100,Math.max(1,(target||focus)+delta));
      trail.scrollTo({left:(target-1)*step,behavior:still()?'instant':'smooth'});
    }
    stage.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>move(+b.dataset.move));
    trail.addEventListener('scroll',onScroll,{passive:true});
    trail.addEventListener('scrollend',()=>{target=null;onScroll()});
    trail.addEventListener('wheel',e=>{
      target=null;
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)) {e.preventDefault(); trail.scrollLeft+=e.deltaY;}
    },{passive:false});
    trail.addEventListener('pointerdown',e=>{
      moved=false;target=null;
      if(e.pointerType==='mouse'&&e.button===0) drag={x:e.clientX,left:trail.scrollLeft};
    });
    trail.addEventListener('pointermove',e=>{
      if(!drag||!e.buttons) return;
      if(!moved&&Math.abs(e.clientX-drag.x)<6) return;
      moved=true;trail.setPointerCapture(e.pointerId);
      trail.scrollLeft=drag.left+drag.x-e.clientX;
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']) trail.addEventListener(type,()=>{drag=null});
    trail.addEventListener('click',e=>{if(moved&&e.detail) e.stopPropagation();moved=false;},true);
    layout();
    const observer=new ResizeObserver(layout);
    observer.observe(trail);
    teardown=()=>{observer.disconnect();cancelAnimationFrame(frame);};
  }
  let collection;
  function gallery() {
    const favorite=view==='heart', list=favorite?prefs.favorites:numbers;
    // Reuse the previously built 5,050-square gallery when returning from play.
    if(!favorite && collection) {
      stage.append(collection);
      return;
    }
    stage.innerHTML=`<section class="sheet collection">
      <div class="sheet-head"><h1>${favorite?'Favorites':'All numbers'}</h1>
      ${favorite?'<button class="mini" data-view="gallery">All numbers</button>':`<div class="jumps" aria-label="Jump to row">${numbers.filter(n=>n%10===1).map(n=>`<button data-row="${n}">${n}</button>`).join('')}</div>`}
      </div>
      ${list.length?`<div class="grid-scroll"><div id="roster">${list.map(n=>`<button class="tile" data-open="${n}" aria-label="Play with ${n}"><span>${n}</span>${character(n)}${prefs.favorites.includes(n)?'<i>♥</i>':''}</button>`).join('')}</div></div>`:
      `<div class="empty">${icon('heart')}<h2>Choose a favorite</h2><p>Tap the heart in Free Play to save a number here.</p><button class="mini" data-view="free">Play with ${current}</button></div>`}
    </section>`;
    if(!favorite) {
      collection=stage.firstElementChild;
      let active;
      for(const b of all('[data-row]')) b.onclick=()=>{
        const area=$('.grid-scroll'), row=+b.dataset.row;
        const tile=$('#roster [data-open="'+row+'"]');
        area.scrollTop+=tile.getBoundingClientRect().top-area.getBoundingClientRect().top-6;
        active?.classList.remove('chosen');
        (active=tile).classList.add('chosen');
      };
    }
  }
  function games() {
    stage.innerHTML=`<section class="games-panel"><h1>Choose a game</h1>
      <div id="games-list">${Object.entries(modes).map(([key,label],i)=>`<button data-view="${key}" style="--tint:${['#b0ebff','#bdffdf','#ffe797','#ffceea','#e0d3ff','#ffdbb6'][i]}">${icon(key)}<span>${label}</span></button>`).join('')}</div></section>`;
  }
  function free() {
    shape=0;counted.clear();
    const n=current;
    const tens=n-n%10,units=n%10;
    const action=(id,name,label)=>`<button id="${id}" class="toy">${icon(name)}<span>${label}</span></button>`;
    stage.innerHTML=`${sideButtons()}
      <div class="play-layout">
        <div class="tricks">${action('wave','wave','Wave')}${action('jump','jump','Jump')}${action('reshape','shuffle','Shape')}</div>
        <div class="hero"><div class="id-line"><span class="numeral">${n}</span><button id="favorite">${icon('heart')}</button></div>
        <div id="actor"></div></div>
        <div class="play-side"><div class="count-card">
          <strong id="equation" aria-label="${n} is ${tens} plus ${units}">${n} = <b>${tens}</b> + <em>${units}</em></strong>
          <span class="instruction">Tap the blocks</span>
          <button id="countNext" aria-label="Count next block"><span id="score" aria-live="polite">0 / ${n}</span><span class="small-add">+</span></button>
          <div class="progress"><i></i></div>
        </div>${action('repeat','repeat','Replay')}</div>
      </div>`;
    const actor=$('#actor');
    function mark(block,value) {
      block.classList.add('touched');
      const text=document.createElementNS('http://www.w3.org/2000/svg','text');
      text.setAttribute('x',Number(block.getAttribute('x'))+16);
      text.setAttribute('y',Number(block.getAttribute('y'))+21);
      text.setAttribute('font-size',value===100?'13':value>9?'17':'19');
      text.setAttribute('class','block-label');
      text.textContent=value;
      block.parentNode.append(text);
    }
    function draw() {
      actor.innerHTML=character(n,shape);
      actor.firstChild.setAttribute("preserveAspectRatio","xMidYMax meet");
      for(const b of actor.querySelectorAll('[data-block]')) if (counted.has(+b.dataset.block)) mark(b,Array.from(counted).indexOf(+b.dataset.block)+1);
    }
    function heart() {
      const checked=prefs.favorites.includes(n);
      $('#favorite').setAttribute('aria-pressed',checked);
      $('#favorite').setAttribute('aria-label',checked?'Remove '+n+' from favorites':'Save '+n+' to favorites');
    }
    function animate(name) {
      actor.className=counted.size>0&&counted.size<n?'counting':'';
      if(still()) return;
      void actor.offsetWidth;
      actor.classList.add(name);
    }
    function progress() {
      const total=counted.size;
      $('#score').textContent=total+' / '+n;
      $('.progress i').style.width=100*total/n+'%';
      actor.classList.toggle('counting',total>0&&total<n);
      $('.instruction').textContent=total===n?'All counted!':'Tap the blocks';
      $('.small-add').textContent=total===n?'✓':'+';
      $('#countNext').setAttribute('aria-label',total===n?'Count again':'Count next block');
    }
    function touch(block) {
      const index=+block.dataset.block;
      if(counted.has(index)) {audio.say(Array.from(counted).indexOf(index)+1);return;}
      counted.add(index);
      mark(block,counted.size);
      progress();
      audio.say(counted.size);
      if(counted.size===n) {animate('greeting');audio.sfx('success');}
    }
    function replay() {
      counted.clear();
      draw();progress();animate('greeting');audio.say(n);
    }
    actor.onclick=e=>{
      const block=e.target.closest('[data-block]');
      if(block) touch(block);
    };
    $('#countNext').onclick=()=>{const cell=actor.querySelector('[data-block]:not(.touched)');if(cell)touch(cell);else replay();};
    $('#favorite').onclick=()=>{
      prefs.favorites=prefs.favorites.includes(n)?prefs.favorites.filter(v=>v!==n):[...prefs.favorites,n].sort((a,b)=>a-b);
      collection=null;
      save();heart();audio.sfx('soft');
      announce(prefs.favorites.includes(n)?'Saved '+n:'Removed '+n);
    };
    $('#wave').onclick=()=>{animate('waving');progress();audio.say(n);};
    $('#jump').onclick=()=>{animate('leap');progress();audio.sfx('tap');};
    $('#reshape').onclick=()=>{
      shape=(shape+1)%(n<3?2:3);
      draw();animate('shifting');progress();audio.sfx('tap');
    };
    $('#repeat').onclick=replay;
    for (const b of all('[data-move]')) {
      const next=n+Number(b.dataset.move);
      b.disabled=next<1||next>100;
      b.onclick=()=>show('free',next);
    }
    if(n===1) $('#reshape').hidden=true;
    heart();replay();
  }
  function settings() {
    const row=(key,title,detail)=>`<label class="option"><span>${title}<small>${detail}</small></span><input type="checkbox" role="switch" id="${key}" ${prefs[key]?'checked':''}></label>`;
    stage.innerHTML=`<section class="sheet parent"><div class="sheet-head"><h1>Parent settings</h1><button id="done" class="mini">Done</button></div>
      <div class="options">
        ${row('calm','Calm mode','Softer colors and voice, still characters, no effects.')}
        ${row('reducedMotion','Reduce motion','Keep the characters still.')}
        ${row('voice','Number voice','Hear each number in English.')}
        ${row('effects','Sound effects','Play gentle sounds on taps.')}
        <label class="option volume"><span>Volume <output>${prefs.volume}%</output></span><input id="volume" type="range" min="0" max="100" step="5" value="${prefs.volume}"></label>
        <div class="option setting-actions"><button id="listen" class="mini">Hear ${current}</button><button id="fullscreen" class="mini">Full screen</button><button id="install" class="mini" hidden>Install</button></div>
        <p id="notes"></p>
      </div></section>`;
    $('#done').onclick=()=>show(prior);
    $('#listen').onclick=()=>{
      if(prefs.muted||!prefs.voice||!prefs.volume) {$('#notes').textContent='Turn on the speaker, voice and volume to hear a number.';return;}
      audio.say(current);
    };
    for (const input of all('.option input')) input.oninput=()=>{
      prefs[input.id]=input.type==='checkbox'?input.checked:+input.value;
      if(input.id==='volume'){prefs.muted=false;$('.volume output').value=input.value+'%';}
      if(!prefs.voice) audio.stop();
      sync();save();
    };
    const full=$('#fullscreen');
    const refresh=()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';};
    full.hidden=!document.fullscreenEnabled;
    full.onclick=async()=>{
      try {if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('#notes').textContent='Open in a full browser window to use full screen.';}
    };
    refresh();
    document.addEventListener('fullscreenchange',refresh);
    teardown=()=>document.removeEventListener('fullscreenchange',refresh);
    setupInstall();
    $('#notes').textContent='Only favorites and preferences are saved on this device. '+(window.ZENJI_LOCAL?'This preview includes all four worlds and spoken numbers.':'Use your browser’s Install or Add to Home screen option for offline play.');
  }
  function setupInstall() {
    const b=$('#install');
    if(!b)return;
    b.hidden=!installRequest;
    b.onclick=async()=>{if(installRequest){await installRequest.prompt();installRequest=null;b.hidden=true;}};
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installRequest=e;setupInstall();});
  $('#sound').onclick=()=>{
    prefs.muted=!prefs.muted;
    if(prefs.muted) audio.stop();
    sync();save();
    if(!prefs.muted) audio.sfx();
  };
  $('#lookup').onsubmit=e=>{
    e.preventDefault();
    const n=Number(search.value);
    if(!(n>=1&&n<=100)){
      search.value='';search.placeholder='1 – 100';search.focus();announce('Choose 1 to 100');
      if(!n) show('gallery');
      return;
    }
    search.value=''; search.blur();
    show(modes[view]?view:'free',n);
  };
  search.addEventListener('input',()=>{
    search.value=search.value.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15)).replace(/[^0-9]/g,'').replace(/^0+/,'').slice(0,3);
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled) return;
    if(button.dataset.world) {
      prefs.world=button.dataset.world;sync();save();audio.sfx();announce(scenes[prefs.world]);
    } else if(button.dataset.open) {
      show('free',Number(button.dataset.open));
    } else if(button.dataset.view) {
      if(button.dataset.view==='settings'&&view==='settings') show(prior);
      else show(button.dataset.view);
      audio.sfx('tap');
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.target===search) {if(e.key==='Escape')search.blur();return;}
    if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^[0-9]$/.test(e.key)&&!e.target.matches('input')) {search.focus();search.value=e.key;e.preventDefault();return;}
    if(e.key==='Escape') show(view==='settings'?prior:modes[view]?'games':'map');
    if(view==='map'||view==='free') {
      if(e.key==='ArrowLeft')$('.prev').click();
      if(e.key==='ArrowRight')$('.next').click();
    }
  });
  sync();
  show('map');
  if(!window.ZENJI_LOCAL && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(()=>announce('Offline save unavailable'));
  }
})();
