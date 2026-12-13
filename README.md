# Pokémon Boundless Black 2 日本語化パッチ

**Pokémon Boundless Black 2**（magickappy 氏が制作した『ポケットモンスター ブラック2』の改造ROM）の非公式日本語化パッチです。自分が日本語で遊びたくて作ったので、せっかくなので置いておきます。

- 最新版：**ver1.3.0**（本家 Boundless Black 2 **v1.0.10** 対応）
- 配布しているのはパッチファイル（.xdelta）だけです。ROM本体は入っていません

Xで不具合を報告してくれた方、ありがとうございます。報告をもとに少しずつ直しています。

Discordサーバー「BB2 FOR JP」も作りました。不具合の報告や質問、雑談などはこちらでもどうぞ
- https://discord.gg/praDaE3XXb

## 当て方

ブラウザだけで当てられる **Webパッチャー** がかんたんです。ROMを選んでボタンを押すだけで、ROMがどこかにアップロードされることはありません。

持っているROMによって、やり方が少し変わります。

### 日本版『ブラック2』のROMを持っている人

1. Webパッチャーに日本版のROMを入れて、ボタンを押す
   - Webパッチャー：https://gonu-0646.github.io/boundless-black-2-jp/

これだけです。本家のパッチャーはいりません。

### US版『ブラック2』のROMを持っている人

1. 本家公式パッチャーに US版のROMを入れて、Boundless Black 2 v1.0.10 のROMを作る
   - 本家公式パッチャー：https://magickappy.github.io/boundless-black-2/download
2. できたROMを Webパッチャーに入れて、ボタンを押す
   - Webパッチャー：https://gonu-0646.github.io/boundless-black-2-jp/

### 使えるROM

どちらも **自分で吸い出した、無改造のROM** を使ってください。

| ROM | CRC32 |
|---|---|
| 日本版『ポケットモンスター ブラック2』（Rev 1） | **29C68B2B** |
| US版『Pokémon Black Version 2』 | **D4427FD1** |

日本版から作っても US版から作っても、できあがるROMはまったく同じです。

> [!NOTE]
> 512MBのROMを扱うので、一部のスマホではメモリ不足で失敗することがあります。PCがおすすめです（iPhone 16 Pro では動作を確認しています）。

<details>
<summary>手動でパッチを当てたい人へ</summary>

[Releases](https://github.com/gonu-0646/boundless-black-2-jp/releases) から、持っているROMに合ったパッチをダウンロードして当ててください。

| 当てるROM | パッチファイル |
|---|---|
| 日本版『ブラック2』 | `boundless-black-2-jp-ver1.3.0-from-jp-black2.xdelta` |
| 本家 Boundless Black 2 v1.0.10 | `boundless-black-2-v1.0.10-jp-ver1.3.0.xdelta` |
| 本家 Boundless Black 2 v1.0.9 | `boundless-black-2-v1.0.9-jp-ver1.3.0.xdelta` |

使えるツールの例

- **Delta Patcher**（Windows / Mac / Linux）：「Original file」にROM、「XDelta patch」にパッチを指定して「Apply patch」
- **xdelta UI**（Windows）
- コマンドライン：`xdelta3 -d -s 元のROM パッチファイル 出力.nds`

</details>

## 前のバージョンから更新する

前のバージョンを当てたROMを Webパッチャーに入れると、自動で最新版にアップデートされます。

- セーブデータはそのまま使えます（本家 v1.0.10・v1.0.9 のセーブとも互換性があります）
- エミュレータはROMと同じ名前のセーブを読み込むので、**ROMとセーブのファイル名をそろえてください**（例：`bb2-jp-ver1.3.0.nds` と `bb2-jp-ver1.3.0.sav`）
- 念のため、セーブのバックアップを取ってからにしてください

旧バージョンのパッチも [Releases](https://github.com/gonu-0646/boundless-black-2-jp/releases) と Webパッチャーに残してあります。

## まだできていないところ

- スタッフクレジットは英語のままです
- 一部の言葉は、ひらがなのまま残っています
- 本家 **v1.0.10・v1.0.9 専用**です。本家がアップデートされたら、そのバージョンには当てられません

変な翻訳や表示のおかしいところが残っているかもしれません。見つけたら教えてもらえると直せるかもしれません。

## 攻略サイト

日本語の攻略サイトも作りました。ストーリーの流れ、野生ポケモン、トレーナーの手持ち、道具やわざマシンの場所、ポケモン図鑑などが見られます。

- https://gonu-0646.github.io/boundless-black-2-jp/guide/

## ポケモン入手場所図鑑

どのポケモンがどこで手に入るかを、日本語で調べられるページも作りました。名前・場所・タイプで探せます。

- https://gonu-0646.github.io/boundless-black-2-jp/dex/

## 更新履歴

<details>
<summary>ver1.3.0</summary>

- 本家 **v1.0.10** に対応しました
- バトルのルールを変えられるようになりました（レベル上限・道具の制限・入れ替えの制限を、自分の部屋の Wii で「あり」「なし」から選べます。どの難易度でも使えて、何も選ばなければ今まで通りです）
- バッグの「なまえじゅん」が、ちゃんとあいうえお順に並ぶようになりました
- ライブキャスターで博士に進化を教えてもらったとき、一部のポケモンで違う進化方法が出ていたのが直りました
- バトル画面に残っていた英語（TERRAIN・WEATHER）を「フィールド」「てんき」にしました
- 「しんかいのキバ」などの誤字を直しました

</details>

<details>
<summary>ver1.2.2</summary>

- ずかんナビが日本語になりました（メニューもサーチ中の表示も）
- かんたん会話の言葉えらびが、日本版と同じあいうえお順になりました
- 本家が追加した14個のオリジナル特性の名前を、元になった公式の特性とつながる名前にしました
- 会話の改行・改ページを直して、本家で追加された文の訳も見直しました
- 「サージ」になっていたマチスの名前と肩書きを直しました
- 技を忘れさせるときの文を、日本版と同じ「ポカン！」にしました

</details>

<details>
<summary>ver1.2.1</summary>

- 会話の日本語がもっと自然になりました（英語っぽい言い回しや、読点の多い文を直しました）

</details>

<details>
<summary>ver1.2.0</summary>

- 会話・バトル・図鑑・技の説明などが、公式と同じ漢字まじりの文になりました
- 新しいポケモンの図鑑の説明文と分類が公式の文になり、重さと高さも kg・m になりました
- 特性と道具の説明が欄からはみ出さなくなりました
- 話している人の名前や、技を使ったときのメッセージを公式の書き方に合わせました
- タイトル画面に「FOR JP」とバージョンが出るようになりました
- 日本版『ブラック2』のROMから直接作れるようになりました
- 細かい修正いろいろ（図鑑に残っていたフィートやマイルなどの単位、技を忘れるときのメッセージなど）

</details>

<details>
<summary>ver1.1.1 / ver1.1.0</summary>

- 以前は v29・v20 と呼んでいた版です（呼び方を変えただけで、中身は同じです）

</details>

## クレジット

- **Boundless Black 2** © magickappy
  - 公式サイト：https://pokemonboundlessblack2.com/
  - 公式パッチャー：https://magickappy.github.io/boundless-black-2/download
