---
title: はじめに
description: GitHub Packagesの概要と、GitHub Actionsでパッケージのビルドと公開を自動化する方法を紹介します。
original:
  title: Introduction
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
---

パッケージレジストリを使うと、開発者はコードのライブラリを簡単に共有し、それぞれの開発マシンで使えます。npmやNuGetのような公開のレジストリを使ったことがある人も多いでしょう。非公開のパッケージの扱い方も、よく似ています。

GitHub Packagesを使うと、npm、NuGet、Maven、RubyGemsなどのコードライブラリやコンテナを、GitHubの中で直接共有できます。公開することも、特定の人だけに限ることもできます。サインインは、コードもパッケージも同じ安全なGitHubのログインで済みます。さらにGitHub Actionsを使えば、ライブラリやコンテナのパッケージ化と公開を、数分で自動化できます。

このモジュールでは、GitHub Actionsを使ってGitHub Packagesに公開する方法を学びます。

## 学ぶこと {#learning-objectives}

- パッケージリポジトリとは何か、どんなときに使うか。
- GitHub ActionsでCIのワークフローを用意し、GitHub Packagesに公開する方法。
- GitHub Packagesのレジストリに公開できるかを確かめる演習。
- GitHub Packagesの認証、インストール、管理の方法。

## 前提条件 {#prerequisites}

- GitHubのアカウントがあること
- GitHub Actionsの基本を知っていること
