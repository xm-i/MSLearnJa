---
title: GitHub ActionsでAzureにデプロイする
description: CDのワークフローの起動、条件、シークレット、Azureへのデプロイと、リソースの作成と削除を学びます。
original:
  title: How do I use GitHub Actions to deploy to Azure?
  updated: 2025-01-22
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、GitHub Actionsを使って、コンテナのWebアプリをAzure Web Appsにデプロイします。ワークフローを起動する方法、ワークフローに条件を付ける方法、Azureのリソースを作成、削除する方法を順に見ていきます。

## CDのワークフローを起動する {#options-for-triggering-a-cd-workflow}

CDのワークフローの始め方は、いくつかあります。前のCIのモジュールでは、GitHubのリポジトリへのプッシュでワークフローを起動しました。CDでは、別のイベントでデプロイを始めたいこともあります。

1つは、*ChatOps*で起動する方法です。ChatOpsとは、チャットアプリ、チャットボット、リアルタイムのコミュニケーションツールを使って作業を進めるやり方です。たとえば、プルリクエストに決まったコメントを書くとボットが動き出し、統計をコメントで返したり、ワークフローを動かしたりします。

もう1つは、このあとの例で使う、プルリクエストのラベルで起動する方法です。ラベルごとに、違うワークフローを始められます。たとえば*stage*ラベルを付けるとステージング環境へのデプロイが始まり、*spin up environment*ラベルを付けると、デプロイ先のAzureのリソースを作るワークフローが動く、というように使います。ラベルで起動するには、次のように書きます。

```yml
on:
  pull_request:
    types: [labeled]
```

## 条件を付けてジョブを動かす {#control-execution-with-a-job-conditional}

特定の条件のときだけワークフローを動かしたいことは、よくあります。

そのために使うのが`if`です。`if`には、実行するときに評価される[式](https://docs.github.com/actions/learn-github-actions/expressions)を書きます。たとえば、プルリクエストに*stage*ラベルが付いたときだけ動かすには、次のように書きます。

```yml
if: contains(github.event.pull_request.labels.*.name, 'stage')
```

## 認証情報をGitHub Secretsに保存する {#store-credentials-with-github-secrets}

人に見られてはいけない情報を、ワークフローファイルに書いてはいけません。ワークフローに必要なそうした情報は、GitHub Secretsに安全に保存できます。

たとえば、Azureのリソースにデプロイするには、アクションがそのリソースにアクセスする権限を持っていなければなりません。だからといって、Azureの認証情報を、誰でも読めるワークフローファイルに書くわけにはいきません。代わりに、GitHub Secretsに保存します。

保存するには、GitHubの画面でシークレットを作ります。

:::image type="content" source="media/2-secrets.png" alt-text="GitHubの画面で、新しいシークレットを作っているところ。":::

ワークフローの中では、情報が要るところに、作ったシークレットの名前を書きます。次の例では、GitHub Secretsに保存したAzureの認証情報を、Azureの`login`アクションの`creds:`に渡しています。

```yml
steps:
      - name: "Login via Azure CLI"
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
```

## GitHub ActionsでAzureにデプロイする {#deploy-to-microsoft-azure-using-github-actions}

[GitHub Marketplace](https://github.com/marketplace?type=actions&query=azure)には、Azureの作業を自動化するアクションがいくつもあります。

:::image type="content" source="media/2-marketplace-azure.png" alt-text="GitHub MarketplaceでAzureを検索した結果の画面。":::

アクションは、リポジトリのワークフローエディターからも探せます。サイドバーで、名前で検索したり、おすすめのアクションやカテゴリを見たりできます。

1. リポジトリで、編集したいワークフローファイルを開きます。
1. ファイルの右上にある**Edit**アイコンを選びます。
1. エディターの右側にあるGitHub Marketplaceのサイドバーで、アクションを探します。

コンテナのWebアプリをAzure Web Appsにデプロイするとしましょう。GitHub Marketplaceで検索すると、次のアクションが見つかります。

- [azure/webapps-deploy@v1](https://github.com/Azure/webapps-deploy)
- [azure/login@v1](https://github.com/Azure/login)（先ほど出てきたもの）
- [azure/docker-login@v1](https://github.com/Azure/docker-login)

これらを`Deploy-to-Azure`ジョブに入れると、次のようになります。

```yml
  Deploy-to-Azure:
    runs-on: ubuntu-latest
    needs: Build-Docker-Image
    name: Deploy app container to Azure
    steps:
      - name: "Login via Azure CLI"
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}

      - uses: azure/docker-login@v1
        with:
          login-server: ${{env.IMAGE_REGISTRY_URL}}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Deploy web app container
        uses: azure/webapps-deploy@v1
        with:
          app-name: ${{env.AZURE_WEBAPP_NAME}}
          images: ${{env.IMAGE_REGISTRY_URL}}/${{ github.repository }}/${{env.DOCKER_IMAGE_NAME}}:${{ github.sha }}

      - name: Azure logout
        run: |
          az logout
```

このジョブは、前の`Build-Docker-Image`ジョブに依存しています。デプロイするアーティファクトを、前のジョブが作るからです。

[azure/login@v1](https://github.com/Azure/login)は、デプロイ先のAzureのリソースにアクセスするため、Azureのアカウントにサインインします。そのための認証情報には、GitHub Secretsに保存したものを使います。

[azure/docker-login@v1](https://github.com/Azure/docker-login)も同じです。コンテナイメージをデプロイするので、非公開のコンテナレジストリにサインインします。

[azure/webapps-deploy@v1](https://github.com/Azure/webapps-deploy)が、実際にデプロイします。前の2つのアクションが済んでいることが前提です。

> [!TRANSLATOR]
> 今は、Azureの認証情報をGitHubに長く保存しておく代わりに、OpenID Connect（OIDC）でサインインする方法もあります。詳しくは、[GitHub Docs](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-azure)を見てください（2026年12月24日に確認）。

## Azureのリソースを作成、削除する {#create-and-delete-azure-resources-by-using-github-actions}

CDは自動で進むものなので、デプロイ先の環境を作るのも撤去するのも、Infrastructure as Codeで行うことに決めました。GitHub ActionsならAzureでの作業も自動化でき、ワークフローに組み込めます。

> [!NOTE]
> 使わなくなったリソースは、すぐに撤去しましょう。余計な料金がかからずに済みます。

たとえば、ジョブが2つある新しいワークフローを作ります。1つはリソースを作るジョブ、もう1つは削除するジョブです。条件を付けて、必要なほうだけを動かします。次の例では、プルリクエストのラベルを調べ、*spin up environment*なら`set-up-azure-resources`ジョブを、*destroy environment*なら`destroy-azure-resources`ジョブを動かします。

```yml
jobs:
  set-up-azure-resources:
    runs-on: ubuntu-latest

    if: contains(github.event.pull_request.labels.*.name, 'spin up environment')

    ...

  destroy-azure-resources:
    runs-on: ubuntu-latest

    if: contains(github.event.pull_request.labels.*.name, 'destroy environment')

    ...
```

どちらのジョブも、Azure CLIでリソースを作成、削除します。Azure CLIについて詳しくは、[Azure CLIの概要](/cli/azure/what-is-azure-cli)を見てください。

`set-up-azure-resources`ジョブのステップは、たとえば次のようになります。

```yml
steps:
  - name: Checkout repository
    uses: actions/checkout@v2

  - name: Azure login
    uses: azure/login@v1
    with:
      creds: ${{ secrets.AZURE_CREDENTIALS }}

  - name: Create Azure resource group
    if: success()
    run: |
      az group create --location ${{env.AZURE_LOCATION}} --name ${{env.AZURE_RESOURCE_GROUP}} --subscription ${{secrets.AZURE_SUBSCRIPTION_ID}}
  - name: Create Azure app service plan
    if: success()
    run: |
      az appservice plan create --resource-group ${{env.AZURE_RESOURCE_GROUP}} --name ${{env.AZURE_APP_PLAN}} --is-linux --sku F1 --subscription ${{secrets.AZURE_SUBSCRIPTION_ID}}
  - name: Create webapp resource
    if: success()
    run: |
      az webapp create --resource-group ${{ env.AZURE_RESOURCE_GROUP }} --plan ${{ env.AZURE_APP_PLAN }} --name ${{ env.AZURE_WEBAPP_NAME }}  --deployment-container-image-name nginx --subscription ${{secrets.AZURE_SUBSCRIPTION_ID}}
  - name: Configure webapp to use GitHub Packages
    if: success()
    run: |
      az webapp config container set --docker-custom-image-name nginx --docker-registry-server-password ${{secrets.GITHUB_TOKEN}} --docker-registry-server-url https://docker.pkg.github.com --docker-registry-server-user ${{github.actor}} --name ${{ env.AZURE_WEBAPP_NAME }} --resource-group ${{ env.AZURE_RESOURCE_GROUP }} --subscription ${{secrets.AZURE_SUBSCRIPTION_ID}}

```

リポジトリのチェックアウトとAzureへのサインインには、アクションを使っています。そのあとは、Azure CLIで必要なリソースを作り、コンテナをデプロイしています。

> [!TRANSLATOR]
> 例にある`docker.pkg.github.com`は、GitHub Packagesの以前のDockerレジストリです。今のコンテナレジストリは`ghcr.io`です（[GitHub Docs](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)で2026年12月24日に確認）。
