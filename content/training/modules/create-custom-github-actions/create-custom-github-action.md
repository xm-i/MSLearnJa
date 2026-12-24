---
title: カスタムアクションを作る
description: アクションの3つの種類、作り方とデバッグの仕方、メタデータと構文、ワークフローコマンドを学びます。
original:
  title: Create a custom GitHub action
  updated: 2025-01-30
  license: CC-BY-4.0
translated: 2026-12-24
---

GitHub Actionsを使うと、コードを書くところからクラウドに出すところまで、使い慣れた自分のリポジトリの中で進められます。このユニットでは、アクションの種類と、カスタムアクションを作るためのメタデータ、構文、ワークフローコマンドを学びます。

## アクションの種類 {#types-of-github-actions}

:::image type="content" source="media/action-types.png" alt-text="アクションの3つの種類の図。Dockerコンテナ、JavaScript、コンポジットが並んでいる。":::

アクションは、開発のワークフローを組み立てるための、1つ1つの作業です。リポジトリを操作するコードを書いて自分で作ることも、GitHubのコミュニティが公開しているものを使うこともできます。いろいろなアクションを見ていくと、*コンテナアクション*（Docker container action）、*JavaScriptアクション*、*コンポジットアクション*（composite run steps action）の3種類があることに気づくでしょう。順に見ていきます。

### コンテナアクション {#docker-container-actions}

コンテナアクションは、アクションのコードと動作環境を、Dockerコンテナにまとめたものです。依存関係がすべてコンテナの中にあるので、いつも同じ環境で安定して動きます。OSやツールも自由に選べるので、特定の環境でなければ動かないアクションに向いています。ただし、ジョブがコンテナを作ったり取得したりしなければならないので、JavaScriptアクションより遅くなりがちです。

作る前に、環境変数と、Dockerコンテナのファイルシステムの使い方を、ひととおり知っておきましょう。そこまで分かっていれば、手順は簡単です。

1. `Dockerfile`を作り、Dockerイメージを組み立てるコマンドを書く。
2. メタデータファイル`action.yml`を作り、アクションの入力と出力を定義する。`runs: using:`には`docker`、`runs: image:`には`Dockerfile`と書く。
3. `entrypoint.sh`を作り、Dockerイメージの中で動かす処理を書く。
4. `action.yml`、`entrypoint.sh`、`Dockerfile`、`README.md`をコミットして、GitHubにプッシュする。

### JavaScriptアクション {#javascript-actions}

JavaScriptアクションは、ランナーのマシンの上で直接動きます。アクションのコードと動作環境が分かれているので、コードがシンプルになり、コンテナアクションより速く動きます。

作るには、Node.jsをダウンロードしておきます。npmも一緒に入ります。必須ではありませんが、GitHub Actions Toolkitも使うことをおすすめします。JavaScriptアクションを手早く、そろったやり方で作るための、Node.jsのパッケージ集です。

手順は簡単です。

1. メタデータファイル`action.yml`を作り、アクションの入力と出力、JavaScriptアクションの始め方を定義する。
2. `index.js`を作り、Toolkitのパッケージのコンテキスト情報、処理の振り分け、そのほかの機能を書く。
3. `action.yml`、`index.js`、`node_modules`、`package.json`、`package-lock.json`、`README.md`をコミットして、GitHubにプッシュする。

### コンポジットアクション {#composite-run-steps-actions}

コンポジットアクションを使うと、シェルスクリプトをアクションとして使い回せます。1つのアクションの中で、いくつかのシェルを混ぜることもできます。作業の自動化に使っているシェルスクリプトがたくさんあるなら、アクションに変えて、いろいろなワークフローで使えます。JavaScriptで書いたりDockerコンテナにまとめたりするより、シェルスクリプトを書くほうが手軽なこともあります。

## コンポジットアクションをパッケージにする {#packaged-composite-action}

コンポジットアクションをパッケージにすると、いくつかのステップを、再利用できる1つの単位にまとめられます。リポジトリの中で定義しておけば、別のリポジトリのワークフローからも呼び出せます。ワークフローがすっきりし、重複が減って、メンテナンスも楽になります。

ステップは、1つの`action.yml`ファイルに書きます。入力、出力、実行するコマンドやアクションの順番を、このファイルで指定します。くり返しの作業を自動化したいときや、いくつものシェルコマンドを、再利用できる1つのアクションにまとめたいときに、特に役立ちます。

## コンポジットアクションを作る {#create-a-composite-action}

### 1. ディレクトリを用意する {#1-set-up-a-directory-for-the-composite-action}

コンポジットアクションは、リポジトリの中の専用のディレクトリに置かなければなりません。

**ディレクトリの構成の例**

```
.github/actions/my-composite-action/
├── action.yml
└── scripts/
    └── my-script.sh
```

### 2. action.ymlを書く {#2-define-the-actionyml-file}

**my-composite-actionディレクトリ**の中に、`action.yml`を作ります。

```yaml
name: "My Composite Action"
description: "A reusable composite action that checks out code and sets up Node.js"

inputs:
  node-version:
    description: "The Node.js version to use"
    required: true

runs:
  using: "composite"
  steps:
    - name: Checkout repository
      uses: actions/checkout@v4

    - name: Set up Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ inputs.node-version }}
```

> [!NOTE]
> `using: "composite"`が、コンポジットアクションであることを表しています。

### 3. ワークフローで使う {#3-use-the-composite-action-in-a-workflow}

コンポジットアクションができたら、ワークフローから呼び出せます。

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Use my composite action
        uses: ./.github/actions/my-composite-action
        with:
          node-version: '18'
```

**別のリポジトリ**にあるコンポジットアクションは、次のように呼び出します。

```yaml
uses: owner/repository/.github/actions/my-composite-action@v1
```

:::image type="content" source="media/composite-action-in-a-workflow.png" alt-text="コンポジットアクションを使ったワークフローの実行画面。Run composite actionなどのステップがすべて成功している。":::

## コンポジットアクションに出力を付ける {#add-outputs-to-a-composite-action}

コンポジットアクションには、出力を定義できます。ワークフローは出力を使って、ステップやジョブの間でデータを渡せます。あるアクションの結果や計算した値を、別のアクションに渡すときに便利です。

次の例で、出力の定義の仕方と使い方を見てみましょう。

### action.ymlに出力を定義する {#define-an-output-in-actionyml}

次の`action.yml`では、`script-result`という出力を定義しています。値は、`run-script`ステップの`result`という出力から取ります。`run-script`ステップは、Bashのコマンドで出力の値を決めています。

```yaml
outputs:
  script-result:
    description: "Result from the script"
    value: ${{ steps.run-script.outputs.result }}

runs:
  using: "composite"
  steps:
    - id: run-script
      run: echo "result=Success" >> $GITHUB_OUTPUT
      shell: bash
```

:::image type="content" source="media/define-an-output-in-action.png" alt-text="コンポジットアクションのaction.ymlで、出力を定義しているところ。":::

### ワークフローで出力を使う {#use-the-output-in-a-workflow}

コンポジットアクションの出力は、ワークフローから次のように使います。

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Run composite action
        id: my-action
        uses: ./.github/actions/my-composite-action

      - name: Display result
        run: echo "Script Result: ${{ steps.my-action.outputs.script-result }}"
```

この例では、次のことをしています。

- `uses`キーワードで、コンポジットアクションを呼び出す。
- `steps.<step-id>.outputs.<output-name>`という書き方で、出力`script-result`を読む。
- 結果をワークフローのログに表示する。

出力を定義しておくと、ワークフローを部品に分けて使い回しやすくなります。データの受け渡しも簡単になり、メンテナンスも楽です。

## コンポジットアクションのベストプラクティス {#best-practices-for-composite-actions}

| **ベストプラクティス** | **内容** |
| --- | --- |
| **バージョンを付ける** | 安定したバージョン1を、`v1`というタグで参照できるようにする |
| **小さくまとめる** | 関係のあるステップだけを、1つのコンポジットアクションに入れる |
| **入力と出力を説明する** | `action.yml`の入力と出力に、説明を書く |
| **公開する前に試す** | テスト用のリポジトリで、動くことを確かめる |

## ワークフローの中のコンポジットアクション {#composite-action-in-a-workflow}

コンポジットアクションは、いくつかのステップを再利用できる単位にまとめて、ワークフローをすっきりさせます。コマンドやアクションの順番を1つの`action.yml`に書くので、同じ処理をいくつものワークフローで使い回しやすく、メンテナンスも簡単です。

## コンポジットアクションのよさ {#benefits-of-composite-actions}

- **再利用できる**: 1回定義すれば、いくつものワークフローで使えます。
- **メンテナンスが楽**: 処理が1つのアクションに集まり、重複が減ります。
- **部品に分けられる**: シェルコマンドやほかのアクションを、1つにまとめられます。

## ランナーにCLIを用意するアクションを作る {#develop-an-action-to-set-up-a-cli-on-github-actions-runners}

CI/CDのワークフローでは、クラウドサービスの操作、インフラの管理、スクリプトの実行のために、**特定のバージョンのCLIツール**が要ることがよくあります。GitHubホステッドランナーには最初から多くのツールが入っていますが、必要なバージョンがあるとは限りません。古いバージョンや、サポートの終わったバージョンならなおさらです。

ワークフローごとにCLIをインストールする代わりに、**再利用できるアクション**を作ると、次のようなよさがあります。

- どのジョブにも、同じバージョンのCLIが入る。
- インストールの処理が1か所に集まり、ワークフローがすっきりする。
- キャッシュを活かして、ワークフローを速くできる。

## CLIを用意するアクションの作り方 {#how-to-develop-a-cli-setup-action}

CLIを用意するアクションは、ランナーにCLIをインストールして設定する、**JavaScriptアクション**です。

### 手順 {#steps-to-create-the-action}

### ステップ1: ディレクトリを用意する {#step-1-set-up-the-action-directory}

ディレクトリを手動で作る手順は、次のとおりです。

1. **リポジトリに移動する**

   :::image type="content" source="media/javascript-action-root-repo.png" alt-text="JavaScriptアクションを置くリポジトリの、ルートの画面。":::

2. **アクション用のディレクトリを作る**

   `.github/actions`フォルダーの中に、`my-cli-action`というディレクトリを作ります。こうすると、アクションが整理され、GitHubがすすめる構成に沿います。

3. **作ったディレクトリに移動する**

   アクションのファイルを、このディレクトリに足していきます。

4. **ディレクトリの構成を確かめる**

   リポジトリの構成は、次のようになっているはずです。

   ```
   your-repository/
   ├── .github/
   │   ├── actions/
   │   │   ├── my-cli-action/
   ```

   :::image type="content" source="media/javascript-action-directory.png" alt-text=".github/actionsフォルダーの中に、JavaScriptアクション用のディレクトリができた画面。":::

これで、`action.yml`など、アクションに必要なファイルを作る準備ができました。

### ステップ2: action.ymlを書く {#step-2-define-the-actionyml-metadata-file}

アクションの内容を説明するaction.ymlを作ります。

```yaml
name: "Setup MyCLI"
description: "Installs MyCLI and adds it to the PATH"
author: "Your Name"

inputs:
  version:
    description: "The CLI version to install"
    required: false
    default: "latest"

runs:
  using: "node16"
  main: "index.js"
```

*using: node16*は、JavaScriptのコードをNode.js 16で動かす、という意味です。

> [!TRANSLATOR]
> `node16`は古い書き方です。今の[GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax#runsusing-for-javascript-actions)に載っているのは`node24`です。このあと出てくる`node12`も同じです（2026年12月24日に確認）。

:::image type="content" source="media/javascript-action-yaml.png" alt-text="JavaScriptアクションのaction.ymlの画面。":::

### ステップ3: CLIをインストールするスクリプトを書く {#step-3-create-a-javascript-script-to-install-the-cli}

同じディレクトリにindex.jsを作り、次のコードを書きます。

```javascript
const core = require('@actions/core');
const { execSync } = require('child_process');

async function run() {
  try {
    const version = core.getInput('version') || 'latest';

    console.log(`Installing MyCLI version: ${version}...`);

    execSync(`curl -fsSL https://cli.example.com/install.sh | sh`, { stdio: 'inherit' });

    console.log("MyCLI installed successfully.");
  } catch (error) {
    core.setFailed(`Installation failed: ${error.message}`);
  }
}

run();
```

まず、core.getInput()で、入力に指定されたCLIのバージョンを読みます。次に、curlコマンドでCLIをダウンロードしてインストールします。失敗したときは、core.setFailed()を呼んで、ワークフローを失敗にします。

:::image type="content" source="media/javascript-action-index-js.png" alt-text="index.jsのJavaScriptのコードの画面。":::

### ステップ4: アクションを試す {#step-4-test-the-action-locally}

ワークフローで本格的に使う前に、GitHubホステッドランナーで試します。リポジトリに、試すためのワークフローファイル（.github/workflows/test.yml）を作ります。

```yaml
name: Test MyCLI Setup

on:
  push:
    branches:
      - main
      - feature/*
```

**1. ワークフローを起動する**

mainブランチか、feature/*に一致するブランチにプッシュすると起動します。リポジトリのブランチの使い方に合わせて変えてください。

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
```

**2. リポジトリをチェックアウトする**

*actions/checkout@v4*で、リポジトリをランナーに取り込みます。ワークフローから、リポジトリのファイルを使えるようになります。

```yaml
      - name: Install MyCLI
        uses: ./.github/actions/my-cli-action
        with:
          version: '1.2.3'
```

**3. カスタムアクションを動かす**

*./.github/actions/my-cli-action*は、同じリポジトリの中のカスタムアクションを指しています。ディレクトリとaction.ymlが正しく用意できているかを確かめてください。versionには、インストールするCLIのバージョンを指定します。ここでは1.2.3です。

```yaml
      - name: Verify CLI Installation
        run: |
          echo "Checking MyCLI version..."
          mycli --version
```

**4. インストールできたかを確かめる**

mycli --versionを実行し、CLIのバージョンを表示して、正しくインストールされたことを確かめます。

:::image type="content" source="media/javascript-action-test.png" alt-text="JavaScriptアクションを試した結果の画面。Install MyCLIのステップが成功している。":::

### ローカルで試す {#test-locally}

ワークフローをローカルで試すには、[`act`](https://github.com/nektos/act)というCLIツールを使います。

```bash
act -j test
```

ローカルマシンの中にGitHub Actionsの環境をまねて作ってくれるので、変更をプッシュする前に、ワークフローのデバッグや確認ができます。

### 速くするコツ: キャッシュを使う {#optimization-tip-caching}

`actions/cache`アクションで、CLIをインストールしたディレクトリをキャッシュすると、ワークフローが速くなります。

```yaml
      - name: Cache MyCLI
        uses: actions/cache@v4
        with:
          path: ~/.mycli
          key: mycli-${{ runner.os }}-${{ inputs.version }}
```

次からはキャッシュしたCLIを使い回すので、準備の時間が短くなります。

### CLIを用意するアクションのベストプラクティス {#best-practices-for-cli-setup-actions}

| **ベストプラクティス** | **内容** |
| --- | --- |
| **バージョンを選べるようにする** | `inputs.version`で、CLIのバージョンを指定できるようにする |
| **エラーをきちんと扱う** | エラーが起きたら、`core.setFailed()`で終わらせる |
| **CLIをキャッシュする** | `actions/cache`で、ワークフローを速くする |
| **説明を書く** | `README.md`に、使い方と入力を書く |

## JavaScriptアクションのトラブルシューティング {#troubleshoot-javascript-actions}

JavaScriptアクションを使っていると、ワークフローの実行中に、思わぬ動きやエラー、失敗に出会うことがあります。ここからは、JavaScriptアクションの問題を見つけて直すための方法とツールを紹介します。

## よくある問題 {#common-troubleshooting-scenarios}

| 問題 | 考えられる原因 | 直し方 |
| --- | --- | --- |
| スタックトレースを出して失敗する | `index.js`の構文エラーか実行時エラー | `console.log()`を入れて、ログを確かめる |
| 入力が`undefined`になる | 入力の名前が違うか、渡していない | `action.yml`と、入力の渡し方を確かめる |
| 環境変数が設定されない | `core.exportVariable`か`process.env`の使い方が違う | 変数を設定しているコードを見直す |
| ファイルが見つからない | 相対パスが足りない | `__dirname`か、完全なパスを使う |
| キャッシュが戻らない | `key`か`path`の値が違う | キャッシュの設定とキーを確かめる |

## ログを使ってデバッグする {#use-logging-for-debugging}

### `core.info`、`core.debug`、`console.log`でログを出す {#log-messages-with-coreinfo-coredebug-and-consolelog}

```js
const core = require('@actions/core');

core.info("This is an info message");
core.debug("This is a debug message");
console.log("This is a raw console log");
```

✅ デバッグ用のログには、core.debugを使います。ACTIONS_STEP_DEBUGをtrueにしたときだけ表示されます。

### デバッグログを有効にする {#enable-debug-logging}

次の**シークレット**を設定すると、**ステップのデバッグログ**が出ます。

```
ACTIONS_STEP_DEBUG=true
```

**ランナーの診断ログ**を出すには、次のように設定します。

```
ACTIONS_RUNNER_DEBUG=true
```

### シークレットを設定する {#set-secrets-for-debugging}

1. GitHubのリポジトリを開きます。
2. **Settings** > **Secrets and variables** > **Actions**に進みます。
3. 次の名前と値で、新しいシークレットを追加します。
   - **ACTIONS_STEP_DEBUG**: `true`
   - **ACTIONS_RUNNER_DEBUG**: `true`

### ワークフローのログを調べる {#inspect-workflow-logs}

ワークフローが失敗したら、Actionsタブで失敗したジョブを選びます。ステップを1つずつ開くと、次のことが分かります。

- 詳しいログ
- 標準出力（stdout）
- スクリプトの終了コード
- 処理されなかった例外

🔍 ログの例:

```plaintext
Error: Cannot find module '@actions/core'
Require stack:
- /home/runner/work/_actions/my-org/my-action/index.js
```

✅ 直し方: npm install @actions/coreを実行して、node_modulesをコミットします。nccを使って、アクションを1つのファイルにまとめる方法もあります。

### ローカルで試す {#test-your-action-locally}

GitHub Actionsをローカルで動かすCLIツールの、actを使います。

```sh
act -j test
```

🛠 ローカルで試すときは、GitHubの環境にできるだけ近づけておきましょう。

### エラーを分かりやすく伝える {#handle-errors-gracefully}

例外を受け止めて、役に立つメッセージを出して失敗させます。

```js
try {
  // ここに処理を書く
} catch (error) {
  core.setFailed(`Action failed with error: ${error.message}`);
}
```

🔁 こうしておくと、エラーが起きたときにワークフローが止まり、読みやすいログが残ります。

### デバッグのベストプラクティス {#best-practices-for-debugging-javascript-actions}

| **やること** | **内容** |
| --- | --- |
| **core.debug()を使う** | 細かいログは、デバッグを有効にしたときだけ出す |
| **action.ymlを確かめる** | 入力と出力が正しく定義されているかを見る |
| **コードをまとめる** | `@vercel/ncc`で、JavaScriptを1つのファイルにまとめる。依存関係が減り、必要なモジュールがすべて入るので、ファイルが足りずに実行時エラーになるのを防げる |
| **actで試す** | ローカルで実行をまねて、すばやく試す |
| **try/catchを使う** | ワークフローが何も言わずに失敗するのを防ぐ |

## コンテナアクションのトラブルシューティング {#troubleshoot-docker-container-actions}

コンテナアクションは、複雑なツールや環境をまとめて、GitHub Actionsのワークフローで使うのに向いています。ただし、実行環境が切り離されているので、JavaScriptアクションよりデバッグは難しくなります。ここからは、コンテナアクションの問題を見つけ、原因を調べ、直す方法を見ていきます。

## コンテナアクションでよくある問題 {#common-issues-in-docker-container-actions}

| 問題 | 原因 | 直し方 |
| --- | --- | --- |
| アクションが始まらない | `ENTRYPOINT`か`CMD`の設定ミス | Dockerfileの`ENTRYPOINT`が正しいかを確かめる |
| 依存関係が足りない | インストールされていないか、設定が違う | 必要なパッケージが、すべてイメージに入っているかを確かめる |
| 入力が届かない | `INPUT_`で始まる環境変数を読んでいない | `process.env.INPUT_<INPUT_NAME>`（シェルなら、それに当たる書き方）を使う |
| ファイルが見つからない | コンテナの中のファイルのパスが違う | 絶対パスを使うか、ディレクトリの構成を確かめる |
| Permission deniedと出る | ファイルやスクリプトに実行権限がない | Dockerfileに`RUN chmod +x <script>`を足す |
| ネットワークの失敗 | 外部のサービスにつながらない | ネットワークの設定と、再試行の処理を確かめる |

## コンテナアクションが動く流れ {#understand-the-docker-action-lifecycle}

トラブルシューティングの前に、コンテナアクションがどう動くのかを知っておくと役に立ちます。

### 1. ワークフローが起動する {#1-workflow-trigger}

ワークフローは、設定したイベント（`push`、`pull_request`、手動の`workflow_dispatch`など）で始まります。

### 2. ランナーを用意する {#2-runner-setup}

GitHubが、ワークフローを動かすための新しい仮想マシン（**ランナー**）を用意します。ランナーは、アクションの定義をダウンロードし、依存関係を調べて、環境を整えます。

### 3. アクションの種類を見分ける {#3-action-resolution}

`action.yml`に`runs.using: docker`とあれば、GitHubはコンテナアクションとして扱います。

### 4. イメージをビルドするか、プルする {#4-image-build-or-pull}

GitHubは、アクションの`Dockerfile`からDockerイメージをビルドします。ビルド済みのイメージが指定されていれば、プルします。アクションのコードが動く環境は、このイメージで決まります。

### 5. コンテナを動かす {#5-container-execution}

ランナーは、Dockerコンテナを起動してワークスペースをマウントし、環境変数を渡します。ワークフローで定義したシークレットや入力も入っています。

### 6. エントリポイントが動く {#6-entrypoint-runs}

コンテナの中で、Dockerfileの`entrypoint`のコマンドが実行されます。カスタムアクションの処理はここで動きます。中身は、たいていスクリプトかアプリです。

### 7. 結果を受け取る {#7-result-handling}

コンテナアクションが設定した出力は、ランナーが受け取って、ワークフローのあとのステップに渡します。終わるとコンテナは止まり、ランナーは破棄されます。

> [!NOTE]
> コンテナアクションは、まっさらな切り離された環境で動きます。ファイルシステムの状態、入れておくツール、環境変数は、すべてDockerfileの中で定義しておかなければなりません。

### デバッグの方法 {#debugging-techniques}

#### 1. ログを足す {#1-add-logging}

エントリポイントのスクリプトに、echoやprintfなど、ログを出す文を足します。

```bash
echo "Starting Docker action..."
echo "Input VALUE: $INPUT_VALUE"
```

大事な入力とステップをすべてログに出しておけば、どこで失敗したのかが分かります。

#### 2. ローカルでビルドして試す {#2-build-and-test-locally}

自分のマシンのDockerで、コンテナの動きをまねてみます。

```bash
docker build -t my-action .
docker run -e INPUT_NAME=value my-action
```

環境変数は、GitHubが設定するものと同じになるようにします。

#### 3. actでワークフローをまねる {#3-use-the-act-cli-to-simulate-github-workflows}

actをインストールすると、GitHubのワークフローをローカルで動かせます。

```bash
act -j test-job
```

GitHubにプッシュしなくても、ワークフローの中でコンテナアクションを試せます。

#### 4. Dockerfileを確かめる {#4-validate-dockerfile-configuration}

ENTRYPOINTかCMDのどちらかを、必ず定義します。スクリプトはイメージにコピーして、実行権限を付けます。

```dockerfile
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]
```

### 5. GitHubのログを調べる {#5-inspect-github-logs}

失敗したワークフローの実行を選び、ステップを1つずつ開いて、次のものを調べます。

- Dockerのビルドのログ
- コンテナの標準出力と標準エラー出力
- 終了コードとスタックトレース

🔍 パッケージの不足、構文の問題、権限のエラーは、ログを見れば分かることがよくあります。

### 例: エントリポイントのエラー {#example-entry-point-error}

```plaintext
Error: container_linux.go:380: starting container process caused "exec: \"/entrypoint.sh\": permission denied"
```

✅ 直し方: DockerfileにRUN chmod +x /entrypoint.shを足します。

### 環境変数との対応 {#environment-variable-mapping}

| **GitHub側の値** | **Dockerの環境変数** |
| --- | --- |
| `with: name: test` | `INPUT_NAME=test` |
| `GITHUB_WORKSPACE` | `/github/workspace`にマウントされる |
| `GITHUB_EVENT_NAME` | ワークフローを起動したイベント |

```bash
echo "Input was $INPUT_NAME"
echo "Working dir: $GITHUB_WORKSPACE"
```

### トラブルシューティング用のシークレットを使う {#use-troubleshooting-secrets}

リポジトリかOrganizationに次のシークレットを足すと、詳しいログが出ます。

| シークレット | 働き |
| --- | --- |
| `ACTIONS_STEP_DEBUG` | デバッグログを有効にする |
| `ACTIONS_RUNNER_DEBUG` | ランナーの診断ログを有効にする |

### コンテナアクションのデバッグのベストプラクティス {#best-practices-for-docker-action-debugging}

| **ベストプラクティス** | **理由** |
| --- | --- |
| **ログをたっぷり出す** | 失敗した場所をたどれる |
| **chmod +xを忘れない** | シェルスクリプトの権限エラーを防げる |
| **スクリプトで入力を確かめる** | 足りない入力や、形の間違った入力に早く気づける |
| **コンテナの依存関係を減らす** | イメージが小さいほど、デバッグしやすい |
| **docker runかactで、ローカルで試す** | すぐに結果が分かり、すばやく直せる |

## アクションに必要なメタデータと構文 {#metadata-and-syntax-needed-to-create-an-action}

アクションを作るときも、ほかの人のアクションを調べるときも、まず`action.yml`を見ましょう。どんな入力、出力、説明、実行方法、そのほかの設定が要るのかが分かります。必須の項目と、省略できる項目があります。

| 項目 | 説明 | 必須 |
| --- | --- | :---: |
| Name | アクションの名前。ジョブの中で、どのアクションかを見分けるのに役立つ | はい |
| Description | 何をするアクションかの短い説明 | はい |
| Inputs | アクションが実行時に使うデータを渡すための入力。ランナーでは環境変数になる | いいえ |
| Outputs | このアクションが動いたあとに、ワークフローのあとのアクションが使えるデータ | いいえ |
| Runs | アクションを実行するときに動かすコマンド | はい |
| Branding | GitHub Marketplaceで、自分のアクションらしさを出して見分けやすくするバッジの、色とFeatherアイコン | いいえ |

### Inputs {#inputs}

入力は、アクションが実行時に使うデータを渡すためのパラメーターです。GitHubは、入力を環境変数として保存します。

次の例には、入力が2つあります。`firstNameStudent`は省略でき、`studentGrade`は必須です。

```yml
inputs:
  firstNameStudent:
    description: 'First name of student'
    required: false
    default: '1'
  studentGrade:
    description: 'Grade of the student'
    required: true
```

### Outputs {#outputs}

出力は、データを宣言するためのパラメーターです。先に動いたアクションが宣言した出力は、ワークフローのあとのアクションで使えます。

次の例は、生徒の成績の平均を出力として宣言しています。

```yml
outputs:
  average:
    description: 'The average grade of the students'
```

### Runs {#runs}

アクションには、実行するコマンドを定義する`runs`が必ず要ります。書き方は、コンテナアクション、JavaScriptアクション、コンポジットアクションのどれを作るかによって違います。

#### コンテナアクションの`runs` {#runs-for-docker-actions}

コンテナアクションでは、使うイメージを、`runs`の次の項目で必ず設定します。

- `using`: コンテナアクションを動かすために、`docker`と書く。
- `image`: アクションを動かすコンテナに使う、Dockerイメージ。

```yml
runs:
  using: 'docker'
  image: 'Dockerfile'
```

#### JavaScriptアクションの`runs` {#runs-for-javascript-actions}

JavaScriptアクションでは、`runs`に次の2つが必須です。

- `using`: `main`のコードを実行するアプリケーション。
- `main`: アクションのコードが入ったファイル。`using`に書いたアプリケーションが実行する。

たとえばNode.jsを使うなら、次のようになります。

```yml
runs:
  using: 'node12'
  main: 'main.js'
```

#### コンポジットアクションの`runs` {#runs-for-composite-run-steps-actions}

コンポジットアクションでは、`runs`に次の3つが必須です。

- `using`: コンポジットアクションを動かすために、`"composite"`と書く。
- `steps`: アクションを動かすステップ。
- `steps[*].run`: 動かすコマンド。直接書いても、アクションのリポジトリの中のスクリプトを指定してもよい。

たとえば、`/test/script/sh`にあるスクリプトを動かすには、次のように書きます。

```yml
runs:
  using: "composite"
  steps:
    - run: ${{ github.action_path }}/test/script.sh
      shell: bash
```

### Branding {#branding}

必須ではありませんが、アクションのバッジを好きなデザインにできる、楽しい機能もあります。バッジは、[GitHub Marketplace](https://github.com/marketplace?type=actions)でアクションの名前の横に表示されます。色と[Feather](https://feathericons.com/)のアイコンを指定します。

```yml
branding:
  icon: 'shield'
  color: 'blue'
```

次は、GitHub Marketplaceに表示されたCheckoutアクションのバッジです。

:::image type="content" source="media/actions-branding.png" alt-text="GitHub Marketplaceに表示された、アクションのバッジ。":::

## ワークフローコマンド {#workflow-commands}

ステップに合うアクションが見つかれば、ワークフローを作るのは難しくありません。思いどおりにするために、自分でアクションを作らなければならないこともありますが、ワークフローコマンド（workflow command）を使っても、ワークフローを細かく調整できます。

ワークフローコマンドは、決まった形の文字列をコンソールに出力して、GitHub Actionsのランナーに指示を伝えるものです。シェルのコマンドからも、カスタムアクションの中からも使えます。ステップの間での情報の受け渡し、デバッグやエラーのメッセージの出力、環境変数や出力パラメーターの設定、システムのパスへの追加ができます。

多くのワークフローコマンドは、次の形で`echo`を使います。ファイルに書き込んで実行するものもあります。

```bash
echo "::workflow-command parameter1={data},parameter2={data}::{command value}"
```

次の例は、デバッグ、情報、エラー、警告のメッセージを、コンソールに出力するものです。

```yml
- name: workflow commands logging messages
  run: |
    echo "::debug::This is a debug message"
    echo "This is an info message"
    echo "::error::This is an error message"
    echo "::warning::This is a warning message"
```

エラーが起きたファイル名（file）、行番号（line）、列番号（col）を付けて、ログにメッセージを出すこともできます。警告は「warning」という文字と一緒に黄色で、エラーは「error」という文字と一緒に赤で強調されます。

```bash
echo "::error file=app.js,line=10,col=15::Something went wrong"
```

ワークフローコマンドは、必ず1行で書きます。カンマや改行など、解析の邪魔になる文字は、URLエンコードしなければなりません。

たとえば、次のように何行かにわたるメッセージがあるとします。

```text
This text spans
across multiple lines
```

このメッセージは、次のようにエンコードします。

```text
This text spans%0Aacross multiple lines
```

ワークフローコマンドのほかに、終了コードを使って、アクションの状態を設定することもできます。ジョブの中で失敗の終了コードが返ると、並行して動いているアクションがすべて止まり、このあとのアクションもキャンセルされるので、大切な設定です。JavaScriptアクションなら、アクションのToolkitの`@actions/core`パッケージで、メッセージをログに出して失敗の終了コードを設定できます。コンテナアクションなら、`entrypoint.sh`で設定します。
