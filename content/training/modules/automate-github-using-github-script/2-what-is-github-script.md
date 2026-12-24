---
title: GitHub Scriptとは
description: GitHub Scriptの仕組みと、Issueにコメントを付けるワークフローの作り方を学びます。
original:
  title: What is GitHub Script?
  updated: 2025-05-19
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、GitHub Scriptを使って、GitHubでよくある作業をGitHub Actionsのワークフローで自動化する方法を学びます。

## GitHub Scriptとは {#what-is-github-script}

[GitHub Script](https://github.com/actions/github-script)は、認証済みの[Octokit](https://octokit.github.io/rest.js/)クライアントを使えるようにするアクションです。ワークフローファイルの中に、JavaScriptを直接書けます。[Node.js](https://nodejs.org/)の上で動くので、スクリプトではNode.jsの機能も使えます。

## Octokitとは {#what-is-octokit}

Octokitは、GitHubのAPIを使うための公式のクライアントを集めたものです。その1つのrest.jsを使うと、JavaScriptからGitHubのREST APIを呼び出せます。

octokit/rest.jsを自分で用意すれば、GitHub Scriptがなくても、APIを使った自動化はできます。ただ、準備もメンテナンスも面倒です。GitHub Scriptならその手間がなく、依存関係も、設定も、認証も気にせずに、すぐAPIを使い始められます。

### octokit/rest.jsでできること {#what-can-octokitrestjs-do}

ひとことで言えば、GitHubの自動化ならほとんど何でもできます。コミット、プルリクエスト、Issueだけでなく、ユーザー、プロジェクト、Organizationも扱えます。よく使われるライセンスや`.gitignore`ファイルの一覧も取得できます。Markdownの変換までできます。

GitHubと連携するものを作るなら、必要なものはたいてい[octokit/rest.jsのドキュメント](https://octokit.github.io/rest.js/)で見つかります。

### octokit/rest.jsとの違い {#how-is-using-github-script-different-from-octokitrestjs}

いちばんの違いは、認証済みのoctokit/rest.jsクライアントが、`github`という名前で最初から用意されていることです。

たとえば、

`octokit.issues.createComment({`

と書くところを、

`github.issues.createComment({`

と書きます。

`github`のほかに、次の変数も使えます。

- `context`: [ワークフローの実行のコンテキスト](https://github.com/actions/toolkit/blob/master/packages/github/src/context.ts)が入ったオブジェクト。
- `core`: [@actions/core](https://github.com/actions/toolkit/tree/master/packages/core)パッケージ。
- `io`: [@actions/io](https://github.com/actions/toolkit/tree/master/packages/io)パッケージ。

> [!TRANSLATOR]
> GitHub Scriptのv5からは、RESTのメソッドの場所が変わり、`github.rest.issues.createComment`のように`rest`を挟んで書きます。このモジュールの例は、古い`0.8.0`の書き方です（[GitHub ScriptのREADME](https://github.com/actions/github-script)で2026年12月24日に確認）。

## GitHub Scriptを使うワークフローを作る {#creating-a-workflow-that-uses-github-script}

GitHub Scriptは、ほかのアクションと同じようにワークフローに入れられます。CI/CD用など、すでにあるワークフローに足してもかまいません。便利さを確かめるために、新しいIssueすべてに自動でコメントを付けるワークフローを、最初から作ってみましょう。

まず`name`と`on`を書きます。Issueが開かれたときに動くように指定します。

```yaml
name: Learning GitHub Script

on:
  issues:
    types: [opened]
```

次に、Linuxで動く`comment`というジョブを定義して、ステップを書いていきます。

```yaml
jobs:
  comment:
    runs-on: ubuntu-latest
    steps:
```

ここではステップは1つだけで、GitHub Scriptを使います。

```yaml
      - uses: actions/github-script@0.8.0
        with:
          github-token: ${{secrets.GITHUB_TOKEN}}
          script: |
            github.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: "🎉 You've created this issue comment using GitHub Script!!!"
            })
```

GitHub Actionsは、リポジトリで起きることへの対応を自動化するのに、とても役立ちます。たとえば、リポジトリを訪れた人が、重大なバグについて新しいIssueを開いてくれたとします。知らせてくれたお礼を言いたいところですが、訪れる人が増えるほど、この簡単な返事も負担になっていきます。Issueへのコメントを自動化しておけば、毎回お礼を伝えられます。

### actions/github-script@0.8.0の中身 {#using-actionsgithub-script080}

`actions/github-script@0.8.0`がGitHub Scriptです。GitHubのAPIとのやり取りで面倒なところを、すべて引き受けてくれます。

このアクションには、リクエストを認証するために、実行時に渡される`github-token`が要ります。値は自動で用意されるので、例のとおりに書けば動きます。

`script`には、`github`に入っているoctokit/rest.jsのクライアントを使って、ほとんどどんなJavaScriptでも書けます。この例では、決まった文面のコメントを付ける1行だけです。読みやすいように、何行かに分けてあります。

ワークフローが動くと、実行したコードがログに残り、**Actions**タブで確かめられます。

![GitHub Scriptのワークフローが完了した画面。実行したスクリプトがログに表示されている。](media/2-completed-workflow.png)

### 別のファイルに分ける {#running-from-a-separate-file}

GitHub Scriptに書くコードが長くなることもあります。そんなときは、ワークフローに全部書かずに別のファイルに置いて、ワークフローから読み込みます。

次は、この方法を使った簡単な例です。

```yaml
on: push

jobs:
  echo-input:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/github-script@v2
        with:
          script: |
            const path = require('path')
            const scriptPath = path.resolve('./path/to/script.js')
            console.log(require(scriptPath)({context}))
```

ほかの例は、[octokit/rest.jsのドキュメント](https://octokit.github.io/rest.js/)にあります。
