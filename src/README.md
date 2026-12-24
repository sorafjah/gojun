# ことばで絵が動く英語（語順のしくみ）

公開URL: https://sorafjah.github.io/gojun/

- `index.html` は `src/` から組み立てたファイルです。直すときは `src/` を直して `node src/build.mjs 版の名前` を実行します。
- `node src/test.mjs` … 語のあらゆる並びを調べ、文法の判定とヒントが正しいか確かめます。
- `node src/lint.mjs` … ふりがなのない漢字を探します。
- 英語の声は端末の声、日本語は `sorafjah/tts`（ぴよよみあげ）の声で、使えないときは端末の声で読みます。声のデータは開いた直後から読みこみ、用意の途中で押されたら最大15秒待ちます。
- chibi-tts / chibi-runtime / chibi-yomi：Copyright 2026 Sakasegawa (simulacra-inc)、Apache License 2.0。表示は「先生の設定」の下にあります。消さないでください。
