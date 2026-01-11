import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings, City } from '../types/Weather';

const SETTINGS_KEY = '@weather_app_settings';
const DEFAULT_CITY_NAME = 'Tokyo';

/**
 * デフォルトの都市リスト
 */
export const DEFAULT_CITIES: City[] = [
  { name: 'Tokyo', nameJa: '東京', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Osaka', nameJa: '大阪', latitude: 34.6937, longitude: 135.5023 },
  { name: 'Nagoya', nameJa: '名古屋', latitude: 35.1815, longitude: 136.9066 },
  { name: 'Sapporo', nameJa: '札幌', latitude: 43.0618, longitude: 141.3545 },
  { name: 'Fukuoka', nameJa: '福岡', latitude: 33.5904, longitude: 130.4017 },
];

/**
 * デフォルト設定
 */
const DEFAULT_SETTINGS: UserSettings = {
  selectedCityName: DEFAULT_CITY_NAME,
  customCities: [],
};

/**
 * ユーザー設定をAsyncStorageに保存・読み込みするサービス
 */
export const SettingsStorage = {
  /**
   * ユーザー設定を保存する
   * @param settings 保存する設定
   */
  async saveSettings(settings: UserSettings): Promise<void> {
    try {
      const jsonValue = JSON.stringify(settings);
      await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  },

  /**
   * ユーザー設定を読み込む
   * @returns 保存された設定、または存在しない場合はデフォルト設定
   */
  async loadSettings(): Promise<UserSettings> {
    try {
      const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
      if (jsonValue !== null) {
        const parsed = JSON.parse(jsonValue) as Partial<UserSettings>;
        // 古い設定形式との互換性を保つ
        return {
          selectedCityName: parsed.selectedCityName || DEFAULT_CITY_NAME,
          customCities: parsed.customCities || [],
        };
      }
      return { ...DEFAULT_SETTINGS };
    } catch (error) {
      console.error('Failed to load settings:', error);
      return { ...DEFAULT_SETTINGS };
    }
  },

  /**
   * ユーザー設定をクリアする
   */
  async clearSettings(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SETTINGS_KEY);
    } catch (error) {
      console.error('Failed to clear settings:', error);
      throw error;
    }
  },

  /**
   * 都市を追加する
   * @param city 追加する都市
   */
  async addCity(city: City): Promise<UserSettings> {
    const settings = await this.loadSettings();
    // 重複チェック（デフォルト都市とカスタム都市の両方をチェック）
    const allCities = [...DEFAULT_CITIES, ...settings.customCities];
    const exists = allCities.some((c) => c.name === city.name);
    if (!exists) {
      settings.customCities.push(city);
      await this.saveSettings(settings);
    }
    return settings;
  },

  /**
   * 都市を削除する
   * @param cityName 削除する都市の英語名
   */
  async removeCity(cityName: string): Promise<UserSettings> {
    const settings = await this.loadSettings();
    settings.customCities = settings.customCities.filter((c) => c.name !== cityName);
    // 選択中の都市が削除された場合、デフォルトに戻す
    const allCities = [...DEFAULT_CITIES, ...settings.customCities];
    if (!allCities.some((c) => c.name === settings.selectedCityName)) {
      settings.selectedCityName = DEFAULT_CITY_NAME;
    }
    await this.saveSettings(settings);
    return settings;
  },

  /**
   * 全ての都市を取得（デフォルト + カスタム）
   */
  async getAllCities(): Promise<City[]> {
    const settings = await this.loadSettings();
    return [...DEFAULT_CITIES, ...settings.customCities];
  },
};
