# React Native + Expo ハンズオン学習ガイド

## 概要

このガイドでは、React Native と Expo を使って天気アプリを作成しながら、モバイルアプリ開発の基礎を学びます。

## 学習目標

1. React Native と Expo の基本的な使い方を理解する
2. MVVM（Model-View-ViewModel）アーキテクチャを実践的に学ぶ
3. TypeScript を使った型安全な開発を体験する
4. 外部 API との連携方法を習得する
5. AsyncStorage を使ったデータの永続化を理解する
6. ハンバーガーメニューなどのUIパターンを実装する

## プロジェクト構成

```
WeatherApp/
├── App.tsx                    # エントリーポイント
├── src/
│   ├── types/                 # 型定義
│   │   └── Weather.ts         # City, WeatherData, UserSettings
│   ├── constants/             # 定数
│   │   └── cities.ts
│   ├── services/              # API通信層・ストレージ層
│   │   ├── WeatherService.ts  # 天気API通信
│   │   └── SettingsStorage.ts # ユーザー設定の永続化
│   ├── viewmodels/            # ViewModel層
│   │   └── useWeatherViewModel.ts
│   └── views/                 # View層
│       ├── screens/
│       │   └── WeatherScreen.tsx
│       └── components/
│           ├── Header.tsx         # ヘッダー（ハンバーガーメニュー付き）
│           ├── HamburgerIcon.tsx  # ハンバーガーメニューアイコン
│           ├── SideMenu.tsx       # サイドメニュー（都市選択）
│           ├── CitySelector.tsx   # 都市選択（旧UI）
│           ├── CurrentWeather.tsx
│           ├── HourlyForecast.tsx
│           ├── DailyForecast.tsx
│           ├── LoadingView.tsx
│           └── ErrorView.tsx
└── docs/                      # 学習資料
```

## MVVM アーキテクチャとは？

MVVM は以下の3つの層で構成されます：

```
┌─────────────────────────────────────────────────────────┐
│                         View                            │
│  ・UIの描画                                              │
│  ・ユーザーインタラクションの受付                          │
│  ・ViewModelの状態を表示                                  │
└─────────────────────────────────────────────────────────┘
                          ↕ データバインディング
┌─────────────────────────────────────────────────────────┐
│                      ViewModel                          │
│  ・Viewの状態を管理                                       │
│  ・ビジネスロジックをカプセル化                            │
│  ・ModelとViewの橋渡し                                   │
└─────────────────────────────────────────────────────────┘
                          ↕ データアクセス
┌─────────────────────────────────────────────────────────┐
│                        Model                            │
│  ・データ構造の定義                                       │
│  ・API通信                                               │
│  ・データの永続化（AsyncStorage）                          │
└─────────────────────────────────────────────────────────┘
```

## ハンズオンの進め方

以下のステップに沿って進めてください：

1. **Step 1**: プロジェクトのセットアップ
2. **Step 2**: 型定義とデータモデルの作成
3. **Step 3**: API サービスの実装
4. **Step 4**: ViewModel の実装
5. **Step 5**: View コンポーネントの実装
6. **Step 6**: 画面の組み立てと完成
7. **Step 7**: 設定の永続化（AsyncStorage）
8. **Step 8**: ハンバーガーメニューの実装

各ステップごとに、概念の説明 → コード解説 → 実践 の流れで学習を進めます。

## 使用する技術

- **React Native**: クロスプラットフォームモバイルアプリ開発フレームワーク
- **Expo**: React Native の開発環境・ツールチェーン
- **TypeScript**: 型安全な JavaScript
- **AsyncStorage**: React Native 用のローカルストレージ
- **Open-Meteo API**: 無料の天気情報 API（APIキー不要）

## 前提条件

- Node.js（v18 以上）がインストールされていること
- npm または yarn が使えること
- VS Code などのエディタ
- Expo Go アプリ（スマートフォン用、任意）

## 対応環境

このハンズオンは以下の環境で実行できます：

| 環境 | 対応状況 | 備考 |
|------|----------|------|
| macOS | 対応 | iOS/Android/Web すべて利用可能 |
| Windows（WSL2） | 対応 | Web と実機テスト（tunnel経由）を推奨 |
| Windows（PowerShell） | 対応 | Android/Web が利用可能 |
| Linux | 対応 | Android/Web が利用可能 |

**WSL環境での注意点**:
- WSL2の使用を推奨
- プロジェクトはWSLファイルシステム内に配置
- 実機テストは `npx expo start --tunnel` で起動
- 詳細は [Step 1: プロジェクトのセットアップ](./01-setup.md) を参照

次のステップ: [Step 1: プロジェクトのセットアップ](./01-setup.md)
