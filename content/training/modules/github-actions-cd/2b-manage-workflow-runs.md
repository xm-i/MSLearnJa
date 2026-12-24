---
title: アーティファクトの削除、ステータスバッジ、環境の保護
description: アーティファクトの削除と保存期間、ステータスバッジ、環境の保護ルールを学びます。
original:
  title: Remove artifacts, create status badges, and configure environment protections
  updated: 2025-01-22
  license: CC-BY-4.0
translated: 2026-12-24
---

このユニットでは、まず、ワークフローのアーティファクトをGitHubから削除する方法と、保存期間を変える方法を学びます。次に、ワークフローのステータスバッジを作って、`README.md`に貼ります。最後に、環境を守る大事な保護ルールと、その設定方法を見ていきます。

## アーティファクトを削除する {#remove-workflow-artifacts-from-github}

GitHubは、ビルドのログとアップロードされたアーティファクトを、何も設定しなければ90日間保存したあとで削除します。この期間は、リポジトリの種類や、使っているGitHubの製品ごとの上限に応じて変えられます。上限と保存期間について詳しくは、[使用量の上限、請求、管理](https://docs.github.com/actions/administering-github-actions/usage-limits-billing-and-administration)を見てください。

では、GitHubのアーティファクトとパッケージの保存容量が、Organizationの上限に届きそうなときはどうすればよいでしょうか。上限を増やさず、ワークフローも止めたくないなら、古いアーティファクトを期限の前に削除して、容量を空けます。方法は2つあり、どちらもリポジトリの書き込み権限が要ります。

> [!WARNING]
> アーティファクトは、一度削除すると元に戻せません。

### 手動で削除する {#manually-delete-artifacts-from-your-repository}

**Actions**タブを開き、左のサイドバーでワークフローを選んで、見たい実行を選びます。

:::image type="content" source="media/select-workflow-run.png" alt-text="GitHubのワークフローの実行の画面。":::

**Artifacts**の下で、要らないアーティファクトを削除します。

:::image type="content" source="media/delete-artifact.png" alt-text="アーティファクトの横にある、削除用のごみ箱アイコン。":::

もう1つの方法は、アーティファクトのREST APIです。削除のほか、ダウンロードや情報の取得もできます。

### 保存期間を変える {#change-the-default-retention-period}

アーティファクトとログの保存期間は、リポジトリ、Organization、Enterpriseアカウントで変えられます。変えたあとの期間が適用されるのは、新しいアーティファクトとログだけです。すでにあるものには適用されません。設定の手順は、リポジトリ、Organization、Enterpriseで少しずつ違います。詳しいページへのリンクは、このモジュールのまとめに載せています。

全体の設定とは別に、ワークフローファイルの中で、アーティファクトごとの保存期間も決められます。このアーティファクトだけは期間を変えたい、というときに便利です。`upload-artifact`アクションのステップに、`retention-days`を書きます。

次の例では、アーティファクトをデフォルトの90日ではなく10日間保存します。

```yml
- name: 'Upload Artifact'
  uses: actions/upload-artifact@v2
  with:
    name: my-artifact
    path: my_file.txt
    retention-days: 10
```

## ステータスバッジを付ける {#add-a-workflow-status-badge-to-your-repository}

ワークフローが成功したかどうかを、**Actions**タブを開かずに知りたいことがあります。リポジトリの`README.md`にステータスバッジを付けておけば、成功しているか失敗しているかがすぐに分かります。`README.md`に付けることが多いのですが、どのWebページにも付けられます。普段はデフォルトブランチの状態が表示されます。`branch`と`event`のパラメーターを使えば、ほかのブランチの状態も表示できます。

バッジを表示するには、ファイルに次のように書きます。

```markdown
![example branch parameter.](https://github.com/mona/special-octo-eureka/actions/workflows/grading.yml/badge.svg?branch=my-workflow)
```

URLの最後に、`branch`パラメーターとブランチの名前を付けています。こうすると、デフォルトブランチの代わりに、そのブランチの状態が表示されます。`README.md`の中で、ブランチ、イベント、サービス、環境などごとに、ワークフローの状態を表のように並べることもできます。

:::image type="content" source="media/my-workflow-status-badge.png" alt-text="my-workflowブランチの状態を示す、ワークフローのステータスバッジ。":::

GitHubの画面でも作れます。**Actions**タブでワークフローを選び、**Create status badge**を選ぶと、`branch`と`event`のパラメーターを指定して、貼り付け用のMarkdownを作れます。

:::image type="content" source="media/create-status-badge.png" alt-text="ワークフローの画面にある、Create status badgeの項目。":::

## 環境に保護ルールを付ける {#add-workflow-environment-protections}

セキュリティは大切なので、ワークフローで使う環境に、保護ルールとシークレットを設定しておきましょう。設定すると、環境の保護ルールをすべて満たすまで、ジョブは始まらず、環境のシークレットも読めません。今のところ、保護ルールと環境のシークレットは、公開リポジトリだけに適用されます。

公開リポジトリのワークフローで使える保護ルールは2つあり、*必須のレビュアー*（required reviewers）と*待機タイマー*（wait timer）です。

- **必須のレビュアー**: 環境を指定したジョブを、特定の人やチームが承認するまで止めておきます。
- **待機タイマー**: ジョブが起動したあと、決めた時間だけ待たせます。

> [!TRANSLATOR]
> 今の[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)では、この2つに加えて、デプロイできるブランチとタグの制限と、カスタムデプロイ保護ルールがあります。非公開リポジトリで使えるかどうかは、ルールとプランによって違います。たとえば環境のシークレットは、GitHub Pro、GitHub Team、GitHub Enterpriseなら非公開リポジトリでも使えます（2026年12月24日に確認）。

たとえば、本番環境へのデプロイの前に、開発チームの承認が要るワークフローを作るとします。手順は次のとおりです。

1. リポジトリに、本番用の環境を作る。
2. 環境に必須のレビュアーを設定し、その開発チームの承認を求める。
3. ワークフローのジョブで、本番用の環境を指定する。

環境は、リポジトリの**Settings**タブにある**Environments**で作って設定します。
