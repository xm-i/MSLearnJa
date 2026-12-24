---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHub Packagesを使うのに*向いていない*のは、どんなときですか。
    choices:
    - content: アプリの中のメソッドの間で、コードを共有したいとき
      isCorrect: true
      explanation: プロジェクトの中でコードを共有するのは、コードの構造やデザインパターンの役目です。
    - content: チームの開発者の間で、コンテナイメージを共有したいとき
      isCorrect: false
      explanation: GitHub Packagesなら、GitHubのリポジトリと同じ権限で、コンテナイメージを簡単に共有できます。
    - content: 小さなコードライブラリを、オープンソースとして公開したいとき
      isCorrect: false
      explanation: GitHub Packagesならライブラリを公開でき、公開リポジトリは無料です。
  - content: イメージをローカルの環境にプルするには、どんな認証情報が要りますか。
    choices:
    - content: GitHubのユーザー名とパーソナルアクセストークン
      isCorrect: true
      explanation: GitHub Packagesは、GitHubのアカウントで本人を確かめます。
    - content: Organizationの名前とAPIキー
      isCorrect: false
      explanation: パッケージをOrganizationの中だけで共有していても、サインインにはGitHubのアカウントを使います。
    - content: パッケージの名前とパッケージのキー
      isCorrect: false
      explanation: パッケージやコンテナイメージへのアクセスは、個々のパッケージではなくGitHubのアカウントに結び付いています。
  - content: ローカルの開発環境からGitHub Packagesの認証を受けるには、何を使いますか。
    choices:
    - content: APIキー
      isCorrect: false
      explanation: APIキーは、パッケージマネージャーの認証には使えません。
    - content: GitHubの認証情報（ユーザー名とパスワード）
      isCorrect: false
      explanation: GitHubのユーザー名とパスワードは、パッケージマネージャーの認証には使えません。
    - content: パーソナルアクセストークン
      isCorrect: true
      explanation: GitHubのユーザー名と、パーソナルアクセストークンを使います。
---

このモジュールで学んだことを確かめましょう。
