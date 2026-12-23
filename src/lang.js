// ── 文法：語の並びを調べる・日本語にする・ヒントを作る（中学1年の範囲だけ） ──
const W={
  cat:{en:'the cat',ja:'ねこ',pos:'n',n:'sg',live:1},dog:{en:'the dog',ja:'犬',pos:'n',n:'sg',live:1},rabbit:{en:'the rabbit',ja:'うさぎ',pos:'n',n:'sg',live:1},
  box:{en:'the box',ja:'箱',pos:'n',n:'sg'},apple:{en:'the apple',ja:'りんご',pos:'n',n:'sg'},cake:{en:'the cake',ja:'ケーキ',pos:'n',n:'sg'},table:{en:'the table',ja:'テーブル',pos:'n',n:'sg'},
  I:{en:'I',ja:'わたし',pos:'n',n:'1',live:1},you:{en:'you',ja:'あなた',pos:'n',n:'2',live:1},
  cats:{en:'cats',ja:'ねこ',pos:'n',n:'pl',live:1},dogs:{en:'dogs',ja:'犬',pos:'n',n:'pl',live:1},apples:{en:'apples',ja:'りんご',pos:'n',n:'pl'},
  am:{en:'am',ja:'です',pos:'be'},is:{en:'is',ja:'です',pos:'be'},are:{en:'are',ja:'です',pos:'be'},
  big:{en:'big',ja:'大きい',pos:'a'},small:{en:'small',ja:'小さい',pos:'a'},happy:{en:'happy',ja:'うれしい',pos:'a'},sad:{en:'sad',ja:'悲しい',pos:'a'},hungry:{en:'hungry',ja:'おなかがすいた',pos:'a'},sleepy:{en:'sleepy',ja:'ねむい',pos:'a'},
  like:{en:'like',ja:'好き',pos:'v',v:'like'},chase:{en:'chase',ja:'追いかける',pos:'v',v:'chase'},chases:{en:'chases',ja:'追いかける',pos:'v',v:'chase',s:1},pushes:{en:'pushes',ja:'押す',pos:'v',v:'push',s:1},eat:{en:'eat',ja:'食べる',pos:'v',v:'eat'},eats:{en:'eats',ja:'食べる',pos:'v',v:'eat',s:1},
  on:{en:'on',ja:'〜の上に',pos:'p'},in:{en:'in',ja:'〜の中に',pos:'p'},under:{en:'under',ja:'〜の下に',pos:'p'},by:{en:'by',ja:'〜のそばに',pos:'p'},
  do:{en:'do',ja:'〜か',pos:'do'},does:{en:'does',ja:'〜か',pos:'do'},
  where:{en:'where',ja:'どこに',pos:'wh'},what:{en:'what',ja:'何を',pos:'wh'}
};
const VERB={like:{base:'like',s:'likes'},chase:{base:'chase',s:'chases'},push:{base:'push',s:'pushes'},eat:{base:'eat',s:'eats'}};
const POS={n:'名詞',be:'be動詞',v:'一般動詞',a:'形容詞',p:'前置詞',do:'疑問文',wh:'疑問詞'};
const ROLE={s:'主語',be:'be動詞',v:'一般動詞',o:'目的語',a:'形容詞',p:'前置詞',n:'名詞',do:'疑問文',wh:'疑問詞'};
const beFor=n=>({1:'am',2:'are',sg:'is',pl:'are'})[W[n].n],doFor=n=>W[n].n==='sg'?'does':'do';
const cap=s=>s[0].toUpperCase()+s.slice(1);
const isQ=q=>q.length&&['be','do','wh'].includes(W[q[0]].pos);
const sentence=q=>q.length?cap(q.map(x=>W[x].en).join(' '))+(isQ(q)?'?':'.'):'';

// 文として正しければ意味を返す。正しくなければ null
function parse(q){
  const c=q.map(x=>W[x].pos),k=c.join(' '),[a,b,d,e]=q;const N=x=>x!=='I';// I は主語だけ
  const eq=(m,r)=>({...m,roles:r});
  if(k==='n be a')return b===beFor(a)?eq({t:'adj',s:a,a:d},['s','be','a']):null;
  if(k==='n be n')return b===beFor(a)&&N(d)?eq({t:'eq',s:a,o:d},['s','be','n']):null;
  if(k==='n be p n')return b===beFor(a)&&N(e)?eq({t:'pos',s:a,p:d,o:e},['s','be','p','n']):null;
  if(k==='n v n')return !!W[b].s===(W[a].n==='sg')&&N(d)?eq({t:'act',v:W[b].v,s:a,o:d},['s','v','o']):null;
  if(k==='n v')return W[b].v==='eat'&&!!W[b].s===(W[a].n==='sg')?eq({t:'act',v:'eat',s:a,o:null},['s','v']):null;
  if(k==='be n a')return a===beFor(b)?eq({t:'adj',q:'yn',s:b,a:d},['be','s','a']):null;
  if(k==='be n n')return a===beFor(b)&&N(d)?eq({t:'eq',q:'yn',s:b,o:d},['be','s','n']):null;
  if(k==='be n p n')return a===beFor(b)&&N(e)?eq({t:'pos',q:'yn',s:b,p:d,o:e},['be','s','p','n']):null;
  if(k==='do n v n')return a===doFor(b)&&!W[d].s&&N(e)?eq({t:'act',q:'yn',v:W[d].v,s:b,o:e},['do','s','v','o']):null;
  if(k==='do n v')return a===doFor(b)&&d==='eat'?eq({t:'act',q:'yn',v:'eat',s:b,o:null},['do','s','v']):null;
  if(k==='wh be n')return a==='where'&&b===beFor(d)?eq({t:'pos',q:'where',s:d},['wh','be','s']):null;
  if(k==='wh do n v')return a==='what'&&b===doFor(d)&&!W[e].s?eq({t:'act',q:'what',v:W[e].v,s:d},['wh','do','s','v']):null;
  return null;
}
const key=m=>m?[m.q||'',m.t,m.s,m.a||m.v||m.p||'',m.o||''].join(':'):'';

// 語の箱から作れる正しい文をぜんぶ
const vcache=new Map();
function valids(tray){
  const k=tray.join(',');if(vcache.has(k))return vcache.get(k);
  const out=[];const go=q=>{const m=parse(q);if(m)out.push({q:[...q],m});if(q.length<5)for(const t of tray)if(!q.includes(t)){q.push(t);go(q);q.pop()}};go([]);
  vcache.set(k,out);return out;
}
const pre=(q,v)=>q.length<=v.length&&q.every((x,i)=>v[i]===x);
function lis(a){let best=[];const n=a.length;const f=a.map(x=>[x]);for(let i=0;i<n;i++){for(let j=0;j<i;j++)if(a[j]<a[i]&&f[j].length+1>f[i].length)f[i]=[...f[j],a[i]];if(f[i].length>best.length)best=f[i]}return best}
const same=(a,b)=>W[a].pos===W[b].pos&&(W[a].pos==='be'||W[a].pos==='do'||W[a].pos==='wh'||(W[a].pos==='v'&&W[a].v===W[b].v));
// 並び q から正しい文 v までの直し方（入れかえ・言いかえ・足す・へらす）
function plan(q,v){
  const rem=q.filter(x=>!v.includes(x)),ins=v.filter(x=>!q.includes(x)),rep=[];
  for(const r of[...rem]){const i=ins.find(x=>same(r,x));if(i){rep.push([r,i]);rem.splice(rem.indexOf(r),1);ins.splice(ins.indexOf(i),1)}}
  const at=x=>{const r=rep.find(y=>y[0]===x);return v.indexOf(r?r[1]:x)};
  const com=q.filter(x=>at(x)>=0),idx=com.map(at),keep=lis(idx),mv=com.filter(x=>!keep.includes(at(x)));
  return{v,rep,rem,ins,mv,cost:mv.length*1.02+rep.length*.9+ins.length+rem.length*1.05};
}
const E=x=>`[${W[x].en}]`;
// いまの並びのようすを返す：ok / part（とちゅう）/ hint（直し方）/ none
function look(q,tray,wantQ){
  if(!q.length)q=[];
  const V=valids(tray),m=parse(q);
  const comp=V.filter(x=>x.q.length>q.length&&pre(q,x.q));
  const pick=L=>[...L].sort((x,y)=>(!!y.m.q===!!wantQ)-(!!x.m.q===!!wantQ)||(x.m.t==='eq')-(y.m.t==='eq')||y.q.length-x.q.length)[0];
  if(m)return{st:'ok',m,roles:m.roles,q};
  if(comp.length){const b=pick(comp);const nx=[...new Set(comp.filter(x=>x.m.t!=='eq'||comp.every(y=>y.m.t==='eq')).map(x=>x.m.roles[q.length]))];const nr=b.m.roles[q.length];return{st:'part',roles:b.m.roles.slice(0,q.length),next:nr,nexts:nx}}
  // 直し方：いちばん近い正しい文をさがす
  const imp=W[q[0]].pos==='v'&&!W[q[0]].s;
  const first=isQ(q)||wantQ&&q.some(x=>['do','wh'].includes(W[x].pos));
  const nn=a=>a.filter(x=>W[x].pos==='n'),turn=v=>{const a=nn(q).filter(x=>v.includes(x)),b=nn(v).filter(x=>a.includes(x));return a.some((x,i)=>x!==b[i])?1:0};
  const P=V.map(x=>({...plan(q,x.q),m:x.m})).sort((a,b)=>a.cost-b.cost||turn(a.v)-turn(b.v)||(!!b.m.q===!!first)-(!!a.m.q===!!first)||(a.m.t==='eq')-(b.m.t==='eq'));
  const p=P[0],r=x=>p.m.roles[p.v.indexOf(x)],qs=!!p.m.q,has=x=>q.includes(x);
  let h;
  const sub=p.m.s;
  if(imp&&!p.rep.length)h={why:`動詞で始めると、「〜して」という命令文になるよ。ここでは、${qs?'たずねる文':'主語から始まる文'}を作ってね。`,op:null};
  else if(p.rep.length){const[a,b]=p.rep[0];
    if(W[a].pos==='be')h={why:`主語が${E(sub)}のとき、be動詞は${E(b)}を使うよ。`};
    else if(W[a].pos==='do')h={why:`主語が${E(sub)}のとき、疑問文では${E(b)}を使うよ。`};
    else if(W[a].pos==='wh')h={why:'場所は[where]で、「何を」は[what]でたずねるよ。'};
    else if(W[a].s)h={why:p.v.some(x=>W[x].pos==='do')?`${E(p.v.find(x=>W[x].pos==='do'))}を使う疑問文では、動詞は原形（[s]のつかない形）にするよ。`:`主語が${E(sub)}のとき、動詞に[s]はつかないよ。`};
    else h={why:`主語が${E(sub)}（三人称単数）のとき、動詞に[s]がつくよ。`};
    h.act=`${E(a)}を${E(b)}にかえてみてね。`;h.op={k:'rep',a,b};
  }else if(p.mv.length){
    // 動かす語は、役目のはっきりした語（疑問詞→do→be→動詞→前置詞）を先に
    const ord=['wh','do','be','v','p','a','n'];
    let mv=p.mv.slice();const cand=q.filter(x=>p.v.includes(x));
    if(p.mv.length===1){for(const x of cand.sort((a,b)=>ord.indexOf(W[a].pos)-ord.indexOf(W[b].pos))){const s=q.filter(y=>y!==x),t=p.v.filter(y=>y!==x);const pp=plan(s,t);if(!pp.mv.length){mv=[x];break}}}
    const iobj=has('I')&&q.indexOf('I')>0&&r('I')==='s'&&!qs;
    let x=mv.sort((a,b)=>ord.indexOf(W[a].pos)-ord.indexOf(W[b].pos))[0];
    if(iobj)x='I';else if(!qs&&['a','p'].includes(W[q[0]].pos))x=q[0];
    const o=W[x].pos,i=p.v.indexOf(x);
    let why,act;
    if(iobj)why='[I]は、主語のときに使う形だよ。';
    else if(!qs&&x===q[0]&&o!=='n')why='ふつうの文は、主語から始めるよ。';
    else if(o==='wh')why='疑問詞は、文のいちばん前に置くよ。';
    else if(o==='do')why=p.v[0]===x?`一般動詞の疑問文では、${E(x)}を主語の前に置くよ。`:`${E(p.v[0])}の後ろは、${E(x)}、主語の順番だよ。`;
    else if(o==='be')why=qs?(p.v[0]===x?'be動詞の疑問文では、be動詞を主語の前に置くよ。':`${E(p.v[0])}の後ろに、be動詞を置くよ。`):'be動詞は、主語のすぐ後ろに置くよ。';
    else if(o==='v')why='一般動詞は、主語のすぐ後ろに置くよ。';
    else if(o==='p')why=`前置詞は、名詞の前に置くよ。${E(x)}と${E(p.v[i+1])}で1つのまとまりだよ。`;
    else if(o==='a')why=qs?'形容詞は、主語の後ろに置くよ。':'形容詞は、be動詞の後ろに置くよ。';
    else why=r(x)==='s'?(qs?`主語は、${E(p.v[i-1])}の後ろに置くよ。`:'主語は、動詞の前に置くよ。'):r(x)==='o'?'目的語は、動詞の後ろに置くよ。':p.m.t==='eq'?`名詞は、${qs?'主語':'be動詞'}の後ろに置くよ。`:'名詞は、前置詞の後ろに置くよ。';
    // どこへ動かすか：いまの並びにある、となりの語で言う
    const an=y=>has(y)&&(y===x?false:!p.mv.includes(y)||mv.length===1);
    const L=p.v.slice(0,i).reverse().find(an),N=p.v.slice(i+1).find(an);
    act=i===0?`${E(x)}を、文のはじめに動かしてみてね。`:L?`${E(x)}を${E(L)}の後ろに動かしてみてね。`:`${E(x)}を${E(N)}の前に動かしてみてね。`;
    h={why,act,op:{k:'mv',x,i,L,N}};
  }else if(p.rem.length&&(!p.ins.length||p.rem.length>=p.ins.length)){
    const x=p.rem[p.rem.length-1],o=W[x].pos;let why;
    if(o==='n')why=p.m.q==='what'?'[what]が「何を」の役目だから、目的語はもういらないよ。':p.m.q==='where'?'[where]が「どこに」の役目だから、場所の語はもういらないよ。':x==='I'?'[I]は、主語のときに使う形だよ。動詞や前置詞の後ろには置かないよ。':'名詞が、1つ多いみたい。';
    else if(o==='a')why=p.v.some(y=>W[y].pos==='a')?'ここでは、形容詞は1つだけ使うよ。':'形容詞を置く場所がないみたい。';
    else if(o==='be')why=p.v.some(y=>W[y].pos==='v')?'一般動詞の文では、be動詞はいらないよ。':'be動詞は、1つの文に1つだよ。';
    else if(o==='v')why=p.v.some(y=>W[y].pos==='be')?'be動詞の文では、一般動詞はいらないよ。':'動詞は、1つの文に1つだよ。';
    else if(o==='p')why=p.m.q==='where'?'[where]が「どこに」の役目だから、前置詞はもういらないよ。':p.v.some(y=>W[y].pos==='p')?'前置詞は、1つずつ使うよ。':'前置詞の後ろには、名詞が必要だよ。';
    else if(o==='do')why=p.v.some(y=>W[y].pos==='be')?`be動詞の疑問文では、${E(x)}はいらないよ。`:p.m.q?`${E(x)}は、1つの文に1つだよ。`:`ふつうの文（たずねない文）では、${E(x)}はいらないよ。`;
    else why='疑問詞は、1つだけ使うよ。';
    h={why,act:`${E(x)}を箱にもどしてみてね。`,op:{k:'rem',x}};
  }else{
    const x=p.ins[0],o=W[x].pos,i=p.v.indexOf(x);let why;
    if(o==='be')why='be動詞がないよ。';else if(o==='v')why='動詞がないよ。';else if(o==='p')why='前置詞がないよ。どこにいるかは、前置詞で言うよ。';else if(o==='do')why='一般動詞の疑問文では、[do]か[does]を使うよ。';
    else if(o==='n')why=r(x)==='s'?'主語がないよ。':r(x)==='o'?'目的語がないよ。':'前置詞の後ろに、名詞が必要だよ。';else if(o==='a')why='形容詞がないよ。';else why='疑問詞がないよ。';
    const N=p.v.slice(i+1).find(has),L=p.v.slice(0,i).reverse().find(has);
    const nm=o==='n'?(r(x)==='s'?'主語になる語':r(x)==='o'?'目的語になる語':'名詞'):E(x);
    h={why,act:N?`${E(N)}の前に、${nm}を置いてみてね。`:L?`${E(L)}の後ろに、${nm}を置いてみてね。`:'',op:{k:'ins',x,L,N}};
  }
  h.act=h.act||'';h.hl=h.op?(h.op.k==='rep'?[h.op.a,h.op.b]:h.op.k==='ins'?[h.op.x]:[h.op.x]):[];h.to=p.v;
  return{st:'hint',h,roles:null};
}

// ── 日本語 ──
const PJ={on:'上',in:'中',under:'下',by:'そば'},ADJ={big:'大きいです',small:'小さいです',happy:'うれしいです',sad:'悲しいです',hungry:'おなかがすいています',sleepy:'ねむいです'};
function ja(m){
  const s=W[m.s].ja,q=m.q?'か':'',iru=W[m.s].live?'います':'あります',o=m.o&&W[m.o].ja;
  if(m.t==='adj')return`${s}は、${ADJ[m.a]}${q}。`;
  if(m.t==='eq')return`${s}は、${o}です${q}。`;
  if(m.t==='pos')return m.q==='where'?`${s}は、どこに${iru}か。`:`${s}は、${o}の${PJ[m.p]}に${iru}${q}。`;
  if(m.v==='like')return m.q==='what'?`${s}は、何が好きですか。`:`${s}は、${o}が好きです${q}。`;
  const v={chase:'追いかけます',push:'押します',eat:'食べます'}[m.v];
  return m.q==='what'?`${s}は、何を${v}か。`:`${s}は、${o?o+'を':''}${v}${q}。`;
}
// 語の下に出す意味。置いた場所で「は・を」がつく
function gloss(x,role,m){
  const w=W[x];
  if(!m||!role)return{t:w.ja};
  if(role==='s')return{t:w.ja,p:'は'};if(role==='o')return{t:w.ja,p:m.v==='like'?'が':'を'};
  if(w.pos==='be'&&m.t==='pos')return{t:W[m.s].live?'いる':'ある'};
  return{t:w.ja};
}
// 意味 → 英文の並び
function words(m){const b=m.t==='act'?null:beFor(m.s);
  if(m.t==='adj')return m.q?[b,m.s,m.a]:[m.s,b,m.a];if(m.t==='eq')return m.q?[b,m.s,m.o]:[m.s,b,m.o];
  if(m.t==='pos')return m.q==='where'?['where',b,m.s]:m.q?[b,m.s,m.p,m.o]:[m.s,b,m.p,m.o];
  return null}
const PRO={sg:'It',pl:'They'};
function state(m,pro){// ふつうの文（答え用）。pro なら代名詞で
  const w=W[m.s],s=pro?(PRO[w.n]||cap(w.en)):cap(w.en),o=m.o?' '+W[m.o].en:'';
  if(m.t==='adj')return`${s} ${beFor(m.s)} ${m.a}.`;if(m.t==='eq')return`${s} ${beFor(m.s)}${o}.`;if(m.t==='pos')return`${s} ${beFor(m.s)} ${m.p}${o}.`;
  return`${s} ${w.n==='sg'?VERB[m.v].s:VERB[m.v].base}${o}.`;
}
// ── 質問に絵が答える：world は幕の中のようす ──
const rnd=a=>a[Math.random()*a.length|0];
function makeWorld(tray){
  const n=tray.filter(x=>W[x].pos==='n'),a=tray.filter(x=>W[x].pos==='a'),w={attr:{},pos:{},like:{},eat:{}};
  n.forEach(x=>{if(a.length)w.attr[x]=rnd(a);w.like[x]=rnd(n.filter(y=>y!==x&&y!=='I'));w.eat[x]=rnd(['apple','cake'].filter(y=>y!==x))});
  if(n.includes('dog')&&n.includes('rabbit')){w.eat.dog=rnd(['apple','cake']);w.eat.rabbit=w.eat.dog==='apple'?'cake':'apple'}
  if(tray.includes('where')){w.pos.box=['by','table'];w.pos.cat=rnd([['on','table'],['under','table'],['on','box'],['in','box']]);w.pos.dog=rnd([['on','table'],['under','table'],['on','box'],['in','box']].filter(x=>x+''!==w.pos.cat+''))}
  else if(n.includes('cat')&&n.includes('box'))w.pos.cat=[rnd(['on','in','under','by']),'box'];
  const r=Math.random()<.5;w.chase=r?['dog','cat']:['cat','dog'];
  return w;
}
const INV={on:'under',under:null,by:'by',in:null};
function answer(m,w){
  const n=W[m.s].n,flip={1:'you',2:'I'}[n],who=flip||m.s;
  const Y=(yes,aux)=>{const p=flip?(flip==='I'?'I':'you'):n==='pl'?'they':'it';
    if(aux==='be'){const b={I:['am',"I'm not"],you:['are',"you aren't"],it:['is',"it isn't"],they:['are',"they aren't"]}[p];return yes?`Yes, ${p} ${b[0]}.`:`No, ${b[1]}.`}
    const d=p==='it'?['does',"doesn't"]:['do',"don't"];return yes?`Yes, ${p} ${d[0]}.`:`No, ${p} ${d[1]}.`};
  const me=f=>f&&f.s===m.s?{...f,s:who}:f;
  const mk=(yes,aux,f)=>{// f: 本当のようす
    const sh=Y(yes,aux),rest=yes||!f?'':' '+state(me(f),f.s===m.s);
    return{yes,en:sh+rest,ja:(yes?'はい、そうです。':'いいえ、ちがいます。')+(rest?ja(me(f)):''),show:f||{t:'idle',ids:[m.s,m.o].filter(Boolean)}}};
  if(m.t==='adj'){const t=w.attr[m.s];return mk(t===m.a,'be',{t:'adj',s:m.s,a:t})}
  if(m.t==='eq')return mk(false,'be',null);
  if(m.t==='pos'){
    let me2=w.pos[m.s],f;
    if(me2)f={t:'pos',s:m.s,p:me2[0],o:me2[1]};
    if(m.q==='where')return{en:state(f,true),ja:ja(f),show:f};
    if(f&&f.p===m.p&&f.o===m.o)return mk(true,'be',f);
    const b=w.pos[m.o];
    if(b&&b[1]===m.s){const g={t:'pos',s:m.o,p:b[0],o:b[1]};if(INV[b[0]]===m.p)return mk(true,'be',g);if(!f){const i=INV[b[0]];const r=mk(false,'be',i?{t:'pos',s:m.s,p:i,o:m.o}:g);r.show=g;return r}}
    return mk(false,'be',f);
  }
  if(m.v==='chase'){const f={t:'act',v:'chase',s:w.chase[0],o:w.chase[1]};return mk(f.s===m.s&&f.o===m.o,'do',f)}
  const t=w[m.v][m.s],f={t:'act',v:m.v,s:m.s,o:t};
  if(m.q==='what')return{en:state(me(f),true),ja:ja(me(f)),show:f};
  return mk(!m.o||t===m.o,'do',f);
}
