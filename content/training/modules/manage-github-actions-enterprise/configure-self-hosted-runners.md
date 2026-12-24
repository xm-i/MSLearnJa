---
title: Enterprise向けにセルフホステッドランナーを設定する
description: セルフホステッドランナーの準備、ラベル、プロキシ、ネットワーク、グループ、監視、更新の方法を学びます。
original:
  title: Configure self-hosted runners for enterprise use
  updated: 2025-04-15
  license: CC-BY-4.0
translated: 2026-12-24
---

前のユニットでは、GitHubホステッドランナーとセルフホステッドランナーの選び方と管理を、大まかに見ました。このユニットでは、Enterpriseの規模でセルフホステッドランナーを設定し、整理し、監視し、守る方法を学びます。

- プロキシとカスタムラベルを使ってランナーを用意する
- ランナーグループを管理する
- ランナーの状態と性能を監視する
- ラベルとIP許可リストで、アクセスを安全にする

## セルフホステッドランナーを設定する {#configure-self-hosted-runners-for-enterprise-use}

セルフホステッドランナーを使うと、環境、ネットワークのアクセス、セキュリティ強化を、自社に合わせて細かく決められます。ここでは、プロキシ、ラベル、ネットワークなど、設定のベストプラクティスを見ていきます。

### 1. ランナーを用意する {#1-setting-up-a-self-hosted-runner}

#### ステップ1: ランナーを作って登録する {#step-1-create-and-register-a-self-hosted-runner}

1. **GitHub Enterprise → Settings → Actions → Runners**を開きます。
2. **New Runner**を選び、使うOS（**Linux、Windows、macOS**）を選びます。
3. 表示されたコマンドに従って、マシンにランナーをインストールし、設定します。

#### ステップ2: ランナーをインストールして動かす {#step-2-install-start-the-runner}

OSに合わせて、次のコマンドを実行します。

**Linux、macOS**

```sh
./config.sh --url https://github.com/<org-name> --token <generated-token>
./run.sh
```

**Windows（PowerShell）**

```powershell
.\config.cmd --url https://github.com/<org-name> --token <generated-token>
.\run.cmd
```

### 2. プロキシを設定する {#2-configuring-proxies-for-self-hosted-runners}

企業のネットワークは、ファイアウォールやプロキシで、インターネットへのアクセスを制限していることがよくあります。セルフホステッドランナーがGitHubと通信できるように、プロキシを設定します。

#### Linux、macOSのプロキシ {#linuxmacos-configure-proxy}

環境ファイルに、プロキシの設定を書きます。

```sh
export http_proxy=http://proxy.company.com:8080
export https_proxy=http://proxy.company.com:8080
export no_proxy=localhost,127.0.0.1
```

設定を反映します。

```sh
source ~/.bashrc
```

#### Windowsのプロキシ {#windows-configure-proxy}

PowerShellで、次のコマンドを実行します。

```powershell
[System.Environment]::SetEnvironmentVariable("HTTP_PROXY", "http://proxy.company.com:8080", "Machine")
[System.Environment]::SetEnvironmentVariable("HTTPS_PROXY", "http://proxy.company.com:8080", "Machine")
```

### 3. ラベルでランナーを管理する {#3using-labels-for-runner-management}

ラベルを使うと、OS、ハードウェア、プロジェクトの要件に合わせてセルフホステッドランナーを整理し、ジョブを振り分けられます。

:::image type="content" source="media/github-runner-label.png" alt-text="ランナーグループの画面。ランナーにデフォルトのラベルが付いている。":::

#### ランナーにラベルを付ける {#assigning-labels-to-a-runner}

ランナーを設定するときに、カスタムラベルを付けられます。

```sh
./config.sh --url https://github.com/<org-name> --token <generated-token> --labels "high-memory,gpu"
```

#### ワークフローでランナーを指定する {#targeting-a-specific-runner-in-a-workflow}

特定のラベルのランナーでジョブを動かすには、ワークフローの.ymlに次のように書きます。

```yaml
jobs:
  build:
    runs-on: [self-hosted, high-memory]
    steps:
      - name: Checkout repository
        uses: actions/checkout@v3
```

### 4. ネットワークの設定 {#4networking-considerations}

#### GitHubのIPを許可する {#allowlist-github-ips}

GitHubホステッドランナーのIPは変わりますが、セルフホステッドランナーでは、アクセスを許可するファイアウォールのルールが要ります。GitHubの最新のIPの範囲は、次のコマンドで取得できます。

```sh
curl -s https://api.github.com/meta | jq .actions
```

ファイアウォールの設定でこれらのIPを許可して、通信できるようにします。

#### 非公開のネットワークとVPN {#private-network-vpn-access}

社内のシステムにアクセスする作業では、VPNか社内ネットワークを通るように、ランナーを設定します。

### 5. セキュリティのベストプラクティス {#5-security-best-practices-for-enterprise-runners}

- **信頼できるワークフローだけに絞る**: 信頼できないコードが、セルフホステッドランナーで動かないようにする。
- **エフェメラルランナー（使い捨てのランナー）を使う**: ジョブが終わったらランナーを自動で消し、脅威が居座るのを防ぐ。
- **ランナーの動きを監視する**: ランナーの操作をすべて記録し、アクセスを監査する。
- **OSのセキュリティパッチを当てる**: ランナーのマシンを定期的に更新して守る。

### グループでランナーを管理する {#manage-self-hosted-runners-using-groups}

ランナーグループを使うと、セルフホステッドランナーのアクセスを管理し、作業を振り分け、セキュリティポリシーを守らせることができます。ここからは、グループの作り方、管理の仕方、グループの間でランナーを移す方法を見ていきます。

### 1. ランナーグループとは {#1-understanding-runner-groups}

ランナーグループは、GitHub EnterpriseやOrganizationの中で、セルフホステッドランナーを整理して管理するものです。次のことができます。

- 特定のランナーを使えるリポジトリを絞る。
- チームや作業ごとに、使えるランナーを分ける。
- 特定のブランチ、ワークフロー、環境ごとに権限を管理する。

#### 使えるプラン {#runner-group-availability}

| GitHubのプラン | ランナーグループを使えるか |
| --- | --- |
| GitHub Free | ❌ 使えない |
| GitHub Pro | ❌ 使えない |
| GitHub Team | ✅ 使える |
| GitHub Enterprise | ✅ 使える |

> [!TRANSLATOR]
> 今の[GitHub Docs](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/manage-access)では、GitHub FreeのOrganizationでも、セルフホステッドランナーのグループを追加で作れます（2026年12月24日に確認）。

### 2. ランナーグループを作る {#2-creating-a-runner-group}

1. **GitHub → Organization Settings → Actions → Runners**を開きます。
2. **Self-Hosted Runners**の下で、**「New group」**を選びます。
3. グループに**名前**を付けます（「Linux-Runners」「High-Memory」など）。
4. **使える範囲**を選びます（Organization全体か、特定のリポジトリか）。
5. **Save**を選びます。

:::image type="content" source="media/github-create-runner-group.png" alt-text="ランナーグループを作る画面。":::

### 3. グループにランナーを追加する {#3-adding-runners-to-a-group}

グループができたら、**手動か、ランナーを登録するとき**に追加します。

#### 方法1: 登録するときに指定する {#option-1-assign-during-registration}

新しいランナーを設定するときに、グループを指定します。

```sh
./config.sh --url https://github.com/<org-name> --token <generated-token> --runnergroup "Linux-Runners"
```

#### 方法2: 今あるランナーを移す {#option-2-move-an-existing-runner}

1. **GitHub → Organization Settings → Actions → Runners**を開きます。
2. **ランナー**を見つけて、**Edit**を選びます。
3. **新しいランナーグループ**を選んで、保存します。

### 4. アクセスと権限を管理する {#4-managing-access-and-permissions}

#### ランナーグループを使える範囲を絞る {#restricting-runner-group-access}

- **Organizationのランナー**: 特定のリポジトリだけが使えるようにする。
- **リポジトリのランナー**: 選んだワークフローだけが使えるようにする。

例: 特定のリポジトリだけに絞る

1. **Runner Group Settings**を開きます。
2. **Repository Access**の下で、**「Only select repositories」**を選びます。
3. このランナーグループを使えるリポジトリを追加します。

### 5. ランナーを別のグループに移す {#5-moving-runners-between-groups}

ランナーを別のグループに**割り当て直す**手順です。

1. **GitHub → Organization Settings → Actions → Runners**を開きます。
2. **ランナーの名前**を選びます。
3. **Change group** → **Choose a new group**を選びます。
4. **Save**を選びます。

ランナーの登録を解除して、別のグループで登録し直す方法もあります。

```sh
./config.sh remove
./config.sh --url https://github.com/<org-name> --token <generated-token> --runnergroup "New-Group"
```

グループの管理では、次のことを心がけてください。

- OSの種類（Windows、Linux、macOSなど）ごとに、グループを分ける。
- ラベル（GPU、high-memory、ARMなど）で、ランナーをさらに細かく分ける。
- ランナーを使えるリポジトリを、信頼できるものだけに絞る。
- チームの要件に合わせて、ランナーグループを定期的に見直し、更新する。
- ランナーの使われ方と性能を監視して、CI/CDの作業をよくしていく。

## セルフホステッドランナーを監視、トラブルシューティング、更新する {#monitor-troubleshoot-and-update-self-hosted-runners}

セルフホステッドランナーをうまく管理するには、監視を続け、問題に早めに手を打ち、定期的に更新しなければなりません。ここからは、可用性、セキュリティ、性能を高く保つための、ベストプラクティスとGitHubのおすすめの方法を見ていきます。

### 1. 監視する {#1-monitoring-self-hosted-runners}

#### ランナーの状態を見る {#checking-runner-status}

ランナーが使えるかどうかを確かめます。

1. **GitHub → Organization Settings → Actions → Runners**を開きます。
2. 状態を見ます。
   - ✅ **Idle** → ワークフローを動かせる。
   - 🔄 **Active** → 今、ジョブを動かしている。
   - ❌ **Offline** → 止まっているか、つながっていない。

#### GitHubのAPIで状態を取得する {#using-github-api-to-fetch-runner-status}

セルフホステッドランナーの状態は、プログラムからも調べられます。

```sh
curl -H "Authorization: token <your_github_token>" \
     -H "Accept: application/vnd.github.v3+json" \
     https://api.github.com/orgs/<org-name>/actions/runners
```

応答の例:

```json
{
  "total_count": 2,
  "runners": [
    {
      "id": 1,
      "name": "runner-1",
      "status": "online"
    },
    {
      "id": 2,
      "name": "runner-2",
      "status": "offline"
    }
  ]
}
```

### ログとメトリクス {#logging-and-metrics}

- **システムのログ**: ランナーをインストールしたフォルダーの、`_diag/`ディレクトリのログを見る。
- **ワークフローのログ**: Actions → ワークフローの実行 → Logsで、ランナーの実行の詳細を見る。
- **PrometheusやGrafanaでの監視**: Prometheusのexporterを設定して、CPU、メモリ、ジョブの実行時間を追う。

### 2. トラブルシューティング {#2-troubleshooting-self-hosted-runners}

#### よくある問題と直し方 {#common-issues-and-fixes}

| 問題 | 考えられる原因 | 直し方 |
| --- | --- | --- |
| ランナーがOfflineになっている | ネットワークの問題、トークンの期限切れ、ランナーの異常終了 | ランナーを動かし直す: `./run.sh` |
| ジョブがQueuedのまま進まない | 要るラベルの付いたランナーに、空きがない | ランナーを足すか、ラベルを直す |
| ジョブが権限のエラーで失敗する | ランナーの権限が間違っている | ランナーに正しい権限があるかを確かめる |
| ワークフローの実行が遅い | CPUやメモリの使用率が高い | システムのメトリクスを監視し、ランナーをスケールする |

#### ランナーを再起動する {#restarting-a-runner}

ランナーが止まったり、応答しなくなったりしたら、再起動します。

```sh
./svc.sh stop
./svc.sh start
```

systemdを使うLinuxのランナーなら、次のコマンドです。

```sh
sudo systemctl restart actions.runner.<org-name>.<runner-name>.service
```

#### ログでエラーを調べる {#checking-logs-for-errors}

- **ランナーのログ**: `<runner_dir>/_diag/Runner_<timestamp>.log`
- **GitHub Actionsのログ**: GitHubの画面で、ワークフローの実行のログを見る。

### 3. 更新する {#3-updating-self-hosted-runners}

#### 更新があるかを確かめる {#checking-for-runner-updates}

GitHubは、ランナーのバイナリを定期的に更新しています。更新があるかを調べるには、次のコマンドで今のバージョンを確かめます。

```sh
./config.sh --version
```

最新のバージョンは、APIでも調べられます。

```sh
curl -H "Authorization: token <your_github_token>" \
     -H "Accept: application/vnd.github.v3+json" \
     https://api.github.com/repos/actions/runner/releases/latest
```

> [!TRANSLATOR]
> セルフホステッドランナーは、標準の設定なら、新しいバージョンが出ると自動で更新されます。登録するときに`--disableupdate`を付けて止めた場合だけ、このあとの手順で自分で更新します（[GitHub Docs](https://docs.github.com/en/actions/reference/runners/self-hosted-runners)で2026年12月24日に確認）。

#### ランナーを更新する {#updating-the-runner}

**1. ランナーを止める**

手動で更新するときは、まずランナーを止めます。

```sh
./svc.sh stop
```

**2. 最新のランナーをダウンロードする**

```sh
curl -o actions-runner-linux-x64.tar.gz -L \
     https://github.com/actions/runner/releases/latest/download/actions-runner-linux-x64.tar.gz
```

**3. ファイルを取り出して、設定し直す**

```sh
tar xzf ./actions-runner-linux-x64.tar.gz
./config.sh --url https://github.com/<org-name> --token <generated-token>
./svc.sh install
./svc.sh start
```

#### GitHub Actionsで自動で更新する {#automated-updates-with-github-actions}

ランナーの更新を自動で確かめて適用するワークフローの例です。

```yaml
name: Update Runners

on:
  schedule:
    - cron: '0 3 * * 1'  # 毎週月曜日の午前3時（UTC）

jobs:
  update-runners:
    runs-on: self-hosted
    steps:
      - name: Download and update runner
        run: |
          ./svc.sh stop
          curl -o actions-runner.tar.gz -L \
          https://github.com/actions/runner/releases/latest/download/actions-runner-linux-x64.tar.gz
          tar xzf actions-runner.tar.gz
          ./config.sh --url https://github.com/<org-name> --token <generated-token>
          ./svc.sh start
```
