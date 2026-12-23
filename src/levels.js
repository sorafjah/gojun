// ── 段階と、作ってみる文 ──
const STAGES=[{n:1,t:'be動詞',ex:'The cat is big.'},{n:2,t:'一般動詞',ex:'The dog chases the cat.'},{n:3,t:'前置詞',ex:'The cat is on the box.'},{n:4,t:'be動詞の疑問文',ex:'Is the cat big?'},{n:5,t:'一般動詞の疑問文',ex:'Does the dog chase the cat?'},{n:6,t:'疑問詞',ex:'Where is the cat?'}];
const LEVELS=[
 {id:'1a',s:1,ex:'The cat is big.',tray:['cat','dog','is','big','small','sad'],ms:[['ねこを、大きくしてね',':adj:cat:big:'],['犬を、小さくしてね',':adj:dog:small:'],['犬を、悲しい顔にしてね',':adj:dog:sad:']]},
 {id:'1b',s:1,ex:'I am happy.',tray:['I','you','cat','am','are','is','happy','hungry','sleepy'],ms:[['わたしを、うれしい顔にしてね',':adj:I:happy:'],['あなたを、おなかがすいた顔にしてね',':adj:you:hungry:'],['ねこを、ねむい顔にしてね',':adj:cat:sleepy:']]},
 {id:'2a',s:2,ex:'You like cats.',tray:['I','you','like','cats','dogs','apples'],ms:[['「わたしは、ねこが好き」の絵にしてね',':act:I:like:cats'],['「あなたは、ねこが好き」の絵にしてね',':act:you:like:cats'],['[you]と[cats]を入れかえてみてね',':act:cats:like:you']]},
 {id:'2b',s:2,ex:'The dog chases the cat.',tray:['dog','cat','box','chases','pushes'],ms:[['犬が、ねこを追いかける絵にしてね',':act:dog:chase:cat'],['入れかえて、ねこが犬を追いかける絵にしてね',':act:cat:chase:dog'],['箱が犬を押す、ふしぎな絵にしてね',':act:box:push:dog']]},
 {id:'2c',s:2,ex:'The dog eats the apple.',tray:['dog','apple','cake','eats'],ms:[['犬が、りんごを食べる絵にしてね',':act:dog:eat:apple'],['りんごが犬を食べる、ふしぎな絵にしてね',':act:apple:eat:dog'],['ケーキが、りんごを食べる絵にしてね',':act:cake:eat:apple']]},
 {id:'3a',s:3,ex:'The cat is on the box.',tray:['cat','box','is','on','in','under','by'],ms:[['ねこを、箱の上に置いてね',':pos:cat:on:box'],['ねこを、箱の中に入れてね',':pos:cat:in:box'],['入れかえて、箱をねこの上に置いてね',':pos:box:on:cat']]},
 {id:'4a',s:4,q:1,ex:'Is the cat big?',tray:['cat','dog','is','big','small'],ms:[['ねこが大きいかどうか、たずねてね','yn:adj:cat:big:'],['犬が小さいかどうか、たずねてね','yn:adj:dog:small:']]},
 {id:'4b',s:4,q:1,ex:'Is the cat on the box?',tray:['cat','box','is','on','in','under','by'],ms:[['ねこが箱の上にいるかどうか、たずねてね','yn:pos:cat:on:box'],['ねこが箱の中にいるかどうか、たずねてね','yn:pos:cat:in:box']]},
 {id:'5a',s:5,q:1,ex:'Do you like cats?',tray:['do','you','like','cats','dogs','apples'],ms:[['あなたに、ねこが好きかどうか、たずねてね','yn:act:you:like:cats'],['ねこが、あなたを好きかどうか、たずねてね','yn:act:cats:like:you']]},
 {id:'5b',s:5,q:1,ex:'Does the dog chase the cat?',tray:['does','dog','cat','chase','chases'],ms:[['犬がねこを追いかけるかどうか、たずねてね','yn:act:dog:chase:cat'],['入れかえて、たずねてね','yn:act:cat:chase:dog']]},
 {id:'6a',s:6,q:1,ex:'Where is the cat?',tray:['where','is','cat','dog','box','on','under'],ms:[['ねこがどこにいるか、たずねてね','where:pos:cat::'],['犬がどこにいるか、たずねてね','where:pos:dog::']]},
 {id:'6b',s:6,q:1,ex:'What does the dog eat?',tray:['what','does','dog','rabbit','eat','apple','cake'],ms:[['犬が何を食べるか、たずねてね','what:act:dog:eat:'],['うさぎが何を食べるか、たずねてね','what:act:rabbit:eat:']]}
];
// ── 見るだけ：c＝説明、q＝語の並び、w＝幕の中 ──
const S=s=>s.split(' ');
const WATCH=[
 [{q:S('cat is big'),c:'主語、be動詞、形容詞の順番だよ。'},{q:S('cat is small'),c:'最後の語をかえると、絵もかわるよ。'},{q:S('dog is small'),c:'主語をかえると、小さくなるのは犬だよ。'},{q:S('I am happy'),c:'主語が[I]のときは[am]、[you]のときは[are]だよ。'},{q:S('you are happy'),c:'[am]・[is]・[are]を、まとめてbe動詞というよ。'}],
 [{q:S('dog chases cat'),c:'動詞の前が主語、後ろが目的語だよ。'},{q:S('cat chases dog'),c:'語を入れかえると、追いかけるのは、ねこになるよ。'},{q:S('you like cats'),c:'[you]が前だと、好きなのは「あなた」のほう。'},{q:S('cats like you'),c:'[cats]が前だと、好きなのは「ねこ」のほう。'},{q:S('dog eats apple'),c:'食べるのは、前にある[the dog]。'},{q:S('apple eats dog'),c:'入れかえると、りんごが食べるほうになるよ。'}],
 [{q:S('cat is on box'),c:'[on the box]で「箱の上に」。前置詞は、名詞の前に置くよ。'},{q:S('cat is in box'),c:'[in]にかえると「中に」。'},{q:S('cat is under box'),c:'[under]にかえると「下に」。'},{q:S('box is on cat'),c:'入れかえると、上にあるのは箱になるよ。'}],
 [{q:S('cat is big'),c:'これは、ふつうの文。絵が、文のとおりになるよ。'},{q:S('is cat big'),w:{attr:{cat:'big'}},c:'[is]を主語の前に{出|だ}すと、たずねる文（疑問文）になるよ。'},{q:S('is dog big'),w:{attr:{dog:'small'}},c:'たずねると、幕が開いて、絵が答えるよ。'},{q:S('is cat on box'),w:{pos:{cat:['in','box']}},c:'場所をたずねるときも、[is]が主語の前だよ。'}],
 [{q:S('you like cats'),c:'これは、一般動詞のふつうの文。'},{q:S('do you like cats'),w:{like:{you:'cats'}},c:'文のはじめに[do]を置くと、疑問文になるよ。'},{q:S('dog chases cat'),c:'主語が[the dog]のとき、動詞に[s]がつくよ。'},{q:S('does dog chase cat'),w:{chase:['cat','dog']},c:'疑問文では[does]を使って、動詞は原形にするよ。'}],
 [{q:S('is cat on box'),w:{pos:{cat:['under','box']}},c:'「はい」か「いいえ」で答える疑問文だよ。'},{q:S('where is cat'),w:{pos:{cat:['under','table']}},c:'場所をたずねるときは、[where]を文のはじめに置くよ。'},{q:S('does dog eat apple'),w:{eat:{dog:'cake'}},c:'[does]で始まる疑問文だよ。'},{q:S('what does dog eat'),w:{eat:{dog:'cake'}},c:'「何を」とたずねるときは、[what]を文のはじめに置くよ。'}]
];
// ── 問題：make＝絵に合う文を作る / pick＝文に合う絵を選ぶ / ask＝たずねる文を作る / ans＝答えを選ぶ ──
const Q=(k,q,x,w)=>({k,q:S(q),x,w});
const QUIZ=[
 [Q('make','cat is big',['small']),Q('pick','dog is small',['cat is small','dog is big']),Q('make','I am happy',['are']),Q('pick','you are hungry',['I am hungry','you are sleepy']),Q('make','dog is sad',['big']),Q('make','you are sleepy',['am','happy'])],
 [Q('make','dog chases cat',[]),Q('pick','cat chases dog',['dog chases cat']),Q('make','cats like you',[]),Q('pick','you like dogs',['dogs like you','you like cats']),Q('make','box pushes dog',['chases']),Q('pick','apple eats dog',['dog eats apple']),Q('make','cake eats apple',[])],
 [Q('make','cat is on box',['in']),Q('pick','cat is in box',['cat is on box','cat is by box']),Q('pick','box is on cat',['cat is on box']),Q('make','cat is under box',['on']),Q('make','box is by cat',['in']),Q('make','cat is in box',['by'])],
 [Q('ask','is cat big',['small'],{attr:{cat:'small'}}),Q('ans','is dog small',['No, it isn\'t.','Yes, I am.'],{attr:{dog:'small'}}),Q('ask','is cat on box',['in'],{pos:{cat:['in','box']}}),Q('ans','is cat in box',['Yes, it is.','No, it doesn\'t.'],{pos:{cat:['by','box']}}),Q('ask','are you happy',['am'],{attr:{you:'sleepy'}}),Q('ask','is dog in box',['on'],{pos:{dog:['in','box']}})],
 [Q('ask','do you like cats',[],{like:{you:'cats'}}),Q('ans','do you like dogs',['Yes, I do.','No, I\'m not.'],{like:{you:'apples'}}),Q('ask','does dog chase cat',['chases'],{chase:['dog','cat']}),Q('ans','does cat chase dog',['No, it doesn\'t.','Yes, it is.'],{chase:['cat','dog']}),Q('ask','do cats like you',['does'],{like:{cats:'you'}}),Q('ask','does rabbit eat cake',['eats'],{eat:{rabbit:'apple'}})],
 [Q('ask','where is cat',['what'],{pos:{cat:['under','table']}}),Q('ans','where is dog',['It is on the box.','Yes, it is.'],{pos:{dog:['in','box']}}),Q('ask','what does dog eat',['do'],{eat:{dog:'apple'}}),Q('ans','what does rabbit eat',['It eats the apple.','Yes, it does.'],{eat:{rabbit:'cake'}}),Q('ask','where is box',['does'],{pos:{box:['on','table']}}),Q('ask','what does cat eat',['do'],{eat:{cat:'cake'}})]
];
