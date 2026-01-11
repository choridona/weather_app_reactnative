# Step 2: 型定義とデータモデルの作成

## このステップで学ぶこと

- TypeScript の型定義の書き方
- API レスポンスに合わせた型の設計
- 型を使うメリット

## 2.1 なぜ型定義が重要か？

TypeScript で型を定義することで：

1. **コンパイル時のエラー検出**: 実行前にミスを発見できる
2. **IDE サポート**: 補完が効くようになる
3. **ドキュメント**: コードを見れば型がわかる
4. **リファクタリング**: 安全にコードを変更できる

## 2.2 Open-Meteo API について

このアプリでは [Open-Meteo API](https://open-meteo.com/) を使います。

**特徴**:
- 無料で使える
- APIキー不要
- 天気予報データを提供

**API レスポンス例**:

```json
{
  "latitude": 35.6762,
  "longitude": 139.6503,
  "timezone": "Asia/Tokyo",
  "current_weather": {
    "temperature": 15.2,
    "windspeed": 10.5,
    "winddirection": 180,
    "weathercode": 0,
    "time": "2024-01-15T10:00"
  },
  "hourly": {
    "time": ["2024-01-15T00:00", ...],
    "temperature_2m": [10.5, 11.2, ...],
    "weathercode": [0, 1, ...],
    "relative_humidity_2m": [65, 70, ...]
  },
  "daily": {
    "time": ["2024-01-15", ...],
    "weathercode": [0, 1, ...],
    "temperature_2m_max": [15.0, 16.2, ...],
    "temperature_2m_min": [5.0, 6.2, ...]
  }
}
```

## 2.3 型定義ファイルの作成

`src/types/Weather.ts` を作成します。

```typescript
/**
 * 天気情報の型定義
 * Open-Meteo APIのレスポンスに基づく
 */

// 現在の天気データ
export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  time: string;
}

// 時間ごとの予報データ
export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  weathercode: number[];
  relative_humidity_2m: number[];
}

// 日ごとの予報データ
export interface DailyWeather {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
}

// APIレスポンス全体
export interface WeatherApiResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current_weather: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
}
```

**解説**:
- `interface`: オブジェクトの形を定義
- `export`: 他のファイルから使えるようにする
- 配列は `型名[]` で表現

## 2.4 アプリ内で使う型を定義

API のレスポンスをそのまま使うより、アプリ用に変換した型を作ると便利です。

```typescript
// アプリ内で使用する天気データモデル
export interface WeatherData {
  location: string;
  current: {
    temperature: number;
    weatherCode: number;
    weatherDescription: string;
    windSpeed: number;
    humidity: number;
  };
  hourly: {
    time: string;
    temperature: number;
    weatherCode: number;
  }[];
  daily: {
    date: string;
    maxTemp: number;
    minTemp: number;
    weatherCode: number;
  }[];
}

// 都市情報
export interface City {
  name: string;
  nameJa: string;
  latitude: number;
  longitude: number;
}
```

**ポイント**:
- API の型（snake_case）とアプリの型（camelCase）を分ける
- アプリ用の型では、表示に必要な情報のみを持つ

## 2.5 定数ファイルの作成

`src/constants/cities.ts` を作成します。

```typescript
import { City } from '../types/Weather';

/**
 * 選択可能な都市リスト
 */
export const CITIES: City[] = [
  {
    name: 'Tokyo',
    nameJa: '東京',
    latitude: 35.6762,
    longitude: 139.6503,
  },
  {
    name: 'Osaka',
    nameJa: '大阪',
    latitude: 34.6937,
    longitude: 135.5023,
  },
  // ... 他の都市
];

/**
 * 天気コードから天気の説明を取得
 */
export const WEATHER_CODES: { [key: number]: { description: string; icon: string } } = {
  0: { description: '快晴', icon: '☀️' },
  1: { description: '晴れ', icon: '🌤️' },
  2: { description: '一部曇り', icon: '⛅' },
  3: { description: '曇り', icon: '☁️' },
  // ... 他のコード
};

/**
 * 天気コードから説明を取得するヘルパー関数
 */
export const getWeatherDescription = (code: number): string => {
  return WEATHER_CODES[code]?.description ?? '不明';
};

/**
 * 天気コードからアイコンを取得するヘルパー関数
 */
export const getWeatherIcon = (code: number): string => {
  return WEATHER_CODES[code]?.icon ?? '❓';
};
```

**解説**:
- `{ [key: number]: ... }`: オブジェクトのキーの型を指定
- `??`: Null合体演算子（左側がnull/undefinedなら右側を使う）

## 2.6 型の使い方

型を定義すると、以下のような恩恵を受けられます：

```typescript
// 型を使うと、プロパティの補完が効く
const city: City = {
  name: 'Tokyo',
  nameJa: '東京',
  latitude: 35.6762,
  longitude: 139.6503,
};

// 間違った型を代入するとエラー
// city.latitude = "35.6762"; // Error: string は number に代入できません

// 配列にも型が効く
const cities: City[] = [city];
cities.forEach(c => {
  console.log(c.nameJa); // 補完が効く
});
```

## 演習問題

1. `src/types/Weather.ts` ファイルを作成してみましょう
2. 新しい都市（例：京都）を `CITIES` 配列に追加してみましょう
3. 新しい天気コード（例：`77: { description: 'あられ', icon: '🌨️' }`）を追加してみましょう

## チェックポイント

- [ ] `Weather.ts` で型を定義した
- [ ] `cities.ts` で定数を定義した
- [ ] 型の恩恵（補完、エラー検出）を確認した

---

次のステップ: [Step 3: API サービスの実装](./03-service.md)
