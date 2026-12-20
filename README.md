# 日本の名物・名所クイズ

日本全国47都道府県の名物（郷土料理・ご当地グルメ・名産品・銘菓・伝統工芸）と名所（城・寺社・世界遺産・温泉地・自然景勝地・祭りなど）を題材にした、ブラウザ向けクイズゲームです。

公開URL（GitHub Pages）:

https://zer0nicle.github.io/quiz_japanese/

## 遊び方

1. スタート画面で難易度を選びます。
   - やさしい
   - ふつう
   - むずかしい
   - 全難易度ミックス
2. 選んだ難易度から、重複なしで10問が出題されます。
3. 回答すると正解・不正解、都道府県、解説が表示されます。
4. 10問終わると結果と振り返りが見られます。
5. 最高点などの記録は、同じブラウザの `localStorage` に保存されます。

## 問題データ

- 全500問
- やさしい 167問 / ふつう 167問 / むずかしい 166問
- 事実として定着している名物・名所だけを収録しています
- 出題と選択肢は毎回シャッフルされます

## GitHub Pages での公開

このリポジトリはビルド不要の静的サイトです。`index.html` がリポジトリ直下にあります。

1. GitHub のリポジトリで **Settings → Pages** を開く
2. **Build and deployment** の Source を **Deploy from a branch** にする
3. Branch を **main**、フォルダを **/ (root)** にして保存する
4. しばらくすると https://zer0nicle.github.io/quiz_japanese/ で公開されます

パスはすべて `./styles.css` や `./data/questions.json` のような相対パスなので、プロジェクトページの `/quiz_japanese/` 配下でも動作します。

## ローカルでの確認

```bash
python3 -m http.server 8080
```

ブラウザで http://localhost:8080/ を開きます。

問題データの検証:

```bash
npm test
```

問題ソースを直した場合は、次の順で再生成します。

```bash
python3 tools/merge_sources.py
python3 tools/rebalance_difficulty.py
python3 tools/build_questions.py
npm test
```
