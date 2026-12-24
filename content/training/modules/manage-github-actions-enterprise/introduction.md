---
title: はじめに
description: EnterpriseでどんなGitHub Actionsの機能を使えるかを知り、使い方を学びます。
original:
  title: Introduction
  updated: 2026-11-13
  license: CC-BY-4.0
translated: 2026-12-24
---

:::image type="content" source="media/github-enterprise-logo.png" alt-text="このモジュールのGitHub Enterpriseのロゴのイラスト。":::

GitHub Actionsは、多くの組織で、急速にDevOpsの中心になりつつあります。開発者は、ソフトウェア開発のワークフローを、GitHubのリポジトリの中で自動化し、調整し、実行できます。

あなたの会社はすでにGitHub Actionsを使っていて、事業の拡大に合わせて、GitHubをGitHub Enterprise CloudかEnterprise Serverに切り替えることにしたとします。GitHub Enterpriseの機能を十分に活かせるように、開発チームが今GitHub Actionsをどう使っているかを調べてほしいと、CIOから頼まれました。今あるアクションとワークフローの使い方を、もっとよくする計画も立てなければなりません。そのためにはまず、EnterpriseでGitHub Actionsの何を使えるのかを、きちんと知っておく必要があります。

このモジュールでは、Enterpriseで使えるGitHub Actionsの機能を知り、目的に合わせて使えるようになります。全体は、*アクションとワークフロー*、*ランナー*、*暗号化されたシークレット*の3つの部分に分かれています。

## 学ぶこと {#learning-objectives}

- EnterpriseとOrganizationのそれぞれで、アクションとワークフローの管理に使えるツール。
- GitHub Enterprise Cloudで、ワークフローのロックファイルを使ってアクションの依存関係を固定し、更新を確かめ、必須にしていく計画の立て方。
- 自分のEnterpriseに合ったランナーの選び方。
- セルフホステッドランナーの設定の種類と、目的に合わせた調整の仕方。
- 暗号化されたシークレットとは何か、アクションとワークフローでどう使うか。

## 前提条件 {#prerequisites}

- GitHub Enterprise CloudかEnterprise Serverのアカウントがあること
- GitHub Actionsとワークフローを実際に使ったことがあること
