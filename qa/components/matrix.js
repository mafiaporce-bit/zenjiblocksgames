()=> {
const failures={};
const checks={};
const el=s=>document.querySelector(s);
const hit=(name,after='')=>el('[data-za="'+name+'"]'+after).click();
const all=s=>Array.from(document.querySelectorAll(s));
for (let n = 1; n<=100; n++) for (const mode of ['find','order','trace','build','count','math']) {
  openAct(mode,n);
  const ok=(cond, msg)=>{if(!cond)throw Error(mode+' '+n+': '+msg);checks[mode]=(checks[mode]||0)+1};
  const complete = ()=>el('.za').dataset.complete==='true';
  const byV=v=>'[data-value="'+v+'"]';
  try {
     ok(!complete(),'already complete');
     hit('speak');
     if(mode==='build'){
       if (n<10) {hit('ten');ok(+el('.za-stage').dataset.total===0,'overfill');}
       for(let i=0;i<Math.floor(n/10);i++) hit('ten');
       for(let i=0;i<(n%10);i++)hit('one');
       ok(complete(),'build complete');
       const units=()=>all('.za-board [data-kind="1"]').length;
       const tens=()=>all('.za-board [data-kind="0"]').length;
       ok(units()===n%10 && tens()===n-n%10,'groups');
       hit('undo');
       ok(!complete(),'undo did not update');
       hit(n%10===0?'ten':'one');
       if (n>=10) {
         hit('again');
         for(let j=0;j<10;j++)hit('one');
         ok(tens()===10&&units()===0,'regroup');
         hit('undo');
         ok(tens()===0&&units()===9,'ungroup');
         hit('one');
         for(let j=0;j<Math.floor(n/10)-1;j++)hit('ten');
         for(let j=0;j<n%10;j++)hit('one');
       }
     }else if(mode==='math'){
        for (const operator of ['plus','minus']) {
           hit(operator);
           const [a,b] = el('.za-sum').textContent.match(/[0-9]+/g).map(Number);
           const answer = operator==='plus'?a+b:a-b;
           ok(answer===+el('.za-stage').dataset.answer,'result');
           ok(el('.za-model').querySelectorAll('.za-token').length===Math.max(a,answer),'token count');
           hit('answer',':not('+byV(answer)+')');
           ok(!complete(),'wrong accepted');
           hit('answer',byV(answer));
           ok(complete(),'answer not accepted');
        }
     }else if(mode==='find'){
        hit('friend',':not('+byV(n)+')');
        ok(!complete(),'wrong accepted');
        hit('friend',byV(n));
     }else if(mode==='trace'){
        for(const path of all('.za-ink')){
            const ctm=path.getScreenCTM();
            const L=path.getTotalLength();
            for(let i=0;i<L+4;i+=4){
              const {x,y}=path.getPointAtLength(i).matrixTransform(ctm);
              path.dispatchEvent(new PointerEvent(i===0?'pointerdown':i>=L?'pointerup':'pointermove',{bubbles:true,pointerId:1,isPrimary:true,clientX:x,clientY:y}));
            }
        }
     }else if(mode==='count'){
        for(let i=0;i<n;i++){
          if(i && i%10===0)hit('group');
          const x=el('[data-za="tile"]:not([data-counted])');
          x.click();x.click();
          ok(+el('.za-stage').dataset.total===i+1, 'wrong count after '+i);
        }
     }else if(mode==='order'){
        const sorted=all('[data-za="sort"]').sort((a,b)=>+a.dataset.value-(+b.dataset.value));
        sorted[3].click();
        ok(!el('.za-placed'),'wrong accepted');
        sorted.forEach(x=>x.click());
     }
     ok(complete(),'incomplete');
     hit('again');
     ok(!complete(),'did not reset');
     hit('next');
     ok(+el('.za').dataset.target===(mode==='order'?(n>=97?1:n+4):n%100+1),'target');
  } catch (e){ failures[mode]=e.message; }
}
return {failures,checks};
}
