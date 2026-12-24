---
title: ワークフローを管理する、デバッグする
description: ワークフローを起動したイベントの調べ方、ログを使ったデバッグ、アーティファクトの保存、プルリクエストへのラベル付けの自動化を学びます。
original:
  title: Manage and debug workflows in GitHub Actions
  updated: 2025-06-18
  license: CC-BY-4.0
translated: 2026-12-24
---

目標は、コードのビルドと公開を自動化して、開発者が変更を加えるたびに機能が更新されるようにすることでした。

そのために、このユニットでは次のことを学びます。

- どのイベントがワークフローを起動したかを調べる。
- GitHub Actionsのワークフローのログを使う。
- ビルドのアーティファクトを保存して、取り出す。
- レビューのあとに、プルリクエストへラベルを付ける作業を自動化する。

## 起動したイベントを調べる {#identify-the-event-that-triggered-a-workflow}

CI/CDのパイプラインをデバッグ、監査、改善するには、何がワークフローを起動したのかが分からなければ始まりません。きっかけには、ブランチへのプッシュ、プルリクエストの作成や更新、決まった時刻の実行、手動の実行などがあります。ワークフローの実行、リポジトリの変更、関係するIssueやプルリクエストを見れば、どれだったのかが分かります。

:::image type="content" source="media/workflow-triggers.png" alt-text="ワークフローを起動するものの図。リポジトリ、ワークフローの実行、Issue、プルリクエスト、ディスカッションがワークフローにつながっている。":::

### トリガーとは {#what-is-a-workflow-trigger}

トリガーは、ワークフローを動かすイベントです。GitHubで使えるトリガーには、次のようなものがあります。

- `push`、`pull_request`（コードの変更）
- `workflow_dispatch`（手動）
- `schedule`（cronジョブ）
- `repository_dispatch`（外部のシステム）
- Issue、ディスカッション、プルリクエストのイベント（`issues.opened`、`pull_request.closed`など）

### 調べ方 {#identify-the-trigger-event}

トリガーのイベントを調べる方法は、いくつかあります。

- GitHub Actionsの画面で見る。

  1. リポジトリの**Actions**タブを開きます。
  1. ワークフローの実行を選びます。

  実行の概要のいちばん上に、`push`、`pull_request`、`workflow_dispatch`などのイベントの種類が表示されます。

- ログやワークフローの中で、`github.event_name`を使う。

  - 実行中のワークフローは、GitHubのコンテキストを読めます。`github.event_name`には、起動したイベントの名前が入っています。
  - ステップの中で出力しておくと、デバッグに役立ちます。

    ```yml
    - name: Show event trigger
      run: echo "Triggered by ${{ github.event_name }}"
    ```

- ワークフローの実行の詳細を見る。

  - APIなど、プログラムから調べるときは、実行のオブジェクトの`event`プロパティにトリガーが入っています。
  - コミットのSHA（Secure Hash Algorithm）、実行した人、時刻も分かるので、何がきっかけだったのかをたどれます。

### リポジトリの様子から推測する {#infer-the-trigger-from-repository-effects}

ワークフローの実行を直接見られなくても、リポジトリの動きから、何が起動したのかを推測できます。

| 見えたこと | トリガーのイベント |
| --- | --- |
| `main`に新しいコミットがプッシュされて、ワークフローが動いた | `push`イベント |
| プルリクエストが作られたか、更新された | `pull_request`イベント |
| コントリビューターが手動でワークフローを動かした | `workflow_dispatch` |
| 毎日決まった時刻に動く | `schedule`（cron） |
| 外部のサービスが呼び出したあとに動いた | `repository_dispatch` |
| Issueにラベルかコメントが付いたら動いた | `issues.*`イベント |

> [!TRANSLATOR]
> Issueへのコメントで動くのは`issues`ではなく、`issue_comment`という別のイベントです。`issues`で動くのは、Issueを開く、ラベルを付けるなどの操作です（[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#issue_comment)で2026年12月24日に確認）。

時刻、プルリクエストの動き、コミットの履歴を見比べると、きっかけになった操作を特定できることがよくあります。

調べ方をまとめると、次のとおりです。

- **Actions**タブで、ワークフローの実行の概要を見る。
- ワークフローの中で`github.event_name`を出力して、見えるようにしておく。
- 時刻と、リポジトリの動き（コミット、プルリクエスト、Issue）を見比べて推測する。
- さらに詳しく調べるなら、`event`コンテキスト全体を見る。

こうしておくと、開発からデプロイまでのパイプラインで、ワークフローをデバッグし、監査し、信頼性を高めていくのに役立ちます。

## 設定ファイルから、ワークフローの働きを読み取る {#understand-a-workflow-effect-by-reading-its-configuration-file}

ワークフローが何をするのかは、`.github/workflows/`にある`.yml`ファイルの構造と中身を読めば分かります。

ワークフローの設定ファイルには、次のことが書いてあります。

- いつ動くか（`on`）
- 何をするか（`jobs`と`steps`）
- どこで動くか（`runs-on`）
- なぜ動くか（テスト、デプロイ、リントなどの目的）
- 条件によってどう変わるか（環境、フィルター、条件分岐）

### 読み取り方 {#interpret-a-workflow-effect}

1. トリガーを確かめます。

   何がワークフローを動かすのかは、`on`を見ると分かります。

   たとえば、次のような設定です。

   ```yml
   on:
     push:
       branches: [main]
     pull_request:
       types: [opened, synchronize]
     workflow_dispatch:
   ```

   このワークフローは、次のときに動きます。

   - mainブランチにコードがプッシュされたとき、自動で（`push`）
   - プルリクエストが作られたか、更新されたとき（`pull_request`）
   - 誰かが手動で動かしたとき（`workflow_dispatch`）

1. ジョブとステップを確かめます。

   何をするのかは、`jobs`と`steps`を見ると分かります。

   たとえば、次のような設定です。

   ```yml
   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - name: Checkout code
           uses: actions/checkout@v3
         - name: Install dependencies
           run: npm install
         - name: Run tests
           run: npm test
   ```

   このワークフローは、次のことをします。

   - Linuxの仮想環境を使う（`runs-on`）。
   - リポジトリのコードをチェックアウトする（`steps` > `name`）。
   - プロジェクトの依存関係をインストールする（`steps` > `name`）。
   - 自動テストを動かす（`steps` > `name`）。

1. 目的と結果をまとめます。

   設定ファイルを読めば、このワークフローで何が起きるのかを、次のように説明できます。

   「CIのパイプラインです。リポジトリにプッシュされたコードや、プルリクエストで出されたコードは、必ず自動でテストされます。テストが失敗すると、GitHubのワークフローの画面に結果が出るので、コードの品質を保てます。」

1. 動き方を変える、追加の設定を確かめます。必要なら設定します。

   - `env`は、環境変数を設定する。
   - `if`は、条件に合ったときだけステップを動かす。
   - `timeout-minutes`と`continue-on-error`は、実行時間の上限と、エラーが起きたときの動きを決める。

## 失敗した実行の原因を調べる {#diagnose-a-failed-workflow-run}

1. リポジトリの**Actions**タブを開きます。

1. 失敗した実行を探します。ふつうは、赤い**X**が付いています。

1. 失敗したワークフローを選んで、実行の概要を開きます。

1. ワークフローのログで、エラーを確かめます。

   1. 実行の概要でジョブとステップを1つずつ開き、失敗しているものを見つけます。
   1. そのジョブかステップを選んで、ログを表示します。
   1. 次のものを探します。

      - エラーメッセージ
      - スタックトレース
      - 終了コード

    たとえばテストが失敗していれば、`npm ERR! Test failed`や`exit code 1`と出ているはずです。

1. ワークフローの設定ファイルを確かめます。

    `.yml`ファイルで、次のことを調べます。

    - それぞれのステップは、何をしようとしていたか。
    - 実行に影響する環境変数（`env`）や条件（`if`）があるか。
    - 失敗の原因は、依存関係が足りないことか、構文エラーか、ステップの設定ミスか。

    ステップが失敗しているときは、次のことも確かめます。

    - 前のステップで、依存関係は正しくインストールされたか。
    - テストファイルはあるか。ローカルの環境では通るか。

### よくある失敗 {#common-failure-scenarios}

| 症状 | 考えられる原因 |
| --- | --- |
| ステップが失敗して、`command not found`と出る | 依存関係が足りないか、セットアップが間違っている |
| `npm install`が失敗する | `package-lock.json`が壊れているか、ネットワークに問題がある |
| テストのステップが失敗する | ユニットテスト（unit test、単体テスト）の問題、設定ファイルの不足、テストの構文ミス |
| `Permission denied`と出る | ファイルの権限が間違っているか、シークレットがない |

## GitHubでワークフローのログを開く {#identify-how-to-access-workflow-logs-in-github}

1. リポジトリの**Actions**タブを開きます。

1. ワークフローの一覧から、見たいワークフローを選びます。

   たとえば`.yml`ファイルに次のように書いてあれば、一覧に**CI Workflow**という名前で出てきます。

   ```yml
   name: CI Workflow
   ```

1. 見たい実行を選びます。

    実行の一覧には状態が表示されています。調べたい実行の時刻か、コミットメッセージを選びます。

1. ジョブとステップを開きます。

    実行の概要ページには、ワークフローファイルに書いたジョブ（buildやtestなど）が並びます。

    1. ジョブを選んで開きます。
    1. ジョブの中で、「Install dependencies」や「Run tests」などのステップを1つずつ開きます。

1. ログを見ます。

   ステップを選ぶと、コンソールのログ、エラーメッセージ、デバッグ情報まで、すべてのログが見られます。コピー、検索、ダウンロードもできます。

手順をまとめると、次のとおりです。

| 操作 | できること |
| --- | --- |
| **Actionsタブを開く** | すべてのワークフローの実行を見る |
| **ワークフローの名前を選ぶ** | そのワークフローの実行だけに絞る |
| **実行を選ぶ** | ジョブとステップの結果を見る |
| **ステップを開く** | 詳しいログを見る |
| **ログをダウンロードする** | オフラインで調べたり、チームで調べたりする |

## ビルドのログ {#action-logs-for-the-build}

ワークフローが動くと、何が起きたか、エラーやテストの失敗があったかがログに残ります。

エラーが起きたりテストが失敗したりすると、緑のチェックマークの代わりに赤いXが付きます。詳しい内容を開いて、何が起きたのかを調べましょう。

:::image type="content" source="media/2-log-details.png" alt-text="GitHub Actionsのログの画面。失敗したテストの詳しい内容が表示されている。":::

## アーティファクトを使う {#work-with-artifacts}

ワークフローがログのほかに作り出したものを、*アーティファクト*（成果物、artifact）と呼びます。たとえばNode.jsのビルドは、デプロイできるDockerコンテナを作ります。このコンテナがアーティファクトです。[actions/upload-artifact](https://github.com/actions/upload-artifact)でストレージにアップロードし、あとから[actions/download-artifact](https://github.com/actions/download-artifact)でダウンロードできます。

ストレージに保存すると、アーティファクトをジョブの間で受け渡せます。ジョブは毎回新しいVMで動くので、VMの中に保存しても、別のジョブからは使えません。別のジョブで使うには、一方のジョブでアップロードし、もう一方のジョブでダウンロードします。

### 保存場所と期間 {#artifact-storage}

アーティファクトは、GitHubのストレージに保存されます。公開リポジトリは無料です。非公開リポジトリにも、アカウントの種類に応じた無料の枠があります。保存される期間は90日です。

次の例では、`actions/upload-artifact@main`に`path`という属性があります。何をアップロードするかを、パスで指定するものです。*public/*と書くと、そのディレクトリの中身をすべてアップロードします。1つのファイルだけでよければ、*public/mytext.txt*のように書きます。

```yml
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: npm install and build webpack
        run: |
          npm install
          npm run build
      - uses: actions/upload-artifact@main
        with:
          name: webpack artifacts
          path: public/
```

テストのためにダウンロードするには、先にビルドが成功して、アーティファクトがアップロードされていなければなりません。そこで、テストのジョブがビルドのジョブに依存することを、次のように書きます。

```yml
test:
    needs: build
    runs-on: ubuntu-latest
```

アーティファクトのダウンロードは、次のように書きます。テストのジョブで、アーティファクトを使えるようになりました。

```yml
steps:
    - uses: actions/checkout@v3
    - uses: actions/download-artifact@main
      with:
        name: webpack artifacts
        path: public
```

ワークフローでのアーティファクトの使い方について詳しくは、[ワークフローのデータをアーティファクトとして保存する](https://docs.github.com/enterprise-cloud@latest/actions/using-workflows/storing-workflow-data-as-artifacts)を見てください。

## レビューの作業を自動化する {#automate-reviews-in-github-by-using-workflows}

`pull_request_review`イベントを使うと、レビュアーがプルリクエストを承認したときに、`approved`というラベルを付けられます。次の例では、GitHubホステッドのUbuntuランナーに最初から入っている、GitHub CLIを使います。

先に`approved`というラベルを作り、このワークフローを`.github/workflows/label-approved.yml`という名前でデフォルトブランチに保存します。試すときは、同じリポジトリのブランチから新しいプルリクエストを出し、別のユーザーに承認してもらいます。自分のプルリクエストは、自分では承認できません。

```yml
name: Label approved pull requests

on:
  pull_request_review:
    types: [submitted]

permissions:
  issues: write
  pull-requests: write

jobs:
  label-approved:
    if: github.event.review.state == 'approved'
    runs-on: ubuntu-latest
    steps:
      - name: Add approved label
        env:
          GH_TOKEN: ${{ github.token }}
          PR_NUMBER: ${{ github.event.pull_request.number }}
        run: gh pr edit "$PR_NUMBER" --add-label approved --repo "$GITHUB_REPOSITORY"
```

`if`の条件があるので、ジョブが動くのは承認のときだけです。`GH_TOKEN`はCLIの認証に使います。`--repo`でリポジトリを指定しているので、チェックアウトは要りません。

別のユーザーが承認したら、`approved`ラベルが付いたことを確かめ、**Actions**タブで実行の結果を見てください。このラベルは、承認が1回あったという記録にすぎません。レビューを必須にする働きはなく、承認があとで取り消されても追いかけません。

> [!NOTE]
> `GITHUB_TOKEN`でラベルを付けても、`pull_request`イベントの`labeled`を待っているワークフローは起動しません。起動したいときは、GitHub Appのインストールアクセストークンか、パーソナルアクセストークンでラベルを付けます。
