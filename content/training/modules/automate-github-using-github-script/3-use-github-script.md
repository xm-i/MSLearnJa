---
title: '演習: GitHub Scriptを使う'
description: Issueをプロジェクトボードに追加し、ステップに分け、Node.jsの機能を使います。
original:
  title: Exercise - Using GitHub Script in GitHub Actions
  updated: 2025-05-19
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、GitHub Scriptを使ってワークフローをさらに便利にします。

## Issueをプロジェクトボードに追加する {#add-issues-to-a-project-board}

octokit/rest.jsは、コメントを付けたりプルリクエストを開いたりするほかに、GitHub Projectsの管理にも使えます。次のワークフローは、誰かがリポジトリに新しいIssueを追加するたびに動き、そのIssueをプロジェクトボードに載せます。作業のトリアージがしやすくなります。

```yaml
name: Learning GitHub Script
on:
  issues:
    types: [opened]
jobs:
  comment:
    runs-on: ubuntu-latest
    steps:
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
            github.projects.createCard({
            column_id: {{columnID}},
            content_id: context.payload.issue.id,
            content_type: "Issue"
            });
```

最初の部分は、新しいIssueができるたびにコメントを付けるもので、前のユニットで見たとおりです。次の部分で、そのIssueからカードを作り、プロジェクトボードに追加しています。

> [!TRANSLATOR]
> `github.projects.createCard`は、以前の「Projects (classic)」用のAPIです。Projects (classic)は2024年8月23日に終了し、REST APIの終了日は2025年4月1日と案内されています（[GitHub Changelog](https://github.blog/changelog/2024-05-23-sunset-notice-projects-classic/)で2026年12月24日に確認）。今のGitHub.comではこの例のままでは動かないので、考え方をつかむための例として読んでください。

## ステップに分ける {#separate-workflow-into-steps}

アクションを使うよさの1つは、ジョブを*ステップ*という小さな単位に分けられることです。上のワークフローも、2つのステップに分けられます。

ステップに分けると、式を使ってステップごとに条件を付けられます。どんなときに動かすかを決められるので、無駄な実行も減らせます。

分けるときのポイントは、次の2つです。

- **Actions**タブで追えるように、ステップに名前を付ける。
- 必要なら、式を使って、ステップを動かすかどうかを決める。

2つの作業を別々のステップにすると、次のようになります。

```yaml
name: Learning GitHub Script
on:
  issues:
    types: [opened]
jobs:
  comment:
    runs-on: ubuntu-latest
    steps:
    - name: Comment on new issue
      uses: actions/github-script@0.8.0
      with:
        github-token: ${{secrets.GITHUB_TOKEN}}
        script: |
            github.issues.createComment({
            issue_number: context.issue.number,
            owner: context.repo.owner,
            repo: context.repo.repo,
            body: "🎉 You've created this issue comment using GitHub Script!!!"
            })
    - name: Add issue to project board
      if: contains(github.event.issue.labels.*.name, 'bug')
      uses: actions/github-script@0.8.0
      with:
        github-token: ${{secrets.GITHUB_TOKEN}}
        script: |
            github.projects.createCard({
            column_id: {{columnID}},
            content_id: context.payload.issue.id,
            content_type: "Issue"
            });
```

それぞれのステップに、何をするのかが分かる`name`を付けました。**Actions**タブで進み具合を追うときにも役立ちます。

`Add issue to project board`のステップには、`if`も付けました。`bug`ラベルの付いたIssueだけを、プロジェクトボードに追加します。

## Node.jsの機能を使う {#use-the-nodejs-environment}

GitHub Scriptからは、Node.jsの機能をすべて使えます。複雑なアクションの処理をGitHub Scriptで書くのはおすすめしませんが、octokit/rest.jsのAPIにちょっとした機能を足すのには便利です。

たとえば、Issueが開かれたときに、コントリビューションガイドを表示できます。Node.jsのファイルシステムでファイルを読み、その中身をIssueのコメントの本文にします。リポジトリの中のファイルを読むには、ワークフローの最初のステップに`actions/checkout`を入れておきます。

次の例では、ワークフローファイルを次のように変えています。

- `action/checkout`を足して、`.github/ISSUE_RESPONSES/comment.md`にある返信のテンプレートを読めるようにする。
- Node.jsのファイルシステムモジュールを使うJavaScriptを足して、テンプレートの中身をIssueのコメントの本文にする。

```yaml
name: Learning GitHub Script
on:
  issues:
    types: [opened]
jobs:
  comment:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repo
        uses: actions/checkout@v2
      - name: Comment on new issue
        uses: actions/github-script@0.8.0
        with:
          github-token: ${{secrets.GITHUB_TOKEN}}
          script: |
             const fs = require('fs')
             const issueBody = fs.readFileSync(".github/ISSUE_RESPONSES/comment.md", "utf8")
             github.issues.createComment({
             issue_number: context.issue.number,
             owner: context.repo.owner,
             repo: context.repo.repo,
             body: issueBody
             })
      - name: Add issue to project board
        if: contains(github.event.issue.labels.*.name, 'bug')
        uses: actions/github-script@0.8.0
        with:
          github-token: ${{secrets.GITHUB_TOKEN}}
          script: |
            github.projects.createCard({
            column_id: {{columnID}},
            content_id: context.payload.issue.id,
            content_type: "Issue"
            });
```

これで、新しいIssueに、内容のある返信を付けられるようになりました。文面はリポジトリの中のテンプレートなので、変えるのも簡単です。さらに、Issueをプロジェクトボードに載せて、あとの作業のためにトリアージしやすくしました。
