---
title: はじめに
description: GitHub Actionsとワークフローで、コンテナのWebアプリをAzure Web Appsにデプロイする方法を学びます。
original:
  title: Introduction
  updated: 2025-01-22
  license: CC-BY-4.0
translated: 2026-12-24
---

継続的デリバリー（CD）とは、ビルド環境から最後の本番環境まで、ビルド、テスト、設定、デプロイを自動で行うやり方です。

あなたの開発チームは、会社の製品サポートのWebサイトを作っているとします。継続的インテグレーション（CI）は、GitHub Actionsとワークフローですでに用意しました。CIのワークフローは、コンテナイメージを保存します。次はCDの番で、このコンテナをステージングと本番の環境にデプロイしなければなりません。必要に応じて環境を作ったり撤去したりする方法は、IT部門と話し合い、GitHub ActionsとワークフローでInfrastructure as Codeを進めることに決めました。

このモジュールでは、Azure Web AppsにデプロイするCDを、GitHub Actionsとワークフローで組み立てます。デプロイには、GitHub Marketplaceのアクションを使います。デプロイ先の環境を作る作業と撤去する作業も、ワークフローで自動化します。

## 学ぶこと {#learning-objectives}

- CDのワークフローを起動する方法には、どんなものがあるか。
- ワークフローのアーティファクトを削除する手順。
- 環境を守る大事な設定。
- 条件を付けて、ジョブを動かすかどうかを決める方法。
- GitHubのデプロイ用アクションで、Azureにデプロイする方法。
- 認証情報をGitHub Secretsに保存する方法。
- GitHub ActionsとワークフローでAzureのリソースを作り、撤去する方法。

## 前提条件 {#prerequisites}

- GitHubのアカウントがあること
- GitHubでファイルを探したり、編集したりできること
  - GitHubについて詳しくは、[GitHubの入門](https://github.com/skills/introduction-to-github)を見てください。
- GitHub Actionsとワークフローの基本を知っていること
  - ワークフロー、ジョブ、ステップが初めてなら、[GitHub Actionsで開発作業を自動化する](/training/modules/github-actions-automate-tasks/)を読んでください。
- GitHub ActionsとワークフローでのCIの基本を知っていること
  - 初めてなら、[GitHub ActionsでCIのワークフローを組み立てる](/training/modules/github-actions-ci/)を読んでください。
- [Azureのサブスクリプション](https://azure.microsoft.com/pricing/purchase-options/azure-account?cid=msft_learn)があること
