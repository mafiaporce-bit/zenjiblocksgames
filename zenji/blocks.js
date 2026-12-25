/* Shared square geometry. Block 1 is at the bottom left. Index, ten and
   coordinates are stable data, never estimated from a picture. */
(() => {
  'use strict';
  const colors = [
    ['#ff5e65','#9d2043','#ffcb32'],['#ff982b','#b44815','#56d8ff'],
    ['#4ab6ff','#1653b6','#ffcf26'],['#ffbd1f','#b96213','#fb7653'],
    ['#eb63ba','#a6277f','#ffe655'],['#83d935','#32823c','#32eac5'],
    ['#ac77ff','#6532b5','#ffc33a'],['#13d3c5','#00778a','#ffb82f'],
    ['#ff6586','#b32254','#ffe04a'],['#489cff','#15459c','#45efca']
  ];
  // Adjacent tens alternate shades. Remaining units use the accent.
  const alternate=['#ff9799','#ffca6b','#8fe6ff','#ffe276','#ffaff3',
    '#bef261','#d5adff','#76f2e1','#ffa4b8','#8cd5ff'];
  const range = n => Array.from({length:n},(_,i)=>i);
  function geometry(n,shape=0) {
    if(!Number.isInteger(n)||n<1||n>100) throw new RangeError('Choose 1–100');
    const root=Math.sqrt(n);
    let w = n<4 ? 1 : n<10 ? (n<7?2:3) : n<16 ? 3 : n<=20 ? 4 : n<=40 ? 5 : n<=50 ? 6 : n<=65 ? 7 : n<=80 ? 8 : n<=90 ? 9 : 10;
    if (Number.isInteger(root)) w=root;
    if (shape===1) w = Math.min(n, Math.max(w+1, n<=6?n:Math.ceil(root*1.48)));
    if (shape===2) w = Math.max(1, Math.floor(root*.64));
    if (shape===1 && n>=20 && w!==10) w=10;
    if (shape===2 && n>=51) w=5;
    if (n<=3 && shape===2) w=n===3?2:1;
    const h = Math.ceil(n/w);
    const cells = range(n).map(i => {
      const row=Math.floor(i/w);
      const offset = (row===h-1 && n%w && !shape) ? Math.floor((w-n%w)/2) : 0;
      return {x:i%w+offset,y:h-row-1,id:i+1,group:Math.floor(i/10),ones:n>=10&&i>=n-n%10};
    });
    return {w,h,cells};
  }
  function defs() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none"><defs>
    <linearGradient id="candy" x2="0" y2="1"><stop stop-color="white" stop-opacity=".42"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#342050" stop-opacity=".12"/></linearGradient>
    <g id="cell"><rect x=".5" y=".5" width="31" height="31" rx="5.2" fill="currentColor"/><rect x="1.6" y="1.1" width="28.8" height="27.6" rx="4.6"/><rect x="1.6" y="1.1" width="28.8" height="27.6" rx="4.6" fill="url(#candy)"/><path d="M4.8 10V7Q5 4 8 4H23" stroke-width="2.5" stroke="white" stroke-opacity=".55" fill="none" stroke-linecap="round"/></g>
    <g id="iris"><ellipse cy="2" rx="12.9" ry="15.2" fill="#392252" opacity=".16"/><ellipse rx="12.8" ry="15.3" fill="white" stroke="#392450" stroke-width="1.35"/><ellipse cx="1" cy=".8" rx="8.6" ry="11.2" fill="#242043"/><ellipse cx="1.6" cy="6" rx="6" ry="4.8" fill="#4e4981"/><ellipse cx="1" cy=".2" rx="7.4" ry="9" fill="#1e1b3f"/><circle cx="-1.6" cy="-4" r="3.7" fill="#fff"/><circle cx="4.1" cy="4.8" r="1.8" fill="#fff"/></g>
    <g id="palm"><path fill="currentColor" d="M-6 4Q-17 -2 -13 -6Q-11 -9 -7 -6Q-11 -16 -6 -17Q-2 -18 -1 -12Q-1 -21 4 -20Q8 -19 6 -11Q11 -18 14 -14Q17 -11 11 -5Q18 -8 18 -3Q18 1 9 7Q1 12 -6 4Z"/><path d="M-4 -4Q1 -7 5 -5" fill="none" stroke="#fff" stroke-width="3" opacity=".28" stroke-linecap="round"/></g>
    <g id="boot"><path d="M-10 -7Q-6 -15 4 -10Q17 -10 19 1Q18 9 2 9Q-13 10 -10 -7" fill="currentColor"/><path d="M-8 3Q4 6 16 2" stroke="#fff" opacity=".75" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M3 -7L8 -6" stroke="#fff" stroke-width="2.7" opacity=".48" stroke-linecap="round"/></g>
    <path id="littleStar" d="M0 -14L4 -5 14 -4 7 3 9 13 0 8 -9 13 -7 3 -14 -4 -4 -5Z" stroke-linejoin="round" stroke-width="3" stroke="#f08119" fill="#fff048"/>
    </defs></svg>`;
  }
  function ornament(n,x,y,s) {
    const kind = n===100?7:n%10;
    const decorations = [
      '<path d="M0 2Q-24 -16 -29 -4T-24 14Q-15 15 0 6Q26 20 28 8T25 -10Q15 -11 0 2" fill="#ed426d" stroke="#a01a54" stroke-width="2"/><circle r="7" fill="#ffca25"/>',
      '<path d="M0 3Q-3 -17 -18 -16Q-13 0 0 3Q6 -19 22 -19Q19 -2 0 3" stroke="#348a56" stroke-width="3" fill="#8ae453"/>',
      '<use href="#littleStar"/>',
      '', '',
      '<g fill="#fff5fd" stroke="#df6596" stroke-width="1.8">'+range(5).map(i=>`<circle cy="-11" r="8.2" transform="rotate(${72*i})"/>`).join('')+'<circle r="8" fill="#ffbf20"/></g>',
      '<path d="M-22 6Q-21 -18 1 -15Q23 -14 24 5Z" fill="#43c5ff" stroke="#226abe" stroke-width="2"/><path d="M-20 3Q-39 1 -33 8L23 8L23 2Z" fill="#0b82d6"/><circle cy="-15" r="4" fill="#12549c"/>',
      '<path d="M-23 3L-28 -22L-11 -11L0 -29L11 -11L28 -22L23 3Z" fill="#ffdf29" stroke-linejoin="round" stroke="#d9730f" stroke-width="2.6"/><g fill="#fff77a" stroke="#f5921d" stroke-width="2"><circle cx="-28" cy="-22" r="4"/><circle cy="-29" r="4"/><circle cx="28" cy="-22" r="4"/></g><rect x="-25" y="-3" width="50" height="8" rx="4" fill="#ffb01a" stroke="#dc6b16" stroke-width="2"/><path d="M0 -17L6 -10L0 -3L-6 -10Z" fill="#f35771"/>',
      '<path d="M0 2Q-24 -16 -29 -4T-24 14Q-15 15 0 6Q26 20 28 8T25 -10Q15 -11 0 2" fill="#a464ff" stroke="#6625b7" stroke-width="2"/><circle r="7" fill="#ffe939"/>',
      '<path d="M0 0Q-5 -16 -18 -14Q-16 -6 0 0Q-5 -19 9 -20Q15 -7 0 0Q10 -10 22 -9Q20 0 0 0" fill="#1c65bd"/>'
    ];
    return decorations[kind] ? `<g transform="translate(${x} ${y}) scale(${s}) rotate(${[8,0,-8,0,0,-14,-9,6,15,5][kind]})">${decorations[kind]}</g>` : '';
  }
  function character(n,shape=0) {
    const {w,h,cells}=geometry(n,shape), W=w*32, H=h*32;
    const [base,dark,accent]=colors[n%10], mainScale=Math.min(W,Math.max(42,H*1.1));
    const leg=Math.max(.35,Math.min(2.3,mainScale/120)), reach=leg*32;
    const fs=Math.min(W/91,H/87,Math.max(.5,Math.min(2.9,W/108)));
    const mid=W/2, full=(n%w&&h>1)?32:0, eyeY=full+(H-full)*.40;
    const top=cells.filter(c=>!c.y), tip=(top[0].x+top.length*.5)*32;
    const cap=Math.min(leg*1.05,top.length*.63);
    const shade = n%10===3?'#cb7610':'#e47616';
    const body=cells.map(c=>{
      const color=c.ones?accent:c.group%2?alternate[n%10]:base, border=c.ones?(accent==='#45efca'||accent==='#32eac5'?'#128f83':shade):dark;
      const light=(!c.ones&&c.group%2===1);
      return `<use href="#cell" data-block="${c.id}" data-group="${c.group}" x="${32*c.x}" y="${32*c.y}" fill="${color}" color="${border}"${light?' class="ten-alt"':''}/>`;
    }).join('');
    const armY=Math.min(H*.78,full+(H-full)*.56);
    const arms=[-1,1].map(side=>{
      const up=side===1&&n%3!==0||side===-1&&n%4===0;
      return `<g transform="translate(${side===1?W-3:3} ${armY}) scale(${leg*side} ${leg})"><g class="${side===1?'arm-right':'arm-left'}"><path d="M-5 0Q14 3 24 ${up?-17:18}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><use href="#palm" transform="translate(25 ${up?-18:20}) rotate(${up?20:125}) scale(.73)"/></g></g>`;
    }).join('');
    const feet=[-1,1].map(side=>`<g transform="translate(${mid+side*mainScale*.218} ${H-3}) scale(${leg*side} ${leg})"><path d="M0 -5Q-2 8 1 22" fill="none" stroke="currentColor" stroke-width="10"/><use href="#boot" y="22"/></g>`).join('');
    const eyes=[-1,1].map(side=>`<g transform="translate(${side*17} 0) scale(${-side} 1)"><path d="M-10 ${n%4===1?-22:-18}Q-4 -24 5 -20" fill="none" stroke="#35203c" stroke-width="3.6" stroke-linecap="round"/><use href="#iris" class="pupil"/></g>`).join('');
    const mouth = n%3===0 ? '<path d="M-12 19Q1 34 12 19" stroke="#331837" stroke-width="4" fill="none" stroke-linecap="round"/>' :
    '<path d="M-14 18Q0 21 14 18C12 39 -10 39 -14 18" stroke="#392043" stroke-width="2.3" fill="#471c3d" stroke-linejoin="round"/><path d="M-8 28Q0 22 8 28Q1 36 -8 28" fill="#ff7584"/>';
    const face=`<g class="face" transform="translate(${mid} ${eyeY}) scale(${fs})"><g fill="#ff6582" opacity=".86"><ellipse cx="-30" cy="13" rx="9" ry="5"/><ellipse cx="30" cy="13" rx="9" ry="5"/></g>${eyes}<g class="grin">${mouth}</g></g>`;
    const pad=reach*1.26, above=Math.max(0,cap*36);
    return `<svg viewBox="${-pad} ${-above} ${W+2*pad} ${H+reach+above+2}" class="friend" data-number="${n}" data-shape="${shape}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" color="${dark}"><g class="limbs">${feet}${arms}</g><g class="cells">${body}</g>${face}<g class="hat">${ornament(n,tip,1,cap)}</g></svg>`;
  }
  window.Blocks={geometry,character,defs,colors};
})();
