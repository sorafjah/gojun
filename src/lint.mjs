// 開発用：ふりがなのない漢字をさがす → node src/lint.mjs（引数に all をつけると、読みの一覧も出す）
import fs from 'fs';const r=f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8');
const{toks}=new Function(r('ruby')+';return{toks}')();
let src=['lang','levels','board','app'].map(r).join('\n').replace(/^\s*\/\/.*$/gm,'').replace(/\s\/\/ .*$/gm,'');
const a=src.indexOf('function teacher()'),b=src.indexOf('function openIntro()');src=src.slice(0,a)+src.slice(b);
const set=new Set();for(const m of src.matchAll(/[^\x00-\x7f][^'"`<>$\\;\n]*/g))if(/[\u4e00-\u9fff]/.test(m[0]))set.add(m[0]);
let bad=0;const rd=new Map();for(const s of set)for(const t of toks(s)){if(!t.r&&/[\u4e00-\u9fff々]/.test(t.t)){bad++;console.log('×',t.t,'←',s)}if(t.r)rd.set(t.t+'('+t.r+')',s)}
if(process.argv[2])console.log([...rd.keys()].join(' '));console.log('ふりがなのない所',bad,'/',set.size);
