// ── 舞台：意味を受けとって、その通りに動かす ──
let SPEED=1;const STAGES_ON=new Set();let lastT=0;
const lerp=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
function tick(t){const dt=Math.min(1/30,(t-lastT)/1000||0);lastT=t;for(const s of STAGES_ON)s.frame(dt*SPEED);requestAnimationFrame(tick)}
requestAnimationFrame(tick);
const NS='http://www.w3.org/2000/svg';const G=(h='',c='')=>{const g=document.createElementNS(NS,'g');if(c)g.setAttribute('class',c);g.innerHTML=h;return g};
class Sprite{
  constructor(kind){this.kind=kind;this.g=G(PPL[kind]?person(kind):ANI[kind]?animal(kind):THING[kind](++uid));
    const q=c=>[...this.g.querySelectorAll('.'+c)];this.p={};for(const c of['body','head','tail','l1','l2','l3','l4','a1','a2','up'])this.p[c]=q(c)[0];
    this.fc=q('face')[0];this.bm=q('bm')[0];this.mo=q('mouth')[0];this.lb=q('limb');this.bt=q('bites')[0];
    for(const k in this.p){const n=this.p[k];if(n)n._o=(n.dataset.o||'0 0')}
    this.c=null;this.mood='';this.reset()}
  reset(){this.t={x:0,y:0,s:1,sx:1,sy:1,rot:0,flip:1,run:0,ph:0,hr:0,tail:0,arm:0,arm2:null,mood:'normal',mouth:0,live:0,bite:0,o:1,bob:0}}
  set(o){Object.assign(this.t,o)}
  put(){this.c={x:this.t.x,y:this.t.y,s:this.t.s,flip:this.t.flip,hr:this.t.hr}}
  draw(dt){const t=this.t;if(!this.c)this.put();const c=this.c,k=1-Math.exp(-dt*(t.k||7));for(const f of['x','y','s'])c[f]=lerp(c[f],t[f],k);c.flip=lerp(c.flip,t.flip,1-Math.exp(-dt*12));c.hr=lerp(c.hr,t.hr,1-Math.exp(-dt*12));
    const mv=clamp((t.x-c.x)/160,-1,1),walk=!t.run&&Math.abs(t.x-c.x)>14;const run=walk?26:t.run,ph=walk?(this.wp=(this.wp||0)+dt*13):t.ph;
    const y=c.y+(walk&&!t.y?-Math.abs(Math.sin(ph))*5:0)+t.bob;
    this.g.setAttribute('transform',`translate(${c.x.toFixed(1)} ${y.toFixed(1)}) rotate(${t.rot.toFixed(1)}) scale(${(c.s*c.flip*t.sx).toFixed(3)} ${(c.s*t.sy).toFixed(3)})`);this.g.setAttribute('opacity',t.o);
    const R=(n,a)=>{const e=this.p[n];if(e)e.setAttribute('transform',`rotate(${a.toFixed(1)} ${e._o})`)};
    const w=Math.sin(ph)*run;if(this.p.l3){R('l1',w);R('l3',-w*.9);R('l2',-w);R('l4',w*.9)}else{R('l1',w*.8);R('l2',-w*.8)}
    if(PPL[this.kind]){R('a1',t.arm-w*.8);R('a2',-(t.arm2??t.arm)+w*.8)}else if(this.p.a1){R('a1',t.arm-w*.5);R('a2',-(t.arm2??t.arm)+w*.5)}
    R('head',c.hr);R('tail',t.tail);
    const md=t.mouth>0?'eat':t.mood;if(this.fc&&md!==this.mood){this.mood=md;this.fc.innerHTML=face(md,this.kind==='rabbit'?12:ANI[this.kind]?13:12)}
    if(this.bm){this.bm.setAttribute('display',t.mouth>0?'':'none');if(t.mouth>0)this.mo.setAttribute('transform',`translate(0 4) scale(${.55+.6*t.mouth} ${.15+.95*t.mouth}) translate(0 -4)`)}
    if(this.lb.length)this.lb.forEach(e=>e.setAttribute('display',t.live?'':'none'));
    if(this.bt)[...this.bt.children].forEach((b,i)=>b.setAttribute('display',i<t.bite?'':'none'));
  }
}
class Stage{
  constructor(el,o={}){this.el=el;this.o=o;el.classList.add('stage');el.innerHTML=`<svg xmlns="${NS}" preserveAspectRatio="xMidYMax slice"></svg>`;this.svg=el.firstChild;
    this.sky=G('','sky');this.far=G();this.mid=G();this.main=G();this.fx=G();this.tags=G();this.cur=G('','curtain');this.cam=G();this.cam.append(this.main,this.fx,this.tags);this.svg.append(this.sky,this.far,this.mid,this.cam,this.cur);this.z=this.zT=1;
    this.sp=new Map();this.time=0;this.scroll=0;this.vx=0;this.parts=[];this.close=0;this.closeT=0;this.H=400;this.W=600;this.gy=80;this.scene=()=>{};this.lab=[];
    this.ro=new ResizeObserver(()=>this.size());this.ro.observe(el);this.size();STAGES_ON.add(this)}
  destroy(){STAGES_ON.delete(this);this.ro.disconnect()}
  size(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;const min=this.o.min||600;let H=400,Wd=H*w/h;if(Wd<min){Wd=min;H=min*h/w}
    this.H=H;this.W=Wd;this.gy=Math.min(H*.2,H-344)+0;if(this.gy<44)this.gy=44;this.svg.setAttribute('viewBox',`${-Wd/2} ${-(H-this.gy)} ${Wd} ${H}`);this.back()}
  back(){const W=this.W,T=-(this.H-this.gy),n=Math.ceil(W/420)+2;this.period=420;this.nb=n;
    this.sky.innerHTML=`<rect x="${-W/2}" y="${T}" width="${W}" height="${this.H}" fill="#cfe9f6"/><circle cx="${W/2-70}" cy="${T+58}" r="26" fill="#ffd966"/>`;
    const X=i=>-W/2+(i-1)*420;let f='',m='';
    for(let i=0;i<n;i++){const x=X(i);f+=`<g transform="translate(${x} 0)"><path d="M-20 -14Q90 -120 210 -40Q320 -108 440 -14V4H-20Z" fill="#b9dca4"/><path d="M70 ${T+66}q4 -20 26 -16q12 -20 34 -8q26 -4 24 18q0 10 -14 10h-58q-14 -2 -12 -4Z" fill="#fff"/></g>`;
      m+=`<g transform="translate(${x} 0)"><rect x="-2" y="-8" width="426" height="${this.gy+12}" fill="#93c47a"/><path d="M-2 -8h426" stroke="#6fa356" stroke-width="4"/><g transform="translate(330 -8)"><path d="M0 0V-34" stroke="#7d5a38" stroke-width="12"/><circle cy="-62" r="36" fill="#6fae62"/><circle cx="-10" cy="-70" r="16" fill="#86c077"/></g><path d="M60 24l5 -13l5 13M74 24l4 -10l4 10M210 40l5 -13l5 13M150 14l4 -10l4 10" fill="none" stroke="#5f9549" stroke-width="4" stroke-linecap="round"/><circle cx="112" cy="30" r="5" fill="#fff"/><circle cx="260" cy="18" r="5" fill="#ffe08a"/></g>`}
    this.far.innerHTML=f;this.mid.innerHTML=m;this.drawCurtain(true)}
  drawCurtain(){const c=this.close,W=this.W,T=-(this.H-this.gy),B=this.gy;if(c<.004){this.cur.setAttribute('display','none');return}this.cur.setAttribute('display','');
    const half=(W/2+4)*c,fold=6;let L='';for(const d of[-1,1]){const x0=d*W/2,x1=x0-d*half;L+=`<path d="M${x0} ${T}H${x1}V${B}H${x0}Z" fill="#b83a56"/>`;for(let i=0;i<fold;i++){const a=x0-d*half*(i+.55)/fold;L+=`<path d="M${a} ${T}V${B}" stroke="#98283f" stroke-width="${half/fold*.4}"/>`}L+=`<path d="M${x1} ${T}V${B}" stroke="${INK}" stroke-width="4"/>`}
    L+=`<path d="M${-W/2} ${T}H${W/2}V${T+20}`+Array.from({length:12},(_,i)=>`q${-W/24} 26 ${-W/12} 0`).join('')+`Z" fill="#d6566f" stroke="${INK}" stroke-width="4"/>`;
    if(c>.96)L+=`<g transform="translate(0 ${(T+B)/2+8})"><circle r="58" fill="#fff" stroke="${INK}" stroke-width="5"/><text text-anchor="middle" y="29" font-size="82" font-weight="700" fill="${INK}">?</text></g>`;
    this.cur.innerHTML=L}
  curtain(on,now){this.closeT=on?1:0;if(now){this.close=this.closeT;this.drawCurtain()}}
  use(id,kind,z){let s=this.sp.get(id);if(!s){s=new Sprite(kind||kindOf(id));this.sp.set(id,s);s.isNew=1}s.keep=1;s.reset();s.id=id;this.main.append(s.g);return s}
  part(h,o){if(this.parts.length>26)return;const g=G(h);this.fx.append(g);this.parts.push({g,t:0,life:1,x:0,y:0,vx:0,vy:0,s:1,g0:0,...o})}
  // m：lang.js の意味。{t:'idle',ids} は、ならんで待っているようす
  show(m,o={}){this.time=0;this.vx=0;for(const s of this.sp.values())s.keep=0;this.lab=[];this.arrow=null;const f=SCENE[m?m.t==='act'?m.v:m.t:'idle'];this.m=m;this.nolab=o.nolab;
    const kd=m?m.t:'idle';this.zT=(kd==='act'||kd==='idle')?clamp((this.W-20)/600,1,1.3):kd==='adj'&&m.a!=='big'&&m.a!=='small'?clamp((this.W-20)/600,1,PPL[m.s]?1.04:1.15):1;if(o.now)this.z=this.zT;
    this.scene=f(this,m||{ids:[]});this.scene(0,0);
    for(const[id,s]of[...this.sp]){if(!s.keep){s.g.remove();this.sp.delete(id)}else if(s.isNew){s.isNew=0;s.put();if(s.from!=null&&!o.now)s.c.x=s.from;if(!o.now){s.c.s=s.t.s*.2}}else if(o.now)s.put()}
    this.tags.innerHTML='';this.tagEl=[];if(!o.nolab)this.lab.forEach(l=>{const g=G(tagSVG(l.id,l.role));this.tags.append(g);this.tagEl.push([g,l])});
    if(this.arrow&&!o.nolab){this.arEl=G(`<path fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path fill="none" stroke="${COL.v}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 12"/><path d="M0 0L-19 -11V11Z" fill="${COL.v}" stroke="#fff" stroke-width="3"/>`);this.tags.prepend(this.arEl)}else this.arEl=null;this.draw(0)}
  label(id,role,y){this.lab.push({id,role,y})}
  frame(dt){this.time+=dt;this.scene(this.time,dt);this.draw(dt)}
  draw(dt){
    this.scroll+=this.vx*dt;const mod=(a,p)=>((a%p)+p)%p;this.far.setAttribute('transform',`translate(${(-mod(this.scroll*.3,420)).toFixed(1)} 0)`);this.mid.setAttribute('transform',`translate(${(-mod(this.scroll,420)).toFixed(1)} 0)`);
    this.z=lerp(this.z,this.zT,1-Math.exp(-dt*5));this.cam.setAttribute('transform',`scale(${this.z.toFixed(3)})`);
    for(const s of this.sp.values())s.draw(dt);
    for(let i=this.parts.length-1;i>=0;i--){const p=this.parts[i];p.t+=dt;if(p.t>p.life){p.g.remove();this.parts.splice(i,1);continue}p.vy+=p.g0*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.t/p.life,sc=p.s*(p.grow?ease(k*5):1);p.g.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${sc.toFixed(2)})`);p.g.setAttribute('opacity',(1-Math.max(0,k-.6)/.4).toFixed(2))}
    const pos={};for(const[g,l]of this.tagEl||[]){const s=this.sp.get(l.of||l.id)||this.sp.get(l.id+'0');if(!s)continue;const x=l.fx!=null?l.fx:s.c.x+(l.dx||0),y=l.y!=null?l.y:s.c.y-(HT[s.kind]||100)*s.c.s-26;const e=this.W/2/this.z-tagW(l.id)/2-4,h=clamp(x,-e,e),yy=Math.max(y,(-(this.H-this.gy)+24)/this.z);g.setAttribute('transform',`translate(${h.toFixed(1)} ${yy.toFixed(1)})`);pos[l.role]=[h,yy]}
    if(this.arEl&&pos.s&&pos.o){const[a,b]=[pos.s,pos.o],w=this.W<700?1:1;const x0=a[0]+(tagW(this.lab[0].id)/2+10),x1=b[0]-(tagW(this.lab[1].id)/2+12),y0=a[1],y1=b[1];const on=x1-x0>30;this.arEl.setAttribute('display',on?'':'none');if(on){const k=.35+.65*ease(this.time*1.4),xe=lerp(x0,x1-12,k),ye=lerp(y0,y1,k);const d=`M${x0} ${y0}L${xe} ${ye}`;const c=this.arEl.children;c[0].setAttribute('d',d);c[1].setAttribute('d',d);c[1].setAttribute('stroke-dashoffset',(-this.time*30)%15);c[2].setAttribute('transform',`translate(${xe+14} ${ye}) rotate(${Math.atan2(y1-y0,x1-x0)*57.3})`)}}
    if(Math.abs(this.close-this.closeT)>.002){const d=dt*1.7;this.close=this.close<this.closeT?Math.min(this.closeT,this.close+d):Math.max(this.closeT,this.close-d);this.drawCurtain();this.tags.setAttribute('opacity',this.close>.3?0:1)}
  }
}
const tagW=id=>W[id].en.length*11.6+52;
// 絵の上の札：主語は●、目的語や名詞は■（色だけにたよらない）
function tagSVG(id,role){const w=tagW(id),c=COL[role];return`<g><rect x="${-w/2}" y="-17" width="${w}" height="34" rx="${role==='s'?17:7}" fill="${c}" stroke="#fff" stroke-width="3"/>${role==='s'?`<circle cx="${-w/2+19}" r="6" fill="#fff"/>`:`<rect x="${-w/2+12}" y="-6" width="12" height="12" fill="#fff"/>`}<text x="10" y="7" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">${W[id].en}</text></g>`}
const breathe=(s,t,i=0)=>s.set({bob:0,sy:1+Math.sin(t*2.4+i)*.012,tail:Math.sin(t*2+i)*9});
const every=(S,k,p,t,dt)=>{const a=Math.floor((t+(k||0))/p),b=Math.floor((t-dt+(k||0))/p);return a!==b};
const food=k=>k==='apple'||k==='cake';
// 数が多い主語・目的語（cats など）は 3 びき
function group(S,id,x,s,o={}){const pl=W[id].n==='pl',k=kindOf(id);const L=pl?[[-58,0,.62],[4,0,.72],[66,0,.62]]:[[0,0,1]];return L.map(([dx,dy,m],i)=>{const sp=S.use(pl?id+i:id,k);sp.t0={x:x+dx*s,y:dy,s:s*m};sp.set({...sp.t0,...o});sp.from=x+dx*s;return sp})}
const SCENE={
  idle(S,m){const ids=m.ids||[];const n=ids.length,gap=Math.min(210,(S.W-150)/Math.max(1,n)),L=ids.map((id,i)=>group(S,id,(i-(n-1)/2)*gap,n>2?.85:1.05,W[id].live?{}:{}));
    return t=>L.flat().forEach((s,i)=>{breathe(s,t,i);s.set({hr:Math.sin(t*.9+i*2)>.6?-7:0})})},
  adj(S,m){
    const big=m.a==='big',sm=m.a==='small',size=big||sm;let s,r;const cmp=size?{cat:'dog',dog:'cat'}[m.s]:null;
    if(cmp){r=S.use(cmp);r.set({x:S.W>760?190:165,flip:-1,s:.9});r.from=S.W/2+60}
    s=S.use(m.s);const x0=cmp?(big?-90:-70):0;S.label(m.s,'s');
    return(t,dt)=>{breathe(s,t);if(r){breathe(r,t,2);r.set({mood:big?'wow':'normal',hr:big?-12:6})}
      if(size){const k=ease((t-.35)/.7),w=1+Math.sin(clamp((t-.9)*9,0,9))*.06*Math.exp(-(t-.9)*2.2)*(t>.9?1:0);s.set({x:x0,s:(big?lerp(.9,1.95,k):lerp(.9,.36,k))*w,k:14,mood:big?'happy':'normal'})}
      else{s.set({x:x0,s:1.45,mood:m.a});
        if(m.a==='happy'){const h=Math.abs(Math.sin(t*4.2));s.set({bob:-h*30,arm:120+Math.sin(t*8)*14,tail:Math.sin(t*16)*22,sy:1+(h-.5)*.05});if(every(S,.2,.42,t,dt))S.part(star(),{x:x0+(Math.random()-.5)*230,y:-90-Math.random()*150,vy:-24,life:1.1,grow:1,s:.9+Math.random()*.5})}
        if(m.a==='sad'){s.set({hr:10,tail:-30,sy:.98+Math.sin(t*2)*.01});if(every(S,.3,1.1,t,dt))S.part(`<path d="M0 -9q-7 10 0 13q7 -3 0 -13Z" fill="#4aa3dd" stroke="${INK}" stroke-width="2"/>`,{x:x0+(ANI[s.kind]?84:24),y:-150*(ANI[s.kind]?.92:1.12),vy:20,g0:220,life:.9,s:1.2})}
        if(m.a==='hungry'){s.set({hr:7+Math.sin(t*2)*2,arm:-24});if(!S.bub||!S.bub.isConnected){S.bub=G(thought());S.fx.append(S.bub)}S.bub.setAttribute('transform',`translate(${x0+(S.W>520?170:150)} ${-236+Math.sin(t*2)*4})`);if(every(S,.1,1.3,t,dt))S.part(`<path d="M-12 0q6 -9 12 0t12 0" fill="none" ${st(4)}/>`,{x:x0-90,y:-86,vx:-16,life:1,s:1})}
        if(m.a==='sleepy'){const n=Math.sin(t*1.5);s.set({hr:12+n*8,mood:n>.2?'sleep':'sleepy',tail:-14});if(every(S,.2,.9,t,dt))S.part(`<path d="M-9 -10H9L-9 10H9" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M-9 -10H9L-9 10H9" fill="none" ${st(5)}/>`,{x:x0+100,y:-210,vx:20,vy:-34,life:1.7,grow:1,s:.8+Math.random()*.5})}}
      if(S.bub&&m.a!=='hungry'){S.bub.remove();S.bub=null}}},
  pos(S,m){const p=m.p,O=m.o,A=m.s,box=O==='box',tb=O==='table';const inBox=p==='in'&&box,inBody=p==='in'&&!box;let bk;
    if(inBox){bk=S.use('boxback')}
    let a,o;if(inBody||p==='by'||tb&&p==='under'){o=S.use(O);a=S.use(A)}else{a=S.use(A);o=S.use(O)}
    const os=inBody?1.65:tb?1.2:box?1.3:1.25;const hO=(tb?128:box?88:ANI[kindOf(O)]?80:172)*os;let ay=0,ax=0,oy=0,as=1.15,ba;
    if(p==='on'){ay=-hO+(tb||box?1:-0);as=A==='box'?1:tb?1:1.15;if(!box&&!tb){ay=-(HT[O]-12)*os*.96;ax=50*os*.8;as=.8}}
    if(inBox){ay=-52*os;as=1.12}
    if(p==='by'){const g=(tb?190:165);ax=-g+30;as=A==='box'?1.1:1.15}
    if(p==='under'&&!tb){oy=-(HT[A]*(A==='box'?1:.95)+26);as=A==='box'?1:.95;ba=S.use('balloon')}
    if(p==='under'&&tb){as=.85;ax=-8}
    if(inBody){as=.34}
    const ox=p==='by'?95:0,oo=p==='under'&&!tb?.8:os;
    const win=inBody?G(`<circle r="38" fill="#fff" stroke="${INK}" stroke-width="4"/>`):null;
    if(win){o.g.querySelector('.tum').innerHTML=`<circle cx="-4" cy="-52" r="25" fill="#fff" stroke="${INK}" stroke-width="3.4"/>`}
    S.label(A,'s');S.label(O,'n');const la=S.lab[0],lo=S.lab[1];
    // 札は、絵にかぶらない横の位置に出す
    const hw=(tb?112:box?64:ANI[kindOf(O)]?74:48)*oo,dx=(id,w)=>Math.min(S.W/2-tagW(id)/2-8,w+tagW(id)/2+14);
    if(p!=='by'){lo.y=oy-(tb?58:46)*oo;lo.fx=dx(O,hw);
      if(inBody){la.y=-52*os;la.fx=-dx(A,hw+10)}
      if(p==='under'){la.y=-46;la.fx=-dx(A,tb?hw-6:(A==='box'?64:80)*as);if(!tb)lo.y=oy-46}}
    a.from=ax-240;
    return(t,dt)=>{const k=ease((t-.15)/.6),k2=ease((t-.65)/.35);breathe(o,t,1);breathe(a,t);
      o.set({x:ox,y:lerp(0,oy,ease(t/.6)),s:oo,k:11});if(bk)bk.set({x:ox,y:0,s:oo,k:11});
      const hop=Math.sin(clamp((t-.15)/.75,0,1)*Math.PI);
      if(p==='on'||inBox){a.set({x:ax,y:lerp(0,ay,k)-hop*(inBox?150:60)*(1-k*.4),s:as,k:16,mood:ANI[A]&&t>1?'happy':'normal'});if(ANI[O]||PPL[O]){const pr=ease((t-.8)/.2);o.set({mood:'wow',sy:1-.04*pr+Math.sin(t*7)*.008,hr:0})}}
      else if(p==='under'&&!tb){a.set({x:0,y:0,s:as,hr:-10,mood:'normal'});const f=Math.sin(t*1.7)*5;o.set({bob:f,mood:'wow',tail:Math.sin(t*3)*15,run:ANI[O]?10:0,ph:t*3});ba.set({x:0,y:oy-(O==='box'?90:HT[O]-10)*oo,bob:f,s:1,k:11})}
      else if(inBody){a.set({x:ox-4*os,y:-52*os+15,s:as,k:16});o.set({mood:'happy'})}
      else{a.set({x:lerp(ax-120,ax,k),y:0,s:as,mood:ANI[A]&&t>1?'happy':'normal'})}
      if(win&&0)k2}},
  eq(S,m){const mi=S.use('mirror'),r=S.use('*'+m.o,kindOf(m.o)),s=S.use(m.s);S.label(m.s,'s');S.lab.push({id:m.o,role:'n',of:'*'+m.o,y:-262});
    const h=HT[kindOf(m.o)]||120,rs=Math.min(.95,150/h);return t=>{mi.set({x:120,y:-14,s:1.14});r.set({x:120-(ANI[kindOf(m.o)]?-8:0),y:-48,s:rs*.88,flip:-1,mood:'happy',k:20});breathe(r,t);breathe(s,t);s.set({x:-110,s:1.2,mood:t>.8?'wow':'normal'});S.vx=0}},
  like(S,m){const pS=W[m.s].n==='pl',d=S.W>760?210:165,a=group(S,m.s,-d,1.2,{live:!W[m.s].live}),b=group(S,m.o,d,1.2,{flip:-1});S.label(m.s,'s');S.label(m.o,'o');fixTag(S,a,b);S.arrow=1;
    return(t,dt)=>{a.forEach((s,i)=>{const h=Math.abs(Math.sin(t*3.4+i));s.set({mood:'love',bob:-h*9,tail:Math.sin(t*12+i)*20,arm:-34,arm2:60+Math.sin(t*5)*12,live:!W[m.s].live,hr:-4})});b.forEach((s,i)=>{breathe(s,t,i*2)});
      if(every(S,.2,.5,t,dt))S.part(heart,{x:-d+(pS?90:62),y:-96-Math.random()*30,vx:(2*d-150)/1.7,vy:-34,g0:34,life:1.7,grow:1,s:1.1+Math.random()*.5})}},
  chase(S,m){const d=S.W>760?165:145,a=S.use(m.s),b=S.use(m.o);S.label(m.s,'s');S.label(m.o,'o');fixTag(S,[a],[b]);S.arrow=1;a.from=-S.W/2-90;const L=!W[m.s].live,Lo=!W[m.o].live;
    return(t,dt)=>{const r=(t+.3)*15;S.vx=lerp(S.vx,330,Math.min(1,dt*3));const g=Math.sin(t*1.3)*16;
      const f=(s,x,ph,live)=>s.set({x,s:1.12,run:46,ph,bob:-Math.abs(Math.sin(ph))*13,rot:Math.sin(ph*2)*2.2+(live?4:0),live,tail:Math.sin(ph)*16-14,arm:live?70:0});
      f(a,-d+g,r,L);a.set({mood:L?'normal':'happy',hr:-3});f(b,d-g*.4,r*1.08+1,Lo);b.set({mood:'wow',hr:-9});
      if(every(S,0,.16,t,dt))for(const s of[a,b])S.part(puff,{x:s.c.x-62,y:-6,vx:-190,vy:-26,life:.5,s:.6+Math.random()*.6})}},
  push(S,m){const a=S.use(m.s),b=S.use(m.o);S.label(m.s,'s');S.label(m.o,'o');S.arrow=1;const L=!W[m.s].live,wa=m.s==='box'?62:74,wb=m.o==='box'?58:62;const gap=(wa*1.15+wb*1.2)+(m.s==='box'?26:0);fixTag(S,[a],[b]);a.from=-S.W/2-90;
    S.lab[0].dx=-46;S.lab[1].dx=66;
    return(t,dt)=>{const k=ease((t-.5)/.4),c=Math.sin(t*5.2);S.vx=k*(74+c*34);const ax=-gap/2-6+c*3*k,bx=gap/2+c*2*k;
      a.set({x:lerp(ax-60,ax,k),s:1.15,run:k*24,ph:t*7,rot:k*(L?9:7),mood:'work',live:L,tail:-18+c*8,arm2:L?95:0,arm:L?20:0,hr:L?0:4,sx:1-.02*c});
      b.set({x:bx,s:1.2,rot:m.o==='box'?c*1.2*k:-6*k,mood:'wow',flip:1,run:0});
      if(k>.5&&every(S,0,.24,t,dt)){S.part(puff,{x:bx-wb,y:-5,vx:-90,vy:-16,life:.6,s:.5+Math.random()*.5});S.part(`<path d="M0 -8v16" ${st(4)} stroke="#c8402e"/><path d="M-9 -5l5 5M-9 9l5 -3" ${st(3)}/>`,{x:(ax+bx)/2+4,y:-100-Math.random()*24,vy:-30,vx:0,life:.45,s:1})}}},
  eat(S,m){const a=S.use(m.s),L=!W[m.s].live;S.label(m.s,'s');
    if(!m.o){const b=S.use('bowl');a.from=-S.W/2-90;return(t,dt)=>{const c=Math.sin(t*7);b.set({x:86,s:1.25});a.set({x:-24,s:1.2,live:L,mood:'chew',hr:12+c*9,tail:Math.sin(t*12)*18,bob:0});if(every(S,0,.3,t,dt))S.part('<circle r="4" fill="#a86a30"/>',{x:80+Math.random()*30,y:-50,vx:(Math.random()-.5)*90,vy:-90,g0:360,life:.6})}}
    const b=S.use(m.o);S.label(m.o,'o');S.arrow=1;const fd=food(kindOf(m.o)),sA=L?1.5:1.2,near=L?-10:0;a.from=-S.W/2-90;const d=S.W>760?170:150;fixTag(S,[a],[b]);S.lab[0].fx=fd?-100:-90;S.lab[1].fx=fd?128:150;
    if(fd){const bx=L?96:92,ax=L?-40:-52,P=4.6;return(t,dt)=>{// かじる：3回で食べ終わり、また出てくる
        const u=(t%P),st0=t<P?ease((u-.2)/.6):1,n=u<1?0:u<1.8?1:u<2.6?2:3,ph=((u-1)%.8+.8)%.8/.8,bite=u>.65&&u<2.75,open=bite?Math.max(0,Math.cos((ph-.75)*TAU)):0;
        const lunge=bite?Math.max(0,Math.cos((ph-.95)*TAU))*24:0;
        a.set({x:lerp(ax-90,ax,st0)+lunge,s:sA,live:L,mouth:open>.08?open:0,mood:u>2.7?'happy':'chew',tail:Math.sin(t*12)*18,hr:bite?8:0,bob:u>2.8?-Math.abs(Math.sin(t*8))*10:0,arm:L?30:0,rot:bite&&L?ph*5:0});
        b.set({x:bx+(L?14:0),s:u>3.0&&u<3.5?1.2*(1-ease((u-3)/.4)):u>=3.5?1.2*ease((u-3.6)/.5):1.2,k:30,bite:u>3.55?0:n,sy:1,bob:0});
        if(n&&u<2.75&&every(S,0,.1,t,dt)&&ph<.3)S.part(`<circle r="${3+Math.random()*3}" fill="${m.o==='apple'?'#f3d9a0':'#f6dfae'}" stroke="${INK}" stroke-width="1.6"/>`,{x:bx-44,y:-60,vx:-60+Math.random()*150,vy:-110-Math.random()*60,g0:420,life:.7})}}
    // 食べ物が、動物を食べる：口に入って、ぽんっと出てくる
    const P=5.4;return(t,dt)=>{const u=t%P,go=ease((u-.9)/.5),out=ease((u-3.6)/.45),inn=go*(1-out),ax=-64;const mouthY=-62*1.75;
      const open=u<.5?0:u<1.35?ease((u-.5)/.35):u<1.7?1-ease((u-1.35)/.3):u<3.4?0:u<3.65?ease((u-3.4)/.2):u<4.2?1-ease((u-3.8)/.3):0;
      const chew=u>1.7&&u<3.4;a.set({x:ax+(chew?Math.sin(t*14)*3:0),s:1.75,live:1,mouth:open>.06?open:0,mood:chew?'chew':'normal',sy:chew?1+Math.sin(t*14)*.04:1,arm:chew?-20:40,arm2:u<1.4?70:20});
      const hop=Math.sin(clamp(u<3?(u-.9)/.5:(u-3.6)/.45,0,1)*Math.PI);
      b.set({x:lerp(150,ax,inn),y:lerp(0,mouthY,inn)-hop*70,s:Math.max(.02,1.1*(1-inn*.98)),k:26,flip:-1,mood:'wow',rot:-inn*40,o:inn>.97?0:1,run:u<.9?20:0,ph:t*12,tail:-20});if(chew&&every(S,0,.5,t,dt))S.part(`<path d="M-7 -5l5 5l-5 5" fill="none" ${st(3)}/>`,{x:ax+92,y:-90,vx:24,life:.4})}},
};
function fixTag(S,a,b){const top=x=>Math.max(...x.map(s=>(HT[s.kind]||100)));const y=-Math.min((S.H-S.gy-24)/S.zT,Math.max(top(a),top(b))*1.2+42);S.lab.forEach(l=>{l.y=y});if(S.lab[0]&&W[S.lab[0].id].n==='pl')S.lab[0].of=S.lab[0].id+'1';if(S.lab[1]&&W[S.lab[1].id].n==='pl')S.lab[1].of=S.lab[1].id+'1'}
const star=()=>`<path d="M0 -12L3.5 -3.5L12 0L3.5 3.5L0 12L-3.5 3.5L-12 0L-3.5 -3.5Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.4"/>`;
const thought=()=>`<circle cx="-52" cy="52" r="6" fill="#fff" ${st(3)}/><circle cx="-38" cy="38" r="9" fill="#fff" ${st(3)}/><ellipse rx="56" ry="42" fill="#fff" ${st()}/><path d="M-26 16Q-26 -26 0 -28Q26 -26 26 16Q0 24 -26 16Z" fill="#fff" ${st(3.4)}/><path d="M-11 18V-2H11V18Q0 21 -11 18Z" fill="#2f4a3a"/>`;
