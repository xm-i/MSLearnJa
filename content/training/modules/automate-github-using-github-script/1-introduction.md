---
title: はじめに
description: GitHub Scriptを使って、GitHub ActionsからGitHubのAPIを使う方法を学びます。
original:
  title: Introduction
  updated: 2025-05-19
  license: CC-BY-4.0
translated: 2026-12-24
---

GitHub Scriptは、GitHub Actionsの中からGitHubのAPIを使えるようにするアクションです。[octokit/rest.js](https://octokit.github.io/rest.js/)でできることなら、何でもできます。

あなたは、活気のあるGitHubリポジトリを管理しているとします。使う人もコントリビューターも多く、みんなに気持ちよく参加してもらいたいと思っています。一方で、チームの計画や作業量の管理は、積み重なるとかなりの負担です。ありふれた作業は自動化に任せて、自分にしかできないことに集中したいところです。

GitHubのAPIを使えば、新しいIssueに自動で返信したり、新しいバグ報告のトリアージ（仕分け）を始めたりできます。それは知っていても、きちんと調べる時間が、これまで取れませんでした。ここで取り組んでみましょう。

このモジュールでは、GitHub Scriptを使って、GitHub ActionsのワークフローからGitHubのAPIを使う方法を学びます。

## 学ぶこと {#learning-objectives}

- ワークフローでGitHub Scriptを使う方法。
- Octokitで、Issueにコメントを付ける方法。
- Octokitで、Issueをプロジェクトボードに追加する方法。
- ワークフローの式を使って、ジョブを動かす条件を絞る方法。

## 前提条件 {#prerequisites}

- GitHubのアカウントがあること
- GitHubでファイルを探したり、編集したりできること
- GitHub Actionsを知っていること
- CI/CDを知っていること

先に[GitHub Actionsで開発作業を自動化する](/training/modules/github-actions-automate-tasks/)を終えておくことをおすすめします。
