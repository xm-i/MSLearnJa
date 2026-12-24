---
title: モジュールの確認問題
description: このモジュールで学んだことを確かめます。
original:
  title: Module assessment
  updated: 2026-11-13
  license: CC-BY-4.0
translated: 2026-12-24
quiz:
  questions:
  - content: GitHub Actionsの使い方を管理するために、Enterpriseレベルでできることはどれですか。
    choices:
    - content: ワークフローテンプレートを作る
      isCorrect: false
      explanation: ワークフローテンプレートは、Organizationレベルで作ります。
    - content: GitHub Actionsの使用ポリシーを設定する
      isCorrect: true
      explanation: 使用ポリシーで、GitHub Actionsを使えるOrganizationを絞れます。
    - content: Enterprise Cloudで、公開アクションを手動で同期する
      isCorrect: false
      explanation: Enterprise Cloudでは、公開アクションは自動で同期されます。自動の代わりに手動で同期できるのは、Enterprise Serverだけです。
  - content: Enterprise向けにセルフホステッドランナーを設定するとき、できることはどれですか。
    choices:
    - content: カスタムラベルを作って、ランナーに付ける
      isCorrect: true
      explanation: 特定の能力を持つランナーでジョブを動かしたいときに、カスタムラベルを使います。
    - content: ランナーを起動したあとに、プロキシの設定を足す
      isCorrect: false
      explanation: プロキシの設定は、ランナーを起動する前にすべて足しておかなければなりません。
    - content: リポジトリのレベルで、ランナーのIPアドレスやその範囲を追加する
      isCorrect: false
      explanation: Organizationのレベルで、IP許可リストに追加します。
  - content: 暗号化されたシークレットとは何ですか。
    choices:
    - content: アカウントの設定で作れる認証トークン
      isCorrect: false
      explanation: パーソナルアクセストークン（PAT）の説明です。
    - content: GitHubでのSSHキーに当たるもの
      isCorrect: false
      explanation: SSHキーは別のもので、名前もそのままSSHキーです。
    - content: 人に見られてはいけない情報を保存する、暗号化された環境変数
      isCorrect: true
      explanation: リポジトリ、Organization、環境のどれかで、使える範囲を安全に決められます。
  - content: GitHub Actionsで使うと、セキュリティのリスクがいちばん大きい認証情報はどれですか。
    choices:
    - content: リポジトリのデプロイキー
      isCorrect: false
      explanation: 範囲が絞られているので、1つのリポジトリで使うなら比較的安全です。
    - content: パーソナルアクセストークン（classic）
      isCorrect: true
      explanation: 広い範囲にアクセスできるので、リスクが大きくなります。
    - content: GitHub Appのトークン
      isCorrect: false
      explanation: 権限を細かく設定できるので、セキュリティの面でおすすめです。
    - content: GITHUB_TOKEN
      isCorrect: false
      explanation: 範囲が絞られていて、自動で管理されます。
  - content: テストに通らないとコードをマージできないようにする機能はどれですか。
    choices:
    - content: Organizationのシークレット
      isCorrect: false
      explanation: 認証情報を扱うもので、テストを強制する機能ではありません。
    - content: リポジトリのルールセット
      isCorrect: true
      explanation: マージの前に、ステータスチェックを必須にできます。
    - content: ワークフローテンプレート
      isCorrect: false
      explanation: 使い回しを助けるもので、強制する機能ではありません。
    - content: ランナーグループ
      isCorrect: false
      explanation: ランナーを管理するもので、ルールを強制する機能ではありません。
  - content: GitHub Enterprise Cloud（GHEC）だけに当てはまるのはどれですか。
    choices:
    - content: オンプレミスのインフラが必須
      isCorrect: false
      explanation: GitHub Enterprise Serverの説明です。
    - content: IDプロバイダーと連携した、ユーザーの集中管理
      isCorrect: true
      explanation: GHECは、SAML（Security Assertion Markup Language）を使ってIDプロバイダーと連携します。
    - content: IT部門がインストールしなければならない
      isCorrect: false
      explanation: GHECは、GitHubが運用し管理しています。
    - content: プライベートクラウドで動く
      isCorrect: false
      explanation: GHECは、GitHubのパブリッククラウドで動きます。
  - content: 再利用可能なワークフローの、大きな利点は何ですか。
    choices:
    - content: 外部のコントリビューターを自動でブロックする
      isCorrect: false
      explanation: セキュリティは、別に設定しなければなりません。
    - content: 重複と、メンテナンスの負担が減る
      isCorrect: true
      explanation: 再利用可能なワークフローで、同じ処理を簡単に使い回せます。
    - content: 同じリポジトリの中でしか使えない
      isCorrect: false
      explanation: リポジトリをまたいで使い回せます。
    - content: 社内のユーザーだけに制限される
      isCorrect: false
      explanation: 設定で変えられることで、最初からそうなっているわけではありません。
  - content: GitHubホステッドランナーの利点はどれですか。
    choices:
    - content: ハードウェアを完全に制御できる
      isCorrect: false
      explanation: セルフホステッドランナーの利点です。
    - content: 社内ネットワークにアクセスできる
      isCorrect: false
      explanation: GitHubホステッドランナーには、この利点はありません。
    - content: OSとパッケージが自動で更新される
      isCorrect: true
      explanation: GitHubホステッドランナーの環境は、GitHubがメンテナンスしています。
    - content: 独自のソフトウェアを自由に入れておける
      isCorrect: false
      explanation: セルフホステッドランナーでできることです。
  - content: 暗号化されたシークレットの管理の、ベストプラクティスはどれですか。
    choices:
    - content: デバッグのために、ログに出力する
      isCorrect: false
      explanation: シークレットを、ログに出してはいけません。
    - content: すべてのリポジトリで、同じシークレットを使い回す
      isCorrect: false
      explanation: リスクが大きくなります。
    - content: 必要な、いちばん低いレベルに範囲を絞る
      isCorrect: true
      explanation: 漏れる範囲を小さくできます。
    - content: 保管したワークフローのログに、シークレットを残しておく
      isCorrect: false
      explanation: セキュリティの脆弱性になります。
  - content: ロックファイルの対象に加えたワークフローが、別のリポジトリの再利用可能なワークフローを呼び出しています。この呼び出しをどう固定し、呼び出される側のアクションの依存関係を、どう対象にすればよいですか。
    choices:
    - content: 呼び出しを完全なコミットSHAで固定し、元のリポジトリでロックファイルを管理する
      isCorrect: true
      explanation: 呼び出す側のロックファイルは、ジョブのレベルの再利用可能なワークフローの呼び出しも、その中のアクションの依存関係も固定しません。呼び出しは完全なSHAで固定し、元のリポジトリのワークフローは、そのリポジトリのロックファイルの対象に加えます。
    - content: 呼び出しにはバージョンのタグを使い、すべての依存関係を呼び出す側のロックファイルだけに記録する
      isCorrect: false
      explanation: バージョンのタグは付け替えられます。また、呼び出す側のロックファイルは、呼び出される再利用可能なワークフローの依存関係を対象にしません。
    - content: 元のリポジトリのロックファイルが両方のリポジトリを対象にするので、呼び出す側のロックファイルを削除する
      isCorrect: false
      explanation: それぞれのロックファイルは、自分のリポジトリで対象に加えたワークフローだけを扱います。元のリポジトリのロックファイルは、呼び出す側の代わりにはなりません。
---

それぞれの問題で、いちばん合う答えを選んでください。
