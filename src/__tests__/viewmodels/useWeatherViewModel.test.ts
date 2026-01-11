import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useWeatherViewModel } from '../../viewmodels/useWeatherViewModel';
import { weatherService } from '../../services/WeatherService';
import { DEFAULT_CITIES } from '../../services/SettingsStorage';
import { WeatherData, City } from '../../types/Weather';

// weatherServiceをモック
jest.mock('../../services/WeatherService', () => ({
  weatherService: {
    getWeather: jest.fn(),
  },
}));

const mockWeatherData: WeatherData = {
  location: '東京',
  current: {
    temperature: 15,
    weatherCode: 0,
    weatherDescription: '快晴',
    windSpeed: 10.5,
    humidity: 60,
  },
  hourly: [
    { time: '10:00', temperature: 15, weatherCode: 0 },
    { time: '11:00', temperature: 16, weatherCode: 0 },
  ],
  daily: [
    { date: '1/15(月)', maxTemp: 16, minTemp: 8, weatherCode: 0 },
    { date: '1/16(火)', maxTemp: 17, minTemp: 9, weatherCode: 1 },
  ],
};

describe('useWeatherViewModel', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  describe('初期状態', () => {
    it('初期値が正しく設定されている', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      // 初期状態の確認
      expect(result.current.cities).toEqual(DEFAULT_CITIES);
      expect(result.current.isMenuOpen).toBe(false);
      expect(result.current.currentScreen).toBe('weather');

      // 設定読み込みと初回のfetchが完了するまで待つ
      await waitFor(() => {
        expect(result.current.isSettingsLoaded).toBe(true);
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.selectedCity).toEqual(DEFAULT_CITIES[0]);
    });

    it('保存された設定から都市が復元される', async () => {
      // 大阪が保存されている状態をモック
      await AsyncStorage.setItem(
        '@weather_app_settings',
        JSON.stringify({ selectedCityName: 'Osaka', customCities: [] })
      );
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isSettingsLoaded).toBe(true);
      });

      expect(result.current.selectedCity).toEqual(DEFAULT_CITIES[1]); // Osaka
    });

    it('カスタム都市が読み込まれる', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      await AsyncStorage.setItem(
        '@weather_app_settings',
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [customCity] })
      );
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isSettingsLoaded).toBe(true);
      });

      expect(result.current.cities.length).toBe(DEFAULT_CITIES.length + 1);
      expect(result.current.cities).toContainEqual(customCity);
    });
  });

  describe('fetchWeather', () => {
    it('データ取得成功時、weatherDataが更新される', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.weatherData).toEqual(mockWeatherData);
      });

      expect(result.current.error).toBeNull();
      expect(result.current.isLoading).toBe(false);
    });

    it('データ取得失敗時、errorが設定される', async () => {
      const errorMessage = 'API Error';
      (weatherService.getWeather as jest.Mock).mockRejectedValue(new Error(errorMessage));

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.error).toBe(errorMessage);
      });

      expect(result.current.weatherData).toBeNull();
      expect(result.current.isLoading).toBe(false);
    });

    it('ローディング状態が正しく管理される', async () => {
      let resolvePromise: (value: WeatherData) => void;
      const promise = new Promise<WeatherData>((resolve) => {
        resolvePromise = resolve;
      });

      (weatherService.getWeather as jest.Mock).mockReturnValue(promise);

      const { result } = renderHook(() => useWeatherViewModel());

      // 設定読み込み完了まで待つ
      await waitFor(() => {
        expect(result.current.isSettingsLoaded).toBe(true);
      });

      // ローディング中
      expect(result.current.isLoading).toBe(true);

      // データ取得完了
      await act(async () => {
        resolvePromise!(mockWeatherData);
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('selectCity', () => {
    it('都市を選択すると、selectedCityが更新される', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // 大阪を選択
      const osaka = DEFAULT_CITIES[1];
      act(() => {
        result.current.selectCity(osaka);
      });

      expect(result.current.selectedCity).toEqual(osaka);
    });

    it('都市選択後、天気情報が再取得される', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // 呼び出し回数をリセット
      (weatherService.getWeather as jest.Mock).mockClear();

      // 大阪を選択
      const osaka = DEFAULT_CITIES[1];
      act(() => {
        result.current.selectCity(osaka);
      });

      await waitFor(() => {
        expect(weatherService.getWeather).toHaveBeenCalledWith(osaka);
      });
    });

    it('都市選択時、設定が保存される', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // 名古屋を選択
      const nagoya = DEFAULT_CITIES[2];
      act(() => {
        result.current.selectCity(nagoya);
      });

      await waitFor(async () => {
        const stored = await AsyncStorage.getItem('@weather_app_settings');
        const parsed = JSON.parse(stored || '{}');
        expect(parsed.selectedCityName).toBe('Nagoya');
      });
    });
  });

  describe('refresh', () => {
    it('refresh呼び出しで天気情報が再取得される', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // 呼び出し回数をリセット
      (weatherService.getWeather as jest.Mock).mockClear();

      await act(async () => {
        await result.current.refresh();
      });

      // refresh呼び出しでgetWeatherが呼ばれることを確認
      expect(weatherService.getWeather).toHaveBeenCalled();
    });
  });

  describe('menu操作', () => {
    it('openMenuでメニューが開く', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isMenuOpen).toBe(false);

      act(() => {
        result.current.openMenu();
      });

      expect(result.current.isMenuOpen).toBe(true);
    });

    it('closeMenuでメニューが閉じる', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // メニューを開く
      act(() => {
        result.current.openMenu();
      });

      expect(result.current.isMenuOpen).toBe(true);

      // メニューを閉じる
      act(() => {
        result.current.closeMenu();
      });

      expect(result.current.isMenuOpen).toBe(false);
    });
  });

  describe('画面遷移', () => {
    it('navigateToでcitySettings画面に遷移する', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.currentScreen).toBe('weather');

      act(() => {
        result.current.navigateTo('citySettings');
      });

      expect(result.current.currentScreen).toBe('citySettings');
    });

    it('goBackでweather画面に戻る', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // 設定画面に遷移
      act(() => {
        result.current.navigateTo('citySettings');
      });

      expect(result.current.currentScreen).toBe('citySettings');

      // 戻る
      act(() => {
        result.current.goBack();
      });

      expect(result.current.currentScreen).toBe('weather');
    });
  });

  describe('都市の追加・削除', () => {
    it('addCityで都市を追加できる', async () => {
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const newCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };

      await act(async () => {
        await result.current.addCity(newCity);
      });

      expect(result.current.cities).toContainEqual(newCity);
    });

    it('removeCityで都市を削除できる', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      await AsyncStorage.setItem(
        '@weather_app_settings',
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [customCity] })
      );
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.cities).toContainEqual(customCity);
      });

      await act(async () => {
        await result.current.removeCity('Kobe');
      });

      expect(result.current.cities).not.toContainEqual(customCity);
    });

    it('選択中の都市を削除するとデフォルトに戻る', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      await AsyncStorage.setItem(
        '@weather_app_settings',
        JSON.stringify({ selectedCityName: 'Kobe', customCities: [customCity] })
      );
      (weatherService.getWeather as jest.Mock).mockResolvedValue(mockWeatherData);

      const { result } = renderHook(() => useWeatherViewModel());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.selectedCity.name).toBe('Kobe');
      });

      await act(async () => {
        await result.current.removeCity('Kobe');
      });

      expect(result.current.selectedCity.name).toBe('Tokyo');
    });
  });
});
