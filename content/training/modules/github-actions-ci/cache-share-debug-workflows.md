---
title: キャッシュ、データの受け渡し、デバッグ
description: ワークフローを速くする方法、ジョブの間でデータを渡す方法、ログを使ったデバッグを学びます。
original:
  title: Cache, share and debug workflows
  updated: 2025-06-18
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、ワークフローを速くする方法、ジョブの間でデータを渡す方法、ログとトークンを使ったトラブルシューティングを学びます。

- 依存関係をキャッシュして、ワークフローを速くする。
- ジョブの間でアーティファクトを渡す。
- デバッグログを有効にする。
- GitHubの画面とREST APIから、ワークフローのログを見る。
- GitHub Appの認証に、インストールアクセストークンを使う。

## 依存関係をキャッシュする {#cache-dependencies-with-the-cache-action}

ワークフローでは、前と同じ出力を使い回したり、同じ依存関係をダウンロードしたりすることがよくあります。GitHubホステッドランナーのジョブは毎回まっさらな仮想環境で始まるので、そのままでは毎回ダウンロードし直すことになります。依存関係をキャッシュしておけば、その時間が減り、ワークフローを速く効率よく動かせます。

キャッシュには、GitHubの`cache`アクションを使います。自分で決めた一意のキーでキャッシュを探し、見つかれば、指定したパスにファイルを戻してくれるアクションです。次のパラメーターを設定します。

| パラメーター | 説明 | 必須 |
| --- | --- | --- |
| `Key` | キャッシュを保存するときと探すときに使うキー | はい |
| `Path` | キャッシュするファイルや、キャッシュを戻す場所を示す、ランナー上のパス | はい |
| `Restore-keys` | 目当てのキーが見つからないときに、代わりに探すキー | いいえ |

```yml
steps:
  - uses: actions/checkout@v2

  - name: Cache NPM dependencies
    uses: actions/cache@v2
    with:
      path: ~/.npm
      key: ${{ runner.os }}-npm-cache-${{ hashFiles('**/package-lock.json') }}
      restore-keys: |
        ${{ runner.os }}-npm-cache-
```

この例では、`path`は`~/.npm`です。`key`には、ランナーのOSと、`package-lock.json`のSHA-256ハッシュが入っています。`restore-keys`で代わりのキーを使うときや、キャッシュがいくつもあるときは、キーの途中に`npm-cache`のような目印を入れておくと見分けやすくなります。

> [!TRANSLATOR]
> このユニットの例にある`actions/cache@v2`、`actions/upload-artifact@v2`、`actions/download-artifact@v2`は、古いバージョンです。GitHubのお知らせによると、アーティファクトのv3は2025年1月30日、キャッシュのv1とv2は2025年3月1日に使えなくなりました（[GitHub Changelog](https://github.blog/changelog/2024-12-05-notice-of-upcoming-releases-and-breaking-changes-for-github-actions/)で2026年12月24日に確認）。実際に試すときは、v4以降に変えてください。

## ジョブの間でアーティファクトを渡す {#pass-artifact-data-between-jobs}

依存関係のキャッシュと同じような考え方で、同じワークフローの中なら、`upload-artifact`と`download-artifact`を使って、ジョブの間でデータを渡せます。前のジョブのアーティファクトを使うジョブは、前のジョブが成功するまで待たなければなりません。アップロードしたアーティファクトをもとに、いくつかのジョブを順番に動かしたいときに便利です。次の例では、`needs: job_1`と書いて、`job_2`が`job_1`を待つようにしています。

```yml
name: Share data between jobs
on: push
jobs:
  job_1:
    name: Upload File
    runs-on: ubuntu-latest
    steps:
      - run: echo "Hello World" > file.txt
      - uses: actions/upload-artifact@v2
        with:
          name: file
          path: file.txt

  job_2:
    name: Download File
    runs-on: ubuntu-latest
    needs: job_1
    steps:
      - uses: actions/download-artifact@v2
        with:
          name: file
      - run: cat file.txt
```

ジョブは2つあります。`job_1`は、`file.txt`に文字を書き込み、`actions/upload-artifact@v2`でアップロードして、同じワークフローの中であとから使えるように保存します。`job_2`は、`needs: job_1`があるので`job_1`が終わるのを待ち、`actions/download-artifact@v2`でダウンロードして、`file.txt`の中身を出力します。

## デバッグログを有効にする {#enable-step-debug-logging-in-a-workflow}

普段のログだけでは、ワークフローの実行、ジョブ、ステップがなぜ失敗したのか分からないことがあります。そんなときは、*実行*と*ステップ*の2種類のデバッグログを追加で出せます。リポジトリのシークレットを`true`に設定すると有効になります。設定には、リポジトリの`admin`権限が要ります。

- 実行の診断ログを出すには、ワークフローのあるリポジトリで、`ACTIONS_RUNNER_DEBUG`シークレットを`true`にする。
- ステップの診断ログを出すには、ワークフローのあるリポジトリで、`ACTIONS_STEP_DEBUG`シークレットを`true`にする。

> [!TRANSLATOR]
> [GitHub Docs](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging)では、シークレットのほかに変数でも設定できます。両方あるときは、シークレットの値が優先されます（2026年12月24日に確認）。

## GitHubの画面でログを見る {#access-the-workflow-logs-in-github}

自動化がうまくいっているときは、中身をほとんど見なくて済み、大事な仕事に集中できます。でも、思ったとおりに動かず、何が起きたのかを調べなければならないこともあります。デバッグは、気の重い作業になりがちです。

GitHubの画面はきちんと整理されているので、今どこを調べているのかを見失わずに、ジョブの間をすばやく行き来できます。

ログを見る手順は、次のとおりです。

1. リポジトリの**Actions**タブを開きます。
1. 左側でワークフローを選びます。
1. 実行の一覧から、見たい実行を選びます。
1. **Jobs**の下で、ジョブを選びます。
1. ログを読みます。

実行がたくさんあるときは、ワークフローを選んだあと、**Status**フィルターを**Failure**にすると、失敗した実行だけが表示されます。

## REST APIでログを見る {#access-the-workflow-logs-from-the-rest-api}

GitHubのREST APIでも、ワークフローの実行のログを見られます。再実行やキャンセルもできます。ログを見るには、ログのエンドポイントに`GET`リクエストを送ります。リポジトリを読める人なら、誰でも使えます。非公開リポジトリなら、`repo`スコープのあるアクセストークンが要ります。

たとえば、1つの実行のログを見る`GET`リクエストは、次のパスに送ります。

```http
GET /repos/{owner}/{repo}/actions/runs/{run_id}/logs
```

## GitHub Appのインストールアクセストークンを使う {#identify-when-to-use-an-installation-token-from-a-github-app}

アカウントにGitHub Appをインストールすると、REST APIやGraphQL APIのリクエストを、*インストールアクセストークン*（`installation access token`）で認証できます。Appに必要なリポジトリのアクセスと権限が与えられていれば、インストール先が持つリソースにアクセスできます。このトークンで送ったリクエストは、Appが行ったものとして記録されます。

次の例では、`INSTALLATION_ACCESS_TOKEN`をインストールアクセストークンに置き換えます。

```bash
curl --request GET \
--url "https://api.github.com/meta" \
--header "Accept: application/vnd.github+json" \
--header "Authorization: Bearer INSTALLATION_ACCESS_TOKEN" \
--header "X-GitHub-Api-Version: 2022-11-28"
```

HTTPでGitにアクセスするときの認証にも使えます。Appに、リポジトリの`Contents`権限があることが条件です。トークンは、HTTPのパスワードとして使います。

次の例では、`TOKEN`をインストールアクセストークンに置き換えます。

```bash
git clone https://x-access-token:TOKEN@github.com/owner/repo.git
```
