---
title: CIのワークフローを作る
description: テンプレート、再利用可能なワークフロー、マトリックスを使って、CIのワークフローを組み立てます。
original:
  title: How do I use GitHub Actions to create workflows for CI?
  updated: 2024-11-15
  license: CC-BY-4.0
translated: 2026-12-24
---

目標は、コードのビルドと公開を自動化して、開発者が変更を加えるたびに機能が更新されるようにすることでした。

そのために、このユニットでは次のことを学びます。

- テンプレートからワークフローを作る。
- 再利用可能なワークフローで、同じ処理の重複をなくす。
- いくつものバージョンやOSの組み合わせでテストする。
- ビルドとテストのジョブを分ける。

## テンプレートからワークフローを作る {#create-a-workflow-from-a-template}

ワークフローは、テンプレートから作り始めるのが一般的です。テンプレートには、自動化したい内容に合わせて、よく使うジョブとステップがあらかじめ設定されています。ワークフロー、ジョブ、ステップがまだよく分からなければ、[GitHub Actionsで開発作業を自動化する](/training/modules/github-actions-automate-tasks/)を見てください。

GitHubのリポジトリのトップページで**Actions**を選び、**New workflow**を選びます。

**Choose a workflow**の画面には、いろいろなテンプレートが並びます。たとえば*Node.js*のテンプレートは、Node.jsと依存関係をすべてインストールし、ソースコードをビルドして、Node.jsの複数のバージョンでテストを動かします。*Python package*のテンプレートは、Pythonと依存関係をインストールし、Pythonの複数のバージョンで、リントを含むテストを動かします。

ここではNode.jsのテンプレートを使います。検索欄に**Node.js**と入力します。

:::image type="content" source="media/2-workflow-template-search.png" alt-text="GitHubのActionsタブの画面。検索欄に「Node.js」と入力されている。":::

検索結果に出てきた**Node.js**の枠で、**Configure**を選びます。

:::image type="content" source="media/2-workflow-template-node-js.png" alt-text="GitHubのActionsタブの画面。検索結果のNode.jsの枠とConfigureボタンが強調されている。":::

すると、テンプレートからプロジェクトに`node.js.yml`というファイルが作られます。

```yml
name: Node.js CI

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  build:

    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [14.x, 16.x, 18.x]

    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
    - run: npm ci
    - run: npm run build --if-present
    - run: npm test
```

上から順に見ていきましょう。`on`にあるとおり、このワークフローは、mainブランチへのプッシュか、mainブランチに向けたプルリクエストの作成で動きます。

ジョブは`jobs`に書いてある1つだけです。

`runs-on`はOSの指定で、`ubuntu-latest`で動きます。`node-version`には14.x、16.x、18.xがあるので、Node.jsのバージョンごとに1つ、合わせて3つのビルドが動きます。`matrix`については、このあと詳しく説明します。

`jobs`の中のステップは、まず[actions/checkout@v3](https://github.com/actions/checkout)でリポジトリのコードを仮想マシン（VM）に取り込みます。次に[actions/setup-node@v3](https://github.com/actions/setup-node)で、決めたバージョンのNode.jsを用意します。3つのバージョンでテストすることは、`${{ matrix.node-version }}`で指定しています。上で定義したマトリックスの値を読む書き方です。`cache`には、デフォルトのディレクトリにキャッシュするパッケージマネージャーを指定します。

最後は、Node.jsのプロジェクトで使うコマンドです。

- `npm ci`: `package-lock.json`のとおりに依存関係をインストールする。
- `npm run build --if-present`: ビルド用のスクリプトがあれば実行する。
- `npm test`: テストを動かす。

このテンプレートでは、ビルドとテストのステップが同じジョブに入っています。

npmについて詳しくは、npmのドキュメントを見てください。

- [npm install](https://docs.npmjs.com/cli/v11/commands/npm-install)
- [npm run](https://docs.npmjs.com/cli/v11/commands/npm-run)
- [npm test](https://docs.npmjs.com/cli/v11/commands/npm-test)

チームで開発しているなら、くり返し出てくる自動化の手順を、再利用可能なワークフローにまとめると便利です。重複が減ってメンテナンスが楽になり、CI/CDのパイプライン全体のやり方もそろいます。

## 再利用可能なワークフローで重複をなくす {#avoid-duplication-by-using-reusable-workflows}

チームやプロジェクトが大きくなると、いくつものワークフローファイルに同じステップが並ぶようになります。コードのチェックアウト、依存関係のインストール、テスト、デプロイなどです。重複が増えるとコードが散らかるうえ、変更のたびに手間がかかります。再利用可能なワークフロー（reusable workflow）なら、自動化の手順を1か所に書いて、ほかのワークフローから呼び出せます。

プログラミングの関数に似た仕組みです。ビルドの手順、テストの進め方、デプロイの方法など、共通の処理をまとめるために作ります。作ったワークフローは、同じリポジトリからはもちろん、別のリポジトリのワークフローからも呼び出せます。

:::image type="content" source="media/reusable-workflow.png" alt-text="再利用可能なワークフローの考え方を示す図。中心にある1つの再利用可能なワークフローを、いくつものジョブやワークフローが使っている。":::

### なぜ使うのか {#why-use-reusable-workflows}

- **やり方がそろう**: すべてのプロジェクトが、同じ自動化の手順に従います。
- **手間が減る**: ステップをコピーして貼り付ける代わりに、再利用可能なワークフローを指定するだけで済みます。
- **更新が楽になる**: テストのステップを足すなど、手順が変わっても、直すのは1か所です。使っているワークフローすべてに反映されます。
- **規模が大きくなっても続けられる**: 多くのサービスを受け持つ、プラットフォームチームやDevOpsチームに向いています。

では、使い方を見ていきましょう。

### 作り方 {#implement-reusable-workflows}

1. リポジトリのフォルダーに、再利用可能なワークフローのファイルを作ります。テスト、ビルド、デプロイの共通のステップなど、共有したい手順を書きます。
1. `workflow_call`イベントを設定して、ほかから呼び出せるようにします。
1. 呼び出す側のワークフロー（caller workflow）でこのファイルを指定し、必要な入力とシークレットを渡します。

よさが分かりやすいように、実際にありそうな場面で考えてみましょう。

### 例: 10個のマイクロサービス {#example}

ある組織に、マイクロサービスが10個あるとします。どれにも、次の同じステップが要ります。

- テストを動かす
- コードをリントする
- 特定の環境にデプロイする

再利用可能なワークフローがないと、同じ手順を10個のリポジトリのワークフローファイルに書くことになり、メンテナンスが大変です。

再利用可能なワークフローを使うと、次のようになります。

- 手順は、中心になる1つのファイル（たとえば`ci-standard.yml`）に1回だけ書く。
- 各マイクロサービスのワークフローは、環境やアプリの名前を変数として渡し、そのファイルを呼び出す。

脆弱性のスキャンのような新しいセキュリティのステップやツールを足すときも、再利用可能なワークフローに1回書くだけです。10個のマイクロサービスは、何も書き換えなくても、すぐに新しい手順で動きます。

仕組みとよさが分かったところで、CI/CDのパイプラインで活かすためのベストプラクティスを見ておきましょう。

### ベストプラクティス {#best-practices}

- チームをまたいで共有するなら、再利用可能なワークフローを1つのリポジトリに集める。
- ブランチやタグ（たとえば`@v1`）でバージョンを付ける。必要になったら、簡単に前の版へ戻せます。
- 入力とシークレットをきちんと説明する。再利用可能なワークフローは入力とシークレットに頼ることが多いので、何を渡せばよいかを使う人に伝えます。
- 使い回したいのが数ステップだけなら、ワークフローを丸ごと作らず、コンポジットアクションを組み合わせる。

再利用可能なワークフローは、やり方をそろえ、重複を減らし、DevOpsをチーム全体に広げるのに役立ちます。リポジトリが1つでも、マイクロサービスでも、オープンソースのライブラリでも、自動化がシンプルになり、CI/CDは速く、すっきりして、管理しやすくなります。

## テンプレートを書き換える {#customize-workflow-templates}

モジュールの最初に、開発チームのためにCIを用意する場面を考えました。Node.jsのテンプレートは出発点としては十分ですが、チームに合わせて手を入れたいところです。Node.jsのバージョンだけでなく、OSの種類も変えて試したい。ビルドとテストは、別のジョブに分けたい。

まず、バージョンとOSの組み合わせを書いてみます。

```yml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest]
    node-version: [16.x, 18.x]
```

いくつものOSと言語のバージョンでテストするための、[ビルドマトリックス](https://docs.github.com/enterprise-server@3.14/actions/writing-workflows/about-workflows#using-a-build-matrix)の設定です。OSとNode.jsのバージョンのすべての組み合わせで、4つのビルドが動きます。

ビルドが4つあり、それぞれにテストがあると、ログの量が増えて見づらくなります。そこで次の例では、テストのステップを専用のテストジョブに移し、いくつもの組み合わせでテストしています。ビルドとテストを分けると、ログが追いやすくなります。

```yml
test:
  runs-on: ${{ matrix.os }}
  strategy:
    matrix:
      os: [ubuntu-latest, windows-latest]
      node-version: [16.x, 18.x]
  steps:
  - uses: actions/checkout@v3
  - name: Use Node.js ${{ matrix.node-version }}
    uses: actions/setup-node@v3
    with:
      node-version: ${{ matrix.node-version }}
  - name: npm install, and test
    run: |
      npm install
      npm test
    env:
      CI: true
```
