# Step 6: 画面の組み立てと完成

## このステップで学ぶこと

- コンポーネントを組み合わせて画面を作成
- SafeAreaView の使い方
- Pull-to-Refresh の実装
- 条件分岐によるUI切り替え

## 6.1 画面コンポーネントの役割

画面（Screen）コンポーネントは以下の役割を持ちます：

1. ViewModel を使用して状態を取得
2. 状態に応じたUIを表示
3. 子コンポーネントにデータとアクションを渡す

```
┌─────────────────────────────────────────────────────────┐
│                    WeatherScreen                        │
├─────────────────────────────────────────────────────────┤
│  1. useWeatherViewModel() で状態を取得                   │
│  2. 条件に応じて表示を切り替え                            │
│     - isLoading → LoadingView                           │
│     - error → ErrorView                                 │
│     - data → 天気情報を表示                              │
│  3. コンポーネントにpropsを渡す                           │
└─────────────────────────────────────────────────────────┘
```

## 6.2 WeatherScreen の実装

`src/views/screens/WeatherScreen.tsx`:

```typescript
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useWeatherViewModel } from '../../viewmodels/useWeatherViewModel';
import {
  CitySelector,
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  LoadingView,
  ErrorView,
} from '../components';

/**
 * 天気画面（メイン画面）
 */
export const WeatherScreen: React.FC = () => {
  // 1. ViewModelを使用
  const viewModel = useWeatherViewModel();

  const {
    weatherData,
    isLoading,
    error,
    selectedCity,
    cities,
    selectCity,
    refresh,
  } = viewModel;

  // 2. 初回ローディング時
  if (isLoading && !weatherData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        <LoadingView />
      </SafeAreaView>
    );
  }

  // 3. エラー時（データがない場合）
  if (error && !weatherData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        <ErrorView message={error} onRetry={refresh} />
      </SafeAreaView>
    );
  }

  // 4. データ表示
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} />
        }
      >
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        {weatherData && (
          <>
            <CurrentWeather data={weatherData} />
            <HourlyForecast data={weatherData.hourly} />
            <DailyForecast data={weatherData.daily} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    // AndroidではStatusBarの高さ分のパディングを追加
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  scrollView: {
    flex: 1,
  },
});
```

## 6.3 コードの解説

### SafeAreaView

ノッチやホームインジケーターを避けて表示します。

```typescript
<SafeAreaView style={styles.container}>
  {/* コンテンツ */}
</SafeAreaView>
```

**注意**: `SafeAreaView` は iOS では正しく動作しますが、Android ではステータスバーの高さを考慮しません。そのため、`Platform` を使って Android 用のパディングを追加する必要があります：

```typescript
import { Platform, StatusBar as RNStatusBar } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // AndroidではStatusBarの高さ分のパディングを追加
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
});
```

### StatusBar

ステータスバー（時刻、電池残量など）のスタイルを設定：

```typescript
<StatusBar style="auto" />
// "auto" | "inverted" | "light" | "dark"
```

### RefreshControl（Pull-to-Refresh）

下に引っ張って更新する機能：

```typescript
<ScrollView
  refreshControl={
    <RefreshControl
      refreshing={isLoading}  // ローディング中かどうか
      onRefresh={refresh}      // 引っ張った時のコールバック
    />
  }
>
```

### 条件分岐のパターン

```typescript
// パターン1: 早期リターン
if (isLoading && !weatherData) {
  return <LoadingView />;
}

// パターン2: 三項演算子
{isLoading ? <LoadingView /> : <DataView />}

// パターン3: && 演算子
{weatherData && <DataView data={weatherData} />}

// パターン4: フラグメント
{weatherData && (
  <>
    <ComponentA />
    <ComponentB />
  </>
)}
```

## 6.4 App.tsx の実装

`App.tsx`:

```typescript
import React from 'react';
import { WeatherScreen } from './src/views/screens/WeatherScreen';

export default function App() {
  return <WeatherScreen />;
}
```

## 6.5 完成！

これでアプリが完成しました！以下のコマンドで起動できます：

```bash
npm install
npm start
```

## 6.6 アプリの動作フロー

```
┌──────────────────────────────────────────────────────────────┐
│ 1. アプリ起動                                                  │
│    └─ App.tsx が WeatherScreen をレンダリング                  │
├──────────────────────────────────────────────────────────────┤
│ 2. WeatherScreen で useWeatherViewModel() を呼び出し          │
│    └─ ViewModel が初期化される                                 │
│    └─ useEffect で fetchWeather() が実行される                 │
├──────────────────────────────────────────────────────────────┤
│ 3. API 呼び出し中                                              │
│    └─ isLoading = true                                        │
│    └─ LoadingView が表示される                                 │
├──────────────────────────────────────────────────────────────┤
│ 4. API レスポンス受信                                          │
│    └─ weatherData にデータがセットされる                        │
│    └─ isLoading = false                                       │
│    └─ 天気情報が表示される                                      │
├──────────────────────────────────────────────────────────────┤
│ 5. ユーザーが都市を選択                                         │
│    └─ selectCity() が呼ばれる                                  │
│    └─ selectedCity が更新される                                │
│    └─ useEffect で fetchWeather() が再実行される               │
├──────────────────────────────────────────────────────────────┤
│ 6. ユーザーが Pull-to-Refresh                                  │
│    └─ refresh() が呼ばれる                                     │
│    └─ 最新データを再取得                                        │
└──────────────────────────────────────────────────────────────┘
```

## 演習問題

1. WeatherScreen を実装して、アプリを起動してみましょう
2. 新しい都市を追加して、正しく動作するか確認しましょう
3. スタイルをカスタマイズして、オリジナルのデザインにしてみましょう

## 発展課題

1. **ダークモード対応**: `useColorScheme` を使ってダークモードに対応
2. **位置情報取得**: `expo-location` を使って現在地の天気を表示
3. **アニメーション**: `react-native-reanimated` でアニメーションを追加

さらに機能を拡張したい場合は、次のステップに進んでください：

- [Step 7: 設定の永続化（AsyncStorage）](./07-settings-storage.md) - 選択した都市を保存
- [Step 8: ハンバーガーメニューの実装](./08-hamburger-menu.md) - サイドメニューで都市を選択

## チェックポイント

- [ ] WeatherScreen を実装した
- [ ] アプリが正常に起動した
- [ ] 都市選択が動作した
- [ ] Pull-to-Refresh が動作した
- [ ] MVVM の全体像を理解した

---

おめでとうございます！これでReact Native + Expo を使った天気アプリが完成しました。

[概要に戻る](./00-overview.md)
