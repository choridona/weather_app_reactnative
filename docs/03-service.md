# Step 3: API サービスの実装

## このステップで学ぶこと

- fetch API を使った HTTP 通信
- サービス層の設計パターン
- データの変換処理

## 3.1 サービス層の役割

MVVM アーキテクチャにおいて、サービス層は **Model** の一部として機能します。

```
┌─────────────┐
│   Service   │ ← 外部 API との通信を担当
├─────────────┤
│   ・API 呼び出し
│   ・レスポンスの変換
│   ・エラーハンドリング
└─────────────┘
```

**なぜサービス層を分離するか？**

1. **テスタビリティ**: API 呼び出しをモック可能
2. **再利用性**: 複数の画面から同じサービスを使える
3. **関心の分離**: ViewModel は API の詳細を知らなくてよい

## 3.2 WeatherService の実装

`src/services/WeatherService.ts` を作成します。

```typescript
import { WeatherApiResponse, WeatherData, City } from '../types/Weather';
import { getWeatherDescription } from '../constants/cities';

/**
 * 天気情報を取得するサービスクラス
 * Open-Meteo API（無料・API キー不要）を使用
 */
class WeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  /**
   * 指定した都市の天気情報を取得
   */
  async getWeather(city: City): Promise<WeatherData> {
    // 1. URLパラメータを構築
    const params = new URLSearchParams({
      latitude: city.latitude.toString(),
      longitude: city.longitude.toString(),
      current_weather: 'true',
      hourly: 'temperature_2m,weathercode,relative_humidity_2m',
      daily: 'weathercode,temperature_2m_max,temperature_2m_min',
      timezone: 'Asia/Tokyo',
      forecast_days: '7',
    });

    // 2. API を呼び出す
    const response = await fetch(`${this.baseUrl}?${params}`);

    // 3. エラーチェック
    if (!response.ok) {
      throw new Error(`天気情報の取得に失敗しました: ${response.status}`);
    }

    // 4. JSON をパース
    const data: WeatherApiResponse = await response.json();

    // 5. アプリ用の形式に変換して返す
    return this.transformResponse(data, city);
  }

  // ... 続く
}
```

**解説**:
- `async/await`: 非同期処理を同期的に書ける
- `Promise<WeatherData>`: 戻り値の型を明示
- `URLSearchParams`: URL パラメータを安全に構築

## 3.3 データ変換メソッド

API レスポンスをアプリ用の形式に変換します。

```typescript
/**
 * APIレスポンスをアプリ内で使用する形式に変換
 */
private transformResponse(response: WeatherApiResponse, city: City): WeatherData {
  // 現在時刻のインデックスを取得
  const currentHourIndex = this.getCurrentHourIndex(response.hourly.time);

  return {
    location: city.nameJa,
    current: {
      temperature: Math.round(response.current_weather.temperature),
      weatherCode: response.current_weather.weathercode,
      weatherDescription: getWeatherDescription(response.current_weather.weathercode),
      windSpeed: response.current_weather.windspeed,
      humidity: response.hourly.relative_humidity_2m[currentHourIndex] ?? 0,
    },
    hourly: response.hourly.time
      .slice(currentHourIndex, currentHourIndex + 24)
      .map((time, index) => ({
        time: this.formatTime(time),
        temperature: Math.round(response.hourly.temperature_2m[currentHourIndex + index]),
        weatherCode: response.hourly.weathercode[currentHourIndex + index],
      })),
    daily: response.daily.time.map((date, index) => ({
      date: this.formatDate(date),
      maxTemp: Math.round(response.daily.temperature_2m_max[index]),
      minTemp: Math.round(response.daily.temperature_2m_min[index]),
      weatherCode: response.daily.weathercode[index],
    })),
  };
}
```

**ポイント**:
- `Math.round()`: 温度を整数に丸める
- `map()`: 配列を別の形式に変換
- `slice()`: 配列の一部を取得

## 3.4 ヘルパーメソッド

```typescript
/**
 * 現在時刻に最も近いインデックスを取得
 */
private getCurrentHourIndex(times: string[]): number {
  const now = new Date();
  const currentHour = now.toISOString().slice(0, 13);

  const index = times.findIndex(time => time.startsWith(currentHour));
  return index >= 0 ? index : 0;
}

/**
 * 時刻をフォーマット（例: "14:00"）
 */
private formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

/**
 * 日付をフォーマット（例: "1/15(月)"）
 */
private formatDate(dateString: string): string {
  const date = new Date(dateString);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = weekdays[date.getDay()];
  return `${month}/${day}(${weekday})`;
}
```

## 3.5 シングルトンパターン

サービスはアプリ全体で1つのインスタンスを共有します。

```typescript
// シングルトンインスタンスをエクスポート
export const weatherService = new WeatherService();
```

**使い方**:

```typescript
import { weatherService } from '../services/WeatherService';

// どこからでも同じインスタンスを使う
const data = await weatherService.getWeather(city);
```

## 3.6 完成したコード

`src/services/WeatherService.ts`:

```typescript
import { WeatherApiResponse, WeatherData, City } from '../types/Weather';
import { getWeatherDescription } from '../constants/cities';

class WeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  async getWeather(city: City): Promise<WeatherData> {
    const params = new URLSearchParams({
      latitude: city.latitude.toString(),
      longitude: city.longitude.toString(),
      current_weather: 'true',
      hourly: 'temperature_2m,weathercode,relative_humidity_2m',
      daily: 'weathercode,temperature_2m_max,temperature_2m_min',
      timezone: 'Asia/Tokyo',
      forecast_days: '7',
    });

    const response = await fetch(`${this.baseUrl}?${params}`);

    if (!response.ok) {
      throw new Error(`天気情報の取得に失敗しました: ${response.status}`);
    }

    const data: WeatherApiResponse = await response.json();
    return this.transformResponse(data, city);
  }

  private transformResponse(response: WeatherApiResponse, city: City): WeatherData {
    const currentHourIndex = this.getCurrentHourIndex(response.hourly.time);

    return {
      location: city.nameJa,
      current: {
        temperature: Math.round(response.current_weather.temperature),
        weatherCode: response.current_weather.weathercode,
        weatherDescription: getWeatherDescription(response.current_weather.weathercode),
        windSpeed: response.current_weather.windspeed,
        humidity: response.hourly.relative_humidity_2m[currentHourIndex] ?? 0,
      },
      hourly: response.hourly.time
        .slice(currentHourIndex, currentHourIndex + 24)
        .map((time, index) => ({
          time: this.formatTime(time),
          temperature: Math.round(response.hourly.temperature_2m[currentHourIndex + index]),
          weatherCode: response.hourly.weathercode[currentHourIndex + index],
        })),
      daily: response.daily.time.map((date, index) => ({
        date: this.formatDate(date),
        maxTemp: Math.round(response.daily.temperature_2m_max[index]),
        minTemp: Math.round(response.daily.temperature_2m_min[index]),
        weatherCode: response.daily.weathercode[index],
      })),
    };
  }

  private getCurrentHourIndex(times: string[]): number {
    const now = new Date();
    const currentHour = now.toISOString().slice(0, 13);
    const index = times.findIndex(time => time.startsWith(currentHour));
    return index >= 0 ? index : 0;
  }

  private formatTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
  }

  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = weekdays[date.getDay()];
    return `${month}/${day}(${weekday})`;
  }
}

export const weatherService = new WeatherService();
```

## 演習問題

1. ブラウザで Open-Meteo API を直接呼び出して、レスポンスを確認してみましょう
   - URL: `https://api.open-meteo.com/v1/forecast?latitude=35.6762&longitude=139.6503&current_weather=true`
2. `WeatherService.ts` を作成してみましょう
3. コンソールで API を呼び出して、データが取得できることを確認しましょう

## チェックポイント

- [ ] fetch API の使い方を理解した
- [ ] async/await の仕組みを理解した
- [ ] データ変換の必要性を理解した
- [ ] サービス層を実装した

---

次のステップ: [Step 4: ViewModel の実装](./04-viewmodel.md)
