---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2025-01-30
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: Rubyでカスタムアクションを書きたいとき、どの種類を選びますか。
    choices:
    - content: JavaScriptアクション
      isCorrect: false
      explanation: JavaScriptでもアクションは書けますが、ほかの言語で書くときはコンテナアクションを使います。
    - content: runステップ
      isCorrect: false
      explanation: runステップは、ランナーの中でコマンドを実行するものです。
    - content: コンテナアクション
      isCorrect: true
      explanation: JavaScript以外の言語で書いたアクションは、Dockerコンテナの中に入れなければなりません。
    - content: Bashスクリプト
      isCorrect: false
      explanation: Bashスクリプトは、Dockerの中で動かすか、runステップに書きます。
  - content: 正しい`action.yml`に必ず要るキーワードはどれですか。
    choices:
    - content: '`name`、`runs`、`composite`'
      isCorrect: false
      explanation: compositeは、`action.yml`に必須のキーワードではありません。
    - content: '`name`、`runs`、`description`'
      isCorrect: true
      explanation: この3つが、`action.yml`に必須のキーワードです。
    - content: '`name`、`description`、`branding`'
      isCorrect: false
      explanation: brandingは、`action.yml`に必須のキーワードではありません。
    - content: '`name`、`description`、`composite`'
      isCorrect: false
      explanation: compositeは、`action.yml`に必須のキーワードではありません。
  - content: '**This is an error message**というメッセージを出すワークフローコマンドはどれですか。'
    choices:
    - content: echo::error::This is an error message
      isCorrect: true
      explanation: このワークフローコマンドの、正しい構文です。
    - content: echo error=This is an error message
      isCorrect: false
      explanation: ワークフローコマンドの構文ではありません。
    - content: echo::error::message=This is an error message
      isCorrect: false
      explanation: ワークフローコマンドの構文ではありません。
    - content: 'echo::error::This is an error message::'
      isCorrect: false
      explanation: ワークフローコマンドの構文ではありません。
  - content: コンポジットアクションは、どのファイルで定義しますか。
    choices:
    - content: Dockerfile
      isCorrect: false
      explanation: Dockerfileは、コンテナアクションで使います。コンポジットアクションでは使いません。
    - content: action.yml
      isCorrect: true
      explanation: コンポジットアクションは、action.ymlで定義します。入力、出力、ステップを書きます。
    - content: workflow.yml
      isCorrect: false
      explanation: workflow.ymlは、ワークフローを定義するファイルです。アクションは定義しません。
    - content: package.json
      isCorrect: false
      explanation: package.jsonは、JavaScriptアクションで使います。コンポジットアクションでは使いません。
---

それぞれの問題で、いちばん合う答えを選んでください。
