import { useState, useCallback, useEffect } from 'react';
import { WeatherData, City } from '../types/Weather';
import { weatherService } from '../services/WeatherService';
import { SettingsStorage, DEFAULT_CITIES } from '../services/SettingsStorage';
import { MenuItemType } from '../views/components/SideMenu';

/**
 * 画面の種類
 */
export type ScreenType = 'weather' | 'citySettings';

/**
 * 天気画面のViewModel状態
 */
interface WeatherViewModelState {
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  selectedCity: City;
  cities: City[];
  isMenuOpen: boolean;
  isSettingsLoaded: boolean;
  currentScreen: ScreenType;
}

/**
 * 天気画面のViewModelアクション
 */
interface WeatherViewModelActions {
  fetchWeather: () => Promise<void>;
  selectCity: (city: City) => void;
  refresh: () => Promise<void>;
  openMenu: () => void;
  closeMenu: () => void;
  navigateTo: (screen: MenuItemType) => void;
  goBack: () => void;
  addCity: (city: City) => Promise<void>;
  removeCity: (cityName: string) => Promise<void>;
}

/**
 * 天気画面のViewModel型
 */
export type WeatherViewModel = WeatherViewModelState & WeatherViewModelActions;

/**
 * 都市名から都市を検索する
 */
const findCityByName = (cities: City[], name: string): City => {
  return cities.find((city) => city.name === name) || cities[0] || DEFAULT_CITIES[0];
};

/**
 * 天気画面用のViewModel Hooks
 *
 * MVVMパターンにおけるViewModelの役割:
 * - Viewの状態を管理
 * - ビジネスロジックをカプセル化
 * - ModelとViewの橋渡し
 */
export const useWeatherViewModel = (): WeatherViewModel => {
  // 状態の定義
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>(DEFAULT_CITIES);
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITIES[0]);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isSettingsLoaded, setIsSettingsLoaded] = useState<boolean>(false);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('weather');

  /**
   * 保存された設定を読み込む
   */
  useEffect(() => {
    const loadSettings = async () => {
      const settings = await SettingsStorage.loadSettings();
      const allCities = [...DEFAULT_CITIES, ...settings.customCities];
      setCities(allCities);
      const city = findCityByName(allCities, settings.selectedCityName);
      setSelectedCity(city);
      setIsSettingsLoaded(true);
    };
    loadSettings();
  }, []);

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
      const errorMessage = err instanceof Error ? err.message : '天気情報の取得に失敗しました';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCity]);

  /**
   * 都市を選択し、設定を保存
   */
  const selectCity = useCallback(async (city: City) => {
    setSelectedCity(city);
    const settings = await SettingsStorage.loadSettings();
    settings.selectedCityName = city.name;
    await SettingsStorage.saveSettings(settings).catch((err) => {
      console.error('Failed to save city selection:', err);
    });
  }, []);

  /**
   * リフレッシュ（再取得）
   */
  const refresh = useCallback(async () => {
    await fetchWeather();
  }, [fetchWeather]);

  /**
   * メニューを開く
   */
  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);

  /**
   * メニューを閉じる
   */
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  /**
   * 画面遷移
   */
  const navigateTo = useCallback((screen: MenuItemType) => {
    if (screen === 'citySettings') {
      setCurrentScreen('citySettings');
    }
  }, []);

  /**
   * 前の画面に戻る
   */
  const goBack = useCallback(() => {
    setCurrentScreen('weather');
  }, []);

  /**
   * 都市を追加
   */
  const addCity = useCallback(async (city: City) => {
    const settings = await SettingsStorage.addCity(city);
    const allCities = [...DEFAULT_CITIES, ...settings.customCities];
    setCities(allCities);
  }, []);

  /**
   * 都市を削除
   */
  const removeCity = useCallback(async (cityName: string) => {
    const settings = await SettingsStorage.removeCity(cityName);
    const allCities = [...DEFAULT_CITIES, ...settings.customCities];
    setCities(allCities);
    // 選択中の都市が削除された場合、更新
    if (selectedCity.name === cityName) {
      const newSelectedCity = findCityByName(allCities, settings.selectedCityName);
      setSelectedCity(newSelectedCity);
    }
  }, [selectedCity.name]);

  // 設定読み込み完了後、都市が変更されたら天気情報を再取得
  useEffect(() => {
    if (isSettingsLoaded) {
      fetchWeather();
    }
  }, [fetchWeather, isSettingsLoaded]);

  return {
    // State
    weatherData,
    isLoading,
    error,
    selectedCity,
    cities,
    isMenuOpen,
    isSettingsLoaded,
    currentScreen,
    // Actions
    fetchWeather,
    selectCity,
    refresh,
    openMenu,
    closeMenu,
    navigateTo,
    goBack,
    addCity,
    removeCity,
  };
};
