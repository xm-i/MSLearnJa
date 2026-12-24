---
title: GitHub Actionsは開発作業をどう自動化するか
description: アクションの種類と探し方、アクションがワークフローの中でどう使われるかを、例を見ながら学びます。
original:
  title: How does GitHub Actions automate development tasks?
  updated: 2026-11-13
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、GitHub Actionsとワークフローの基本を学びます。アクションにはどんな種類があり、どこで見つかり、ワークフローの中でどう使われるのかを、例を見ながら確かめましょう。

## アイデアからデプロイまでを短くする {#github-decreases-time-from-idea-to-deployment}

GitHubは、開発者やDevOpsエンジニアのチームが、アプリを速く作って速くデプロイするためのサービスです。そのための機能はたくさんありますが、大きく2つに分かれます。

- **コミュニケーション**: プルリクエストでのコードレビュー、Issue、プロジェクトボード、Wiki、通知など、開発について話し合うための機能です。
- **自動化**: GitHub Actionsを使うと、インテグレーション、デリバリー、デプロイまで、開発のどの段階の作業も自動化できます。プルリクエストにラベルを付けたり、放置されて古くなった（stale）Issueやプルリクエストを見つけたりする作業も任せられます。

この2つを組み合わせて、何千もの開発チームが、アイデアを思いついてからデプロイするまでの時間を縮めてきました。

## 自動化で開発時間を減らす {#use-workflow-automation-to-decrease-development-time}

このモジュールで扱うのは、2つのうちの自動化です。まず、開発からデプロイまでのよくある流れの中で、自動化がどこに効くのかを見ておきます。

コードは、書き終えてもすぐには使えません。安心して使えるようにするまでに、まだ多くの作業が残っています。組織の目的によって変わりますが、たとえば次のような作業です。

- コードがすべてのユニットテスト（unit test、単体テスト）に通ることを確かめる。
- コードの品質とコンプライアンスをチェックして、ソースコードが組織の基準を満たしていることを確かめる。
- コードと依存関係に、既知のセキュリティ問題がないかを調べる。
- （ときには何人もの）開発者が書いた新しいコードを取り込んで、ビルドする。
- インテグレーションテスト（integration test、統合テスト）に通ることを確かめる。
- 新しいビルドのバージョンを決める。
- できたバイナリを、ファイルシステムの適切な場所に置く。
- バイナリを1台以上のサーバーにデプロイする。
- どれかのテストに通らなかったら、それを突き止め、解決できるように担当の人やチームに報告する。

難しいのは、これを毎回確実に、同じやり方で、無理なく続けることです。まさにワークフローの自動化が向いている仕事です。すでにGitHubを使っているなら、GitHub Actionsで自動化するのが自然でしょう。

## GitHub Actionsとは {#what-is-github-actions}

*GitHub Actions*は、GitHubでの開発作業を自動化するスクリプトを、まとめて使えるようにしたものです。組織の要件に合わせた複雑なワークフローも動かせます。動かすきっかけは、特定のブランチに新しいコードが入ったとき、決まった時刻や間隔、手動のどれでもかまいません。一度作れば安定して動き続けるので、開発にかかる時間が大きく減ります。

## アクションの探し方 {#where-can-you-find-github-actions}

GitHub Actionsのスクリプトは、YAML形式で書きます。最初の1つは、リポジトリの**Actions**タブから始めるのが早くて簡単です。よさそうなワークフローが見つかったら、**Configure**ボタンを押します。スクリプトがリポジトリに追加され、そのままYAMLを編集できます。

:::image type="content" source="media/github-actions-automate-development-tasks-01.png" alt-text="GitHubのActionsタブの画面。Simple workflowという簡単なワークフローと、それを設定するConfigureボタンが表示されている。":::

**Actions**タブに出てくるもののほかにも、探し方はあります。

- [GitHub Marketplace](https://github.com/marketplace?type=actions)で探す。ワークフローを拡張するツールを見つけたり、購入したりできます。
- オープンソースのプロジェクトから探す。たとえば[GitHub Actions](https://github.com/actions)というOrganizationには、よく使われているアクションのリポジトリがそろっています。
- 自分で一から書く。オープンソースにすることも、GitHub Marketplaceで公開することもできます。

## オープンソースのアクションを使うとき {#using-open-source-github-actions}

アクションの多くはオープンソースで、誰でも使えます。ただし、ほかのオープンソースソフトウェアと同じで、自分のプロジェクトに入れる前によく確かめてください。オープンソースのプロジェクトには、README、行動規範（Code of Conduct）、コントリビューションガイド、Issueテンプレートを用意するという目安があります。アクションを使う側にも、次のような目安があります。

- アクションの`action.yml`を開いて入力と出力を調べ、コードが説明どおりに動くことを確かめる。
- GitHub Marketplaceに載っているかを調べる。載っていなくても使えますが、調べておく価値はあります。
- GitHub Marketplaceで認証済み（verified）になっているかを調べる。認証済みは、GitHubがそのアクションの利用を承認したという印です。それでも、使う前に自分で中身を確かめてください。
- Git ref、SHA、タグのどれかで、使うアクションのバージョンを指定する。

## アクションの種類 {#types-of-github-actions}

アクションには、コンテナアクション、JavaScriptアクション、コンポジットアクションの3種類があります。

**コンテナアクション**（container action）は、動かす環境ごとアクションのコードに含めます。GitHubがホストするLinux環境でしか動きません。使えるプログラミング言語は豊富です。

> [!TRANSLATOR]
> [GitHub Docs](https://docs.github.com/en/actions/concepts/workflows-and-actions/custom-actions)では、コンテナアクションはLinuxのランナーで動くとされています。LinuxでDockerを入れてあれば、セルフホステッドランナーでも動きます（2026年12月24日に確認）。

**JavaScriptアクション**（JavaScript action）は、コードに環境を含みません。どの環境で動かすかは、使う側が指定します。クラウドの仮想マシン（VM）でもオンプレミスのVMでも動き、Linux、macOS、Windowsに対応しています。

**コンポジットアクション**（composite action）は、ワークフローのいくつかのステップを1つのアクションにまとめたものです。たとえば、複数の`run`コマンドを1つのアクションにしておくと、ワークフローからは1ステップで呼び出せます。日本語では「複合アクション」とも呼ばれます。

### アクションの中身 {#the-anatomy-of-a-github-action}

次は、リポジトリをチェックアウトするアクションの例です。[actions/checkout@v1](https://github.com/actions/checkout)というアクションを、ワークフローのステップの中で使っています。続くステップでは、取り出したNode.jsのコードをビルドします。ワークフロー、ジョブ、ステップについては、次の節で説明します。

```yml
steps:
  - uses: actions/checkout@v1
  - name: npm install and build webpack
    run: |
      npm install
      npm run build
```

コンテナに入れたコードを動かしたいときは、コンテナアクションを作ります。たとえば次のようになります。

```yml
name: "Hello Actions"
description: "Greet someone"
author: "octocat@github.com"

inputs:
    MY_NAME:
      description: "Who to greet"
      required: true
      default: "World"

runs:
    uses: "docker"
    image: "Dockerfile"

branding:
    icon: "mic"
    color: "purple"
```

`inputs`は、アクションが受け取る値です。ここでは`MY_NAME`という変数の値を受け取ります。値を決めるのは、このアクションを動かすワークフローのほうです。

`runs`では、`uses`に`docker`を指定しています。こう指定したときは、Dockerのイメージファイルのパスも書きます。ここでは`Dockerfile`です。Dockerそのものの説明は省くので、詳しく知りたい人は[Dockerコンテナの入門モジュール](/training/modules/intro-to-docker-containers/)を見てください。

最後の`branding`は、アクションをGitHub Marketplaceで公開するときの見た目です。

ここに書ける項目の一覧は、[GitHub Actionsのメタデータ構文](https://docs.github.com/actions/creating-actions/metadata-syntax-for-github-actions)にあります。

## ワークフローとは {#what-is-a-github-actions-workflow}

*ワークフロー*（workflow）は、開発の作業を自動化するためにリポジトリに置く、一連の処理です。アクションもこの中で使います。GitHubにあるプロジェクトなら、ビルド、テスト、パッケージ化、リリース、デプロイのどれもワークフローでできます。

ワークフローを作るには、リポジトリの`.github/workflows`フォルダーにYAMLファイルを置き、そこにアクションを書きます。

このあとの演習で使う`main.yml`は、次のようなファイルです。

```yml
name: A workflow for my Hello World file
on: push
jobs:
  build:
    name: Hello world action
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v1
    - uses: ./action-a
      with:
        MY_NAME: "Mona"
```

`on:`に書くのは、ワークフローをいつ動かすかを決める*トリガー*（trigger）です。この例では、リポジトリへのプッシュで動きます。書き方は3通りあります。

- イベントを1つ書く: `on: push`
- イベントを並べて書く: `on: [push, pull_request]`
- マップでイベントを細かく設定する: 決まった時刻に動かしたり、特定のファイル、タグ、ブランチが変わったときだけ動かしたりできます。

細かく設定すると、次のようになります。

```yml
on:
  # プッシュかプルリクエストで動かす。
  # ただしmainブランチだけ
  push:
    branches:
      - main
  pull_request:
    branches:
      - main
  # page_buildと、リリースが作られたときにも動かす
  page_build:
  release:
    types: # この設定は、上のpage_buildには影響しない
      - created
```

イベントには、「作られた」「閉じられた」のようなアクティビティタイプ（activity type）があります。指定しなければ、そのイベントのどのタイプでも動きます。イベントとアクティビティタイプの一覧は、GitHub Docsの[ワークフローを起動するイベント](https://docs.github.com/actions/using-workflows/events-that-trigger-workflows)にあります。

> [!TRANSLATOR]
> 例外があります。`pull_request`でアクティビティタイプを指定しないと、`opened`、`synchronize`、`reopened`の3つでしか動きません（[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)で2026年12月24日に確認）。

ワークフローには、*ジョブ*（job）が少なくとも1つ要ります。ジョブはワークフローの中のひとまとまりで、それぞれ*ランナー*（runner）に割り当てられます。ランナーにはGitHubが用意するものと自分で用意するものがあり、ジョブはマシンの上でもコンテナの中でも動きます。どのランナーを使うかは`runs-on:`で指定します。この例では、ジョブを`ubuntu-latest`で動かします。

ジョブの中には、順に実行するステップ（step）を書きます。この例ではまず、`actions/checkout@v1`でリポジトリをチェックアウトします。次の`uses: ./action-a`は、自分で作ったコンテナアクションの場所を指しています。中身は`action.yml`に書きます。

最後に、`MY_NAME`の値を渡しています。先ほどのコンテナアクションが、入力として`MY_NAME`を受け取っていたことを思い出してください。

ワークフローの書き方について詳しくは、[GitHub Actionsのワークフロー構文](https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions)を見てください。

## アクションの参照元 {#referencing-actions-in-workflows}

ワークフローからは、いろいろな場所にあるアクションを呼び出せます。主な場所は次の4つです。

1. **Docker Hubで公開されているコンテナイメージ**

   動かすのに必要なものがすべてイメージに入っています。使うときは、ステップの`uses`にDockerイメージを指定します。

   ```yml
   steps:
     - name: Run a Docker action
       uses: docker://<docker-image-name>:<tag>
   ```

2. **公開リポジトリ**

   公開リポジトリにあるアクションは、誰でも直接呼び出せます。`uses`に、リポジトリ名とバージョン（Git ref、SHA、タグのどれか）を書きます。

   ```yml
   steps:
     - name: Use a public action
       uses: actions/checkout@v3
   ```

   > [!IMPORTANT]
   > 安全のため、`@v3`のようなタグではなく、**コミットSHAを省略せずに指定してください**。そうすれば、アクションがあとで更新されても、いつも同じコードが動きます。
   >
   > 例: `uses: actions/checkout@c2c1744e079e0dd11c8e0af4a96064ca4f6a2e9e`

3. **ワークフローと同じリポジトリ**

   そのプロジェクト専用のアクションを作ったときに便利です。アクションのあるフォルダーを、相対パスで指定します。

   ```yml
   steps:
     - name: Use a local action
       uses: ./path-to-action
   ```

   詳しくは、[GitHub Actionsのセキュリティ強化ガイド](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions#using-third-party-actions)を見てください。

4. **Enterpriseのマーケットプレース**

   GitHub Enterpriseを使っている組織では、社内向けのマーケットプレースにあるアクションも呼び出せます。組織が選んで管理しているので、社内の基準に合ったものだけを使えます。

   ```yml
   steps:
     - name: Use an enterprise marketplace action
       uses: enterprise-org/action-name@v1
   ```

> [!NOTE]
> - 非公開リポジトリのアクションも呼び出せますが、認証と権限の設定が要ります。
> - アクションを呼び出すときは、必ずバージョン（Git ref、SHA、タグのどれか）を指定してください。指定しておけば毎回同じように動き、思わぬ変更の影響を受けません。

詳しくは、[ワークフローでのアクションの参照](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)を見てください。

## GitHubホステッドランナーとセルフホステッドランナー {#github-hosted-versus-self-hosted-runners}

ランナーとは、GitHub Actionsのランナーアプリを入れたサーバーのことです。先ほどの例では、ジョブに`runs-on: ubuntu-latest`と書いてありました。これは、GitHubが用意した`ubuntu-latest`という環境のランナーでジョブを動かす、という意味です。

ランナーには2種類あります。

**GitHubホステッドランナー**（GitHub-hosted runner）は、GitHubが用意するランナーです。ジョブのたびに、新しい仮想環境が立ち上がります。どの環境にするかは、`runs-on: {operating system-version}`の形で、OSとバージョンを書いて指定します。

**セルフホステッドランナー**（self-hosted runner）は、自分で用意するランナーです。`self-hosted`というラベルに、OSとシステムのアーキテクチャを並べて指定します。たとえばLinuxでARM32のランナーなら、`runs-on: [self-hosted, linux, ARM32]`と書きます。

それぞれに向き不向きがあります。

- **GitHubホステッドランナー**は、すぐに手軽に使えます。そのかわり、選べる環境は限られます。
- **セルフホステッドランナー**は、自分の環境に合わせて細かく設定できます。オンプレミスにもクラウドにも置けます。処理能力やメモリを増やした構成にすれば、大きなジョブも動かせます。社内ネットワークにあるソフトウェアを入れたり、GitHubホステッドランナーにはないOSを選んだりもできます。

### 使用量には上限がある {#github-actions-can-have-usage-limits}

GitHub Actionsの使用量には上限があります。上限は、GitHubのプランと、ランナーがGitHubホステッドかセルフホステッドかによって変わります。詳しくは、GitHub Docsの[使用量の上限、請求、管理](https://docs.github.com/actions/reference/usage-limits-billing-and-administration)を見てください。

## GitHubの大型ランナー {#github-hosted-larger-runners}

もっと処理能力が要るワークフローのために、GitHubは大型ランナー（larger runner）も用意しています。GitHubホステッドランナーの一種で、標準のランナーよりCPU、メモリ、ディスクに余裕があります。リソースを多く使うワークフローを効率よく処理し、負荷の高い作業でも十分な性能が出るように作られています。

### 大きさとラベル {#runner-sizes-and-labels}

大型ランナーには、vCPU、RAM、SSDの大きさが違う構成がいくつもあります。次のような処理に向いています。

- ファイルの多い、大きなコードベースのコンパイル
- インテグレーションテストやエンドツーエンドテストを含む、大がかりなテスト
- データ分析や機械学習のための、大きなデータの処理
- 依存関係が複雑なアプリや、出力されるバイナリが大きいアプリのビルド
- 高い性能が要るシミュレーションや計算モデリング
- 動画のエンコード、レンダリングなどのマルチメディア処理

大型ランナーを使うには、`runs-on`に使いたいランナーのラベルを書きます。たとえば、16 vCPUで64 GBのRAMを積んだランナーなら、`runs-on: ubuntu-latest-16core`です。

```yml
jobs:
  build:
    runs-on: ubuntu-latest-16core
    steps:
      - uses: actions/checkout@v2
      - name: Build project
        run: make build
```

> [!TRANSLATOR]
> 大型ランナーのラベルは、ランナーに付けた名前と同じになります（[GitHub Docs](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-larger-runners)で2026年12月24日に確認）。上の例は、`ubuntu-latest-16core`という名前のランナーを用意してあるときに動きます。

標準の`ubuntu-latest`と同じツールが最初から入っているので、今あるワークフローもそのまま動きます。

選べる大きさについては、[GitHub Docs](https://docs.github.com/en/actions/using-github-hosted-runners/using-larger-runners/about-larger-runners#machine-sizes-for-larger-runners)を見てください。

### 大型ランナーを管理する {#managing-larger-runners}

大型ランナーを無駄なく使い、費用を抑えるために、GitHubには管理のための機能があります。

#### 使用状況を見る {#monitoring-usage}

リポジトリやOrganizationの設定にある、GitHub Actionsの使用状況のページで確かめられます。動かしたジョブの数、合計の実行時間、かかった費用が分かります。

#### 使える人を絞る {#managing-access}

リポジトリやOrganizationのポリシーで、大型ランナーを使えるワークフローやチームを限定できます。

#### 費用を管理する {#cost-management}

大型ランナーは、公開リポジトリで使っても、使った分だけ料金がかかります。

ただし、GitHub TeamとGitHub Enterprise Cloudのプランには、毎月の利用枠が付いていて、大型ランナーの料金もここから引かれます。枠はGitHub Teamが月18ドル、GitHub Enterprise Cloudが月300ドルです。対象になるほかの使用量と共通の枠で、請求期間が始まるたびに元に戻ります。使い切ったあとは、決められた単価で請求されます。プランごとの最新の枠は、[プランに含まれる使用量とストレージ](https://docs.github.com/billing/concepts/product-billing/github-actions#included-compute-usage-and-storage)にあります。

費用を抑えるには、次のようにします。

- 高い処理能力が要るワークフローにだけ使う。
- ワークフローを見直して、実行時間を短くする。
- 請求の明細をこまめに見て、費用を把握しておく。

#### 使う量が多いとき {#scaling-workflows}

大型ランナーを頻繁に使うなら、次の方法も考えてみてください。

- 量を予測できる処理は、セルフホステッドランナーで動かす。
- ワークフローを小さなジョブに分け、標準のランナーに振り分ける。
