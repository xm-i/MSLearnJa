---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2025-05-19
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHub Scriptとは何ですか。
    choices:
    - content: JavaScriptにコンパイルされるプログラミング言語
      isCorrect: false
      explanation: GitHub Scriptは、プログラミング言語ではありません。
    - content: GitHubのシェルで使う、自動化のための構文
      isCorrect: false
      explanation: GitHub Scriptは、スクリプト言語ではありません。
    - content: GitHub ActionsからGitHubのAPIを使えるようにする、ワークフローのアクション
      isCorrect: true
      explanation: octokit/rest.jsライブラリでできるAPIの操作なら、何でもスクリプトに書けます。
  - content: GitHub ScriptとGitHub Actionsの違いは何ですか。
    choices:
    - content: GitHub Actionsは、ビルドとリリースのパイプラインを自動化するもので、GitHub Scriptというプログラミング言語で書かれている
      isCorrect: false
      explanation: GitHub Scriptは、プログラミング言語ではありません。
    - content: GitHub Actionsは、アクションを自動で動かすワークフローエンジン。GitHub Scriptは、ワークフローで使えるアクションの1つ
      isCorrect: true
      explanation: GitHub Actionsのワークフローには、GitHub Scriptのアクションを入れられます。
    - content: GitHub Actionsは、GitHubの中で動くワークフローを自動化する。GitHub Scriptは、GitHubの外で動くワークフローを自動化する
      isCorrect: false
      explanation: GitHub Scriptは、GitHubの中で動くワークフローのアクションです。
  - content: 'GitHub Scriptのアクションに、次のYAMLを書くのはなぜですか。`if: contains(github.event.issue.labels.*.name, ''bug'')`'
    choices:
    - content: 対象のIssueにbugラベルが付いているときだけ、スクリプトを動かすため
      isCorrect: true
      explanation: この式があると、bugラベルのないIssueは無視されます。
    - content: Issueができたとき、名前がバグ報告のポリシーに違反していないかを確かめるため
      isCorrect: false
      explanation: この式に、Issueの作り方のポリシーを守らせる働きはありません。
    - content: '`github.event.issue.labels.*.name`という名前空間のパターンに合うコードを含むコミットに、自動でバグの印を付けるため'
      isCorrect: false
      explanation: この式に、コミットのポリシーを守らせる働きはありません。
---

それぞれの問題で、いちばん合う答えを選んでください。
