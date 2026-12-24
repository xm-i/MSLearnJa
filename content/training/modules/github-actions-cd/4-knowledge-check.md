---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2025-01-22
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHubのリポジトリからAzureにアクセスできるようにするには、どうしますか。
    choices:
    - content: 何もしなくてよい。自動でアクセスできる
      isCorrect: false
      explanation: Azureへのアクセスは、認証情報を使って許可しなければなりません。
    - content: GitHubを使ってAzureの認証を受ける
      isCorrect: false
      explanation: GitHubは、Azureへのアクセスを許可できません。
    - content: GitHub Secretsで認証情報を管理し、ワークフローでそのシークレットの名前を使う
      isCorrect: true
      explanation: GitHub Secretsに保存すれば安全で、認証情報がそのまま見えてしまうことはありません。
    - content: ローカルでトークンを作って、認証情報を管理する
      isCorrect: false
      explanation: GitHubがAzureの認証に使えるトークンを、ローカルで作ることはできません。
  - content: Azureにデプロイするワークフローを起動できるのは、どれですか。
    choices:
    - content: コミットのイベントだけ
      isCorrect: false
      explanation: コミットでも起動できますが、トリガーに使えるのはそれだけではありません。
    - content: リポジトリのデフォルトブランチに影響するイベントなら、どれでも
      isCorrect: false
      explanation: デフォルトブランチに影響するイベントでも起動できますが、トリガーに使えるのはそれだけではありません。
    - content: ほかのワークフローと同じで、どのイベントでも
      isCorrect: true
      explanation: Webhookイベントも、GitHubの中で起きるイベントも、ワークフローを起動できます。
  - content: Azureの認証情報が、リポジトリにそのままの文字で残らないようにするには、どうしますか。
    choices:
    - content: GitHub Secretsに、Azureの認証情報を安全に保存する
      isCorrect: true
      explanation: GitHub Secretsに保存すれば、そのまま見せることなく、ワークフローで認証情報を使えます。
    - content: GitHubのトークンで、Azureの認証を受ける
      isCorrect: false
      explanation: GitHubのトークンでは、Azureの認証は受けられません。
    - content: 認証情報を、ワークフローファイルに直接書く
      isCorrect: false
      explanation: ワークフローファイルに書くと、ファイルを読める人全員に認証情報が見えてしまいます。
---

それぞれの問題で、いちばん合う答えを選んでください。
