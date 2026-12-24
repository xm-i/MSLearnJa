---
title: アクションのアクセスと使い方を管理する
description: Enterpriseの中で使えるアクションを決める方法を学びます。許可するアクションのポリシー、社内のアクション、Marketplaceやサードパーティのアクションの扱い方を取り上げます。
original:
  title: Control access and usage of actions in your enterprise
  updated: 2025-04-15
  license: CC-BY-4.0
translated: 2026-12-24
---

## Enterpriseの中でのアクセスを管理する {#control-access-to-actions-within-the-enterprise}

GitHub Actionsのアクセス管理では、次のことを決めます。

- アクションを使ったワークフローを、誰が動かせるか。
- Organizationの中で、どのアクションを使えるか。
- セルフホステッドランナーで、ワークフローをどう安全に動かすか。
- 共有のアクションを、誰が変更、更新できるか。

Enterpriseの管理者は、開発者が自由に動けることと、自動化のセキュリティやガバナンスを守ることの、バランスを取らなければなりません。

### Organization全体のポリシー {#organization-wide-policies-for-controlling-actions}

GitHub Enterpriseの管理者は、Organizationのすべてのリポジトリで、アクションをどう使うかを決めるポリシーを設定できます。サードパーティのアクションの制限、セキュリティ対策の徹底、自動化のやり方の統一に役立ちます。

## リポジトリごとの権限 {#repository-level-permissions-for-actions}

Organizationの設定は全体に効きますが、誰がワークフローを動かし、アクションを変更できるかは、リポジトリごとの権限で細かく決められます。

## リポジトリごとのワークフローの権限を管理する {#managing-repository-level-workflow-permissions}

ワークフローを誰が作成、編集、実行できるかは、リポジトリごとに決められます。

| **権限** | **できること** |
| --- | --- |
| **Read** | ワークフローを見る。起動や編集はできない |
| **Write** | ワークフローを編集する。新しく作ることはできない |
| **Admin** | ワークフローの作成、編集、権限の管理 |

GitHubのワークフローの権限は、デフォルトでは「Read and Write」になっています。許可していない変更を防ぐため、はっきりした理由がなければ「Read」に制限しておきましょう。

> [!TRANSLATOR]
> 上の2点は、今のGitHub Docsと違います。Write権限があれば、ワークフローの作成、編集、実行、再実行、キャンセルができます（[リポジトリのロールの説明](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)）。また、新しいOrganizationの`GITHUB_TOKEN`は、デフォルトで読み取りだけです（[Organizationの設定の説明](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization)）。どちらも2026年12月24日に確認しました。

### Organizationのアクションを変更できる人を絞る {#restricting-who-can-modify-organization-owned-actions}

再利用できるアクションを専用のリポジトリに置いているなら、許可した人だけが触れるようにします。

- ブランチ保護ルールを使って、許可していない変更を防ぐ。
- アクションの更新には、プルリクエストの承認を必須にする。
- GitHubのチームとロールベースのアクセス制御（RBAC）で、書き込みできる人を絞る。

自動化の中心になるアクションの変更が、デプロイの前に必ずレビューされるようになります。

### 外部のアクションを制限する {#restricting-access-to-external-actions}

GitHub Actionsではサードパーティのアクションも使えますが、きちんと調べずに使うとセキュリティのリスクになります。どの外部アクションを使えるかを、組織で管理しましょう。

### 外部のアクションのリスク {#risks-of-using-external-actions}

- **悪意のあるコードの実行**: 信頼できない外部のアクションが、脆弱性を持ち込むことがある。
- **依存関係の改ざん**: サードパーティのアクションから、サプライチェーン攻撃を受けることがある。
- **シークレットの漏えい**: 外部のアクションが、うっかりシークレットをログに出してしまうことがある。

### 外部のアクションの制限を設定する {#configuring-external-action-restrictions}

管理者は、**Organization Settings → Actions → Policies**で、外部のアクションを許可したりブロックしたりできます。

選択肢は次のとおりです。

1. **GitHubが確認したアクションだけを許可する**（セキュリティのためにおすすめ）。
2. 許可リストで、**特定の外部アクションだけを許可する**。
3. **外部のアクションをすべてブロックする**（いちばん厳しい方法）。

例: **確認済みの外部アクションだけを許可する**

- **Organization Settings → Actions → Policies**を開く。
- **「Allowed actions and reusable workflows」**の下で、次を選ぶ。
    - **Allow only actions created by GitHub**（GitHubが作ったアクションだけを許可する）
    - **Manually approve any third-party actions before use**（サードパーティのアクションは、使う前に手動で承認する）
- 設定を保存する。

### 外部のアクションの許可リストを作る {#implementing-an-allowlist-for-external-actions}

特定のサードパーティのアクションが必要なら、信頼できるリポジトリを指定して、許可リストを作れます。

例: GitHub公式の`checkout`アクションだけを許可する

```yaml
- name: Checkout Repository
  uses: actions/checkout@v4
```

許可リストは、**Organization Settings → Actions → Policies**で設定します。

### セルフホステッドランナーを守る {#securing-self-hosted-runners}

セルフホステッドランナーでGitHub Actionsを動かすなら、セキュリティ対策を追加しなければなりません。

### セルフホステッドランナーのリスク {#risks-of-self-hosted-runners}

| **リスク** | **内容** | **対策** |
| --- | --- | --- |
| **不正アクセス** | 攻撃者がランナーを乗っ取り、悪意のあるアクションを実行するおそれがある | **IP許可リスト**でアクセスを絞る |
| **シークレットの漏えい** | 侵入されたランナーに、大事な認証情報が漏れるおそれがある | シークレットは環境変数ではなく、**GitHub Secrets**に保存する |
| **ランナーへの侵入** | ランナーが切り離されていないと、別のチームのワークフローが影響し合うおそれがある | ジョブのたびに初期化される、**エフェメラルランナー**（ephemeral runner、使い捨てのランナー）を使う |

### セルフホステッドランナーを使える範囲を絞る {#restricting-access-to-self-hosted-runners}

1. **Organization Settings → Actions → Runners**を開く。
2. **ランナーグループ**を作って、アクセスを絞る。
3. **使い方を制限する**:
    - 社内のリポジトリだけがランナーを使えるようにする。
    - 特定のチームだけが使えるようにする。

## Organizationの使用ポリシーを設定する {#configure-organizational-use-policies-for-github-actions}

ここからは、OrganizationでGitHub Actionsの使用ポリシーを設定する方法を、次の順に詳しく見ていきます。

1. 許可するアクションと再利用可能なワークフロー。
2. ワークフローの権限とセキュリティポリシー。
3. セルフホステッドランナーの制限。
4. シークレットの管理とアクセス制御。
5. ワークフローの監視と監査。

### 許可するアクションと再利用可能なワークフロー {#allowed-actions-and-reusable-workflows}

企業が徹底すべき、いちばん大事なセキュリティポリシーの1つが、Organizationの中でどのアクションを使えるかを決めることです。管理者は、次のようなポリシーを設定できます。

- サードパーティのアクションを許可する、またはブロックする。
- Organizationが持つアクションだけに絞る。
- 承認した外部アクションの許可リストを作る。

:::image type="content" source="media/general-actions-permissions.png" alt-text="OrganizationのGeneral actions permissionsの画面。Allow all actions and reusable workflowsが選ばれている。":::

## 許可するアクションのポリシーを設定する {#configuring-allowed-actions-policy}

1. Organization Settings → Actions → Policiesを開く。

2. 「Allowed Actions and Reusable Workflows」の下で、次のどれかを選ぶ。

   - すべてのアクションと再利用可能なワークフローを許可する（デフォルト。制限がいちばん緩い）。
   - GitHubが作ったアクションだけを許可する（サードパーティのアクションは使えない）。
   - Organizationの中で作ったアクションだけを許可する（セキュリティのためにおすすめ）。
   - 許可リストにあるもの以外は、すべてブロックする（いちばん厳しい）。
3. 許可リストを使うなら、許可する外部アクションを書く。

    ```yaml
    - actions/checkout@v4
    - actions/setup-node@v3
    ```

4. 設定を保存する。

## ワークフローの権限とセキュリティポリシーを設定する {#configuring-workflow-permissions-and-security-policies}

ワークフローの権限では、ワークフローがリポジトリに対して何をできるかを決めます。リポジトリの中身を変更できるか、読むだけかが、この設定で決まります。

### ワークフローのデフォルトの権限 {#configuring-default-workflow-permissions}

選択肢は2つです。

1. **読み取り専用（セキュリティのためにおすすめ）**
    - ワークフローは、リポジトリの中身を読めるが、変更はできない。
    - うっかりや悪意で、アクションがコードを書き換えるのを防げる。
2. **読み取りと書き込み（リスクが高い）**
    - ワークフローは、コミットのプッシュ、Issueの作成、設定の変更ができる。
    - 信頼できるワークフローだけで有効にする。

#### 設定の手順 {#steps-to-configure-default-workflow-permissions}

1. **Organization Settings → Actions → General**を開く。
2. **「Workflow Permissions」**の下で、次のどちらかを選ぶ。
    - **Read-only**（おすすめ）。
    - **Read and write**（特別な場合だけ）。
3. **設定を保存する。**

### ワークフローの実行に承認を求める {#enforcing-approval-for-workflow-runs}

許可していないワークフローの実行を防ぐため、フォークしたリポジトリからのワークフローは、動かす前に手動の承認を必須にできます。

#### 外部からのコントリビューションに承認を求める手順 {#steps-to-require-approval-for-external-contributions}

1. **Organization Settings → Actions → Policies**を開く。
2. **「Fork Pull Request Workflows」**の下で、次のどちらかを選ぶ。
    - フォークからのワークフローの実行に、承認を必須にする。
    - フォークからのワークフローを、自動で実行する（おすすめしない）。
3. **設定を保存する。**

信頼できないフォークのワークフローを動かすことによる、セキュリティのリスクを防げます。

### セルフホステッドランナーの制限 {#self-hosted-runner-restrictions}

セルフホステッドランナーを使うと、CI/CDの実行を細かく制御できます。ただし、正しく設定しないとセキュリティのリスクになります。次のポリシーを設けましょう。

- セルフホステッドランナーを使えるリポジトリを絞る。
- 特定のチームだけが使えるようにする。
- 安全のため、エフェメラルランナーを使う。

### ランナーのアクセスを設定する {#configuring-runner-access}

管理者は、セルフホステッドランナーを使えるリポジトリを絞れます。

#### 設定の手順 {#steps-to-restrict-self-hosted-runner-usage}

1. **Organization Settings → Actions → Runners**を開く。
2. **ランナーグループを選ぶ。**
3. **アクセスの範囲を決める**:
    - 選んだリポジトリだけが、セルフホステッドランナーを使えるようにする。
    - 公開リポジトリには、Enterpriseのランナーを使わせない。
4. **設定を保存する。**

### シークレットとアクセス制御 {#managing-secrets-and-access-control}

GitHub Actionsでは、APIキー、認証情報、環境変数がよく要ります。GitHub Secretsを使って、安全に保存しましょう。

#### Organizationのシークレットとリポジトリのシークレット {#organizational-secrets-vs-repository-secrets}

| **種類** | **使える範囲** | **向いている使い方** |
| --- | --- | --- |
| **リポジトリのシークレット** | 1つのリポジトリ | そのリポジトリだけの認証情報 |
| **Organizationのシークレット** | いくつものリポジトリ | 会社で共有する認証情報 |

### Organizationのシークレットを設定する {#configuring-organizational-secrets}

1. **Organization Settings → Secrets and Variables → Actions**を開く。
2. **「New Secret」を選ぶ。**
3. **シークレットの名前と値を入力する。**
4. **使えるリポジトリを選ぶ**:
    - すべてのリポジトリ。
    - 選んだリポジトリ。
5. **シークレットを保存する。**

### シークレットの管理のベストプラクティス {#best-practices-for-managing-secrets}

- 環境変数は、シークレットが漏れないように注意して使う。
- セキュリティを高めるために、シークレットを定期的にローテーションする。
- サードパーティのシークレット管理ツール（AWS Secrets Manager、HashiCorp Vaultなど）を使う。

### GitHub Actionsの使い方を監視、監査する {#monitoring-and-auditing-github-actions-usage}

コンプライアンスを守り、許可していない操作を見つけるために、GitHub Actionsの使われ方を監視しなければなりません。

#### 監査ログを使う {#enabling-audit-logs-for-github-actions}

監査ログからは、次のことが分かります。

- 誰がワークフローを動かしたか。
- どのアクションが実行されたか。
- ワークフローがどの権限を使ったか。

#### 監査ログを見る手順 {#steps-to-enable-audit-logs}

1. Organization Settings → Security → Audit Logを開く。
2. ログを「actions」で絞り込み、ワークフローの実行の履歴を見る。

### ログの保存期間を決める {#enforcing-log-retention-policies}

セキュリティポリシーに合わせて、ログの保存期間を設定しましょう。ログを残しておけば、過去のワークフローの実行を見直し、怪しい動きを見つけ、業界の規制にも対応できます。

#### 設定の手順 {#steps-to-configure-log-retention-policies}

1. Organization Settings → Security → Audit Logを開く。
2. コンプライアンスの要件に合わせて、ログの保存期間を設定する。
    - 30日（デフォルト）。
    - 90日（セキュリティを重視する組織におすすめ）。
    - 自分で決めた期間（法律やコンプライアンスの要件に合わせる）。
3. 設定を保存する。

GitHubのAPIでも、ログの保存期間を設定できます。

> [!TRANSLATOR]
> ワークフローの*ログとアーティファクト*の保存期間は、[GitHub Docs](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)ではデフォルトで90日です。公開リポジトリは1〜90日、非公開リポジトリは1〜400日の間で変えられます（2026年12月24日に確認）。
