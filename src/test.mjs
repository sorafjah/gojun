// 開発用：語のあらゆる並びを調べ、判定とヒントが正しいか確かめる → node src/test.mjs
import fs from 'fs';const r=f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8');
const L=new Function(r('lang')+r('levels')+';return{W,parse,valids,look,key,LEVELS,WATCH,QUIZ,sentence,ja,answer,makeWorld,POS}')();
const{W,parse,look,LEVELS,WATCH,QUIZ,sentence,ja,answer,makeWorld}=L;let bad=0;const err=(...a)=>{bad++;console.log('×',...a)};
// 判定とは別に書いた、正しい文の一覧（文字列で組み立てる）
const the=['the cat','the dog','the rabbit','the box','the apple','the cake'],pl=['cats','dogs','apples'];
const subj=[['I','am','','do'],['you','are','','do'],...the.map(x=>[x,'is','s','does']),...pl.map(x=>[x,'are','','do'])],obj=['you',...the,...pl];
const adj=['big','small','happy','sad','hungry','sleepy'],prep=['on','in','under','by'],vb={like:'likes',chase:'chases',push:'pushes',eat:'eats'};
const G=new Set();const add=s=>G.add(s[0].toUpperCase()+s.slice(1));
for(const[s,b,z,d]of subj){for(const a of adj){add(`${s} ${b} ${a}.`);add(`${b} ${s} ${a}?`)}
 add(`where ${b} ${s}?`);for(const v in vb){const f=z?vb[v]:v;add(`what ${d} ${s} ${v}?`);if(v==='eat'){add(`${s} ${f}.`);add(`${d} ${s} eat?`)}for(const o of obj)if(o!==s){add(`${s} ${f} ${o}.`);add(`${d} ${s} ${v} ${o}?`)}}
 for(const o of obj)if(o!==s){add(`${s} ${b} ${o}.`);add(`${b} ${s} ${o}?`);for(const p of prep){add(`${s} ${b} ${p} ${o}.`);add(`${b} ${s} ${p} ${o}?`)}}}
const show=process.argv[2];let n=0,hints=new Map(),oks=new Set();
const trays=LEVELS.map(l=>({id:l.id,tray:l.tray,q:l.q}));
QUIZ.forEach((s,i)=>s.forEach(z=>{if(z.k==='make'||z.k==='ask')trays.push({id:'Q'+(i+1),tray:[...z.q,...z.x],q:z.k==='ask'})}));
for(const l of trays){
 const go=q=>{ if(q.length){n++;const s=sentence(q),good=G.has(s),v=look(q,l.tray,l.q);
   if(good!==(v.st==='ok'))err(l.id,s,'判定ちがい',v.st);
   if(good){oks.add(l.id+' '+s+'  '+ja(v.m));if(v.m.q)for(let i=0;i<6;i++){const w=makeWorld(l.tray);let a;try{a=answer(v.m,w)}catch(e){if(l.id[0]!=='Q')err(l.id,s,'答えなし',e.message);continue}if(l.id[0]!=='Q'){if(/undefined|null/.test(a.en+a.ja))err(l.id,s,a.en,a.ja);if(show==='a')oks.add(l.id+' '+s+' → '+a.en+' '+a.ja)}}}
   if(v.st==='hint'){const h=v.h;if(!h.why||/undefined|null/.test(h.why+h.act))err(l.id,s,h.why,h.act);
     if(!hints.has(h.why+h.act))hints.set(h.why+h.act,s);
     // ヒントのとおりに直していくと、必ず正しい文になるか
     let c=[...q],k=0,vv=v;while(vv.st==='hint'&&k++<9){const o=vv.h.op;if(!o)break;if(o.k==='rep')c=c.map(x=>x===o.a?o.b:x);else if(o.k==='rem')c=c.filter(x=>x!==o.x);else{c=c.filter(x=>x!==o.x);const i=o.i===0?0:o.k==='ins'&&o.N?c.indexOf(o.N):o.L?c.indexOf(o.L)+1:o.N?c.indexOf(o.N):0;c.splice(i,0,o.x)}vv=look(c,l.tray,l.q)}
     if(vv.st==='hint'&&vv.h.op)err(l.id,s,'ヒントが終わらない',c.join(' '))}
   else if(v.st==='part'&&!v.next)err(l.id,s,'次がない')}
  if(q.length<5)for(const t of l.tray)if(!q.includes(t))go([...q,t])};go([]);
 }
for(const l of LEVELS)for(const[t,k]of l.ms)if(!L.valids(l.tray).some(v=>L.key(v.m)===k))err(l.id,t,'作れない');
WATCH.flat().forEach(s=>{const m=parse(s.q);if(!m||!G.has(sentence(s.q)))err('見る',s.q);else if(show==='w')console.log(sentence(s.q),ja(m),m.q?answer(m,s.w).en+answer(m,s.w).ja:'',s.c)});
QUIZ.flat().forEach(z=>{const m=parse(z.q);if(!m)return err('問題',z.q);let a='';if(z.w){const r=answer(m,z.w);a=r.en;if(z.k==='ans'&&z.x.some(x=>r.en.startsWith(x)))err('答えが重なる',z.q,z.x)}if(z.k==='pick')z.x.forEach(x=>{if(!parse(x.split(' ')))err('選ぶ',x)});if(show==='w')console.log(z.k,sentence(z.q),ja(m),a,z.x.join(' / '))});
if(show==='o')for(const s of oks)console.log(s);if(show==='a')for(const s of oks)console.log(s);if(show==='h')for(const[h,s]of hints)console.log(s.padEnd(34),h);
console.log(`並び ${n} 通り、正しい文 ${oks.size}、ヒント ${hints.size} 種類、問題 ${bad} 件`);
