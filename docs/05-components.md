# Step 5: View コンポーネントの実装

## このステップで学ぶこと

- React Native の基本コンポーネント
- StyleSheet を使ったスタイリング
- Props を使ったデータの受け渡し
- コンポーネント分割の考え方

## 5.1 React Native の基本コンポーネント

Web の HTML 要素とは異なり、React Native には専用のコンポーネントがあります。

| Web (HTML) | React Native |
|------------|--------------|
| `<div>` | `<View>` |
| `<p>`, `<span>` | `<Text>` |
| `<img>` | `<Image>` |
| `<button>` | `<TouchableOpacity>` |
| `<input>` | `<TextInput>` |
| `<ul>` + scroll | `<ScrollView>`, `<FlatList>` |

## 5.2 StyleSheet の使い方

React Native では CSS ではなく、JavaScript オブジェクトでスタイルを定義します。

```typescript
import { StyleSheet, View, Text } from 'react-native';

const MyComponent = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Hello</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
});
```

**ポイント**:
- プロパティ名はキャメルケース（`background-color` → `backgroundColor`）
- 数値は自動的に `dp`（密度非依存ピクセル）として扱われる
- `flex` レイアウトがデフォルト

## 5.3 コンポーネントの分割

1つの大きなコンポーネントより、小さな再利用可能なコンポーネントに分割します。

```
WeatherScreen (画面)
├── CitySelector (都市選択)
├── CurrentWeather (現在の天気)
├── HourlyForecast (時間別予報)
├── DailyForecast (週間予報)
├── LoadingView (ローディング)
└── ErrorView (エラー表示)
```

## 5.4 コンポーネント実装例

### LoadingView

シンプルなローディング表示：

```typescript
// src/views/components/LoadingView.tsx
import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export const LoadingView: React.FC = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

### ErrorView

Props を受け取るコンポーネント：

```typescript
// src/views/components/ErrorView.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({ message, onRetry }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>⚠️</Text>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryText}>再試行</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

**ポイント**:
- `interface` で Props の型を定義
- `React.FC<Props>` で型安全なコンポーネント
- 分割代入で Props を受け取る

### CitySelector

横スクロール可能な都市選択：

```typescript
// src/views/components/CitySelector.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { City } from '../../types/Weather';

interface CitySelectorProps {
  cities: City[];
  selectedCity: City;
  onSelectCity: (city: City) => void;
}

export const CitySelector: React.FC<CitySelectorProps> = ({
  cities,
  selectedCity,
  onSelectCity,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {cities.map((city) => (
          <TouchableOpacity
            key={city.name}
            style={[
              styles.cityButton,
              selectedCity.name === city.name && styles.selectedButton,
            ]}
            onPress={() => onSelectCity(city)}
          >
            <Text
              style={[
                styles.cityText,
                selectedCity.name === city.name && styles.selectedText,
              ]}
            >
              {city.nameJa}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};
```

**ポイント**:
- `ScrollView` + `horizontal` で横スクロール
- `map()` でリストをレンダリング
- 条件付きスタイル: `style={[base, condition && additional]}`

### CurrentWeather

現在の天気を表示：

```typescript
// src/views/components/CurrentWeather.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WeatherData } from '../../types/Weather';
import { getWeatherIcon } from '../../constants/cities';

interface CurrentWeatherProps {
  data: WeatherData;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ data }) => {
  const { current, location } = data;

  return (
    <View style={styles.container}>
      <Text style={styles.location}>{location}</Text>
      <Text style={styles.icon}>{getWeatherIcon(current.weatherCode)}</Text>
      <Text style={styles.temperature}>{current.temperature}°</Text>
      <Text style={styles.description}>{current.weatherDescription}</Text>
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>湿度</Text>
          <Text style={styles.detailValue}>{current.humidity}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>風速</Text>
          <Text style={styles.detailValue}>{current.windSpeed} km/h</Text>
        </View>
      </View>
    </View>
  );
};
```

### HourlyForecast

時間別の予報を横スクロールで表示：

```typescript
// src/views/components/HourlyForecast.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { getWeatherIcon } from '../../constants/cities';

interface HourlyForecastProps {
  data: {
    time: string;
    temperature: number;
    weatherCode: number;
  }[];
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ data }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>時間ごとの予報</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {data.slice(0, 12).map((hour, index) => (
          <View key={index} style={styles.hourItem}>
            <Text style={styles.time}>{hour.time}</Text>
            <Text style={styles.icon}>{getWeatherIcon(hour.weatherCode)}</Text>
            <Text style={styles.temp}>{hour.temperature}°</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};
```

### DailyForecast

週間予報をリスト表示：

```typescript
// src/views/components/DailyForecast.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getWeatherIcon } from '../../constants/cities';

interface DailyForecastProps {
  data: {
    date: string;
    maxTemp: number;
    minTemp: number;
    weatherCode: number;
  }[];
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ data }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>週間予報</Text>
      {data.map((day, index) => (
        <View key={index} style={styles.dayRow}>
          <Text style={styles.date}>{index === 0 ? '今日' : day.date}</Text>
          <Text style={styles.icon}>{getWeatherIcon(day.weatherCode)}</Text>
          <View style={styles.tempContainer}>
            <Text style={styles.maxTemp}>{day.maxTemp}°</Text>
            <Text style={styles.minTemp}>{day.minTemp}°</Text>
          </View>
        </View>
      ))}
    </View>
  );
};
```

## 5.5 index.ts でまとめてエクスポート

```typescript
// src/views/components/index.ts
export { CitySelector } from './CitySelector';
export { CurrentWeather } from './CurrentWeather';
export { HourlyForecast } from './HourlyForecast';
export { DailyForecast } from './DailyForecast';
export { LoadingView } from './LoadingView';
export { ErrorView } from './ErrorView';
```

これにより、インポートが簡潔になります：

```typescript
// Before
import { CitySelector } from '../components/CitySelector';
import { CurrentWeather } from '../components/CurrentWeather';

// After
import { CitySelector, CurrentWeather } from '../components';
```

## 演習問題

1. 各コンポーネントを作成してみましょう
2. スタイルを変更して、見た目をカスタマイズしてみましょう
3. 新しいコンポーネント（例: ヘッダー）を追加してみましょう

## チェックポイント

- [ ] React Native の基本コンポーネントを理解した
- [ ] StyleSheet の使い方を理解した
- [ ] Props を使ったデータの受け渡しを理解した
- [ ] 各コンポーネントを実装した

---

次のステップ: [Step 6: 画面の組み立てと完成](./06-screen.md)
