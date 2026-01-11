# Step 1: プロジェクトのセットアップ

## このステップで学ぶこと

- Expo プロジェクトの作成方法
- プロジェクト構成の理解
- 基本的なファイルの役割

## 1.1 Expo プロジェクトの作成

ターミナルで以下のコマンドを実行します：

```bash
# Expo プロジェクトを作成
npx create-expo-app@latest WeatherApp --template blank-typescript

# プロジェクトディレクトリに移動
cd WeatherApp
```

### WSL環境の場合

WSL（Windows Subsystem for Linux）を使用する場合は、以下の点に注意してください：

**推奨設定**:
- WSL2を使用する（WSL1より性能が良い）
- プロジェクトはWSLファイルシステム内（`/home/ユーザー名/`）に作成する
  - Windowsドライブ（`/mnt/c/`）はファイルI/Oが遅いため非推奨

**Node.jsのインストール**（WSL内で実行）:
```bash
# nvmをインストール
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc

# Node.js v20をインストール
nvm install 20
```

**開発サーバーの起動**:
```bash
# トンネルモードで起動（実機テスト用）
npx expo start --tunnel

# Webブラウザで確認する場合
npm run web
```

**制限事項**:
| 機能 | WSLでの利用可否 |
|------|----------------|
| iOS シミュレータ | 不可（macOS専用） |
| Android エミュレータ | Windows側との連携が必要 |
| Expo Go（実機） | `--tunnel`オプションで利用可能 |
| Web ブラウザ | 利用可能 |

## 1.2 生成されるファイルの説明

### package.json

プロジェクトの依存関係を管理するファイルです。

```json
{
  "name": "weather-app",
  "version": "1.0.0",
  "main": "expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~54.0.0",
    "expo-status-bar": "~2.2.0",
    "react": "18.3.1",
    "react-native": "0.77.1"
  },
  "devDependencies": {
    "@babel/core": "^7.24.0",
    "@types/react": "~18.3.0",
    "typescript": "~5.3.3"
  }
}
```

**ポイント**:
- `scripts`: よく使うコマンドのショートカット
- `dependencies`: 本番環境で必要なパッケージ
- `devDependencies`: 開発時のみ必要なパッケージ

### app.json

Expo アプリの設定ファイルです。

```json
{
  "expo": {
    "name": "WeatherApp",
    "slug": "weather-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    }
  }
}
```

**ポイント**:
- `name`: アプリの表示名
- `icon`: アプリアイコン
- `splash`: 起動時のスプラッシュ画面

### tsconfig.json

TypeScript の設定ファイルです。

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**ポイント**:
- `strict: true`: 厳格な型チェックを有効化
- `paths`: インポートパスのエイリアス設定

## 1.3 フォルダ構成を作成する

MVVMアーキテクチャに従ったフォルダ構成を作成します。

```bash
# フォルダを作成
mkdir -p src/{models,viewmodels,views,services,hooks,types,constants}
mkdir -p src/views/{screens,components}
```

作成後の構成：

```
WeatherApp/
├── App.tsx
├── src/
│   ├── types/          # 型定義
│   ├── constants/      # 定数
│   ├── services/       # API通信
│   ├── viewmodels/     # ViewModel
│   └── views/
│       ├── screens/    # 画面コンポーネント
│       └── components/ # 部品コンポーネント
└── assets/
```

## 1.4 開発サーバーの起動

```bash
# 依存関係をインストール
npm install

# 開発サーバーを起動
npm start
```

QRコードが表示されるので、スマートフォンの Expo Go アプリでスキャンすると、実機でアプリを確認できます。

## 演習問題

1. プロジェクトを作成し、開発サーバーを起動してみましょう
2. `App.tsx` を開いて、表示されているテキストを変更してみましょう
3. 保存後、アプリが自動的に更新されることを確認しましょう（ホットリロード）

## チェックポイント

- [ ] プロジェクトが正常に作成された
- [ ] 開発サーバーが起動した
- [ ] ホットリロードが動作することを確認した
- [ ] MVVM用のフォルダ構成を作成した

---

次のステップ: [Step 2: 型定義とデータモデルの作成](./02-types.md)
