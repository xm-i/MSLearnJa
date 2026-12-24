---
title: まとめ
description: このモジュールで学んだことのまとめ
original:
  title: Summary
  updated: 2025-01-22
  license: CC-BY-4.0
translated: 2026-12-24
---

このモジュールでは、コンテナのWebアプリをAzure Web AppsにデプロイするCDを、GitHub Actionsとワークフローで組み立てました。デプロイ先の環境を作る作業と撤去する作業も、ワークフローで自動化しました。

学んだことは、次のとおりです。

- CDのワークフローを起動する方法。
- 条件を付けて、ジョブを動かすかどうかを決める方法。
- GitHubの`deploy`アクションで、Azureにデプロイする方法。
- 認証情報をGitHub Secretsに保存する方法。
- GitHub ActionsでAzureのリソースを作成、削除する方法。

## もっと詳しく {#learn-more}

このモジュールで取り上げた内容は、次のページに詳しく載っています。

- [GitHub Actionsのドキュメント](https://docs.github.com/enterprise-cloud@latest/actions)
- [GitHub Marketplace](https://github.com/marketplace?type=actions)
- [GitHubが作ったアクション](https://github.com/actions)
- [GitHub Actionsのメタデータ構文](https://docs.github.com/actions/sharing-automations/creating-actions/metadata-syntax-for-github-actions)
- [GitHub Actionsのワークフロー構文](https://docs.github.com/actions/writing-workflows/workflow-syntax-for-github-actions)
- [GitHub Actionsの使用量の上限](https://docs.github.com/actions/administering-github-actions/usage-limits-billing-and-administration)
- [Dockerコンテナの入門](/training/modules/intro-to-docker-containers/)
- [actions/checkout@v1](https://github.com/actions/checkout)
- [actions/upload-artifact](https://github.com/actions/upload-artifact)
- [actions/download-artifact](https://github.com/actions/download-artifact)
- [azure/webapps-deploy@v1](https://github.com/Azure/webapps-deploy)
- [azure/login@v1](https://github.com/Azure/login)
- [azure/docker-login@v1](https://github.com/Azure/docker-login)
- [アーティファクトとログの保存期間](https://docs.github.com/actions/administering-github-actions/usage-limits-billing-and-administration#artifact-and-log-retention-policy)
- [アーティファクトのREST API](https://docs.github.com/rest/actions?apiVersion=2022-11-28#artifacts)
- [ワークフローのステータスバッジを付ける](https://docs.github.com/actions/monitoring-and-troubleshooting-workflows/monitoring-workflows/adding-a-workflow-status-badge)
- [環境](https://docs.github.com/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment)

## フィードバックを送る {#provide-feedback}

原文の内容への意見や修正の提案は、[GitHubのIssueフォーム](https://github.com/githubpartners/microsoft-learn/issues/new/choose)から英語で送れます。このモジュールの原文はGitHubが管理していて、届いた内容はチームの担当者がトリアージ（仕分け）します。
