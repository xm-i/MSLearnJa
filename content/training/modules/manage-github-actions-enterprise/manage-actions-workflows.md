---
title: アクションとワークフローを管理する
description: GitHub Enterprise CloudとGitHub Enterprise Serverで、アクションとワークフローを共有し、管理するためのツールと進め方を学びます。
original:
  title: Manage actions and workflows
  updated: 2024-11-21
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、GitHub Enterprise CloudとGitHub Enterprise Serverで、アクションとワークフローを共有し、使い方を管理するためのツールと進め方を見ていきます。

ツールが使える場所ごとに、*Enterpriseレベル*と*Organizationレベル*に分けて説明します。

## Enterpriseレベル {#at-enterprise-level}

### GitHub Actionsの使用ポリシーを設定する {#configure-a-github-actions-use-policy}

GitHub Actionsのワークフローには、アクションという、独立したコマンドのまとまりがよく入っています。アクションは、自分で作ることも、GitHub Marketplaceでコミュニティが公開しているものを使うこともできます。悪意のあるサードパーティのアクションが使われないように、Enterpriseでは、ワークフローとアクションの使用ポリシーを設定しておくことが欠かせません。

ポリシーには、いくつかの選択肢があります。Enterprise Cloudのほか、Enterprise Serverでも、EnterpriseでGitHub Connectを有効にしていれば設定できます。

設定するには、Enterpriseアカウントを開き、サイドバーで**Policies > Actions**を選びます。次のような画面が表示されます。

:::image type="content" source="media/policies.png" alt-text="EnterpriseのActionsのポリシーの画面。Allow all actions and reusable workflowsが選ばれている。":::

いちばん上の**Enable for all organizations**という一覧では、Enterpriseの中のどのOrganizationがGitHub Actionsを使えるか（全部、一部、なし）を決めます。その下の3つの選択肢では、それらのOrganizationの中で、GitHub Actionsの使い方をどこまで制限するかを決めます。

特定のアクションだけを使えるようにするには、**Allow enterprise, and select non-enterprise, actions and reusable workflows**を選び、目的に合った項目を選びます。

:::image type="content" source="media/policies-2.png" alt-text="Allow enterprise, and select non-enterprise, actions and reusable workflowsを選んだ、Actionsのポリシーの画面。":::

### Enterprise Serverで公開アクションを手動で同期する {#manually-sync-public-actions-for-enterprise-server}

GitHubが作った公式のアクションのほとんどは、Enterprise Serverに最初から入っています。ある時点のGitHub Marketplaceから取り込んだもので、`actions/checkout`、`actions/upload-artifact`、`actions/download-artifact`、`actions/labeler`、いろいろな`actions/setup-`のアクションなどがあります。自分の環境に入っている公式のアクションをすべて見るには、インスタンスのactionsというOrganization（https://HOSTNAME/actions）を開きます。

[GitHub Actionsの使用ポリシーを設定する](#configure-a-github-actions-use-policy)で見たとおり、Enterprise Serverから、GitHub Marketplaceの公開アクションに自動でアクセスできるように設定し、使用ポリシーを決めることもできます。使わせる公開アクションをもっと厳しく管理したいなら、`actions-sync`ツールを使って手動でダウンロードし、自分の環境に同期します。

## Organizationレベル {#at-organization-level}

### 社内の標準を文書にする {#document-corporate-standards}

ワークフローを作るときは、いくつものファイルを書き、いくつものリポジトリを作り、使うアクション、コンテナ、ランナーも用意することがよくあります。Enterprise CloudやEnterprise Serverを使う人が多いと、社内の標準がなければ、すぐに散らかってしまいます。

ベストプラクティスとして、次のことを、GitHubのWikiか、Organizationの全員が読めるリポジトリのMarkdownファイルに書いておくことをおすすめします。

- 保存に使うリポジトリ
- ファイルとフォルダーの名前の付け方
- 共有コンポーネントの置き場所
- メンテナンスを続けていく計画
- コントリビューションの決まり

### ワークフローテンプレートを作る {#create-workflow-templates}

ワークフローテンプレートは、自動化を使い回し、メンテナンスを続けていくのにとても役立ちます。Enterprise CloudでもEnterprise Serverでも、Organizationの.githubリポジトリに書き込める人なら作れます。作ったテンプレートは、同じように書き込み権限を持つ、Organizationのほかのメンバーも使えます。テンプレートからは、Organizationの公開リポジトリにも非公開リポジトリにも、新しいワークフローを作れます。

作り方は2段階です。

1. ワークフローのymlファイルを作る。
2. テンプレートの見せ方を書いた、jsonのメタデータファイルを作る。

    > [!NOTE]
    > メタデータファイルの名前は、ワークフローファイルと同じにします。拡張子だけ、.ymlの代わりに.properties.jsonを付けます。たとえば、octo-organization-ci.ymlのメタデータは、octo-organization-ci.properties.jsonです。

どちらも、公開の.githubリポジトリの、workflow-templatesというディレクトリに置かなければなりません。まだなければ、Organizationに作ってください。

基本的なワークフローファイルの例です。

```yml
name: Octo Organization CI

on:
  push:
    branches: [ $default-branch ]
  pull_request:
    branches: [ $default-branch ]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v2

      - name: Run a one-line script
        run: echo Hello from Octo Organization
```

$default-branchは、プレースホルダーです。テンプレートからワークフローを作ると、リポジトリのデフォルトブランチの名前に自動で置き換わります。

このワークフローファイルのメタデータファイルは、次のようになります。

```json
{
    "name": "Octo Organization Workflow",
    "description": "Octo Organization CI workflow template.",
    "iconName": "example-icon",
    "categories": [
        "Go"
    ],
    "filePatterns": [
        "package.json$",
        "^Dockerfile",
        ".*\\.md$"
    ]
}
```

メタデータファイルで使える項目は、次のとおりです。

| 項目 | 説明 | 必須 |
| --- | --- | --- |
| name | テンプレートの一覧に表示される名前 | はい |
| description | テンプレートの一覧に表示される説明 | はい |
| iconName | 一覧に表示されるアイコン。同じ名前のSVGファイルを、workflow-templatesディレクトリに置く。たとえばexample-icon.svgなら、example-iconと書く | いいえ |
| categories | ワークフローの言語の分類。テンプレートを見る人の言語と合っていると、目立つところに表示される | いいえ |
| filePatterns | 正規表現。リポジトリのルートディレクトリに、一致するファイルがあると、テンプレートを使える | いいえ |

テンプレートができると、Organizationのメンバーは、**Actions > New workflow > Workflows created by *組織の名前***から見つけられます。

:::image type="content" source="media/workflow-template.png" alt-text="Organizationのワークフローテンプレートの例。":::

## アクションとワークフローを使い回す {#reusable-templates-for-actions-and-workflows}

GitHub Actionsの自動化をうまく管理する鍵は、再利用できるテンプレートです。いくつものリポジトリで開発のやり方をそろえ、重複を減らし、メンテナンスを楽にします。

ここでいう再利用できるテンプレートとは、いくつものプロジェクトから呼び出せる、定義済みのアクションとワークフローのことです。Enterprise全体の標準に合った、そろったやり方を保てます。

### 種類 {#types-of-reusable-templates}

| **種類** | **目的** | **例** |
| --- | --- | --- |
| **再利用可能なワークフロー** | リポジトリの間で、CI/CDのパイプラインをそろえる | `ci-pipeline.yml`、`deploy-app.yml` |
| **再利用できるアクション** | 共通の自動化の処理をまとめる | `setup-env-action`、`security-scan-action` |
| **ワークフローテンプレート** | 再利用できるジョブの形を決めておく | `test-job.yml`、`build-job.yml` |

### 再利用可能なワークフロー {#reusable-workflows}

再利用可能なワークフローは、別のリポジトリで定義しておき、いくつものプロジェクトから呼び出すワークフローです。CI/CDの処理を1か所にまとめられます。

#### 構造 {#structure-of-a-reusable-workflow}

`.github/workflows/`に置き、トリガーには**`workflow_call`**を使います。

#### 例: 標準のCIワークフロー（ci-pipeline.yml） {#example-standardized-ci-workflow-ci-pipelineyml}

```yaml
name: CI Pipeline
on:
  workflow_call:
    inputs:
      node-version:
        required: true
        type: string
    secrets:
      npm-token:
        required: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ inputs.node-version }}
          registry-url: 'https://npm.pkg.github.com/'
      - name: Install Dependencies
        run: npm install
      - name: Run Tests
        run: npm test
```

#### 別のリポジトリから使う {#using-a-reusable-workflow-in-another-repository}

定義した再利用可能なワークフローは、**`uses:`**キーワードで、どのリポジトリからでも使えます。

**例**: 再利用可能なワークフローを呼び出す

```yaml
name: Reusable CI Pipeline
on: push
jobs:
  test:
    uses: org/reusable-workflows/.github/workflows/ci-pipeline.yml@v1
    with:
      node-version: '16'
    secrets:
      npm-token: ${{ secrets.NPM_TOKEN }}
```

#### よさ {#benefits-of-using-a-reusable-workflow}

- すべてのリポジトリが、同じCI/CDの形に従う。
- 重複と、メンテナンスの負担が減る。
- リポジトリを1つずつ書き換えなくても、まとめて更新できる。

### 再利用できるアクション {#reusable-actions}

アクションは、特定の自動化の作業をする、独立した（モジュール化された）再利用できる単位です。よく使う処理をまとめるために、カスタムアクションを作る組織もよくあります。

#### 構造 {#structure-of-a-reusable-action}

アクション用のリポジトリに、`action.yml`を置いて定義します。

**例**: 環境を準備するカスタムアクション

```yaml
name: "Setup Environment"
description: "Sets up Node.js and installs dependencies"
inputs:
  node-version:
    description: "Node.js version"
    required: true
  registry-url:
    description: "NPM Registry URL"
    required: false
    default: "https://registry.npmjs.org/"
runs:
  using: "node16"
  main: "index.js"
```

#### ワークフローで使う {#using-a-reusable-action-in-a-workflow}

準備のステップをすべてのワークフローにくり返し書く代わりに、作ったカスタムアクションを使います。

```yaml
name: Build & Test
on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Environment
        uses: org/actions/setup-env@v1
        with:
          node-version: '16'
```

**よさ**

- 準備の処理が、リポジトリの間で重複しない。
- ワークフローファイルがすっきりして、読みやすくなる。
- 修正や改善を1か所で行えば、すべてのワークフローに反映される。

### ワークフローテンプレート {#workflow-templates}

ワークフローテンプレートは、よくある作業の形をあらかじめ用意して、Organization全体の自動化をそろえるものです。ワークフローを使い回すための、大事な方法の1つです。

上の「ワークフローテンプレートを作る」では、`yml`ファイルと、対になる`.properties.json`のメタデータファイルから作る方法を見ました。

公開の`.github`リポジトリの`workflow-templates/`ディレクトリに置いておけば、Organizationのほかのメンバーは、一から書かなくても、そろった形のワークフローを自分のリポジトリに作れます。

ワークフローテンプレートを活用すると、次のことができます。

- ベストプラクティスを、すべてのリポジトリに行き渡らせる。
- 新しいプロジェクトのオンボーディングと準備を早くする。
- CI/CDの進め方をそろえておく。
