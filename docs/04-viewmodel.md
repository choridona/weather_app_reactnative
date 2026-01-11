# Step 4: ViewModel の実装

## このステップで学ぶこと

- React Hooks を使った状態管理
- ViewModel パターンの実装
- カスタムフックの作り方

## 4.1 ViewModel の役割

MVVM における ViewModel は、View と Model の橋渡し役です。

```
┌──────────────────────────────────────────────────────┐
│                     ViewModel                        │
├──────────────────────────────────────────────────────┤
│  責務:                                                │
│  ・Viewに表示するデータを保持                          │
│  ・ユーザーアクションを処理                            │
│  ・Serviceを呼び出してデータを取得                     │
│  ・ローディング・エラー状態を管理                       │
└──────────────────────────────────────────────────────┘
```

React では **カスタムフック** として ViewModel を実装するのが一般的です。

## 4.2 使用する React Hooks

### useState

コンポーネントの状態を管理します。

```typescript
const [count, setCount] = useState<number>(0);

// 状態を更新
setCount(1);
setCount(prev => prev + 1);
```

### useCallback

関数をメモ化して、不要な再生成を防ぎます。

```typescript
const handleClick = useCallback(() => {
  console.log('clicked');
}, []); // 依存配列が空 = 一度だけ作成
```

### useEffect

副作用（API呼び出し、イベントリスナーなど）を処理します。

```typescript
useEffect(() => {
  fetchData();
}, [dependency]); // 依存配列の値が変わると再実行
```

## 4.3 ViewModel の型定義

まず、ViewModel が提供する状態とアクションを型定義します。

```typescript
/**
 * 天気画面のViewModel状態
 */
interface WeatherViewModelState {
  weatherData: WeatherData | null;  // 天気データ
  isLoading: boolean;               // ローディング中か
  error: string | null;             // エラーメッセージ
  selectedCity: City;               // 選択中の都市
  cities: City[];                   // 都市リスト
}

/**
 * 天気画面のViewModelアクション
 */
interface WeatherViewModelActions {
  fetchWeather: () => Promise<void>;  // 天気を取得
  selectCity: (city: City) => void;   // 都市を選択
  refresh: () => Promise<void>;       // リフレッシュ
}

/**
 * 天気画面のViewModel型
 */
export type WeatherViewModel = WeatherViewModelState & WeatherViewModelActions;
```

## 4.4 カスタムフックの実装

`src/viewmodels/useWeatherViewModel.ts` を作成します。

```typescript
import { useState, useCallback, useEffect } from 'react';
import { WeatherData, City } from '../types/Weather';
import { weatherService } from '../services/WeatherService';
import { CITIES } from '../constants/cities';

export const useWeatherViewModel = (): WeatherViewModel => {
  // ========================================
  // 1. 状態の定義
  // ========================================
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<City>(CITIES[0]);

  // ========================================
  // 2. アクションの定義
  // ========================================

  /**
   * 天気情報を取得
   */
  const fetchWeather = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await weatherService.getWeather(selectedCity);
      setWeatherData(data);
    } catch (err) {
      const errorMessage = err instanceof Error
        ? err.message
        : '天気情報の取得に失敗しました';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCity]);

  /**
   * 都市を選択
   */
  const selectCity = useCallback((city: City) => {
    setSelectedCity(city);
  }, []);

  /**
   * リフレッシュ
   */
  const refresh = useCallback(async () => {
    await fetchWeather();
  }, [fetchWeather]);

  // ========================================
  // 3. 副作用の処理
  // ========================================

  // 都市が変更されたら天気情報を再取得
  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // ========================================
  // 4. 戻り値
  // ========================================
  return {
    // State
    weatherData,
    isLoading,
    error,
    selectedCity,
    cities: CITIES,
    // Actions
    fetchWeather,
    selectCity,
    refresh,
  };
};
```

## 4.5 コードの解説

### 状態管理のパターン

```typescript
// ローディング開始時
setIsLoading(true);
setError(null);

// 成功時
setWeatherData(data);

// 失敗時
setError(errorMessage);

// 完了時（成功でも失敗でも）
setIsLoading(false);
```

このパターンにより、View は3つの状態を表現できます：
1. **ローディング中**: `isLoading === true`
2. **エラー**: `error !== null`
3. **データ表示**: `weatherData !== null`

### useCallback の依存配列

```typescript
const fetchWeather = useCallback(async () => {
  // selectedCity を使っている
  const data = await weatherService.getWeather(selectedCity);
}, [selectedCity]); // 依存配列に selectedCity を指定
```

`selectedCity` が変わると `fetchWeather` が再生成されます。

### useEffect の依存配列

```typescript
useEffect(() => {
  fetchWeather();
}, [fetchWeather]); // fetchWeather が変わると実行
```

`fetchWeather` が再生成される = `selectedCity` が変わった時に実行されます。

## 4.6 使い方

View での使用例：

```typescript
const WeatherScreen: React.FC = () => {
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

  if (isLoading) {
    return <LoadingView />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={refresh} />;
  }

  return (
    <View>
      <CitySelector cities={cities} selectedCity={selectedCity} onSelectCity={selectCity} />
      {weatherData && <CurrentWeather data={weatherData} />}
    </View>
  );
};
```

## 4.7 ViewModel のメリット

1. **ロジックの分離**: View はUIのみに集中
2. **テスタビリティ**: ViewModel 単体でテスト可能
3. **再利用性**: 同じ ViewModel を複数の View で使える
4. **可読性**: 状態とアクションが明確に定義されている

## 演習問題

1. `useWeatherViewModel.ts` を作成してみましょう
2. `console.log` を追加して、状態の変化を確認してみましょう
3. 新しいアクション（例: `clearError`）を追加してみましょう

## チェックポイント

- [ ] useState, useCallback, useEffect の役割を理解した
- [ ] カスタムフックの作り方を理解した
- [ ] ViewModel パターンの利点を理解した
- [ ] ViewModel を実装した

---

次のステップ: [Step 5: View コンポーネントの実装](./05-components.md)
