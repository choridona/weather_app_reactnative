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

// ユーザー設定
export interface UserSettings {
  selectedCityName: string; // 選択された都市の英語名
  customCities: City[]; // ユーザーが追加した都市リスト
}
