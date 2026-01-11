import {
  CITIES,
  WEATHER_CODES,
  getWeatherDescription,
  getWeatherIcon,
} from '../../constants/cities';

describe('cities constants', () => {
  describe('CITIES', () => {
    it('少なくとも1つの都市が定義されている', () => {
      expect(CITIES.length).toBeGreaterThan(0);
    });

    it('各都市に必要なプロパティがある', () => {
      CITIES.forEach((city) => {
        expect(city).toHaveProperty('name');
        expect(city).toHaveProperty('nameJa');
        expect(city).toHaveProperty('latitude');
        expect(city).toHaveProperty('longitude');
      });
    });

    it('東京が含まれている', () => {
      const tokyo = CITIES.find((city) => city.name === 'Tokyo');
      expect(tokyo).toBeDefined();
      expect(tokyo?.nameJa).toBe('東京');
    });
  });

  describe('WEATHER_CODES', () => {
    it('快晴（コード0）が定義されている', () => {
      expect(WEATHER_CODES[0]).toBeDefined();
      expect(WEATHER_CODES[0].description).toBe('快晴');
      expect(WEATHER_CODES[0].icon).toBe('☀️');
    });

    it('雨（コード63）が定義されている', () => {
      expect(WEATHER_CODES[63]).toBeDefined();
      expect(WEATHER_CODES[63].description).toBe('雨');
    });

    it('雷雨（コード95）が定義されている', () => {
      expect(WEATHER_CODES[95]).toBeDefined();
      expect(WEATHER_CODES[95].description).toBe('雷雨');
    });
  });

  describe('getWeatherDescription', () => {
    it('有効なコードで説明を返す', () => {
      expect(getWeatherDescription(0)).toBe('快晴');
      expect(getWeatherDescription(3)).toBe('曇り');
      expect(getWeatherDescription(63)).toBe('雨');
    });

    it('無効なコードで「不明」を返す', () => {
      expect(getWeatherDescription(999)).toBe('不明');
      expect(getWeatherDescription(-1)).toBe('不明');
    });
  });

  describe('getWeatherIcon', () => {
    it('有効なコードでアイコンを返す', () => {
      expect(getWeatherIcon(0)).toBe('☀️');
      expect(getWeatherIcon(3)).toBe('☁️');
      expect(getWeatherIcon(63)).toBe('🌧️');
    });

    it('無効なコードで「❓」を返す', () => {
      expect(getWeatherIcon(999)).toBe('❓');
      expect(getWeatherIcon(-1)).toBe('❓');
    });
  });
});
