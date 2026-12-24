---
title: はじめに
description: カスタムアクションの作り方、必要なメタデータと構文、GitHub Marketplaceでの公開の仕方を学びます。
original:
  title: Introduction
  updated: 2025-01-30
  license: CC-BY-4.0
translated: 2026-12-24
---

GitHub Actionsでは、自分でコードを書いて、カスタムアクションを作れます。リポジトリに対してできることに制限はなく、GitHubのAPIや、公開されているほかのサービスのAPIとも連携できます。たとえば、npmモジュールを公開する、急ぎのIssueができたらSMSで知らせる、本番用のコードをデプロイする、といったアクションです。

作ったアクションは、自分のワークフローで使うことも、GitHubのコミュニティに公開することもできます。コミュニティに公開するには、リポジトリも公開にしなければなりません。アクションは、仮想マシンなどのコンピューティングリソースの上で直接動かすことも、Dockerコンテナの中で動かすこともできます。入力、出力、環境変数も定義できます。

このモジュールでは、カスタムアクションの作り方、必要なメタデータと構文、GitHub Marketplaceでの公開の仕方を学びます。

## 学ぶこと {#learning-objectives}

- カスタムアクションを作るのに必要なメタデータと構文。
- 非公開または公開のアクションを出すときのベストプラクティス。
- ワークフローファイルの中でアクションを使う方法。
- JavaScriptでカスタムアクションを作る方法。
- 作ったアクションをGitHub Marketplaceで公開する方法。

## 前提条件 {#prerequisites}

GitHub Actionsとワークフローの基本を知っていることを前提にしています。ほかに、次のものが要ります。

- GitHubのアカウントがあること
- GitHubでファイルを探したり、編集したりできること
  - GitHubについて詳しくは、[GitHubの入門](https://github.com/skills/introduction-to-github)を見てください。
- GitHub Actionsとワークフローの基本を知っていること
  - ワークフロー、ジョブ、ステップが初めてなら、[GitHub Actionsで開発作業を自動化する](/training/modules/github-actions-automate-tasks/)を読んでください。
- GitHub ActionsとワークフローでのCIの基本を知っていること
  - 初めてなら、[GitHub ActionsでCIのワークフローを組み立てる](/training/modules/github-actions-ci/)を読んでください。
