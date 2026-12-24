---
title: 環境変数でワークフローを調整する
description: 環境変数とコンテキストの使い方、環境の保護、スクリプトの実行を学びます。
original:
  title: Customize your workflow with environment variables
  updated: 2024-11-15
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、変数、コンテキスト、スクリプトを使って、環境ごとにワークフローの動きを変える方法を学びます。

- デフォルトの環境変数と、自分で決めた環境変数を使う。
- ワークフローの中で、コンテキストの情報を読む。
- 環境変数が効く範囲を、ワークフロー、ジョブ、ステップで使い分ける。
- `run`キーワードで、自分のスクリプトを動かす。
- デプロイ先の環境を保護する。

## デフォルトの環境変数とコンテキスト {#default-environment-variables-and-contexts}

GitHub Actionsには、最初から使えるデフォルトの環境変数がいくつかあります。使えるのは、ジョブを実行しているランナーの中だけです。大文字と小文字は区別され、システムや実行中のユーザーの設定が入っています。ファイルの場所は、パスを直接書かずに、デフォルトの環境変数で指すことをおすすめします。使うときは、`$`に続けて環境変数の名前を書きます。

```yml
jobs:
  prod-check:
    steps:
      - run: echo "Deploying to production server on branch $GITHUB_REF"
```

デフォルトの環境変数のほかに、コンテキストからも値を読めます。どちらも環境の情報を読むためのものですが、大事な違いがあります。デフォルトの環境変数はランナーの中でしか使えないのに対し、コンテキストはワークフローのどこでも使えます。たとえば、ランナーが動く前に`if`で式を評価するときは、コンテキストを使います。

```yml
name: CI
on: push
jobs:
  prod-check:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying to production server on branch $GITHUB_REF"
```

この例では、`github.ref`コンテキストを使って、どのブランチがワークフローを起動したかを調べています。`main`ブランチならランナーが動き、「Deploying to production server on branch $GITHUB_REF」と出力します。ランナーの中では、デフォルトの環境変数`$GITHUB_REF`でブランチを指しています。デフォルトの環境変数はすべて大文字、コンテキストの変数はすべて小文字です。

## 使えるコンテキスト {#contextual-information-available-in-a-workflow}

コンテキストを使うと、ワークフローの実行、変数、ランナーの環境、ジョブ、ステップの情報を読めます。コンテキストはオブジェクトで、プロパティには文字列や別のオブジェクトが入っています。使えるのは、`github`、`env`、`vars`、`job`、`jobs`、`steps`、`runner`、`secrets`、`strategy`、`matrix`、`needs`、`inputs`です。

それぞれの中身は、次のとおりです。

| コンテキスト | 中身 |
| --- | --- |
| `github` | ワークフローの実行の情報。詳しくは[`github`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#github-context) |
| `env` | ワークフロー、ジョブ、ステップで設定した変数。詳しくは[`env`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#env-context) |
| `vars` | リポジトリ、Organization、環境で設定した変数。詳しくは[`vars`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#vars-context) |
| `job` | 実行中のジョブの情報。詳しくは[`job`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#job-context) |
| `jobs` | 再利用可能なワークフローだけで使える、そのワークフローのジョブの出力。詳しくは[`jobs`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#jobs-context) |
| `steps` | 今のジョブで実行したステップの情報。詳しくは[`steps`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#steps-context) |
| `runner` | 今のジョブを実行しているランナーの情報。詳しくは[`runner`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#runner-context) |
| `secrets` | ワークフローの実行で使えるシークレットの名前と値。詳しくは[`secrets`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#secrets-context) |
| `strategy` | 今のジョブの、マトリックスの実行方法の情報。詳しくは[`strategy`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#strategy-context) |
| `matrix` | ワークフローで定義したマトリックスのうち、今のジョブに当てはまる値。詳しくは[`matrix`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#matrix-context) |
| `needs` | 今のジョブが依存しているジョブすべての出力。詳しくは[`needs`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#needs-context) |
| `inputs` | 再利用可能なワークフローや、手動で起動したワークフローの入力。詳しくは[`inputs`コンテキスト](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/accessing-contextual-information-about-workflow-runs#inputs-context) |

どのコンテキストが使えるかは、ワークフローの実行のどの段階か、ワークフローのどこに書くかによって違います。たとえば`secrets`コンテキストは、ジョブの中の特定の場所でしか使えません。`hashFiles`のような一部の関数にも、使える場所の制限があります。

次の表は、ワークフローのキーごとに、使えるコンテキストと特別な関数をまとめたものです。書かれていないコンテキストは、そのキーでは使えません。表に出てこない関数は、どこでも使えます。

|ワークフローのキー | コンテキスト | 特別な関数 |
|:--------------------|:----------|:------------------|
|`run-name`  | `github`, `inputs`, `vars` |なし |
|`concurrency` | `github`, `inputs`, `vars` | なし|
|`env`  | `github`, `secrets`, `inputs`, `vars` | なし |
|`jobs.<job_id>.concurrency` | `github`, `needs`, `strategy`, `matrix`, `inputs`, `vars` | なし |
|`jobs.<job_id>.container` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.container.credentials` | `github`, `needs`, `strategy`, `matrix`, `env`, `vars`, `secrets`, `inputs` | なし |
|`jobs.<job_id>.container.env.<env_id>` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `inputs` | なし |
|`jobs.<job_id>.container.image` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.continue-on-error` | `github`, `needs`, `strategy`, `vars`, `matrix`, `inputs` | なし |
|`jobs.<job_id>.defaults.run` | `github`, `needs`, `strategy`, `matrix`, `env`, `vars`, `inputs` | なし |
|`jobs.<job_id>.env` | `github`, `needs`, `strategy`, `matrix`, `vars`, `secrets`, `inputs` | なし |
|`jobs.<job_id>.environment` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.environment.url` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `steps`, `inputs` | なし |
|`jobs.<job_id>.if` | `github`, `needs`, `vars`, `inputs` | `always`, `canceled`, `success`, `failure` |
|`jobs.<job_id>.name` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.outputs.<output_id>` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | なし |
|`jobs.<job_id>.runs-on` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.secrets.<secrets_id>` | `github`, `needs`, `strategy`, `matrix`, `secrets`, `inputs`, `vars` | なし |
|`jobs.<job_id>.services` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.services.<service_id>.credentials` | `github`, `needs`, `strategy`, `matrix`, `env`, `vars`, `secrets`, `inputs` | なし |
|`jobs.<job_id>.services.<service_id>.env.<env_id>` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `inputs` | なし |
|`jobs.<job_id>.steps.continue-on-error` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.env` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.if` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `steps`, `inputs` | `always`, `canceled`, `success`, `failure`, `hashFiles` |
|`jobs.<job_id>.steps.name` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.run` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.timeout-minutes` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.with` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.steps.working-directory` | `github`, `needs`, `strategy`, `matrix`, `job`, `runner`, `env`, `vars`, `secrets`, `steps`, `inputs` | `hashFiles` |
|`jobs.<job_id>.strategy` | `github`, `needs`, `vars`, `inputs` | なし |
|`jobs.<job_id>.timeout-minutes` | `github`, `needs`, `strategy`, `matrix`, `vars`, `inputs` | なし |
|`jobs.<job_id>.with.<with_id>` | `github`, `needs`, `strategy`, `matrix`, `inputs`, `vars` | なし |
|`on.workflow_call.inputs.<inputs_id>.default` | `github`, `inputs`, `vars` | なし |
|`on.workflow_call.outputs.<output_id>.value` | `github`, `jobs`, `vars`, `inputs` | なし |

> [!TRANSLATOR]
> 表の`canceled`は、[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#context-availability)では`cancelled`と、lが2つの綴りです。ワークフローには`cancelled()`と書きます（2026年12月24日に確認）。

## 自分で決める環境変数 {#custom-environment-variables}

デフォルトの環境変数と同じように、自分で決めた環境変数も使えます。ワークフローファイルの中で、`env`を使って定義します。ランナーの中では、そのOSで環境変数を読むいつもの方法で値を読めます。

```yml
name: CI
on: push
jobs:
  prod-check:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Nice work, $First_Name. Deploying to production server on branch $GITHUB_REF"
        env:
          First_Name: Mona
```

## 環境変数が効く範囲 {#set-custom-environment-variables-in-a-workflow}

`env`をどこに書くかで、環境変数が効く範囲が変わります。

- ワークフロー全体で使うなら、ワークフローファイルのいちばん上の階層に`env`を書く。
- 1つのジョブの中で使うなら、`jobs.<job_id>.env`に書く。
- 1つのステップだけで使うなら、`jobs.<job_id>.steps[*].env`に書く。

3つとも使うと、次のようになります。

```yml
name: Greeting on variable day

on:
  workflow_dispatch

env:
  DAY_OF_WEEK: Monday

jobs:
  greeting_job:
    runs-on: ubuntu-latest
    env:
      Greeting: Hello
    steps:
      - name: "Say Hello Mona it's Monday"
        run: echo "$Greeting $First_Name. Today is $DAY_OF_WEEK!"
        env:
          First_Name: Mona
```

## デフォルトの環境変数と、対応するコンテキスト {#use-a-default-context-in-a-workflow}

デフォルトの環境変数は、ワークフローファイルではなくGitHubが設定しています。`CI`を除いて、名前はほとんどが`GITHUB_*`か`RUNNER_*`で始まり、この2種類は上書きできません。それぞれに、似た名前のコンテキストのプロパティがあります。たとえば`RUNNER_*`の環境変数には、`runner.*`というプロパティが対応しています。

両方を使った例を見てみましょう。

```yml
on: workflow_dispatch

jobs:
  if-Windows-else:
    runs-on: macos-latest
    steps:
      - name: condition 1
        if: runner.os == 'Windows'
        run: echo "The operating system on the runner is $env:RUNNER_OS."
      - name: condition 2
        if: runner.os != 'Windows'
        run: echo "The operating system on the runner is not Windows, it's $RUNNER_OS."
```

詳しくは、[デフォルトの環境変数](https://docs.github.com/actions/writing-workflows/choosing-what-your-workflow-does/store-information-in-variables#default-environment-variables)を見てください。

## ステップの間で環境変数を渡す {#pass-custom-environment-variables-to-a-workflow}

あるステップで決めた値を、環境変数として、同じジョブのあとのステップに渡せます。ステップの中で値を作り、新しい環境変数か今ある環境変数に割り当てて、変数名と値の組を`GITHUB_ENV`という環境ファイルに書き込みます。環境ファイルへの書き込みは、アクションの中でも、`run`で動かすシェルのコマンドでもできます。

環境変数を作ったり更新したりしたステップ自身は、新しい値を読めません。読めるのは、そのあとのステップです。

```yml
steps:
  - name: Set the value
    id: step_one
    run: |
      echo "action_state=yellow" >> "$GITHUB_ENV"
  - name: Use the value
    id: step_two
    run: |
      printf '%s\n' "$action_state" # 「yellow」と出力される
```

## 環境を保護する {#add-environment-protections}

GitHubのリポジトリで定義した環境には、保護ルールを付けられます。

リポジトリに環境を追加する手順は、次のとおりです。

1. **Settings**を選びます。

   :::image type="content" source="media/2b-settings.png" alt-text="リポジトリのメニューバー。Code、Issues、Wikiなどのタブが並び、Settingsが強調されている。":::

1. 左側のメニューで**Environments**を選びます。

   :::image type="content" source="media/2b-environments.png" alt-text="Settingsのメニュー。Access、Code and automation、Security、Integrationsの欄があり、Environmentsが強調されている。":::

1. **New environment**ボタンを選んで環境を追加し、保護ルールを設定します。

   :::image type="content" source="media/2b-new-environment.png" alt-text="SettingsのEnvironmentsの画面。環境がまだないというメッセージがあり、New environmentボタンが強調されている。":::

### 環境とは {#about-environments}

環境（environment）は、本番、ステージング、開発など、デプロイ先を表すものです。ワークフローが環境にデプロイすると、その環境がリポジトリのトップページに表示されます。環境を使うと、次のことができます。

- ジョブを先へ進める前に、承認を求める。
- ワークフローを起動できるブランチを絞る。
- カスタムデプロイ保護ルールで、デプロイを止めたり通したりする。
- シークレットを読める範囲を絞る。

1つのジョブが指定できる環境は、1つだけです。環境に保護ルールがあれば、すべて満たすまで、ジョブはランナーに送られません。環境のシークレットを読めるのも、ジョブがランナーに送られてからです。

ワークフローで環境を指定すると、その環境はリポジトリのデプロイの一覧にも表示されます。

### 環境の保護ルール {#environment-protection-rules}

デプロイ保護ルール（deployment protection rule）を付けると、決めた条件を満たすまで、その環境を指定したジョブは先へ進みません。手動の承認を求める、ジョブを待たせる、環境を使えるブランチを絞る、といった使い方ができます。GitHub Appを使ったカスタム保護ルールを作れば、パートナーのシステムからデプロイを制御することもできます。

ルールは次の4種類です。

- **必須のレビュアー**（required reviewers）: 環境を指定したジョブに、特定の人やチームの承認を求めます。レビュアーには、ユーザーとチームを合わせて6つまで指定できます。レビュアーには、少なくともリポジトリの読み取り権限が要ります。誰か1人が承認すれば、ジョブは先へ進みます。

  自分のデプロイを自分で承認できないようにすることもできます。この設定を有効にすると、デプロイを始めた人は、必須のレビュアーに入っていても承認できません。保護された環境へのデプロイを、必ず2人以上の目で確かめられます。

  必須のレビュアーがいる環境のジョブをレビューする方法は、[デプロイをレビューする](https://docs.github.com/actions/managing-workflow-runs-and-deployments/managing-deployments/reviewing-deployments#bypassing-environment-protection-rules)を見てください。

- **待機タイマー**（wait timer）: ジョブが起動してから環境へのデプロイに進むまで、決めた時間だけ待たせます。時間は分単位の整数で、1から43,200（30日）までです。待っている時間は、課金の対象になりません。

- **ブランチとタグの制限**（deployment branches and tags）: 環境にデプロイできるブランチとタグを絞ります。選び方はいくつかあります。

  - **No restriction**: どのブランチやタグからでもデプロイできます。
  - **Protected branches only**: ブランチ保護ルールが有効なブランチだけがデプロイできます。保護ルールのあるブランチがリポジトリに1つもなければ、すべてのブランチがデプロイできます。もう1つの**Selected branches and tags**を選ぶと、指定した名前のパターンに合うブランチとタグだけがデプロイできます。
  - パターンに`releases/*`と書くと、名前が`releases/`で始まるブランチやタグだけがデプロイできます。ワイルドカードは`/`には一致しません。`release/`で始まり、さらにもう1つスラッシュを含む名前に一致させるには、`release/*/*`と書きます。`main`をルールに足せば、`main`というブランチもデプロイできます。

- **カスタムデプロイ保護ルール**（custom deployment protection rules）: パートナーのサービスを使って、デプロイを止めたり通したりするルールを自分で作れます。オブザーバビリティ、変更管理、コード品質のシステムや、そのほか自分で用意した仕組みで準備ができたかを判断し、自動で承認できます。

  ルールを作ってリポジトリにインストールすると、そのリポジトリのどの環境でも有効にできます。

:::image type="content" source="media/2b-protection-rules.png" alt-text="Environment1の設定画面。レビュアー、待機タイマー、カスタムルール、ブランチの制限を選べる。":::

> [!NOTE]
> GitHub Free、GitHub Pro、GitHub Teamのプランでは、環境のデプロイ保護ルールは公開リポジトリでしか使えません。例外はブランチとタグの制限で、GitHub ProとGitHub Teamなら非公開リポジトリでも使えます。

## スクリプトを動かす {#scripts-in-your-workflow}

ここまでの例では、`run`キーワードで文字列を出力してきました。`run`は、ランナーの上でコマンドを動かすキーワードです。スクリプトやツールを動かすのにも使えます。

```yml
jobs:
  example-job:
    steps:
      - run: npm install -g bats
```

この例では、`run`でnpmを動かし、`bats`というテストツールをインストールしています。自分のスクリプトを動かすこともできます。スクリプトをリポジトリに置き（`.github/scripts/`に置くことが多いです）、`run`でパスを、`shell`でシェルの種類を指定します。

```yml
jobs:
  example-job:
    steps:
      - name: Run build script
        run: ./.github/scripts/build.sh
        shell: bash
```
