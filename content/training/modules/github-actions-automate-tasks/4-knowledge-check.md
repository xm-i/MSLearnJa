---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2026-11-13
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHub Actionsは何に使いますか。
    choices:
    - content: ソフトウェア開発の作業を自動化する
      isCorrect: false
      explanation: それだけではありません。CI/CDを進めたり、IaCを取り入れたりするのにも使います。
    - content: 継続的インテグレーションと継続的デリバリー（CI/CD）を進める
      isCorrect: false
      explanation: それだけではありません。開発の作業を自動化したり、IaCを取り入れたりするのにも使います。
    - content: プロジェクトにInfrastructure as Code（IaC）を取り入れる
      isCorrect: false
      explanation: それだけではありません。開発の作業を自動化したり、CI/CDを進めたりするのにも使います。
    - content: 上のすべて
      isCorrect: true
      explanation: GitHub Actionsは、開発の作業の自動化にも、CI/CDにも、IaCにも使えます。
  - content: アクションの3つの種類はどれですか。
    choices:
    - content: コンテナアクション、JavaScriptアクション、コンポジットアクション
      isCorrect: true
      explanation: コンテナアクションは、環境ごとコードに含めます。JavaScriptアクションは、コードに環境を含みません。コンポジットアクションは、ワークフローのいくつかのステップを1つにまとめます。
    - content: 組み込みアクション、コンポジットアクション、コンテナアクション
      isCorrect: false
      explanation: 正しくは、コンテナアクション、JavaScriptアクション、コンポジットアクションです。コンテナアクションは環境ごとコードに含め、JavaScriptアクションは環境を含まず、コンポジットアクションはいくつかのステップを1つにまとめます。
    - content: ワークフロー、トリガー、コンポジットアクション
      isCorrect: false
      explanation: 正しくは、コンテナアクション、JavaScriptアクション、コンポジットアクションです。コンテナアクションは環境ごとコードに含め、JavaScriptアクションは環境を含まず、コンポジットアクションはいくつかのステップを1つにまとめます。
  - content: イベントのトリガー（`on:`）として*使えない*のはどれですか。
    choices:
    - content: コミットする
      isCorrect: false
      explanation: トリガーはGitの参照を使います。コミットすると、Gitの参照ができます。
    - content: ブラウザで新しいタブを開く
      isCorrect: true
      explanation: トリガーはGitの参照を使います。タブを開いても、Gitの参照はできません。
    - content: ブランチをマージする
      isCorrect: false
      explanation: トリガーはGitの参照を使います。ブランチをマージすると、Gitの参照ができます。
    - content: Issueを開く
      isCorrect: false
      explanation: 'トリガーはGitの参照を使います。Issueを開くと、Gitの参照ができます。（訳注: Issueを開いてもGitの参照はできません。[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#issues)にあるとおり、`issues`というイベントがあるので起動できます。）'
  - content: ワークフローを起動する、手動のイベント2つはどれですか。
    choices:
    - content: workflow_runとpush_manual
      isCorrect: false
      explanation: '`workflow_run`は、別のワークフローが終わったときに起きるイベントで、手動ではありません。もう一方は、GitHub Actionsにないイベントです。'
    - content: workflow_dispatchとrepository_dispatch
      isCorrect: true
      explanation: '`workflow_dispatch`は、GitHubの画面やAPIから、入力を付けて手動で起動できます。`repository_dispatch`は、外部のシステムがGitHubのAPIに`POST`リクエストを送って起動します。'
    - content: manual_runとexternal_trigger
      isCorrect: false
      explanation: どちらもGitHub Actionsにないイベントです。
    - content: workflow_triggerとrepository_webhook
      isCorrect: false
      explanation: '`workflow_trigger`はGitHub Actionsにありません。`repository_webhook`もWebhookに似た名前ですが、外部からAPIで起動するイベントの正しい名前は`repository_dispatch`です。'
  - content: GitHubの大型ランナー（larger runner）を使ういちばんの利点は何ですか。
    choices:
    - content: CPUとメモリが増え、負荷の高いジョブを動かせる
      isCorrect: true
      explanation: 標準のランナーよりCPUとメモリが多いので、多くのリソースを使うワークフローを動かせます。
    - content: プランの利用枠を使い切ったあとも、料金はかからない
      isCorrect: false
      explanation: 大型ランナーの料金は、GitHub TeamとGitHub Enterprise Cloudの毎月の利用枠から引かれます。ほかと共通のこの枠を使い切ると、決められた単価で請求されます。
    - content: 標準のランナーとはまったく違うツールが最初から入っている
      isCorrect: false
      explanation: 標準の`ubuntu-latest`と同じツールが最初から入っているので、今あるワークフローもそのまま動きます。
    - content: リポジトリのポリシーでは、使える人を絞れない
      isCorrect: false
      explanation: リポジトリやOrganizationのポリシーで、大型ランナーを使える人を絞れます。費用の管理にも役立ちます。
---

それぞれの問題で、いちばん合う答えを選んでください。
