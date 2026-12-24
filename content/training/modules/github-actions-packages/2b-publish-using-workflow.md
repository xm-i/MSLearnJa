---
title: GitHub PackagesとGitHub Container Registryに公開する
description: ワークフローでGitHub Packagesに公開する方法と、DockerイメージをGitHub Container Registryにプッシュする手順を学びます。
original:
  title: Publish to GitHub Packages and GitHub Container Registry
  updated: 2023-11-26
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、ワークフローでGitHub Packagesに公開する基本と、DockerイメージをビルドしてからGitHub Container Registryにプッシュするまでの手順（認証、タグ付け、プッシュ）を学びます。

## ワークフローでGitHub Packagesに公開する {#use-a-workflow-to-publish-to-github-packages}

GitHub Packagesでは、パッケージを安全に公開して使い、コードと一緒に置いておけます。チームの中だけで共有することも、オープンソースのコミュニティに公開することもできます。パッケージの作業は、GitHub Actionsで自動化できます。

次の例は、リポジトリに新しいリリースができるたびに動く、基本的なワークフローです。テストに通ると、パッケージをGitHub Packagesに公開します。

```yml
name: Node.js Package

on:
  release:
    types: [created]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 12
      - run: npm ci
      - run: npm test

  publish-gpr:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 12
          registry-url: https://npm.pkg.github.com/
      - run: npm ci
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{secrets.GITHUB_TOKEN}}
```

ワークフローファイルは、`.github/workflows`ディレクトリに置きます。リリースのたびにパッケージを公開するワークフローなら、`release-package.yml`のような名前にするのが一般的です。ファイルを開かなくても、何のためのものかが一緒に作業する人に伝わります。

新しいリリースができると、このワークフローは次のことをします。

1. `build`ジョブが、`npm ci`（ciはContinuous Integrationの略）で、`package-lock.json`のとおりに依存関係をインストールする。続けて、プロジェクトのテストを動かす。
1. `build`ジョブが成功すると、`publish-gpr`ジョブがパッケージを公開する。
1. 公開先は`registry-url: https://npm.pkg.github.com/`で、認証にはアクセストークンを使う。

> [!TRANSLATOR]
> `GITHUB_TOKEN`でパッケージを公開するには、書き込みの権限が要ります。[GitHub Docs](https://docs.github.com/en/actions/tutorials/publish-packages/publish-nodejs-packages)の例では、公開するジョブに`permissions:`を書き、`contents: read`と`packages: write`を付けています（2026年12月24日に確認）。

## GitHub Container RegistryでDockerイメージを管理する {#use-github-container-registry-to-host-and-manage-docker-container-images}

GitHub Packagesは、コンテナやKubernetesなどのクラウドネイティブの技術に対応していて、開発、リリース、デプロイ、本番の運用まで、アプリのライフサイクル全体を支えます。その1つが、コンテナイメージ専用のGitHub Container Registryです。OrganizationでもDockerイメージを置いて管理でき、個人のアカウントでも使えます。誰がパッケージを管理し、誰が使えるのかを、細かい権限で決められます。

GitHub Container Registryでは、次のことができます。

- コンテナイメージを、リポジトリではなく、Organizationやユーザーアカウントの下に置く。
- コンテナイメージごとに、細かい権限を設定する。
- 公開されたコンテナイメージを、サインインせずに使う。

イメージをビルドしたら、`ghcr.io`で認証してサインインし、最新のバージョンにタグを付けてプッシュします。コマンドは次のとおりです。

```bash
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

docker tag IMAGE_ID ghcr.io/OWNER/IMAGE_NAME:latest

docker push ghcr.io/OWNER/IMAGE_NAME:latest
```

> [!NOTE]
> GitHub Actionsのワークフローから認証するときは、GITHUB_TOKENを使えます。
>
> - パッケージレジストリなら、`PACKAGE-REGISTRY.pkg.github.com`
> - コンテナレジストリなら、`ghcr.io/OWNER/IMAGE-NAME`
