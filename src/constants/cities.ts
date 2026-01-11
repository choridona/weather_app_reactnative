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
  {
    name: 'Nagoya',
    nameJa: '名古屋',
    latitude: 35.1815,
    longitude: 136.9066,
  },
  {
    name: 'Sapporo',
    nameJa: '札幌',
    latitude: 43.0618,
    longitude: 141.3545,
  },
  {
    name: 'Fukuoka',
    nameJa: '福岡',
    latitude: 33.5904,
    longitude: 130.4017,
  },
];

/**
 * 天気コードから天気の説明を取得
 * WMO Weather interpretation codes (WW)に基づく
 */
export const WEATHER_CODES: { [key: number]: { description: string; icon: string } } = {
  0: { description: '快晴', icon: '☀️' },
  1: { description: '晴れ', icon: '🌤️' },
  2: { description: '一部曇り', icon: '⛅' },
  3: { description: '曇り', icon: '☁️' },
  45: { description: '霧', icon: '🌫️' },
  48: { description: '霧氷', icon: '🌫️' },
  51: { description: '弱い霧雨', icon: '🌧️' },
  53: { description: '霧雨', icon: '🌧️' },
  55: { description: '強い霧雨', icon: '🌧️' },
  61: { description: '弱い雨', icon: '🌧️' },
  63: { description: '雨', icon: '🌧️' },
  65: { description: '強い雨', icon: '🌧️' },
  71: { description: '弱い雪', icon: '🌨️' },
  73: { description: '雪', icon: '🌨️' },
  75: { description: '強い雪', icon: '🌨️' },
  80: { description: 'にわか雨', icon: '🌦️' },
  81: { description: '強いにわか雨', icon: '🌦️' },
  82: { description: '激しいにわか雨', icon: '🌦️' },
  95: { description: '雷雨', icon: '⛈️' },
  96: { description: '雷雨（ひょう）', icon: '⛈️' },
  99: { description: '激しい雷雨', icon: '⛈️' },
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
