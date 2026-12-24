---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2024-11-15
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: ワークフローからアーティファクトを保存するには、どのアクションを使いますか。
    choices:
    - content: '`actions/upload-artifact`'
      isCorrect: true
      explanation: アーティファクトを保存するアクションです。
    - content: '`actions/checkout@v3`'
      isCorrect: false
      explanation: リポジトリのコードを仮想マシンにコピーするアクションです。アーティファクトの保存には`actions/upload-artifact`を使います。
    - content: '`actions/download-artifact`'
      isCorrect: false
      explanation: 保存したアーティファクトをダウンロードするアクションです。保存には`actions/upload-artifact`を使います。
  - content: GitHub Actionsのワークフローの使い方として、*できない*ものはどれですか。
    choices:
    - content: プッシュのたびに、テストを自動で動かす
      isCorrect: false
      explanation: できます。できないのは、*シークレットのアップロード*です。ワークフローファイルに、シークレットをそのまま書くことになってしまいます。
    - content: レビューを始める
      isCorrect: false
      explanation: できます。できないのは、*シークレットのアップロード*です。ワークフローファイルに、シークレットをそのまま書くことになってしまいます。
    - content: 初めて参加した人を歓迎するなど、くり返しの作業を自動化する
      isCorrect: false
      explanation: できます。できないのは、*シークレットのアップロード*です。ワークフローファイルに、シークレットをそのまま書くことになってしまいます。
    - content: GitHub Secretsに新しいシークレットをアップロードする
      isCorrect: true
      explanation: シークレットのアップロードに、ワークフローを使ってはいけません。ワークフローファイルに、シークレットをそのまま書くことになってしまいます。
  - content: GitHub Actionsが用意した仮想マシンから、リポジトリのコードを使えるようにするアクションはどれですか。
    choices:
    - content: '`actions/upload-artifact`'
      isCorrect: false
      explanation: アーティファクトを保存するアクションです。
    - content: '`actions/checkout`'
      isCorrect: true
      explanation: GitHub Actionsの仮想マシンから、リポジトリのコードを使えるようにするアクションです。
    - content: '`npm install`'
      isCorrect: false
      explanation: パッケージと依存関係をインストールするコマンドです。
    - content: '`actions/setup-node`'
      isCorrect: false
      explanation: 決めたバージョンのNode.jsを用意するアクションです。
  - content: '次のマトリックスでは、いくつのビルドが動きますか。`os: [ubuntu-latest, windows-latest] node-version: [14.x, 16.x, 18.x]`'
    choices:
    - content: 6つ
      isCorrect: true
      explanation: OSが2つ、Node.jsのバージョンが3つあり、すべての組み合わせで6つのビルドが動きます。
    - content: 3つ
      isCorrect: false
      explanation: OSが2つ、Node.jsのバージョンが3つあり、すべての組み合わせで6つのビルドが動きます。
    - content: 5つ
      isCorrect: false
      explanation: OSが2つ、Node.jsのバージョンが3つあり、すべての組み合わせで6つのビルドが動きます。
  - content: ワークフローのジョブの間で、データを渡すにはどうしますか。
    choices:
    - content: '`needs`キーワードを使う'
      isCorrect: false
      explanation: '`needs`は、ジョブを動かす順番を決めるものです。データは渡せません。'
    - content: '`outputs`キーワードを使う'
      isCorrect: true
      explanation: '`outputs`を使うと、ジョブの間でデータを渡せます。'
    - content: '`env`キーワードを使う'
      isCorrect: false
      explanation: '`env`は、ジョブの環境変数を設定するものです。ジョブの間ではデータを渡せません。'
    - content: '`secrets`キーワードを使う'
      isCorrect: false
      explanation: '`secrets`は、ジョブの中でシークレットを読むためのものです。ジョブの間ではデータを渡せません。'
---

それぞれの問題で、いちばん合う答えを選んでください。
