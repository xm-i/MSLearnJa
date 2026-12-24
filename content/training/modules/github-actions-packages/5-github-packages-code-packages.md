---
title: コードのパッケージをGitHub Packagesで使う
description: コードのライブラリをGitHub Packagesに置いて使う方法を紹介します。
original:
  title: GitHub Packages for code packages
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
---

前のユニットでは、GitHub Actionsでコンテナイメージをビルドして公開する方法を見ました。

このユニットでは、そのほかのパッケージを取り上げます。GitHub Packagesは、プロジェクトで今使っているツールのままで使えます。npmのパッケージならnpm、NuGetのパッケージならnuget.exeかdotnet CLI、という具合です。

## 認証する {#authenticate-to-github-packages}

パッケージマネージャーでの認証の仕方は、使っているエコシステムによって違います。どれを使うときも、次の3つが要ります。

- GitHubのユーザー名
- パーソナルアクセストークン（PAT）
- エコシステムごとの、GitHub Packagesのエンドポイント

### パーソナルアクセストークンを作る {#generate-a-personal-access-token}

パッケージのインストール、公開、削除には、アクセストークンが要ります。パッケージマネージャーから使うときは、パーソナルアクセストークン（PAT）を作ります。PATは、[プロフィールの設定](https://docs.github.com/en/free-pro-team@latest/github/authenticating-to-github/creating-a-personal-access-token)から作れます。

> [!WARNING]
> トークンはパスワードと同じように扱い、人に見せないでください。

> [!TRANSLATOR]
> パーソナルアクセストークンには「classic」と「fine-grained」の2種類があります。GitHub Packagesで使えるのはclassicだけです（[GitHub Docs](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages)で2026年12月24日に確認）。

### GitHub Packagesにサインインする {#log-in-into-github-packages}

GitHub Packagesにパッケージを公開したり、そこからインストールしたりする前に、パッケージマネージャーで認証します。エンドポイントは`https://PACKAGE_TYPE.pkg.github.com/OWNER/REPOSITORY`のような形で、`PACKAGE_TYPE`にはパッケージの種類が入ります。

エコシステムごとの認証コマンドは、次のとおりです。

| エコシステム | GitHub Packagesの認証コマンド |
| --- | --- |
| NuGet | `dotnet nuget add source https://nuget.pkg.github.com/OWNER/index.json -n github -u OWNER -p [Your PAT Token]` |
| npm | `npm login --registry=https://npm.pkg.github.com` |
| RubyGems | `echo ":github: Bearer GH_TOKEN" >> ~/.gem/credentials` |
| Maven、Gradle | プッシュするときに直接認証できる |

それぞれの環境での使い方について詳しくは、[ドキュメント](https://docs.github.com/en/free-pro-team@latest/packages/using-github-packages-with-your-projects-ecosystem)を見てください。

### パッケージをインストールする {#install-a-package}

認証が済めば、公開されているパッケージをプロジェクトで簡単に使えます。パッケージのページに、環境に合わせたコマンドが載っています。

:::image type="content" source="media/5-github-packages-install.png" alt-text="パッケージのページ。プロジェクトにインストールするためのコマンドが表示されている。":::

### パッケージを管理する {#manage-packages}

GitHub Packagesには、パッケージのライフサイクルや作業の流れを管理する方法がいくつかあります。

1つは、GitHubのAPIとGraphQL APIです。ほかのサービスと連携する、高度な使い方ができます。たとえばGitHubのWebhookを使うと、新しいパッケージが公開されたときにコードを動かせます。オープンソースのプロジェクトのメンテナーなら、公開に合わせて、ツイートやブログ記事を自動で出すこともできるでしょう。

もう1つは、GitHub Actionsです。[delete-package-versions](https://github.com/marketplace/actions/delete-package-versions)アクションを使うと、新しいバージョンを公開するときに、いちばん古いバージョンを自動で削除できます。
