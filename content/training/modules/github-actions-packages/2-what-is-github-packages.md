---
title: GitHub Packagesとは
description: GitHub Packagesの主な機能と、どんなときに使うかを学びます。
original:
  title: What is GitHub Packages?
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
---

GitHub Packagesは、パッケージを管理するサービスです。公開でも非公開でも、ソースコードのすぐ隣にパッケージを置けます。

> [!NOTE]
> GitHubが初めてなら、[GitHubの入門](/training/modules/introduction-to-github/)モジュールを見てください。

## パッケージレジストリとして使う {#github-packages-is-a-package-registry}

GitHub Packagesを使うと、プロジェクトの依存関係を、Organizationの中や一般の人と共有できます。

パッケージに依存するプロジェクトでは、そのパッケージを信頼でき、コードを理解でき、作ったコミュニティとつながれることが大切です。会社の中なら、使ってよいと承認されたものを、すぐに見つけられることも欠かせません。

GitHub Packagesなら、使い慣れたGitHubの画面で、GitHub全体の公開パッケージも、Organizationやリポジトリの中の非公開パッケージも探せます。

## いつものパッケージマネージャーで使う {#a-standard-package-manager}

GitHub Packagesは、よく使われるパッケージ管理のクライアントに対応しているので、好きなツールで公開できます。複雑なリポジトリなら、種類の違うパッケージをいくつも公開することもあるでしょう。WebhookやGitHub Actionsを使えば、公開の流れも、公開したあとの流れも自由に組み立てられます。

オープンソースのパッケージにも向いています。オープンソースのプロジェクトの多くは、コードをGitHubに置いています。まずプレリリース版を公開してコミュニティで試してもらい、そのあと、特定のバージョンを好きな公開レジストリに簡単に昇格させる（promote）という進め方ができます。

:::image type="content" source="media/2-github-packages-npm-package.png" alt-text="GitHubにあるnpmパッケージのページ。説明と、インストールの方法が載っている。":::

原文が書かれた時点で、次のパッケージマネージャーに対応しています。

- npm（Node.js）
- NuGet（.NET）
- RubyGems（Ruby）
- MavenとGradle（Java）

## コンテナレジストリとしても使う {#github-packages-is-also-a-container-registry}

コンテナも、コードを配布する方法の1つです。アプリを丸ごと配布するのにも、コマンドラインのツールを配布するのにも使われます。GitHub Packagesでは、コンテナイメージの公開と配布もできます。公開でも非公開でも、一度置いたイメージは、どこからでも使えます。たとえば、次のような場所です。

- ローカルの開発環境
- [GitHub Codespaces](https://github.com/features/codespaces)の開発環境の、ベースイメージ
- [GitHub Actions](https://docs.github.com/en/free-pro-team@latest/actions/learn-github-actions/finding-and-customizing-actions#referencing-a-container-on-docker-hub)を使ったCI/CDのワークフローの、1つのステップ
- サーバーやクラウドサービス

:::image type="content" source="media/2-github-packages-docker-image.png" alt-text="GitHubのコンテナイメージのページ。バージョンの一覧、統計、インストールの方法が載っている。":::

## GitHub Releasesとの違い {#compare-github-packages-to-github-releases}

GitHub Packagesは、ライブラリのリリースを、標準的なパッケージフィードやコンテナレジストリに公開するためのものです。パッケージ管理のクライアントの機能を、そのまま活かせます。パッケージを作ったリポジトリや、使ったコードのバージョンにもたどれます。

[GitHub Releases](https://docs.github.com/en/github/administering-a-repository/releasing-projects-on-github)は、ソフトウェアをひとまとめにして、リリースノートやバイナリへのリンクと一緒に出すためのものです。専用のURLから直接ダウンロードでき、どのコミットから作られたのかも分かります。ダウンロードできる形式は、tarballとZIPだけです。

## 1つのアカウントで認証と権限をまとめる {#unified-identity-and-permissions}

GitHubにソースコードを置き、フロントエンドにはJavaScriptとnpmを、バックエンドにはJavaを使っているとします。このままだと、Git、npm、Mavenのリポジトリごとに、少なくとも3つの認証情報と権限を管理しなければなりません。

GitHub Packagesを使えば、ソースコードのリポジトリも、非公開のnpmレジストリも、MavenやGradleの非公開レジストリも、1つの認証情報で済みます。GitHubで公開したパッケージは、リポジトリの公開範囲と権限を引き継ぎます。新しいメンバーがパッケージとコードを読めるようにしたいときは、リポジトリの読み取り権限を付けるだけです。

> [!TRANSLATOR]
> 権限の付き方は、レジストリによって違います。MavenとGradleのパッケージは、リポジトリの権限をそのまま引き継ぎます。コンテナ、npm、NuGet、RubyGemsは、パッケージごとに細かい権限を設定できます（[GitHub Docs](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages)で2026年12月24日に確認）。

## GitHubからビルドして公開する {#build-and-publish-packages-from-github}

[GitHub Actions](https://github.com/features/actions)を使うと、ソフトウェア開発の流れを自動化でき、コードのビルド、テスト、デプロイをGitHubの中で行えます。

> [!TIP]
> GitHub Actionsについて詳しくは、*[GitHub ActionsでCIのワークフローを組み立てる](/training/modules/github-actions-ci/)*を見てください。

GitHub ActionsとGitHub Packagesを組み合わせると、リポジトリにコードをプッシュするだけで、ビルド、テスト、GitHub Packagesへの公開まで進むワークフローを作れます。

次のユニットでは、ワークフローを使って、GitHub PackagesとGitHub Container Registryに公開する方法を学びます。
