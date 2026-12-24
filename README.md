# 私訳文庫

MS Learnの英語の教材をClaudeで日本語に訳し、自分で読むためのサイトです。Vue 3とViteで作り、すべてのページを静的なHTMLに書き出します。

## 動かし方

Node.js 22.18以上、または24以上を使います。

```sh
npm install
npm run dev          # 開発サーバー。content/ を直すとすぐ反映される
npm run build        # 型チェックをして dist/ に書き出す
npm run preview      # dist/ を手元で確かめる
npm run lint:check
npm run format:check
```

`dist/`の中身をそのままサーバーに置けば動きます。サーバー側のプログラムは要りません。

## 訳を足す

`content/`の中の場所が、そのままURLになります。MS Learnと同じ場所に置くと、URLも原文と同じ形になり、原文へのリンクも自動で付きます。

| 原文                                                                 | ファイル                                              |
| -------------------------------------------------------------------- | ----------------------------------------------------- |
| `learn.microsoft.com/en-us/training/modules/<モジュール>/`           | `content/training/modules/<モジュール>/module.yml`    |
| `learn.microsoft.com/en-us/training/modules/<モジュール>/<ユニット>` | `content/training/modules/<モジュール>/<ユニット>.md` |
| `learn.microsoft.com/en-us/<記事>`                                   | `content/<記事>.md`                                   |

訳し方と用語は`.claude/skills/translate-learn/`にまとめてあります。Claude Codeでこのフォルダーを開いて「このモジュールを訳して」と頼むと、このスキルが使われます。

1. 訳したMarkdownと画像を置きます。
2. モジュールなら、`module.yml`の`units`にユニットを順番に書きます。
3. `content/toc.yml`に、モジュールか記事のパスを書きます。ラーニングパス1つがグループ1つに当たります。

目次への載せ忘れ、切れたリンク、画像の置き忘れがあると、ファイル名と理由を出してビルドが止まります。

### ファイルの先頭に書くこと

```yaml
---
title: 日本語の題名
description: 一覧に出す短い説明
original:
  title: English title
  updated: 2026-01-31 # 原文の更新日
  license: CC-BY-4.0 # 使えるのは CC-BY-4.0 と MIT
translated: 2026-12-24 # 訳した日
---
```

- 必ず要るのは`title`だけです。`module.yml`にも同じ項目を書けます。
- 原文がMS Learnの同じ場所にないときは、`original.url`と`original.author`を書きます。
- `license`は、原文のライセンスを確かめてから書きます。書かなければ、ページには何も出ません。

### 本文の書き方

MS LearnのMarkdownをそのまま使えます。

- 注意書き: `> [!NOTE]`、`[!TIP]`、`[!IMPORTANT]`、`[!CAUTION]`、`[!WARNING]`
- 訳注: `> [!TRANSLATOR]`（MS Learnにはない、このサイトだけの書き方）
- タブ: `# [題名](#tab/id)`から`---`まで
- 画像: `![説明](media/x.png)`、`:::image type="content" source="media/x.png" alt-text="説明":::`
- 動画: `> [!VIDEO URL]`（英語の動画へのリンクになります）
- チェックリストと次のステップ: `> [!div class="checklist"]`、`> [!div class="nextstepaction"]`
- 見出し: `##`から始めます。`## 日本語の見出し {#english-anchor}`のように原文の目印を残すと、`#english-anchor`へのリンクが原文と同じ形で使えます。
- リンク: 原文のパスのまま書けます。訳があるページはサイト内へ、ないページは英語の原文へつながります。

`:::code`、`<xref:...>`、`[!INCLUDE]`、ゾーン切り替え（`:::zone`）などには、まだ対応していません。使うとビルドが止まるので、必要になったら足します。

### 確認問題

ユニットの先頭の情報に`quiz`を書くと、選択式の問題になります。正解が2つ以上あれば、複数選ぶ形になります。

```yaml
quiz:
  questions:
    - content: 問題文
      choices:
        - content: 選択肢
          isCorrect: true
          explanation: 解説
        - content: 選択肢
          isCorrect: false
          explanation: 解説
```

## デプロイ

タグをpushすると、`.github/workflows/deploy.yml`がビルドして、`dist/`の中身をサーバーの`/opt/mslearn.xm-i.net/`にrsyncで送ります。GitHubの**Actions**タブで**Deploy**を選び、手動で動かすこともできます。サーバーのフォルダーは`dist/`と同じ中身になるので、`dist/`にないファイルは消えます。

```sh
git tag v1.0.0
git push origin v1.0.0
```

### 最初に1回だけすること

1. **DNS**: `mslearn.xm-i.net`を、xm-i.netのほかのサイトと同じサーバーに向けます。
2. **置き場所**: サーバーにフォルダーを作り、`deploy`ユーザーが書き込めるようにします。

   ```sh
   sudo mkdir -p /opt/mslearn.xm-i.net
   sudo chown -R deploy:deploy /opt/mslearn.xm-i.net
   ```

3. **nginx**: このリポジトリの`infra/`にある2つのファイルを置いて、読み込み直します。

   ```sh
   sudo cp infra/mslearn-security-headers.conf /etc/nginx/snippets/
   sudo cp infra/mslearn.xm-i.net.conf /etc/nginx/sites-available/
   sudo ln -s /etc/nginx/sites-available/mslearn.xm-i.net.conf /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```

   証明書は、xm-i.netのCloudflare Origin証明書（`/etc/nginx/ssl/xm-i.net/`）を使います。`*.xm-i.net`か`mslearn.xm-i.net`が含まれているかは、次のコマンドで確かめられます。

   ```sh
   openssl x509 -noout -ext subjectAltName -in /etc/nginx/ssl/xm-i.net/cloudflare_origin.pem
   ```

4. **Secret**: GitHubの**Settings > Secrets and variables > Actions**に、次の3つを登録します。1つでも足りないと、サーバーにつなぐ前に止まります。

   | 名前                 | 中身                                                           |
   | -------------------- | -------------------------------------------------------------- |
   | `DEPLOY_HOST`        | サーバーのホスト名かIPアドレス                                 |
   | `DEPLOY_SSH_KEY`     | `deploy`ユーザーで入るためのSSH秘密鍵                          |
   | `DEPLOY_KNOWN_HOSTS` | サーバーのホスト鍵。接続先が本物のサーバーかを確かめるのに使う |

   `DEPLOY_KNOWN_HOSTS`には、サーバーの上で次のコマンドを動かして出た行を、すべて登録します。`<DEPLOY_HOST>`は、上の`DEPLOY_HOST`と同じ値に変えてください。

   ```sh
   for key in /etc/ssh/ssh_host_*_key.pub; do
     printf '[<DEPLOY_HOST>]:30532 %s\n' "$(cut -d' ' -f1,2 "$key")"
   done
   ```

## 公開と権利

このサイトは個人が作った非公式のもので、Microsoftが作成、承認、後援したものではありません。

`content/`の訳は、[MicrosoftDocs/learn](https://github.com/MicrosoftDocs/learn)にあるMicrosoftの教材をもとに、日本語に訳すという変更を加えたものです。

- 文章と画像: 原文と同じ[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)です。全文は`content/LICENSE`にあります。
- 教材の中のコード: 原文と同じMITライセンスです。著作権表示は`content/LICENSE-CODE`にあります。

ページごとの原文へのリンクは、各ページの末尾に出ます。製品名やロゴなどの商標は、これらのライセンスの対象ではありません。

## フォルダー

- `content/` 訳した記事と目次
- `plugins/content/` `content/`を読んでVueのページに変える、Viteのプラグイン
- `shared/` プラグインと画面の両方で使う型
- `src/` 画面。サイトの名前は`src/site.ts`、色と文字は`src/styles/base.css`
- `infra/` サーバーの設定（nginx）
- `.claude/skills/translate-learn/` 翻訳用のスキル（訳し方、用語集、英語の取り込みと突き合わせ）
