# 用語集

訳すときに使う言葉の一覧です。迷って決めたら、ここに足します。

開発者が普段カタカナや英語で呼ぶ言葉は、訳さずにそのまま使います（SKILL.mdの「訳しすぎない」）。日本語版のMS Learnが別の言い方をしているものは補足に書いてあるので、初めて出たところでひとこと添えます。日本語で試験を受けると、そちらの言い方に出会うかもしれないからです。

## GitHub Actionsの部品

| 英語 | 訳 | 補足 |
| --- | --- | --- |
| GitHub Actions | GitHub Actions | 仕組み全体の名前 |
| action | アクション | `uses:`で呼び出す部品 |
| container action, Docker container action | コンテナアクション | |
| JavaScript action | JavaScriptアクション | |
| composite action, composite run steps action | コンポジットアクション | MS Learnの日本語版では「複合アクション」 |
| custom action | カスタムアクション | 自作のアクション、でもよい |
| workflow | ワークフロー | |
| workflow file | ワークフローファイル | |
| workflow run | ワークフローの実行 | 1回分を指すときは「実行」 |
| job / step | ジョブ / ステップ | |
| event | イベント | |
| activity type | アクティビティタイプ | |
| trigger（動詞） | 起動する、動かす | |
| trigger（名詞） | きっかけ、トリガー | 用語として出すときは「トリガー」 |
| runner | ランナー | |
| GitHub-hosted runner | GitHubホステッドランナー | 初出で「GitHubが用意する」と分かるように書く |
| self-hosted runner | セルフホステッドランナー | 初出で「自分で用意する」と分かるように書く |
| larger runner | 大型ランナー | MS Learnは「より大きなランナー」「ラージャー ランナー」とゆれている |
| runner group | ランナーグループ | |
| label | ラベル | |
| artifact | アーティファクト | 初出で「成果物」と添える |
| cache | キャッシュ | |
| secret | シークレット | |
| variable / environment variable | 変数 / 環境変数 | |
| context | コンテキスト | `github.ref`などの値の入れ物 |
| expression | 式 | `${{ }}`で囲む |
| matrix | マトリックス | |
| reusable workflow | 再利用可能なワークフロー | |
| workflow template | ワークフローテンプレート | |
| metadata file | メタデータファイル | `action.yml`のこと |
| usage limits | 使用量の上限 | |
| deployment protection rule | デプロイ保護ルール | |
| ephemeral runner | エフェメラルランナー | 初出で「使い捨てのランナー」と添える |
| caller workflow | 呼び出す側のワークフロー | |
| environment | 環境 | デプロイ先のこと。「環境変数」と紛れるときは「デプロイ先の環境」 |
| required reviewers | 必須のレビュアー（required reviewers） | |
| wait timer | 待機タイマー（wait timer） | |
| workflow command | ワークフローコマンド | |
| workflow engine | ワークフローエンジン | |
| workflow dependency lockfile | ワークフローの依存関係のロックファイル | 2回目から「ロックファイル」 |
| onboard（ロックファイルに） | 対象に加える | |
| usage policy, use policy | 使用ポリシー | |
| included compute usage | プランの利用枠 | |
| installation access token | インストールアクセストークン | |
| status badge | ステータスバッジ | |
| attestation | アテステーション | 初出で「構成証明」と添える |

## GitHubの機能

| 英語 | 訳 | 補足 |
| --- | --- | --- |
| repository | リポジトリ | |
| organization | Organization | GitHubの機能。会社など一般の意味なら「組織」 |
| enterprise | Enterprise | GitHubの機能。一般の意味なら「企業」 |
| pull request | プルリクエスト | |
| issue | Issue | |
| push / commit / merge | プッシュ / コミット / マージ | |
| default branch | デフォルトブランチ | |
| commit SHA | コミットSHA | |
| tag / release | タグ / リリース | |
| code review | コードレビュー | |
| permission | 権限 | |
| policy | ポリシー | |
| IP allowlist | IP許可リスト | |
| personal access token | パーソナルアクセストークン（PAT） | |

## 開発の言葉

| 英語 | 訳 | 補足 |
| --- | --- | --- |
| build / test / deploy | ビルド / テスト / デプロイ | |
| integration（CIの） | インテグレーション | 「統合」と書かない |
| integrate（動詞） | 取り込む、連携する | コードなら「取り込む」、サービスなら「連携する」 |
| unit test | ユニットテスト | ページの初出で「ユニットテスト（unit test、単体テスト）」と書く。MS Learnの日本語版では「単体テスト」 |
| integration test | インテグレーションテスト | ページの初出で「インテグレーションテスト（integration test、統合テスト）」と書く。MS Learnの日本語版では「統合テスト」 |
| end-to-end test | エンドツーエンドテスト | |
| package（動詞） | パッケージにする | |
| continuous integration (CI) | 継続的インテグレーション（CI） | |
| continuous delivery (CD) | 継続的デリバリー（CD） | |
| infrastructure as code (IaC) | Infrastructure as Code（IaC） | |
| container | コンテナ | 「コンテナー」と書かない |
| on-premises | オンプレミス | |
| best practice | ベストプラクティス | 「おすすめのやり方」でもよい |
| registry | レジストリ | |
| credential | 認証情報 | |
| webhook / payload / endpoint | Webhook / ペイロード / エンドポイント | |
| debug / troubleshoot | デバッグ / トラブルシューティング | |
| staging / production | ステージング / 本番 | |
| lint, linter | リント、リンター | |
| provision | プロビジョニングする | |
| scale | スケールする | |
| compliance / governance | コンプライアンス / ガバナンス | 「基準に合う」だけで済ませず、言葉を残す |
| component | コンポーネント | |
| maintenance, maintain | メンテナンス | |
| local, locally | ローカルの、ローカルで | |
| distribute | 配布する | |
| rotate（シークレットを） | ローテーションする | |
| specific | 特定の | 時刻や形があらかじめ決まっているなら「決まった」でもよい |
| reusable（一般の意味） | 再利用できる | 動詞なら「使い回す」でもよい |
| least privilege | 最小権限 | |
| hardening | セキュリティ強化 | |
| audit log | 監査ログ | |
| identity provider | IDプロバイダー（IdP） | |
| provenance | プロベナンス | 初出で「どこでどう作られたかの記録」と添える |
| data residency | データレジデンシー | 初出で「データの保存場所を選べる」と分かるように書く |
| Enterprise Managed Users (EMU) | Enterprise Managed Users（EMU） | |
| SBOM | SBOM | 初出で「ソフトウェア部品表」と添える |
| script injection | スクリプトインジェクション | |
| transitive dependency | 推移的な依存関係 | |
| code owner | コードオーナー | |
| repository role | リポジトリのロール | |
| triage | トリアージ | 初出で「仕分け」と添える |
| package registry / feed | パッケージレジストリ / パッケージフィード | |
| sign in, log in | サインインする | |
| code of conduct | 行動規範（Code of Conduct） | |
| stale | 放置されて古くなった（stale） | |
| server / folder / user | サーバー / フォルダー / ユーザー | 語尾の長音は付ける |

## 教材の言葉

| 英語 | 訳 |
| --- | --- |
| learning path / module / unit | ラーニングパス / モジュール / ユニット |
| Introduction | はじめに |
| Exercise - ... | 演習: ... |
| Knowledge check | 確認問題 |
| Module assessment | モジュールの確認問題 |
| Summary | まとめ |
| Learning objectives | 学ぶこと |
| Prerequisites | 前提条件 |
| Next steps | 次のステップ |
| Learn more | もっと詳しく |

## 使わない言い方

ここにある言い方が訳に混ざると、`scripts/check.mjs`が「用語」として知らせます。言葉を決めたら、避けたい言い方も足します。「使わない」に`、`で区切って並べ、別の意味で正しく使う言葉は「例外」に書きます。

| 使わない | 使う | 例外 |
| --- | --- | --- |
| 統合 | インテグレーション、取り込む、連携する | シングルサインオンの統合、統合テスト） |
| 単体テスト | ユニットテスト | 単体テスト） |
| 複合アクション | コンポジットアクション | 「複合アクション」 |
| 構成ファイル、構成する、構成し | 設定ファイル、設定する | |
| 展開 | デプロイ | |
| 成果物 | アーティファクト | （成果物 |
| 秘密情報、機密 | シークレット | 機密情報 |
| 環境変数変数 | 環境変数 | |
| プル要求、プル リクエスト | プルリクエスト | |
| 課題を作成、課題を開く | Issueを作成、Issueを開く | |
| レポジトリ | リポジトリ | |
| コンテナー | コンテナ | |
| 自己ホスト | セルフホステッド | |
| 個人用アクセストークン、個人アクセストークン | パーソナルアクセストークン | |
| アクセス許可、パーミッション | 権限 | |
| 資格情報、クレデンシャル | 認証情報 | |
| 来歴 | プロベナンス | |
| 構成証明 | アテステーション | （構成証明 |
| 依存性 | 依存関係 | |
| 再利用可能ワークフロー | 再利用可能なワークフロー | |
| 引き金、トリガする | トリガー、起動する | |
| 企業アカウント | Enterpriseアカウント | |
| 手入れ | メンテナンス | |
| 部品 | コンポーネント | ソフトウェア部品表、部品に分け |
| 手元 | ローカル | |
| 待機時間 | 待機タイマー | |
| 一時的なランナー | エフェメラルランナー | |
| 使い回せる | 再利用できる | |
