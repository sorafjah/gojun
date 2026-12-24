// ── 保存・効果音・読み上げ ──
const store={get(k,d){try{const v=localStorage.getItem('gojun_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('gojun_'+k,JSON.stringify(v))}catch(e){}}};
let soundOn=store.get('sound',true),voiceOn=store.get('voice',true),enRate=store.get('enRate',.8);
let ac=null;
function audio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;ac=new A()}if(ac.state!=='running')ac.resume()}catch(e){}return ac}
const SFX={
  tone(f,t,d,v=.06,type='triangle'){if(!soundOn||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}catch(e){}},
  put(){this.tone(523,0,.09,.05)},back(){this.tone(392,0,.09,.04)},swap(){this.tone(440,0,.1,.05);this.tone(587,.09,.14,.05)},
  good(){this.tone(523,0,.25);this.tone(659,.1,.25);this.tone(784,.2,.42)},hint(){this.tone(440,0,.22,.035,'sine');this.tone(494,.14,.28,.035,'sine')}
};
// 英語は端末の英語の声。日本語は、ぴよよみあげ（sorafjah.github.io/tts/）の声で、使えないときは端末の声。
// 声のデータは開いた直後から読みこむ（load）。用意の途中で押されたら待ち（up）、WAITをこえたらその後は端末の声でつなぐ
const Voice={w:null,state:'none',id:0,wait:new Map(),node:null,ja:null,en:null,run:0,playing:null,WAIT:15000,late:0,subs:[],
  init(){const pick=()=>{try{const v=speechSynthesis.getVoices();this.ja=v.find(x=>x.lang==='ja-JP'&&x.localService)||v.find(x=>/^ja/.test(x.lang))||null;
      const e=v.filter(x=>/^en[-_](US|GB)/i.test(x.lang));this.en=['Samantha','Ava','Allison','Google US English','Daniel'].map(n=>e.find(x=>x.name.startsWith(n))).find(Boolean)||e.find(x=>/US/i.test(x.lang)&&x.localService)||e[0]||v.find(x=>/^en/i.test(x.lang))||null}catch(e){}};
    pick();try{speechSynthesis.addEventListener('voiceschanged',pick)}catch(e){}},
  unlock(){audio();if(this.un)return;this.un=1;try{speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}},
  load(){if(this.state!=='none'||!soundOn||!voiceOn)return;this.state='loading';
    try{const base=new URL('/tts/',location.href);if(!/^http/.test(base.protocol))throw 0;
      const w=this.w=new Worker(new URL('assets/tts.worker.js',base),{type:'module'});
      w.onmessage=({data:m})=>{if(m.type==='ready'){this.state='ready';this.tell()}else if(m.type==='init-error'){this.state='error';this.fail()}else if(m.type==='audio'){this.wait.get(m.id)?.(m);this.wait.delete(m.id)}else if(m.type==='speak-error'){this.wait.get(m.id)?.(null);this.wait.delete(m.id)}};
      w.onerror=()=>{this.state='error';this.fail()};
      w.postMessage({type:'init',model:{url:new URL('models/chibi-tts-oneesan-int4.gguf',base).href,sha256:'b7e62f7cca89b875d5cdd4d6bb6bb857cc5bbb11abed5bf267f8f3b594f136f2'}});
    }catch(e){this.state='error';this.fail()}},
  tell(){const L=this.subs;this.subs=[];L.forEach(f=>f())},
  up(){return new Promise(r=>{if(this.state!=='loading'||this.late)return r();const t=setTimeout(()=>{this.late=1;r()},this.WAIT);this.subs.push(()=>{clearTimeout(t);r()});toast('日本語の声を{準備|じゅんび}しているよ。少し待ってね。')})},
  fail(){this.tell();for(const f of this.wait.values())f(null);this.wait.clear()},
  make(text){return new Promise(r=>{const id=++this.id;this.wait.set(id,r);try{this.w.postMessage({type:'speak',id,text,voice:'oneesan',speed:.95})}catch(e){this.wait.delete(id);r(null)}})},
  dev(text,en){return new Promise(r=>{let done=0;const end=()=>{if(!done){done=1;clearTimeout(to);r()}};const to=setTimeout(end,2500+text.length*(en?160:330));try{const u=new SpeechSynthesisUtterance(text);const v=en?this.en:this.ja;u.lang=en?(v&&v.lang.replace('_','-')||'en-US'):'ja-JP';u.rate=en?enRate:.95;if(v)u.voice=v;u.onend=end;u.onerror=end;this._u=u;speechSynthesis.speak(u)}catch(e){end()}})},
  play(m){return new Promise(r=>{try{const b=ac.createBuffer(1,m.audio.length,m.sampleRate);b.copyToChannel(m.audio,0);const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.onended=()=>r();this.node=n;n.start()}catch(e){r()}})},
  stop(){this.run++;this.playing=null;try{speechSynthesis.cancel()}catch(e){}if(this.node){try{this.node.onended=null;this.node.stop()}catch(e){}this.node=null}document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'))},
  // parts: [{en}|{ja}]。タップの中で呼ぶこと（iPadの音の解錠のため）
  async read(parts,btn){this.stop();audio();if(!soundOn||!voiceOn)return;this.unlock();if(parts.some(p=>p.ja))this.load();const me=++this.run;this.playing=btn||1;if(btn)btn.classList.add('speaking');
    for(const p of parts){if(me!==this.run)return;if(p.en){await this.dev(p.en,1);continue}
      await this.up();if(me!==this.run)return;
      const m=this.state==='ready'?await this.make(p.ja):null;if(me!==this.run)return;if(m)await this.play(m);else await this.dev(p.ja)}
    if(me===this.run)this.stop()},
  // 押したときに自動で流す英語（単語・文）
  say(en){if(!soundOn||!voiceOn)return;this.read([{en}])}
};
Voice.init();
