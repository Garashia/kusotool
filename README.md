# クソツール / KUSOTOOL v2

冷蔵庫のプリンを追跡する、無駄に物々しいターミナルゲーム。

[起動する](https://garashia.github.io/kusotool/)

## 10,000 ENDINGS

4つの処理段階（trace / verdict / apply / exit）に10択ずつ用意。
選択番号を4桁の十進数として扱い、0000〜9999 の全10,000ルートを一意に識別する。
各選択の固有の結果文と状態変化を合成し、世界状態（思いやり、因果の混沌、希望）から結末の分類・補足文を決定する。
独立した10,000本の手書きシナリオではなく、決定論的な組み合わせ生成である。

- scenario.js: データ駆動のシナリオ定義、状態遷移、結末生成（純粋関数）
- game.js: 仮想シェル、パイプ、端末UI、分岐点・図鑑のブラウザ保存
- index.html: CRTとネオン風UI、Three.js 0.169.0 の UnrealBloomPass
- test.js: 全エンディングのIDと本文の一意性を全探索

## コマンド

`help`、`options`、`ls`、`cat`、`grep`、`cd`、`tree`。
読み取りパイプ例: `cat /var/log/boot | grep WARN`。
分岐点: `bookmark <name>`、`restore <name>`、`undo`。
収集: `collection`、`reboot`。図鑑・分岐点はlocalStorageを利用。

## テスト

```sh
node test.js
```

ゲームは静的HTMLとJSのみ。実際のシェルやネットワーク侵入処理は行わない。
GitHub Pages の main / (root) で公開。
Three.js はCDNを使い、WebGLが利用できない場合はCSSネオン表示へフォールバック。
