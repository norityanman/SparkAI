# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code（claude.ai/code）への案内です。

## このリポジトリについて

**株式会社ReFast** のサービス **SparkAI** の広告素材をまとめたリポジトリです。SparkAIは、中小企業向けのDX支援・システム構築・AI人材教育のサービスです。ビルドやテストをするアプリはありません。中身は次の4つです。

- `ads/*.md`：広告ストーリーの案（日本語）
  - 流れはどれも同じで、「悩み → SNSで知る → クリック → 相談 → 学ぶ → 成功体験 → 輝かしい未来」です。
  - 60秒の場面とテロップの表、15秒版、注意点が入っています。
- `ads/storyboard.html`：絵コンテのページ（Artifactとして公開したもの）。
- `ads/video/`：ユーザーが動画生成AIで作ったアニメ素材を、SNS用の縦型広告に仕上げるスクリプトと、書き出した `.mp4`。
- `curriculum/`：SparkAIの講座「Claude Code × Canva アニメ動画制作カリキュラム」。`index.html`（A4の各ページが `section.page`）と `style.css` が原稿で、`build_pdf.js` がPlaywrightでPDFにする。

メインコピーは「人が足りないなら、人を伸ばせばいい。」です。社名は「株式会社ReFast」、サービス名は「SparkAI」と、表記を変えずに使います。

## 動画の作り方（ads/video）

話ごとに `compose_*.py` があります（例：`riku/compose_final.py`、`megumi/compose_megumi.py`、`sandai/compose_sandai.py`、`hinano/compose_hinano.py`、`nao/compose_nao.py`）。どれも単独で動くPythonスクリプトで、処理の流れは共通です。

1. **音（効果音だけにする）**：Demucs（`python3 -m demucs -n htdemucs`）で素材の音を分ける。
   - 声だけを消すときは `--two-stems=vocals` で分け、`no_vocals.wav` を使う。
   - 素材に音楽も入っているときは4つに分け、短い効果音が入る `drums.wav` だけを残す（`sandai/compose_sandai.py` の `SFX_STEM` を参照）。
2. **テロップ**：`(開始秒, 終了秒, 行のリスト, スタイル)` のリスト `T` からASSファイルを作り、ffmpegの `ass` フィルターで焼き込む。
   - 秒は素材の頭からの時間。複数の素材をつなぐ場合は、各区間の頭からの時間。
3. **エンドカード**：PILで透明なレイヤーを作り、順にふわっと表示させる。順番は次のとおり。
   1. SparkAIのロゴ
   2. コピー
   3. オレンジ色の「無料相談 30分」ボタンと「プロフィールのリンクから」
   4. ReFastのロゴと「株式会社ReFast」
   
   ロゴが出るときに、合成した小さな「キラッ」という音を入れる。
4. **ffmpegの `filter_complex` 1本**で、次の処理をまとめて行う。
   - 区間の切り出しと並べ替え
   - `xfade` と `acrossfade` によるつなぎ
   - テロップの重ね合わせ
   - エンドカードの追加
   - 音の合成と、`loudnorm` と `alimiter` による音量調整

実行のしかた：
```bash
python3 ads/video/<話>/compose_<話>.py <素材...> <SparkAIロゴ.jpg> ads/video/video_src/refast_logo.png <フォントのフォルダ> <作業用フォルダ> ads/video/<出力>.mp4
```
引数の正確な順番は、各スクリプトの先頭の説明に書いてあります。

カリキュラムのPDF（Noto Sans JPのTTFを渡す。フォントは一時的にコピーされ、終わると消える）：
```bash
node curriculum/build_pdf.js <NotoSansJP.ttf> <出力.pdf>
```

ほかのスクリプト：
- `ads/video/` 直下の `compose.py`・`compose_craftsman.py`・`make_stills.py`：最初期のReFast広告用（エンドカードは画像1枚で、話ごとのフォルダ方式より前のもの）。新しい話では使わない。
- `young/` と `riku/`：素材がないときに、コードで描いたアニメを作る仕組み。
  - `scenes.html` がキャンバスに各コマを描く。
  - `render.js` がPlaywrightで1コマずつ撮影し、ffmpegに渡す。
  - `make_audio.py` がnumpyでBGMと効果音を合成する。
  - `compose_*.py` がテロップとエンドカードを付ける。
- `make_bgm*.py`：numpyで合成した、オリジナルのピアノBGM。各動画の場面に合わせてある。BGMを頼まれたときだけ使う。
- `video_src/`：別の作り方で作った以前の素材（Noto Sansのテロップ用 `.ass`、`bgm*.py`、`refast_logo.png`）。

### 必要な環境
- libass付きの `ffmpeg`、numpy、Pillowが必要。Node版のPlaywrightは最初から入っている。
- フォント：Zen Kaku Gothic New の Black と Bold のTTF。`raw.githubusercontent.com/google/fonts/main/ofl/zenkakugothicnew/` から作業用のフォントフォルダにダウンロードする。リポジトリには入れない。
- Demucs：`pip install demucs` で入れる（PyTorchはPyPIからで動く）。初回はモデルを `dl.fbaipublicfiles.com` からダウンロードするので、環境のネットワーク設定でこの接続先を許可しておく。
- SparkAIのロゴ（`2e733742-image.jpg`）は、ユーザーがアップロードしたものを引数で渡す。リポジトリへのコピーはユーザーに断られたので、コミットしない。

### 動画の決まりごと
- 書き出し：縦型 1080×1920、30fps、H.264 CRF 18、AAC 192k、`+faststart`。
- 横長（16:9）の素材は、ぼかした背景の上に置き、テロップは映像の下に入れる（`megumi/compose_megumi.py` を参照）。
- テロップのASSスタイル：
  - フォントは Zen Kaku Gothic New Black。大きさは84〜90（PlayRes 1080×1920 のとき）。
  - 白文字に濃紺の縁取り（`&H002B2015`）。縁取り8、影4。
  - 位置は `\an2\pos(540,1340)`。
  - 2行まで、1行あたり13文字くらいまで。表示は0.15〜0.2秒のフェード。
  - 「※イメージです」などの注記は、小さい `N` スタイルで入れる。仮の数字には必ずこの注記を付ける。
- 音：
  - ユーザーにBGMを頼まれない限り、声と生成AIのBGMは消して、効果音だけを残す。
  - 音量は `loudnorm=I=-16:TP=-1.5` のあとに `alimiter=limit=0.7` をかける。0.84ではAACに書き出したあとで音割れした。
  - Demucsのあとに「サー」というノイズが残る素材では、`loudnorm` がノイズまで持ち上げる。その場合は `afftdn` と `agate` でノイズを消し、`loudnorm` の代わりに固定の音量（dB）をかける（`nao/compose_nao.py` を参照）。
- 映像はアニメの見た目の部分だけを使う。実写っぽい場面や、ほかの素材と内容がかぶる場面はカットする。どうしても残す場合は、`hinano/compose_hinano.py` の `ANIME` フィルターで見た目をそろえる（`bilateral` を3回、`gbrp` で輪郭線を乗算、共通の色調整）。

### フィルターを編集するときの注意点
- 場面が切り替わる位置は、秒数入りのコマ一覧（`fps=2,drawtext=...%{pts},tile=`）で確かめる。シーン検出の秒数だけで決めたら、テロップが1場面ずれたことがある。
- `xfade` は入力どうしのタイムベースがそろっていないと動かない。`concat` や `overlay` のあとに `settb=1/30` を入れる。
- フィルターのラベル名は、グラフ全体で重ならないようにする。場面加工のラベルが、エンドカードの `[e1]` とぶつかったことがある。
- 画素形式が違うまま `blend` すると画面が緑になる。先に両方を `gbrp` にそろえる。
- 生成AIの素材には崩れがある（例：手がないのにスマホが宙に浮いている）。その区間を切り取り、前後をディゾルブでつないで消す（`riku/compose_final.py` の `CUTS` を参照）。切ったぶん、テロップの秒もずらす。

### 書き出したあとの確認
- コマ一覧を作って目で確認する：`ffmpeg -i out.mp4 -vf "fps=1/2,scale=150:267,tile=13x2" -frames:v 1 sheet.png`
- 長さと映像・音の有無は `ffprobe`、音量のピークは `volumedetect` で確かめる（0dB未満であること）。
- Claudeは音を聴けない。どの時間帯の声や音楽を消したかを伝えて、ユーザーに耳で確認してもらう。

## このユーザーとの作業

- ユーザーは日本語で書くので、日本語で返す。
- 「ストーリー考えて」と頼まれたら、文字だけで返す。動画は作らない。頼まれない限り、ファイルへの保存やコミットもしない（ストーリーのファイルのコミットを断られたことがある）。
- 素材の動画がアップロードされたら、編集した動画を `SendUserFile` で送り、作業ブランチにコミットする。
- お金がかかるサービスやサイトは使わない。
- インスタのリンクを送られても中身は見られない。この環境からinstagram.comにつながらず、ログインも必要なため。代わりに画面録画とスクリーンショットを送ってもらう。
