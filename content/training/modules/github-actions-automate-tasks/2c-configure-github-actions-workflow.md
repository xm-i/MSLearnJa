---
title: ワークフローを設定する
description: ワークフローを起動するイベント、条件、無効化と削除、アクションのバージョン指定を学びます。
original:
  title: Configure a GitHub Actions workflow
  updated: 2024-10-08
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、ワークフローファイルでよく使う設定を学びます。起動するイベントの種類、ワークフローの無効化と削除、そして安全のためにアクションのバージョンを指定する方法も取り上げます。

## 決まった時刻に動かす {#configure-workflows-to-run-for-scheduled-events}

ワークフローは、GitHubで何かが起きたとき、GitHubの外で何かが起きたとき、決まった時刻になったときに動かせます。決まった時刻に動かすには`schedule`イベントを使い、UTCの時刻を[POSIX cron構文](https://pubs.opengroup.org/onlinepubs/9699919799/utilities/crontab.html#tag_20_25_07)で書きます。cron構文には`*`で表す欄が5つあり、それぞれが時間の単位を表します。

:::image type="content" source="media/scheduled-events.png" alt-text="cronの5つの欄の図。左から、分（0〜59）、時（0〜23）、日（1〜31）、月（1〜12またはJAN〜DEC）、曜日（0〜6またはSUN〜SAT）。":::

たとえば、15分ごとに動かすには次のように書きます。

```yml
on:
  schedule:
    - cron:  '*/15 * * * *'
```

毎週日曜日の午前3時に動かすなら、次のとおりです。

```yml
on:
  schedule:
    - cron:  '0 3 * * SUN'
```

演算子を使って値の範囲を指定し、細かく調整することもできます。設定できるいちばん短い間隔は5分です。動くときに使われるのは、デフォルトブランチ（ベースブランチ）の最新のコミットです。

## 手動で動かす {#configure-workflows-to-run-for-manual-events}

`workflow_dispatch`イベントを使うと、ワークフローを手動で動かせます。GitHub REST APIから動かす方法と、リポジトリの**Actions**タブで**Run workflow**ボタンを押す方法があります。どのブランチで動かすかを選べるほか、必要なら`inputs`（省略可）を設定しておくと、GitHubの画面に入力欄が表示されます。

```yml
on:
  workflow_dispatch:
    inputs:
      logLevel:
        description: 'Log level'
        required: true
        default: 'warning'
      tags:
        description: 'Test scenario tags'
```

もう1つ、GitHubのAPIから`repository_dispatch`というWebhookイベントを起こす方法もあります。GitHubの外で起きたことをきっかけに、ワークフローを動かすためのものです。要するに、リポジトリに向けて「ワークフローを動かしてほしい」というHTTPリクエストを送ります。使うには、次の2つが要ります。

- GitHubのエンドポイント`/repos/{owner}/{repo}/dispatches`に、イベント名を本文に入れた`POST`リクエストを送る。
- ワークフローに、`repository_dispatch`イベントで動くように書いておく。

```bash
curl \
  -X POST \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/octocat/hello-world/dispatches \
  -d '{"event_type":"event_type"}'
```

```yml
on:
  repository_dispatch:
    types: [opened, deleted]
```

## Webhookイベントで動かす {#configure-workflows-to-run-for-webhook-events}

GitHubで特定のWebhookイベントが起きたときにも、ワークフローを動かせます。Webhookイベントの多くには、アクティビティタイプがいくつかあります。その場合は、どのタイプで起動するかを指定できます。たとえば次の例は、`check_run`イベントのうち、`rerequested`か`requested_action`のときだけ動きます。

```yml
on:
  check_run:
    types: [rerequested, requested_action]
```

## repository_dispatchを詳しく見る {#repository_dispatch}

`repository_dispatch`は、外部のシステムやほかのワークフローから、GitHubのAPIに`POST`リクエストを送って、ワークフローを手動で起動するためのカスタムイベントです。リポジトリのワークフローを、外部のツールやスクリプト、システムとつなげられます。

### どんなときに使うか {#use-cases}

- 外部のCI/CDツールからワークフローを起動する。
- いくつものリポジトリにまたがるデプロイの順番をそろえる（リポジトリAのビルドが終わったら、リポジトリBを動かすなど）。
- 外部のイベント（Webhook、監視のアラート、GitHubの外のCRONジョブ）をきっかけに自動化を始める。
- リポジトリの間や、モノレポの中で、ワークフローを続けて動かす。

### repository_dispatchを待つワークフローの例 {#example-workflow-that-listens-to-repository_dispatch}

```yml
name: Custom Dispatch Listener

on:
  repository_dispatch:
    types: [run-tests, deploy-to-prod]  # 省略可。この2つのときだけ動く

jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - name: Echo the payload
        run: |
          echo "Event type: ${{ github.event.action }}"
          echo "Payload value: ${{ github.event.client_payload.env }}"
```

### 押さえておきたい項目 {#key-elements}

- `types`: 省略できます。`run-tests`や`deploy-to-prod`のような、自分で決めたイベントの種類を書きます。
- `github.event.client_payload`: リクエストに付けて送られた、そのほかのデータが入ります。
- `github.event.action`: 送られた`event_type`の名前が入ります。

### APIからイベントを起こす {#triggering-the-event-via-api}

GitHub REST API v3の次のエンドポイントに、`POST`リクエストを送ります。

```sh
POST https://api.github.com/repos/OWNER/REPO/dispatches
```

#### 認証 {#authorization}

- `repo`スコープを持つパーソナルアクセストークン（PAT）が要ります。
- Organizationで使うときは、トークンのアクセス設定も確かめてください。

#### コマンドの例 {#sample-command-structure}

```sh
curl -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: token YOUR_GITHUB_TOKEN" \
  https://api.github.com/repos/OWNER/REPO/dispatches \
  -d '{"event_type":"run-tests","client_payload":{"env":"staging"}}'
```

#### ペイロードの形 {#payload-structure}

```json
{
  "event_type": "run-tests",
  "client_payload": {
    "env": "staging"
  }
}

```

#### パラメーター {#parameters}

| 項目 | 型 | 説明 | 必須 |
| --- | --- | --- | --- |
| `event_type` | 文字列 | 自分で決めるイベントの名前。ワークフローのトリガーに書いた`types`の値と対応する | はい |
| `client_payload` | オブジェクト | ワークフローに渡したいデータを入れるJSON（`github.event.client_payload`で読む） | いいえ |

#### 2つのパラメーターの使い方 {#repository_dispatch-parameters-breakdown}

APIに`POST`リクエストを送るときは、JSONの本文に、次の2つのパラメーターを必ず入れます。

- `event_type`
- `client_payload`

##### event_type {#event_type}

必須の文字列で、中身は自分で決めます。GitHubはこの値を、`repository_dispatch`の「アクション」や「タイプ」として扱います。何がワークフローを起動したのかを見分けたり、特定の種類だけを待つワークフローを絞り込んだりするのに使います。

- 形式
  - 型: 文字列
  - 例: `deploy`、`run-tests`、`sync-db`、`build-docker`
- ワークフローでの使い方: 特定の種類のイベントを待ったり、値をワークフローの中で読んだりします。1つのワークフローをいくつもの目的に再利用できるので、自動化を整理しやすく、イベント駆動の形にできます。
- 例:

```yaml
- name: Print event type
  run: echo "Event type: ${{ github.event.action }}"
```

##### client_payload {#client_payload}

イベントと一緒に好きなデータを送れる、自由な形のJSONオブジェクトです。構造は自分で決め、ワークフローの中から読めます。

- 形式
  - 型: オブジェクト
  - キーと値は自由に決められる
- ワークフローでの使い方: 複数の環境へのデプロイ、バージョンを指定したリリース、別のシステムやパイプラインからの情報の受け渡しに使います。関数の引数のように値を渡して、ワークフローの動きを変えられます。
- 例:

```yaml
- name: Show payload values
  run: |
    echo "Environment: ${{ github.event.client_payload.env }}"
    echo "Version: ${{ github.event.client_payload.version }}"

```

##### ペイロードの例 {#example-payload-breakdown}

```json
{
  "event_type": "deploy-to-prod",
  "client_payload": {
    "env": "production",
    "build_id": "build-456",
    "initiator": "admin_user",
    "services": ["web", "api", "worker"]
  }
}
```

## 条件を付ける {#use-conditional-keywords}

ワークフローファイルの中では、コンテキスト（context）の情報を読んだり、式（expression）を評価したりできます。式は、ステップを実行するかどうかを決める`if`と一緒に使うことが多いのですが、使えるコンテキストと式なら何でも条件にできます。条件を書くときは、`${{ <expression> }}`という専用の書き方をします。こう書くと、GitHubは文字列ではなく式として評価します。

たとえば、`github.ref`（ワークフローを起動したブランチやタグのref）が`refs/heads/main`のときだけ先へ進むワークフローは、次のようになります。

```yml
name: CI
on: push
jobs:
  prod-check:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      ...
```

この例には`${{ }}`がありません。`if`のような一部の場所では、GitHubが自動で式として評価するので省略できます。どこで省略できるか忘れたら、いつも付けておけば大丈夫です。

構文と式について詳しくは、[GitHub Actionsのワークフロー構文](https://docs.github.com/actions/reference/workflow-syntax-for-github-actions#jobsjob_idstepsif)を見てください。

## ワークフローを無効にする、削除する {#disable-and-delete-workflows}

ワークフローを、しばらく止めておきたくなることがあります。ファイルをリポジトリから削除しなくても、GitHubの画面かREST APIで無効にすれば、起動しなくなります。元に戻すのも同じ方法で簡単にできます。

:::image type="content" source="media/disable-workflow.png" alt-text="GitHubの画面でワークフローを無効にしているスクリーンショット。":::

無効にすると役に立つのは、次のようなときです。

- ワークフローのエラーで、大量のリクエストや間違ったリクエストが送られ、外部のサービスに迷惑をかけている。
- 急ぎではないワークフローが、アカウントの実行時間を使いすぎているので、いったん止めたい。
- リクエストの送り先のサービスが止まっている。
- フォークで作業していて、元のリポジトリのワークフロー（定期実行など）の一部が要らない。

実行中のワークフローは、GitHubの**Actions**タブか、APIのエンドポイント`DELETE /repos/{owner}/{repo}/actions/runs/{run_id}`でキャンセルできます。キャンセルすると、その実行に含まれるジョブとステップもすべてキャンセルされます。

> [!TRANSLATOR]
> [GitHub Docs](https://docs.github.com/en/rest/actions/workflow-runs)では、上の`DELETE`は実行の記録を削除するエンドポイントです。キャンセルするのは`POST /repos/{owner}/{repo}/actions/runs/{run_id}/cancel`です（2026年12月24日に確認）。

## Organizationのワークフローテンプレートを使う {#use-an-organizations-templated-workflow}

Organizationの中でいくつものチームが同じワークフローを使うなら、リポジトリごとに作り直すことはありません。Organizationの`.github`リポジトリにワークフローテンプレート（workflow template）を置いておけば、全体でそろったワークフローを使えます。テンプレートは、Organizationのメンバーなら誰でも、どのリポジトリからでも使えます。

使うには、Organizationのリポジトリで**Actions**タブを開き、**New workflow**を選びます。「Workflows created by *組織の名前*」という欄にテンプレートが並びます。次の図は、MonaというOrganizationのテンプレートの例です。

:::image type="content" source="media/mona-workflow.png" alt-text="MonaというOrganizationが用意した、greet and triageというワークフローテンプレートの画面。":::

## アクションのバージョンを指定する {#use-specific-versions-of-an-action}

ワークフローでアクションを使うときは、バージョンまで指定することをおすすめします。そうしておけば、アクションに思わぬ変更が入っても、ワークフローが壊れずに済みます。指定の仕方はいくつかあります。

```yml
steps:
  # 特定のコミット
  - uses: actions/setup-node@c46424eee26de4078d34105d3de3cc4992202b1e
  # リリースのメジャーバージョン
  - uses: actions/setup-node@v1
  # リリースのマイナーバージョン
  - uses: actions/setup-node@v1.2
  # ブランチ
  - uses: actions/setup-node@main
```

安全さは、指定の仕方によって違います。ブランチを指定すると、いつもそのブランチの最新の変更で動きます。それが望みとは限りません。バージョン番号やコミットSHAを指定すれば、どのバージョンを動かすかがはっきりします。安定と安全のためには、リリースされたアクションのコミットSHAを指定するのがおすすめです。
