// ── ふりがな：このアプリで使う語の辞書から自動でつける。{漢字|かな} と書けば、その場だけ読みを変えられる ──
const DICT_SRC=`並なら 順番じゅんばん 語順ごじゅん 語ご 語句ごく 単語たんご 文ぶん 絵え 動うご 動詞どうし 一般動詞いっぱんどうし 主語しゅご 目的語もくてきご 形容詞けいようし 前置詞ぜんちし 名詞めいし 疑問文ぎもんぶん 疑問詞ぎもんし 原形げんけい 三人称単数さんにんしょうたんすう 命令文めいれいぶん 意味いみ
押お 入い 犬いぬ 箱はこ 追お 食た 好す 大おお 小ちい 悲かな 上うえ 下した 中なか 前まえ 後うし 最初さいしょ 最後さいご 文字もじ 英語えいご 日本語にほんご 聞き 見み 試ため 問題もんだい 答こた 正ただ 合あ 選えら 使つか 作つく 置お 形かたち 場所ばしょ 何回なんかい 出で 多おお 回目かいめ 結果けっか 何なに 外そと 音おと 声こえ 読よ 説明せつめい 全部ぜんぶ 進すす 次つぎ 同おな 自由じゆう 指ゆび 変か 開ひら 閉と 幕まく 設定せってい 先生せんせい 一度いちど 側がわ 方ほう 人ひと 段階だんかい 分わ 顔かお 決き 役目やくめ 言い 言葉ことば 言葉ことば 思おも 考かんが 始はじ 終お 回かい 問もん 図ず 直なお 直後ちょくご 違ちが 足た 消け 止と 近ちか 中学ちゅうがく 年生ねんせい 右みぎ 左ひだり 今いま 別べつ 自分じぶん 向む 少すこ 気き 強つよ 場面ばめん 文法ぶんぽう 名前なまえ 必要ひつよう 知し 読み上げよ,み,あ,げ 時とき 続つづ 画面がめん 横よこ 間あいだ 先さき 元もと 見本みほん 練習れんしゅう 質問しつもん 鏡かがみ 相手あいて 数かず 本当ほんとう 表あらわ`;
const KAN=/[\u4e00-\u9fff々]/;
const DICT=new Map();let DMAX=1;
for(const e of DICT_SRC.split(/\s+/)){
  // 「友だちとも,だち」のようなカンマつきは、かなを含む見出し語（区切りごとに読みを当てる）
  let m;
  if(e.includes(',')){
    const parts=e.split(',');
    let i=0;while(i<parts[0].length&&parts[0].slice(i).length>0){const h=parts[0].slice(0,i+1),r=parts[0].slice(i+1);if(r&&!KAN.test(r)){const seg=h.match(/[\u4e00-\u9fff々]+|[^\u4e00-\u9fff々]+/g);const rd=[r,...parts.slice(1)];if(seg.length===rd.length&&seg.every((s,k)=>KAN.test(s)||s===rd[k])){m=[h,seg.map((s,k)=>KAN.test(s)?{t:s,r:rd[k]}:{t:s})];break}}i++}
    if(!m){console.error('辞書',e);continue}
  }else{const k=e.match(/^(.*[\u4e00-\u9fff々])([ぁ-んー]+)$/);if(!k){console.error('辞書',e);continue}
    if(/[ぁ-ん]/.test(k[1])){// 送りがなをはさむ語（写り込うつりこ など）
      const seg=k[1].match(/[\u4e00-\u9fff々]+|[ぁ-ん]+/g);const re=new RegExp('^'+seg.map(s=>KAN.test(s)?'(.+?)':s).join('')+'$');const x=k[2].match(re);if(!x){console.error('辞書',e);continue}let n=1;m=[k[1],seg.map(s=>KAN.test(s)?{t:s,r:x[n++]}:{t:s})];
    }else m=[k[1],[{t:k[1],r:k[2]}]];}
  if(!DICT.has(m[0]))DICT.set(m[0],m[1]);DMAX=Math.max(DMAX,m[0].length);
}
const tokCache=new Map();
function toks(s){
  s=String(s);if(tokCache.has(s))return tokCache.get(s);
  const out=[];let i=0;const push=t=>{const l=out[out.length-1];if(l&&!l.r&&!t.r)l.t+=t.t;else out.push({...t})};
  while(i<s.length){
    if(s[i]==='{'&&s.indexOf('}',i)>0){const j=s.indexOf('}',i),[t,r]=s.slice(i+1,j).split('|');push({t,r,x:1});i=j+1;continue}
    const num=s.slice(i).match(/^[0-9０-９]+(年|月|日|時間|時|分|秒)/);
    if(num&&num[1]!=='時間'){push({t:num[0]});i+=num[0].length;continue}
    const nin=s.slice(i).match(/^([0-9]+)人/);if(nin){push({t:nin[1]});push({t:'人',r:'にん',x:1});i+=nin[0].length;continue}
    let hit=0;
    for(let n=Math.min(DMAX,s.length-i);n>0;n--){const w=s.substr(i,n);if(DICT.has(w)){DICT.get(w).forEach(push);i+=n;hit=1;break}}
    if(!hit){push({t:s[i]});i++}
  }
  tokCache.set(s,out);return out;
}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 文節らしい所でだけ折り返す（かな→漢字・カタカナ・「 の境目、句読点の後）
function R0(s){
  const units=[];
  for(const t of toks(s)){if(t.r)units.push({c:t.t,h:`<ruby>${esc(t.t)}<rt>${t.r}</rt></ruby>`});else for(const ch of t.t)units.push({c:ch,h:ch==='\n'?'<br>':esc(ch)})}
  const chunks=[];let cur={c:'',h:''};
  const flush=()=>{if(cur.c)chunks.push(cur);cur={c:'',h:''}};
  units.forEach((u)=>{
    if(u.c==='\n'){flush();chunks.push({c:'',h:'<br>',br:1});return}
    const p=cur.c.slice(-1);
    if(p){
      const punct=/[、。！？]/.test(p)?!/[、。！？」』）]/.test(u.c):/[」』）]/.test(p)&&!/[、。！？」』）とのをにがはもでかよね]/.test(u.c);
      const kana=/[ぁ-んー]/.test(p)&&/[\u4e00-\u9fffァ-ヶA-Z0-9「『（]/.test(u.c)&&!/^[「『（]?[おご]$/.test(cur.c)&&!(p==='ー'&&/[ァ-ヶ]/.test(u.c));
      if(punct||kana)flush();
    }
    cur.c+=u.c;cur.h+=u.h;
  });flush();
  return chunks.map(k=>k.br?k.h:k.c.length<=14?`<span class="w">${k.h}</span>`:k.h).join('');
}
// [ ] の中は英語。R('[is] を置いてね')
function R(s){return String(s).split(/\[([^\]]+)\]/).map((x,i)=>i%2?`<b class="en" lang="en">${esc(x)}</b>`:x?R0(x):'').join('')}
// 読み上げ用：英語と日本語に分ける
const AMB=/^(人|方|何|後|前|中|上|下|間|数|側|止|開|体|語|文|側|今|出|入|音)$/;
const P0=s=>toks(s).map(t=>t.r&&(AMB.test(t.t)||t.x)?t.r:t.t).join('').replace(/be動詞/g,'ビー動詞').replace(/\n/g,'。').replace(/[「」『』（）]/g,' ').replace(/[・→]/g,'、');
const segs=s=>String(s).split(/\[([^\]]+)\]/).map((x,i)=>i%2?{en:x}:{ja:P0(x)}).filter(o=>o.en||/[^\s、。]/.test(o.ja));
