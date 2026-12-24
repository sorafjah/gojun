// ── 画面 ──
const main=$('#main'),intro=$('#intro');const SET={speed:store.get('speed',1),n:store.get('n',5),extra:store.get('extra',true),intro:store.get('introEvery',false)};SPEED=SET.speed;
const IC={back:'<path d="M19 6L9 16L19 26"/>',voice:'<path d="M5 12v8h5l7 6V6l-7 6Z"/><path d="M21 12q3 4 0 8M25 8q6 8 0 16"/>',mute:'<path d="M5 12v8h5l7 6V6l-7 6Z"/><path d="M21 13l7 7M28 13l-7 7"/>',talk:'<path d="M4 6H28V22H15L8 28V22H4Z"/><path d="M10 14h12"/>',talkoff:'<path d="M4 6H28V22H15L8 28V22H4Z"/><path d="M12 10l8 8M20 10l-8 8"/>',help:'<path d="M11 12q0 -6 5 -6t5 5q0 4 -5 6v3"/><path d="M16 26v.1"/>',swap:'<path d="M6 11H25M19 5l6 6l-6 6M26 22H7M13 16l-6 6l6 6"/>',undo:'<path d="M12 7L5 14L12 21M5 14H20Q27 14 27 21T20 27"/>',clear:'<path d="M7 7L25 25M25 7L7 25"/>',eye:'<path d="M3 16Q16 0 29 16Q16 32 3 16Z"/><circle cx="16" cy="16" r="4.5"/>',hand:'<path d="M12 17V6a2.6 2.6 0 0 1 5 0V15l7 1.6q3 .8 2.6 4L25 28H14L7 20q-1.600 -3 1.600 -3.400Z"/>',quiz:'<path d="M6 5H26V27H6Z"/><path d="M11 13l3 3l6 -6M11 22h10"/>',next:'<path d="M12 6L22 16L12 26"/>',prev:'<path d="M20 6L10 16L20 26"/>',play:'<path d="M10 6L25 16L10 26Z" fill="currentColor"/>',pause:'<path d="M11 6V26M21 6V26"/>',check:'<path d="M6 17l7 7L26 8"/>',shuffle:'<path d="M5 9h5L20 23h7M22 18l5 5l-5 5M5 23h5l3-4M17 13l3-4h7M22 4l5 5l-5 5"/>',star:'<path d="M16 4l3.600 8l8.400 .8l-6.400 5.600l2 8.600L16 22.400L8.400 27l2 -8.600L4 12.800l8.400 -.8Z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${IC[n]}</svg>`;
const btn=(cls,icon,t,at='')=>`<button type="button" class="btn ${cls}" ${at}>${icon?ic(icon):''}<span>${R(t)}</span></button>`;
let live=[],timers=[],goBack=null,nowText='',leave=null;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const mk=(el,o)=>{const s=new Stage(el,o);live.push(s);return s};
function screen(cls,html,o={}){if(leave){leave();leave=null}live.forEach(s=>s.destroy());live=[];timers.forEach(clearTimeout);timers=[];Voice.stop();main.className=cls;main.innerHTML=html;goBack=o.back||null;$('#back').hidden=!goBack;main.scrollTop=0;if(o.now)now(o.now,o.lead)}
function now(t,lead='いま'){nowText=t;$('#now>b').innerHTML=R(lead);$('#now>span').innerHTML=R(t)}
function toast(t){const e=$('#toast');e.innerHTML=R(t);e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2400)}
// 止まった小さい絵（一覧用）
function thumb(el,q,t=1.35,half){const s=new Stage(el,{min:460});s.show(parse(q),{now:1,nolab:1});const sp=SPEED;for(let i=0;i<t*30;i++)s.frame(1/30);if(half){s.close=s.closeT=.42;s.drawCurtain()}STAGES_ON.delete(s);live.push(s)}
const qOf=(tray,k)=>valids(tray).find(v=>key(v.m)===k).q;
const enq=ex=>{const m=ex.replace(/[.?]/g,'').toLowerCase().replace(/\bthe /g,'').split(' ').map(x=>x==='i'?'I':x);return m};
// 上のボタン
function tools(){const T=[['voice',voiceOn?'talk':'talkoff',voiceOn?'声あり':'声なし',voiceOn],['ruby',null,'ふりがな',!document.documentElement.classList.contains('norb')],['snd',soundOn?'voice':'mute',soundOn?'音あり':'音なし',soundOn],['help','help','説明',null]];
  $('#tools').innerHTML=T.map(([k,i,t,p])=>`<button type="button" class="hb" id="t-${k}" ${p==null?'':`aria-pressed="${p}"`}>${i?ic(i):'<i class="aa">あ</i>'}<span>${R(t)}</span></button>`).join('');document.body.classList.toggle('novoice',!voiceOn)}
$('#tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Voice.unlock();const k=b.id.slice(2);
  if(k==='voice'){voiceOn=!voiceOn;store.set('voice',voiceOn);if(voiceOn)Voice.load();else Voice.stop();toast(voiceOn?'読み上げのボタンを{出|だ}したよ。':'読み上げを消したよ。')}
  if(k==='ruby'){const o=document.documentElement.classList.toggle('norb');store.set('ruby',!o)}
  if(k==='snd'){soundOn=!soundOn;store.set('sound',soundOn);if(!soundOn)Voice.stop();else{SFX.put();Voice.load()}}
  if(k==='help')openIntro();tools()});
$('#back').innerHTML=ic('back');$('#nowsay').innerHTML=ic('voice');
$('#back').onclick=()=>{Voice.unlock();SFX.back();goBack&&goBack()};
const speak=(parts,b)=>{if(!soundOn){toast('音が消えているよ。「音なし」を押すと、音が出るよ。');return}if(b&&b.classList.contains('speaking')){Voice.stop();return}Voice.read(parts,b)};
$('#nowsay').onclick=e=>speak(segs(nowText),e.currentTarget);
// 絵の下の説明
function capt(el,kind,t,o={}){el.className='cap k-'+kind;const K={next:'次は',hint:'ヒント',ja:'日本語',ans:'答え',ok:'できた',see:'絵を見て',cmp:'くらべて'}[kind];
  el.innerHTML=`<b>${kind==='ok'?ic('check'):''}${R(K)}</b><p>${o.en?`<strong lang="en">${esc(o.en)}</strong>`:''}<span>${R(t)}</span></p><button type="button" class="say" aria-label="読み上げる">${ic('voice')}</button>${o.btn||''}`;
  $('.say',el).onclick=e=>speak([...(o.en?[{en:o.en}]:[]),...segs(t)],e.currentTarget)}
const nextSay=(r,n)=>({s:'主語になる語を置いてね。',be:'be動詞を置いてね。',v:'一般動詞を置いてね。',o:'目的語になる語を置いてね。',a:'形容詞を置いてね。',p:'前置詞を置いてね。',n:'名詞を置いてね。',do:'[Do]か[Does]を置いてね。',wh:'疑問詞を置いてね。'})[r];
const odd=m=>m.t==='act'&&!W[m.s].live||m.t==='eq'||m.t==='pos'&&(m.p==='in'&&m.o!=='box');

// ── はじめの画面 ──
function home(){
  screen('home',`<div class="hero"><div class="ttl"><h1>${R('ことばで絵が動く英語')}</h1><p>${R('語の順番がかわると、意味もかわるよ')}</p></div><div class="show"><div class="hs"></div><div class="hb2"></div></div></div>
  <div class="gates"><button type="button" class="gate" data-g="watch"><i>${ic('eye')}</i><strong>${R('見るだけ')}</strong><small>${R('絵と文を見て、語順を知る')}</small></button><button type="button" class="gate" data-g="try"><i>${ic('hand')}</i><strong>${R('さわって試す')}</strong><small>${R('語を並べて、絵を動かす')}</small></button><button type="button" class="gate" data-g="quiz"><i>${ic('quiz')}</i><strong>${R('問題')}</strong><small>${R('絵に合う文を作る')}</small></button></div>
  <button type="button" class="adult">先生の設定・使い方</button>`,{now:'3つから、1つ選んでね'});
  const s=mk($('.hs')),b=new Board($('.hb2'),{tray:['dog','cat','chases'],seq:['dog','chases','cat'],lock:1,nomean:1});b.el.inert=true;b.el.style.pointerEvents='none';let n=0;s.show(b.v.m,{now:1});
  const flip=()=>{b.set(n++%2?['dog','chases','cat']:['cat','chases','dog'],'',1);s.show(b.v.m);later(flip,4600)};later(flip,3600);
  $$('.gate').forEach(g=>g.onclick=()=>{Voice.unlock();SFX.put();menu(g.dataset.g)});$('.adult').onclick=teacher;
}
const MODE={watch:'見るだけ',try:'さわって試す',quiz:'問題'};
function menu(mode){
  const done=store.get('done',{});const card=(k,ex,n,sub)=>`<button type="button" class="card" data-k="${k}"><span class="th"></span><b lang="en">${ex}</b>${done[mode+k]?`<em>${ic('check')}${R(mode==='watch'?'見たよ':'できたよ')}</em>`:''}</button>`;
  const L=mode==='try'?LEVELS.map(l=>[l.id,l.ex,l.s]):STAGES.map(s=>[s.n-1,s.ex,s.n]);
  screen('menu m-'+mode,`<div class="rows">${STAGES.map(s=>`<section><h2><i>${s.n}</i><span>${R(s.t)}</span></h2><div class="cs">${L.filter(x=>x[2]===s.n).map(x=>card(...x)).join('')}</div></section>`).join('')}</div>`,{back:home,now:'文を1つ選んでね',lead:MODE[mode]});
  $$('.card').forEach((c,i)=>{const q=enq(L[i][1]),m=parse(q);thumb($('.th',c),m.q?{adj:['cat','is','big'],pos:m.q==='where'?['cat','is','under','table']:['cat','is','on','box'],like:['you','like','cats'],chase:['dog','chases','cat'],eat:['dog','eats','apple']}[m.t==='act'?m.v:m.t]:q,1.35,!!m.q);
    c.onclick=()=>{Voice.unlock();SFX.put();const k=c.dataset.k;mode==='try'?tryIt(LEVELS.find(l=>l.id===k)):mode==='watch'?watch(+k):quiz(+k)}});
}
const markDone=k=>{const d=store.get('done',{});d[k]=1;store.set('done',d)};

// たずねる文：幕を閉じて、開いて、答える
let askNo=0;
function askStage(st,q,m,w,cb){const no=++askNo;const a=answer(m,w);st.curtain(1);const wait=st.close>.9?500:900;later(()=>{if(no!==askNo)return;st.show(a.show);st.curtain(0);cb(a)},wait/SPEED);return a}

// ── さわって試す ──
function tryIt(L){
  const idx=LEVELS.indexOf(L);let mi=0,W0=makeWorld(L.tray),free=false;
  screen('play',`<div class="stg"></div><div class="cap"></div><div class="bd"></div>`,{back:()=>menu('try')});
  const st=mk($('.stg')),cap_=$('.cap');
  const goal=()=>{if(mi<L.ms.length)now(L.ms[mi][0],`${mi+1}/${L.ms.length}`);else{free=true;now(L.q?'自由にたずねてみてね':'自由に並べて、絵を動かしてね')}};goal();
  const empty=()=>{askNo++;st.show({t:'idle',ids:L.tray.filter(x=>W[x].pos==='n').slice(0,3)},{nolab:1});if(L.q)st.curtain(1)};
  const b=new Board($('.bd'),{tray:L.tray,wantQ:!!L.q,onChange(q,why){
    askNo++;const v=b.v;$('#b-say').disabled=v.st!=='ok';$('#b-swap').disabled=b.nouns().length<2;
    if(why==='swap')SFX.swap();else if(why==='back')SFX.back();
    if(v.st==='ok'){const hit=!free&&key(v.m)===L.ms[mi][1];const fin=()=>{if(!hit)return;mi++;SFX.good();if(mi>=L.ms.length)markDone('try'+L.id);later(goal,1500)};
      const nx=()=>mi>=L.ms.length&&idx<LEVELS.length-1?`<button type="button" class="btn main nx"><span>${R('次の文へ')}</span>${ic('next')}</button>`:'';
      if(v.m.q){const a=askStage(st,q,v.m,W0,a=>{fin();capt(cap_,hit?'ok':'ans',a.ja,{en:a.en,btn:nx()});bindNx()});capt(cap_,'ja',ja(v.m));if(soundOn&&voiceOn)Voice.read([{en:sentence(q)},{en:a.en}])}
      else{st.curtain(0);st.show(v.m);fin();capt(cap_,hit?'ok':'ja',ja(v.m)+(odd(v.m)?'　文の形は正しいけれど、ふしぎな意味だね。':''),{btn:nx()});bindNx();Voice.say(sentence(q))}
      return}
    if(!q.length){empty();capt(cap_,'next',L.q?'下の箱から、疑問文の最初の語を選んでね。':'下の箱から、主語になる語を選んでね。');return}
    const ns=b.nouns();if(!L.q||st.closeT===0&&!L.q)st.curtain(0);else st.curtain(1);st.show({t:'idle',ids:ns},{nolab:1});
    if(why!=='swap'&&why!=='back'&&why)Voice.say(W[why]?W[why].en:'');
    if(v.st==='part')capt(cap_,'next',nextSay(v.next));else{SFX.hint();b.mark(v.h.hl);capt(cap_,'hint',v.h.why+v.h.act)}},onMean:meanBtn});
  function bindNx(){const n=$('.nx');if(n)n.onclick=()=>{SFX.put();tryIt(LEVELS[idx+1])}}
  $('.sbt').innerHTML=btn('say2','voice','聞く','id="b-say" disabled')+btn('','swap','入れかえる','id="b-swap" disabled');
  $('.tbt').innerHTML=btn('','','意味','id="b-mean" aria-pressed="false"')+btn('','','見本','id="b-demo"')+btn('','undo','1つもどす','id="b-undo"')+btn('','clear','全部もどす','id="b-clear"');
  function meanBtn(){$('#b-mean').setAttribute('aria-pressed',meanAll)}meanBtn();
  $('#b-say').onclick=e=>speak([{en:sentence(b.seq)}],e.currentTarget);
  $('#b-swap').onclick=()=>{Voice.unlock();b.swap()};
  $('#b-mean').onclick=()=>{meanAll=!meanAll;if(!meanAll)MEAN.clear();meanBtn();b.render(1)};
  $('#b-undo').onclick=()=>b.undo();$('#b-clear').onclick=()=>b.clear();
  $('#b-demo').onclick=()=>{Voice.unlock();const k=L.ms[Math.min(mi,L.ms.length-1)][1],q=qOf(L.tray,k);b.set([],'');let i=0;const go=()=>{if(b.seq.length!==i||b.seq.some((x,j)=>x!==q[j]))return;b.add(q[i++]);SFX.put();if(i<q.length)later(go,750)};later(go,350)};
  if(L.q){const x=document.createElement('button');x.type='button';x.className='btn shuf';x.innerHTML=ic('shuffle')+`<span>${R('幕の中をかえる')}</span>`;$('.stg').append(x);x.onclick=()=>{SFX.swap();const o=JSON.stringify(W0);for(let i=0;i<9&&JSON.stringify(W0)===o;i++)W0=makeWorld(L.tray);askNo++;st.curtain(1);if(b.v.st==='ok'&&b.v.m.q)b.o.onChange(b.seq,'')
      else toast('幕の中がかわったよ。たずねてみてね。')}}
  if(L.q){st.close=st.closeT=1;st.drawCurtain()}empty();capt(cap_,'next',L.q?'下の箱から、疑問文の最初の語を選んでね。':'下の箱から、主語になる語を選んでね。');
}

// ── 見るだけ ──
function watch(si){
  const C=WATCH[si];let i=0,run=true,tm=null;const s0=STAGES[si];
  screen('play watch',`<div class="stg"></div><div class="cap"></div><div class="bd"></div><div class="ctl">${btn('','prev','前へ','id="w-p"')}${btn('','pause','止める','id="w-s"')}<ol class="dots">${C.map(()=>'<li></li>').join('')}</ol>${btn('main rev','next','次へ','id="w-n"')}</div>`,{back:()=>menu('watch'),now:s0.t+'の文を見てね',lead:'見る'});
  const st=mk($('.stg')),all=[...new Set(C.flatMap(x=>x.q))];const b=new Board($('.bd'),{tray:all,seq:[],lock:1,ghost:false});
  const play=(j,first)=>{clearTimeout(tm);askNo++;i=j;const c=C[i],m=parse(c.q);b.o.tray=c.q;const sw=b.seq.length===c.q.length&&b.seq.filter((x,k)=>x!==c.q[k]).length>1;b.set([...c.q],'',sw);$$('.dots li').forEach((d,k)=>d.className=k===i?'on':k<i?'past':'');$('#w-p').disabled=i===0;
    const E=sentence(c.q);let en;
    if(m.q){const a=askStage(st,c.q,m,c.w,a=>{capt($('.cap'),'ans',c.c,{en:a.en})});capt($('.cap'),'see',c.c);en=[{en:E},{en:a.en}]}else{st.curtain(0);st.show(m,{now:first});capt($('.cap'),'see',c.c);en=[{en:E}]}
    if(!first||Voice.un)if(soundOn&&voiceOn)Voice.read([...en,...segs(c.c)]);if(i===C.length-1)markDone('watch'+si);wait()};
  const wait=()=>{clearTimeout(tm);if(!run)return;const from=i;tm=setTimeout(function f(){if(!run||from!==i)return;if(Voice.playing){tm=setTimeout(f,900);return}if(i<C.length-1)play(i+1);else end()},(C[i].w?9000:7500)/SPEED);timers.push(tm)};
  leave=()=>clearTimeout(tm);
  const end=()=>{run=false;pb();const c=$('.cap');capt(c,'ok','ここまで見たよ。次は、自分で並べてみてね。',{btn:`<button type="button" class="btn main nx"><span>${R('さわって試す')}</span>${ic('next')}</button>`});$('.nx').onclick=()=>tryIt(LEVELS.find(l=>l.s===si+1))};
  const pb=()=>{$('#w-s').innerHTML=ic(run?'pause':'play')+`<span>${R(run?'止める':'動かす')}</span>`};
  $('#w-s').onclick=()=>{run=!run;pb();if(run){if(i===C.length-1)play(0);else wait()}else Voice.stop()};
  $('#w-n').onclick=()=>{Voice.unlock();if(i<C.length-1)play(i+1);else end()};$('#w-p').onclick=()=>{Voice.unlock();if(i>0)play(i-1)};
  play(0,1);
}

// 答えの選びまちがいに合わせたヒント
function whyNot(t,right,q,m){const f=cap(W[q[0]].en),P=x=>{const r=x.match(/^(?:Yes|No), (\w+)(?:'(\w+))? ?(\w*)/);if(!r)return null;const v=r[2]||r[3];return{s:r[1],d:/^do/.test(v)}},a=P(t),b=P(right);
  if(a&&!b)return`[${f}]でたずねられたときは、[Yes]や[No]では答えないよ。`;
  if(a&&b&&a.s!==b.s)return`たずねられているのは、${E(m.s)}のことだよ。答えの主語は、[${b.s}]にするよ。`;
  if(a&&b&&a.d!==b.d)return b.d?`[${f}]でたずねられたときは、[${f.toLowerCase()}]を使って答えるよ。`:`[${f}]でたずねられたときは、be動詞を使って答えるよ。`;
  return'もう一度、絵を見てみてね。'}
// ── 問題 ──
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function quiz(si){
  const Q=QUIZ[si].slice(0,clamp(SET.n,1,6)),res=[];let n=0;
  const next=()=>{n++;n<Q.length?one():result()};
  const NX=()=>`<button type="button" class="btn main nx"><span>${R(n<Q.length-1?'次の問題へ':'結果を見る')}</span>${ic('next')}</button>`;
  function good(cp,z,extra){SFX.good();capt(cp,'ok',extra.t,{en:extra.en,btn:NX()});$('.nx').onclick=()=>{Voice.unlock();next()};if(soundOn&&voiceOn)Voice.read([{en:sentence(z.q)},...(extra.say?[{en:extra.say}]:[])])}
  function one(){
    const z=Q[n],m=parse(z.q),lead=`${n+1}/${Q.length}`;let miss=0;res[n]={q:z.q,first:true};const bad=()=>{miss++;res[n].first=false};const back=()=>menu('quiz');
    if(z.k==='make'||z.k==='ask'){
      const ask=z.k==='ask',tray=mix([...z.q,...(SET.extra?z.x:[])]);
      screen('play quiz',`<div class="stg"></div><div class="cap"></div><div class="bd"></div>`,{back,lead,now:ask?`「${ja(m)}」を英語にしてね`:'絵に合う文を作ってね'});
      const stg=$('.stg');let st=mk(stg),two=null;const cp=$('.cap');let solved=false,hn=0;
      const base=()=>{if(two){two.forEach(s=>{s.destroy();live.splice(live.indexOf(s),1)});two=null;stg.innerHTML='';stg.className='stg';st=mk(stg);st.show(m,{nolab:1,now:1})}};
      if(ask){st.close=st.closeT=1;st.show({t:'idle',ids:[]});st.drawCurtain()}else st.show(m,{nolab:1});
      const CB=()=>btn('','','ヒント','id="q-h"')+btn('main','check','たしかめる','id="q-ok"');
      const say=(k,t)=>{capt(cp,k,t,{btn:`<span class="two">${CB()}</span>`});bind()};
      const b=new Board($('.bd'),{tray,wantQ:ask,ghost:false,onChange(q,why){if(solved)return;$('#b-swap').disabled=b.nouns().length<2;if(why==='swap')SFX.swap();else if(why==='back')SFX.back();else if(W[why])Voice.say(W[why].en);base();say('next',b.v.st==='ok'?'できたら、「たしかめる」を押してね。':'語を並べて、文を作ってね。')},onMean:mb});
      function bind(){$('#q-h').onclick=()=>{hn++;res[n].first=false;const p=m.roles.map(r=>ROLE[r]);const v=b.v;if(v.st==='hint'){b.mark(v.h.hl);say('hint',v.h.why+v.h.act)}else if(hn%2)say('hint',p.map(x=>`「${x}」`).join('、')+'の順番だよ。');else say('hint',`文のはじめは、[${cap(W[z.q[0]].en)}]だよ。`)};
        $('#q-ok').onclick=()=>{Voice.unlock();const v=b.v,q=b.seq;
          if(!q.length){say('next','まず、語を並べてね。');return}
          if(v.st==='part'){SFX.hint();say('next','あと少しだよ。次は、'+nextSay(v.next));return}
          if(v.st==='hint'){bad();SFX.hint();b.mark(v.h.hl);say('hint',v.h.why+v.h.act);return}
          const same=key(v.m)===key(m)||(m.t==='pos'&&m.p==='by'&&v.m.p==='by'&&!v.m.q);
          if(same){solved=true;b.o.lock=1;b.el.classList.add('lock');
            if(ask){const a=askStage(st,z.q,m,z.w,a=>{good(cp,{q:z.q},{t:a.ja,en:a.en})});capt(cp,'ja',ja(m));if(soundOn&&voiceOn)Voice.read([{en:sentence(z.q)},{en:a.en}])}
            else{base();st.show(v.m);good(cp,{q},{t:ja(v.m),en:sentence(q)})}return}
          bad();SFX.hint();
          if(!!v.m.q!==!!m.q){say('hint',m.q?'これは、ふつうの文だよ。たずねる文は、'+(m.t==='act'?'[Do]か[Does]':'be動詞')+'を主語の前に置くよ。':'これは、たずねる文（疑問文）だよ。ふつうの文は、主語から始めるよ。');return}
          if(ask){say('cmp',`文の形は正しいよ。でも、「${ja(v.m)}」という意味になるよ。`);return}
          st.destroy();live.splice(live.indexOf(st),1);stg.innerHTML=`<div><span class="pl">${R('問題の絵')}</span><div class="s1"></div></div><div><span class="pl">${R('あなたの文の絵')}</span><div class="s1"></div></div>`;stg.className='stg pair';two=$$('.s1',stg).map(e=>mk(e,{min:520}));two[0].show(m,{now:1,nolab:1});two[1].show(v.m);
          say('cmp','文の形は正しいよ。でも、絵がちがうみたい。'+(b.nouns().length>1&&key({...v.m,s:v.m.o,o:v.m.s})===key(m)?'主語はどっちかな。':'2つの絵をくらべてみてね。'));if(soundOn&&voiceOn)Voice.read([{en:sentence(q)}])}}
      function mb(){$('#b-mean').setAttribute('aria-pressed',meanAll)}
      $('.sbt').innerHTML=btn('','swap','入れかえる','id="b-swap" disabled');$('.tbt').innerHTML=btn('','','意味','id="b-mean"')+btn('','undo','1つもどす','id="b-undo"')+btn('','clear','全部もどす','id="b-clear"');mb();
      $('#b-swap').onclick=()=>solved||b.swap();$('#b-undo').onclick=()=>solved||b.undo();$('#b-clear').onclick=()=>solved||b.clear();$('#b-mean').onclick=()=>{meanAll=!meanAll;if(!meanAll)MEAN.clear();mb();b.render(1)};
      say('next',ask?'語を並べて、たずねる文を作ってね。':'絵をよく見て、語を並べてね。');return}
    // 選ぶ問題
    const ans=z.k==='ans';screen('play quiz pick',`<div class="stg"></div><div class="cap"></div><div class="bd"></div>`+(ans?'<div class="opts"></div>':''),{back,lead,now:ans?'絵を見て、答えを選んでね':'文に合う絵を選んでね'});
    const stg=$('.stg'),cp=$('.cap'),b=new Board($('.bd'),{tray:z.q,seq:z.q,lock:1});$('.sbt').innerHTML=btn('say2','voice','聞く','id="b-say"');$('#b-say').onclick=e=>speak([{en:sentence(z.q)}],e.currentTarget);
    capt(cp,'see',ans?'たずねる文の、最初の語に気をつけてね。':'文の主語は、どれかな。語を押すと、意味が出るよ。');let solved=false;
    if(!ans){const O=mix([z.q,...z.x.map(S)]);stg.className='stg pair p'+O.length;stg.innerHTML=O.map((q,i)=>`<button type="button" class="pk" data-i="${i}"><span class="pl">${'ABC'[i]}</span><div class="s1"></div></button>`).join('');
      const G1=$$('.s1',stg).map((e,i)=>{const s=mk(e,{min:O.length>2?430:520});s.show(parse(O[i]),{nolab:1,now:1});return s});
      $$('.pk',stg).forEach((p,i)=>p.onclick=()=>{if(solved||p.classList.contains('no'))return;Voice.unlock();const q=O[i];G1[i].show(parse(q));if(q===z.q){solved=true;p.classList.add('yes');$('.pl',p).innerHTML=ic('check')+R('正しい絵');good(cp,z,{t:ja(m),en:sentence(z.q)})}else{bad();SFX.hint();p.classList.add('no');$('.pl',p).innerHTML=`<b lang="en">${sentence(q)}</b>`;capt(cp,'hint',`${'ABC'[i]}の絵は、[${sentence(q)}]だよ。もう一度、文を見てみてね。`)}})
    }else{const a=answer(m,z.w),st=mk(stg);st.show(a.show,{nolab:1});const O=mix([a.en,...z.x]);$('.opts').innerHTML=O.map(t=>`<button type="button" class="btn op" lang="en"><span>${esc(t)}</span></button>`).join('');
      $$('.op').forEach((o,i)=>o.onclick=()=>{if(solved||o.classList.contains('no'))return;Voice.unlock();const t=O[i];if(t===a.en){solved=true;o.classList.add('yes');o.insertAdjacentHTML('afterbegin',ic('check'));good(cp,z,{t:a.ja,en:a.en,say:a.en})}
        else{bad();SFX.hint();o.classList.add('no');capt(cp,'hint',whyNot(t,a.en,z.q,m))}})}
  }
  function result(){markDone('quiz'+si);const f=res.filter(r=>r.first).length;
    screen('result',`<div class="rs"><h2>${R(`${Q.length}問、できたよ`)}</h2><p>${R(f===Q.length?'全部、1回目でできたね。':f?`1回目でできたのは、${f}問だよ。`:'ヒントを使って、最後までできたね。')}</p><ol>${Q.map((z,i)=>`<li><button type="button" class="say" data-i="${i}" aria-label="聞く">${ic('voice')}</button><b lang="en">${sentence(z.q)}</b><span>${R(ja(parse(z.q)))}</span></li>`).join('')}</ol><div class="rb">${btn('','','もう一度','id="r-a"')}${btn('','','ほかの問題','id="r-m"')}${si<5?btn('main rev','next','次の段階へ','id="r-n"'):''}</div></div>`,{back:()=>menu('quiz'),now:'作った文を、声に{出|だ}して読んでみてね',lead:'結果'});
    $$('.rs .say').forEach(b=>b.onclick=()=>speak([{en:sentence(Q[b.dataset.i].q)}],b));$('#r-a').onclick=()=>quiz(si);$('#r-m').onclick=()=>menu('quiz');if(si<5)$('#r-n').onclick=()=>quiz(si+1)}
  one();
}

// ── 先生の設定 ──
function teacher(){
  const seg=(k,L)=>`<div class="seg" data-k="${k}">${L.map(([v,t])=>`<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`;
  screen('teach',`<div class="tc"><h2>先生の設定</h2><dl><dt>絵の動きの速さ</dt><dd>${seg('speed',[[.65,'ゆっくり'],[1,'ふつう']])}</dd><dt>英語の声の速さ</dt><dd>${seg('enRate',[[.6,'ゆっくり'],[.8,'ふつう'],[1,'速い']])}</dd><dt>1回の問題の数（1〜6）</dt><dd class="num"><button type="button" data-d="-1" aria-label="へらす">▽</button><input id="qn" type="number" min="1" max="6" inputmode="numeric" value="${SET.n}"><button type="button" data-d="1" aria-label="ふやす">△</button></dd><dt>問題に、使わない語をまぜる</dt><dd>${seg('extra',[[true,'まぜる'],[false,'まぜない']])}</dd><dt>最初の説明</dt><dd>${seg('introEvery',[[false,'はじめの1回だけ'],[true,'開くたび']])}</dd><dt>「できたよ」の記録</dt><dd><div class="seg"><button type="button" id="rst">この端末の記録を消す</button></div></dd></dl>
  <h2>授業で使うとき</h2><ul><li>主語・動詞・目的語の役目が「置く場所」で決まることを、同じ語の入れかえで見せる教材です。日本語の「は・を」は、語を置いた場所に合わせて意味の欄に出ます。</li><li>「the dog」のような冠詞と名詞は、1つのブロックにまとめています。語順に集中するためです。</li><li>文法として成り立つ並びは、「The apple eats the dog.」のような文でも、その意味のとおりに動きます。成り立たない並びでは絵を動かさず、直し方のヒントを出します。</li><li>一般動詞は現在形で統一しています。「いま〜している」は現在進行形（is chasing など）で表すことを、必要に応じて補ってください。</li><li>範囲は中学1年の、be動詞・一般動詞（三人称単数現在形）・前置詞・疑問文・疑問詞（where, what）です。教科書によって学ぶ順番は少しちがいます。</li><li>疑問文では幕が閉じ、たずねると幕が開いて絵が答えます。「文が絵を決める」ふつうの文とのちがいを見せるためです。</li><li>英語の声は端末に入っている声です。声が出ないときは、iPadの「設定」→「アクセシビリティ」→「読み上げコンテンツ」→「声」で英語の声を確かめてください。</li><li>日本語の声のデータは、アプリを開いたときに読みこみます。用意が間に合わないときや、使えないときは、端末の声で読みます。</li></ul>
  <h2>著作権とライセンス</h2><p>日本語の読み上げは「ぴよよみあげ」の「おねえさん」の声を使っています。<br>chibi-tts / chibi-runtime / chibi-yomi：<span lang="en">Copyright 2026 Sakasegawa (simulacra-inc)</span>、Apache License 2.0<br>「おねえさん」の声：chibi-ttsの声の追加機能で学習したモデル。<span lang="en">Copyright 2026 Sakasegawa</span>、Apache License 2.0</p><p class="lic"><a href="/tts/LICENSE.txt" target="_blank" rel="noopener">ライセンスの全文</a><a href="/tts/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">使っているソフトウェアの一覧</a></p></div>`,{back:home,now:'先生用の画面だよ',lead:'設定'});
  const cur={speed:SET.speed,enRate,extra:SET.extra,introEvery:SET.intro};const paint=()=>$$('.seg[data-k]').forEach(s=>$$('button',s).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(cur[s.dataset.k]))));paint();
  $$('.seg[data-k] button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,v=JSON.parse(b.dataset.v);cur[k]=v;store.set(k,v);if(k==='speed')SPEED=SET.speed=v;if(k==='enRate')enRate=v;if(k==='extra')SET.extra=v;if(k==='introEvery')SET.intro=v;paint()});
  const qn=$('#qn'),put=v=>{SET.n=clamp(Math.round(+v)||5,1,6);qn.value=SET.n;store.set('n',SET.n)};$$('.num button').forEach(b=>b.onclick=()=>put(SET.n+ +b.dataset.d));qn.onchange=()=>put(qn.value);
  $('#rst').onclick=e=>{store.set('done',{});e.target.textContent='記録を消しました'};
}

// ── 最初の説明 ──
function openIntro(){
  let i=0,sts=[];Voice.stop();const mini=(q,c)=>`<div class="mb ${c||''}">${q.map(([x,r,k])=>`<span class="blk c-${r} ${k||''}"><b lang="en">${x}</b><span class="tab">${R(ROLE[r])}</span></span>`).join('')}</div>`;
  const D=['The dog','s'],Ch=['chases','v'],C2=['the cat','o'],D2=['the dog','o'],C1=['The cat','s'];const fin='<svg class="fin" viewBox="0 0 32 32"><path d="M12 17V6a2.6 2.6 0 0 1 5 0V15l7 1.6q3 .8 2.6 4L25 28H14L7 20q-1.600 -3 1.600 -3.400Z" fill="#fff" stroke="#22304f" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  const P=[
   {t:'英語の語を並べると、絵が動くよ',h:`<div class="iw one"><div class="is" data-q="dog chases cat"></div>${mini([D,Ch,C2])}</div>`,s:'「だれが」「どうする」「だれを」の順番だよ。'},
   {t:'入れかえると、絵もかわるよ',h:`<div class="iw duo"><div><div class="is" data-q="dog chases cat"></div>${mini([D,Ch,C2])}</div><div><div class="is" data-q="cat chases dog"></div>${mini([C1,Ch,D2])}</div></div>`,s:'英語は、語を置く場所で役目が決まるよ。'},
   {t:'さわり{方|かた}は、3つだよ',h:`<div class="iw tri"><div><div class="dm d1"><span class="blk c-t-n"><b lang="en">the cat</b><span class="tab">${R('名詞')}</span></span>${fin}</div><b>${R('押す')}</b><p>${R('文に並ぶよ')}</p></div><div><div class="dm d2"><span class="blk c-s"><b lang="en">The cat</b><i class="mean on">${R('ねこ')}<em>は</em></i><span class="tab">${R('主語')}</span></span>${fin}</div><b>${R('並べた語を押す')}</b><p>${R('意味が出るよ')}</p></div><div><div class="dm d3"><span class="blk c-s"><b lang="en">cat</b></span><span class="blk c-o"><b lang="en">dog</b></span>${fin}</div><b>${R('指で動かす')}</b><p>${R('入れかえられるよ')}</p></div></div>`,s:'いらない語は、文の外へ動かすと、もどるよ。'},
   {t:'まよったら、ヒントを見てね',h:`<div class="iw hin">${mini([['The cat','s'],['big','a','hl'],['is','be']])}<div class="cap k-hint"><b>${R('ヒント')}</b><p><span>${R('be動詞は、主語のすぐ後ろに置くよ。')}</span></p></div><div class="ht">${btn('','','見本')}<span>${R('語が、ひとりでに並ぶよ')}</span></div><div class="ht"><button type="button" class="hb" tabindex="-1">${ic('help')}<span>${R('説明')}</span></button><span>${R('この説明を、もう一度見られるよ')}</span></div></div>`,s:'まちがえても、だいじょうぶ。何回でも直せるよ。'}];
  const close=()=>{sts.forEach(s=>s.destroy());sts=[];Voice.stop();intro.hidden=true;store.set('seen2',1)};
  const draw=()=>{sts.forEach(s=>s.destroy());const p=P[i];intro.innerHTML=`<div class="ip"><div class="ih"><span>${i+1}/${P.length}</span><button type="button" class="say" aria-label="読み上げる">${ic('voice')}</button><button type="button" class="btn" id="i-x"><span>${R('説明をとばす')}</span></button></div><h2>${R(p.t)}</h2>${p.h}<p class="is2">${R(p.s)}</p>${i?'':'<p class="cred">こえ：ぴよよみあげ（chibi-tts / chibi-runtime / chibi-yomi）と「おねえさん」のこえ　<br>Copyright 2026 Sakasegawa (simulacra-inc)　Apache License 2.0</p>'}<div class="if">${btn(i?'':'hid','prev','前へ','id="i-p"')}<ol class="dots">${P.map((_,k)=>`<li class="${k===i?'on':k<i?'past':''}"></li>`).join('')}</ol>${btn('main rev','next',i<P.length-1?'次へ':'始める','id="i-n"')}</div></div>`;
    sts=$$('.is[data-q]',intro).map(e=>{const s=new Stage(e,{min:560});s.show(parse(S(e.dataset.q)),{now:1});return s});
    $('#i-x').onclick=close;$('#i-p').onclick=()=>{i--;draw()};$('#i-n').onclick=()=>{Voice.unlock();if(i<P.length-1){i++;draw()}else close()};$('.ih .say',intro).onclick=e=>speak(segs(p.t+'。'+p.s),e.currentTarget)};
  intro.hidden=false;draw();
}

// ── 意図しない動きを止める ──
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.menu,.teach,.result,.ip,.play'))e.preventDefault()},{passive:false});
let tEnd=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-tEnd<300&&!e.target.closest('button,input,a,.blk'))e.preventDefault();tEnd=n},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
document.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('.board .blk[data-x]');if(b)b.dispatchEvent(new CustomEvent('keytap',{bubbles:true}))}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.stop()});
if(!store.get('ruby',true))document.documentElement.classList.add('norb');
tools();home();Voice.load();if(!store.get('seen2',0)||SET.intro)openIntro();
