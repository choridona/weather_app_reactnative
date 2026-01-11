import { weatherService } from '../../services/WeatherService';
import { City } from '../../types/Weather';

// モックAPIレスポンス
const mockApiResponse = {
  latitude: 35.6762,
  longitude: 139.6503,
  timezone: 'Asia/Tokyo',
  current_weather: {
    temperature: 15.2,
    windspeed: 10.5,
    winddirection: 180,
    weathercode: 0,
    time: '2024-01-15T10:00',
  },
  hourly: {
    time: [
      '2024-01-15T00:00',
      '2024-01-15T01:00',
      '2024-01-15T02:00',
      '2024-01-15T03:00',
      '2024-01-15T04:00',
      '2024-01-15T05:00',
      '2024-01-15T06:00',
      '2024-01-15T07:00',
      '2024-01-15T08:00',
      '2024-01-15T09:00',
      '2024-01-15T10:00',
      '2024-01-15T11:00',
    ],
    temperature_2m: [10, 10, 9, 9, 8, 8, 9, 11, 13, 14, 15, 16],
    weathercode: [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1],
    relative_humidity_2m: [70, 72, 75, 78, 80, 82, 80, 75, 70, 65, 60, 58],
  },
  daily: {
    time: ['2024-01-15', '2024-01-16', '2024-01-17'],
    weathercode: [0, 1, 3],
    temperature_2m_max: [16, 17, 14],
    temperature_2m_min: [8, 9, 7],
  },
};

const mockCity: City = {
  name: 'Tokyo',
  nameJa: '東京',
  latitude: 35.6762,
  longitude: 139.6503,
};

describe('WeatherService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getWeather', () => {
    it('正常にAPIからデータを取得し、変換する', async () => {
      // fetchをモック
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      const result = await weatherService.getWeather(mockCity);

      // fetchが正しいURLで呼ばれたことを確認
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).toContain('api.open-meteo.com');
      expect(calledUrl).toContain('latitude=35.6762');
      expect(calledUrl).toContain('longitude=139.6503');

      // 変換されたデータの検証
      expect(result.location).toBe('東京');
      expect(result.current.temperature).toBe(15); // 15.2 が丸められる
      expect(result.current.weatherCode).toBe(0);
      expect(result.current.weatherDescription).toBe('快晴');
      expect(result.current.windSpeed).toBe(10.5);
    });

    it('APIエラー時にエラーをスローする', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(weatherService.getWeather(mockCity)).rejects.toThrow(
        '天気情報の取得に失敗しました: 500'
      );
    });

    it('ネットワークエラー時にエラーをスローする', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(weatherService.getWeather(mockCity)).rejects.toThrow(
        'Network error'
      );
    });

    it('hourlyデータが正しく変換される', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      const result = await weatherService.getWeather(mockCity);

      expect(result.hourly).toBeDefined();
      expect(Array.isArray(result.hourly)).toBe(true);
      result.hourly.forEach((hour) => {
        expect(hour).toHaveProperty('time');
        expect(hour).toHaveProperty('temperature');
        expect(hour).toHaveProperty('weatherCode');
      });
    });

    it('dailyデータが正しく変換される', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      const result = await weatherService.getWeather(mockCity);

      expect(result.daily).toHaveLength(3);
      expect(result.daily[0].maxTemp).toBe(16);
      expect(result.daily[0].minTemp).toBe(8);
      expect(result.daily[0].weatherCode).toBe(0);
    });
  });
});
