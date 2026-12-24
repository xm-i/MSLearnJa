---
title: 確認問題
description: ここまでに学んだことを確かめます。
original:
  title: Knowledge check
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHub Actionsで動かすステップは、どのファイルに書きますか。
    choices:
    - content: workflow.yml（YAMLファイル）
      isCorrect: true
      explanation: '`.github/workflows`ディレクトリにあるworkflow.ymlに、ステップを書きます。'
    - content: Dockerfile
      isCorrect: false
      explanation: Dockerfileに書くのはコンテナの作り方で、CIのステップではありません。
    - content: package.json
      isCorrect: false
      explanation: package.jsonはNode.jsのプロジェクトで広く使われますが、GitHub Actionsの定義には使いません。
  - content: DockerイメージをGitHub Container Registryに、最新のバージョンとして公開するには、どのコマンドを使いますか。
    choices:
    - content: '`docker push ghcr.io/OWNER/IMAGE_NAME`'
      isCorrect: false
      explanation: イメージはプッシュされますが、最新のバージョンとは限りません。
    - content: '`docker push ghcr.io/OWNER/IMAGE_NAME:latest`'
      isCorrect: true
      explanation: 最新のDockerイメージをプッシュする、正しいコマンドです。
    - content: '`docker push latest ghcr.io/OWNER/IMAGE_NAME`'
      isCorrect: false
      explanation: 構文が間違っています。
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
---

ここまでに学んだことを確かめましょう。
