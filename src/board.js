// ── 語の箱と文：タップで置く・指で動かす・入れかえる ──
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MEAN=new Set();// 意味を出している語
let meanAll=false;
const capIf=(x,first)=>first?cap(W[x].en):W[x].en;
class Board{
  // o:{tray,seq,wantQ,lock,ghost,onChange(seq,why),onWord(x)}
  constructor(el,o){this.el=el;this.o=o;this.seq=o.seq?[...o.seq]:[];this.el.classList.add('board');if(o.lock)this.el.classList.add('lock');
    el.innerHTML=`<div class="strip"><div class="sent" aria-label="文"></div><div class="sbt"></div></div>`+(o.lock?'':`<div class="tray"><div class="words" aria-label="語の箱"></div><div class="tbt"></div></div>`);
    this.sent=$('.sent',el);this.words=$('.words',el);this.hl=[];this.down=this.down.bind(this);el.addEventListener('pointerdown',this.down);el.addEventListener('keytap',e=>{const b=e.target;this.tap(b.dataset.x,b.dataset.i!=null)});this.render(1)}
  roles(){const q=this.seq,v=look(q,this.o.tray,this.o.wantQ);this.v=v;return v.roles||q.map(x=>null)}
  blk(x,i,role){const w=W[x],inS=i>=0,r=role||null,on=meanAll||MEAN.has(x),g=gloss(x,r,this.v&&(this.v.m||(r&&this.guess))),pc=r||w.pos;
    const lab=r?ROLE[r]:POS[w.pos];
    return`<button type="button" class="blk c-${r||('t-'+w.pos)}${inS?' ins':''}${this.hl.includes(x)?' hl':''}" data-x="${x}" ${inS?`data-i="${i}"`:''} aria-label="${w.en}"><b lang="en">${capIf(x,i===0)}</b><i class="mean${on?' on':''}">${on?R(g.t)+(g.p?`<em>${g.p}</em>`:''):inS&&!this.o.nomean?`<span class="q">${R('意味')}</span>`:'&nbsp;'}</i><span class="tab">${R(lab)}</span></button>`}
  rects(){const m=new Map();$$('.blk',this.el).forEach(b=>m.set(b.dataset.x,b.getBoundingClientRect()));return m}
  render(now){const old=now?null:this.rects();const roles=this.roles(),q=this.seq,v=this.v;
    this.guess=v.m||{t:'act',v:(q.map(x=>W[x].v).find(Boolean))||'',s:q.find((x,i)=>roles[i]==='s')};if(!v.m&&q.some(x=>W[x].pos==='p'))this.guess={t:'pos',s:this.guess.s||'box'};
    let h=q.map((x,i)=>this.blk(x,i,roles[i])).join('');
    if(this.o.ghost!==false&&v.st==='part')h+=`<span class="ghost c-${v.next}"><i>${q.length?'':''}</i><span class="tab">${R(ROLE[v.next])}</span></span>`;
    if(v.st==='ok')h+=`<span class="end">${isQ(q)?'?':'.'}</span>`;
    this.sent.innerHTML=h;this.sent.classList.toggle('many',q.length>=5);
    if(this.words)this.words.innerHTML=this.o.tray.map(x=>q.includes(x)?`<span class="hole" data-h="${x}">${this.blk(x,-1)}</span>`:this.blk(x,-1)).join('');
    this.words&&$$('.hole .blk',this.words).forEach(b=>{b.tabIndex=-1;b.disabled=true;b.removeAttribute('data-x')});
    if(old)for(const b of $$('.blk[data-x]',this.el)){const a=old.get(b.dataset.x);if(!a)continue;const c=b.getBoundingClientRect(),dx=a.left-c.left,dy=a.top-c.top;if(Math.abs(dx)+Math.abs(dy)<2)continue;const arc=this.arc&&Math.abs(dx)>20?-46*Math.sign(dx):0;
      try{b.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx/2}px,${dy/2+arc}px)`,offset:.5},{transform:'none'}],{duration:this.arc?620:260,easing:'cubic-bezier(.3,.8,.3,1)'})}catch(e){}}
    this.arc=0}
  set(q,why,arc){this.seq=q;this.hl=[];this.arc=arc;this.render();this.o.onChange&&this.o.onChange(q,why)}
  mark(L){this.hl=L;$$('.blk',this.el).forEach(b=>b.classList.toggle('hl',L.includes(b.dataset.x)))}
  add(x,i=this.seq.length){if(this.seq.length>=6){return}const q=this.seq.filter(y=>y!==x);q.splice(i,0,x);this.set(q,x)}
  undo(){if(this.seq.length)this.set(this.seq.slice(0,-1),'back')}
  clear(){this.set([],'back')}
  nouns(){return this.seq.filter(x=>W[x].pos==='n')}
  swap(a,b){if(a==null){[a,b]=this.nouns()}if(!a||!b)return;const q=this.seq.map(x=>x===a?b:x===b?a:x);this.set(q,'swap',1)}
  down(e){const b=e.target.closest('.blk[data-x]');if(!b||e.button>0)return;if(this.drag)return;e.preventDefault();const x=b.dataset.x,ins=b.dataset.i!=null,x0=e.clientX,y0=e.clientY,id=e.pointerId;let cl=null,tg=null;
    b.classList.add('press');
    const mv=ev=>{if(ev.pointerId!==id)return;const dx=ev.clientX-x0,dy=ev.clientY-y0;if(!cl){if(this.o.lock||Math.hypot(dx,dy)<9)return;const r=b.getBoundingClientRect();cl=b.cloneNode(true);cl.classList.add('drag');cl.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(cl);b.classList.add('lift');this.drag=1}
      cl.style.transform=`translate(${dx}px,${dy}px) scale(1.05)`;tg=this.aim(ev.clientX,ev.clientY,x,ins);this.show(tg)};
    const up=ev=>{if(ev.pointerId!==id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);b.classList.remove('press');
      if(!cl){if(ev.type==='pointerup')this.tap(x,ins);return}
      cl.remove();this.drag=0;b.classList.remove('lift');this.show(null);if(ev.type==='pointercancel')return;
      if(!tg){if(ins)this.set(this.seq.filter(y=>y!==x),'back');return}
      if(tg.swap){if(ins)this.swap(x,tg.swap);else this.set(this.seq.map(y=>y===tg.swap?x:y),x);return}
      const q=[...this.seq];const from=q.indexOf(x);let i=tg.i;if(from>=0){q.splice(from,1);if(i>from)i--}if(q.length>=6)return;q.splice(i,0,x);if(q.join()!==this.seq.join())this.set(q,x)};
    addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
  // 指の下：語のまん中なら入れかえ、語と語の間なら入れる
  aim(px,py,x,ins){const r=this.sent.getBoundingClientRect();if(py<r.top-34||py>r.bottom+20||px<r.left-30||px>r.right+30)return null;const L=$$('.blk',this.sent);if(!L.length)return{i:0};
    const row=L.filter(b=>{const c=b.getBoundingClientRect();return py>c.top-30&&py<c.bottom+30});const C=row.length?row:L;
    for(const b of C){const c=b.getBoundingClientRect(),k=(px-c.left)/c.width;if(k<0){return{i:+b.dataset.i}}if(k<=1){if(b.dataset.x===x)return{i:+b.dataset.i};if(k<.27)return{i:+b.dataset.i};if(k>.73)return{i:+b.dataset.i+1};return{swap:b.dataset.x}}}
    return{i:+C[C.length-1].dataset.i+1}}
  show(t){$$('.blk',this.sent).forEach(b=>{b.classList.toggle('sw',!!t&&t.swap===b.dataset.x);b.classList.toggle('cl',!!t&&t.i===+b.dataset.i);b.classList.toggle('cr',!!t&&t.i===this.seq.length&&+b.dataset.i===this.seq.length-1)});this.sent.classList.toggle('over',!!t)}
  tap(x,ins){Voice.unlock();if(!ins){SFX.put();this.add(x);return}
    if(MEAN.has(x)){MEAN.delete(x)}else if(!meanAll)MEAN.add(x);else{meanAll=false;W&&this.o.tray.forEach(y=>y!==x&&MEAN.add(y));this.o.onMean&&this.o.onMean()}
    this.render(1);Voice.say(W[x].en);this.o.onWord&&this.o.onWord(x)}
}
