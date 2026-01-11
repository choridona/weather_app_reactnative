# WeatherApp

React Native + Expo で作成した天気アプリです。MVVMアーキテクチャを採用し、学習用のハンズオン資料も含まれています。

## 機能

- デフォルト5都市（東京、大阪、名古屋、札幌、福岡）の天気情報を表示
- **ハンバーガーメニューから都市設定画面にアクセス**
- **都市設定画面で都市を追加・削除可能**
- 水平スクロールの都市セレクターで素早く都市を切り替え
- 現在の天気、時間別予報（12時間）、週間予報を表示
- Pull-to-Refresh で最新情報を取得
- **選択した都市とカスタム都市をAsyncStorageで永続化（アプリ再起動後も保持）**
- Open-Meteo API を使用（無料・APIキー不要）

## 必要環境

- Node.js v18 以上
- npm または yarn
- iOS: Xcode（シミュレータ使用時）
- Android: Android Studio（エミュレータ使用時）
- Expo Go アプリ（実機での確認用）

## Node.js / npm のインストール

`npm: command not found` エラーが出る場合は、Node.js をインストールしてください。

### 方法1: 公式インストーラー（推奨・初心者向け）

1. [Node.js 公式サイト](https://nodejs.org/ja) にアクセス
2. 「LTS（推奨版）」をダウンロード
3. インストーラーを実行
4. ターミナルを再起動

```bash
# インストール確認
node -v
npm -v
```

### 方法2: Homebrew（macOS）

```bash
# Homebrew がない場合は先にインストール
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.js をインストール
brew install node

# インストール確認
node -v
npm -v
```

### 方法3: nvm（複数バージョン管理したい場合）

```bash
# nvm をインストール
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# ターミナルを再起動、または以下を実行
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Node.js v20 をインストール
nvm install 20

# インストール確認
node -v
npm -v
```

## セットアップ

```bash
# プロジェクトディレクトリに移動
cd WeatherApp

# 依存関係をインストール
npm install
```

## 起動方法

```bash
# 開発サーバーを起動
npm start
```

起動後、ターミナルに表示されるQRコードをスマートフォンのExpo Goアプリでスキャンするか、以下のキーを押して起動できます：

| キー | 動作 |
|------|------|
| `i` | iOSシミュレータで起動 |
| `a` | Androidエミュレータで起動 |
| `w` | Webブラウザで起動 |

### プラットフォーム別起動

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## テスト

```bash
# テスト実行
npm test

# ウォッチモード
npm run test:watch

# カバレッジ付き
npm run test:coverage
```

## プロジェクト構成

```
WeatherApp/
├── App.tsx                      # エントリーポイント
├── src/
│   ├── types/                   # 型定義
│   │   └── Weather.ts           # City, WeatherData, UserSettings
│   ├── constants/               # 定数
│   │   └── cities.ts
│   ├── services/                # API通信層・ストレージ層（Model）
│   │   ├── WeatherService.ts    # 天気API通信
│   │   └── SettingsStorage.ts   # ユーザー設定の永続化
│   ├── viewmodels/              # ViewModel層
│   │   └── useWeatherViewModel.ts
│   ├── views/                   # View層
│   │   ├── screens/
│   │   │   ├── WeatherScreen.tsx    # メイン画面
│   │   │   └── CitySettingsScreen.tsx # 都市設定画面
│   │   └── components/
│   │       ├── Header.tsx           # ヘッダー（ハンバーガーメニュー付き）
│   │       ├── HamburgerIcon.tsx    # ハンバーガーメニューアイコン
│   │       ├── SideMenu.tsx         # ナビゲーションメニュー
│   │       ├── CitySelector.tsx     # 都市セレクター（水平スクロール）
│   │       ├── CurrentWeather.tsx
│   │       ├── HourlyForecast.tsx
│   │       ├── DailyForecast.tsx
│   │       ├── LoadingView.tsx
│   │       └── ErrorView.tsx
│   └── __tests__/               # テストファイル
└── docs/                        # 学習用ハンズオン資料
```

## アーキテクチャ（MVVM）

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│    View     │ ←→  │  ViewModel   │ ←→  │   Model     │
│  (Screen/   │     │  (Custom     │     │  (Service/  │
│  Component) │     │   Hooks)     │     │   Types)    │
└─────────────┘     └──────────────┘     └─────────────┘
```

- **View**: UI の描画、ユーザーインタラクション
- **ViewModel**: 状態管理、ビジネスロジック、画面遷移
- **Model**: データ構造、API通信、ストレージ

## アプリの動作フロー

```
1. メイン画面表示
   ├── 都市セレクターから都市を選択 → 天気情報更新
   └── ハンバーガーメニューをタップ
       └── サイドメニュー表示
           └── 「都市設定」をタップ
               └── 都市設定画面に遷移
                   ├── 都市を追加（プリセットから選択）
                   └── カスタム都市を削除
                       └── 「戻る」で メイン画面へ
                           └── 都市セレクターに反映
```

## 学習資料

[docs/](./docs/) フォルダにステップ別のハンズオン資料があります：

1. [00-overview.md](./docs/00-overview.md) - 概要
2. [01-setup.md](./docs/01-setup.md) - プロジェクトセットアップ
3. [02-types.md](./docs/02-types.md) - 型定義とデータモデル
4. [03-service.md](./docs/03-service.md) - APIサービスの実装
5. [04-viewmodel.md](./docs/04-viewmodel.md) - ViewModelの実装
6. [05-components.md](./docs/05-components.md) - Viewコンポーネントの実装
7. [06-screen.md](./docs/06-screen.md) - 画面の組み立てと完成
8. [07-settings-storage.md](./docs/07-settings-storage.md) - 設定の永続化（AsyncStorage）
9. [08-hamburger-menu.md](./docs/08-hamburger-menu.md) - ハンバーガーメニューと都市設定画面

## 使用技術

- [React Native](https://reactnative.dev/) - クロスプラットフォームモバイルアプリ開発
- [Expo](https://expo.dev/) - React Native 開発プラットフォーム
- [TypeScript](https://www.typescriptlang.org/) - 型安全な JavaScript
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) - ローカルストレージ
- [Jest](https://jestjs.io/) - テストフレームワーク
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/) - コンポーネントテスト

## API

[Open-Meteo](https://open-meteo.com/) - 無料の天気API（APIキー不要）
