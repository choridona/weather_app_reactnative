import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsStorage, DEFAULT_CITIES } from '../../services/SettingsStorage';
import { UserSettings, City } from '../../types/Weather';

describe('SettingsStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  describe('saveSettings', () => {
    it('should save settings to AsyncStorage', async () => {
      const settings: UserSettings = { selectedCityName: 'Osaka', customCities: [] };

      await SettingsStorage.saveSettings(settings);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@weather_app_settings',
        JSON.stringify(settings)
      );
    });

    it('should throw error when AsyncStorage fails', async () => {
      const settings: UserSettings = { selectedCityName: 'Osaka', customCities: [] };
      const error = new Error('Storage error');
      (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(error);

      await expect(SettingsStorage.saveSettings(settings)).rejects.toThrow('Storage error');
    });
  });

  describe('loadSettings', () => {
    it('should load settings from AsyncStorage', async () => {
      const settings: UserSettings = { selectedCityName: 'Nagoya', customCities: [] };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(settings));

      const result = await SettingsStorage.loadSettings();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith('@weather_app_settings');
      expect(result).toEqual(settings);
    });

    it('should return default settings when no settings exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      const result = await SettingsStorage.loadSettings();

      expect(result).toEqual({ selectedCityName: 'Tokyo', customCities: [] });
    });

    it('should return default settings when AsyncStorage fails', async () => {
      const error = new Error('Storage error');
      (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(error);

      const result = await SettingsStorage.loadSettings();

      expect(result).toEqual({ selectedCityName: 'Tokyo', customCities: [] });
    });

    it('should handle old settings format without customCities', async () => {
      const oldSettings = { selectedCityName: 'Osaka' };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(oldSettings));

      const result = await SettingsStorage.loadSettings();

      expect(result).toEqual({ selectedCityName: 'Osaka', customCities: [] });
    });
  });

  describe('clearSettings', () => {
    it('should remove settings from AsyncStorage', async () => {
      await SettingsStorage.clearSettings();

      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@weather_app_settings');
    });

    it('should throw error when AsyncStorage fails', async () => {
      const error = new Error('Storage error');
      (AsyncStorage.removeItem as jest.Mock).mockRejectedValueOnce(error);

      await expect(SettingsStorage.clearSettings()).rejects.toThrow('Storage error');
    });
  });

  describe('addCity', () => {
    it('should add a new city to customCities', async () => {
      const newCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [] })
      );

      const result = await SettingsStorage.addCity(newCity);

      expect(result.customCities).toContainEqual(newCity);
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should not add duplicate city', async () => {
      const existingCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [existingCity] })
      );

      const result = await SettingsStorage.addCity(existingCity);

      expect(result.customCities.length).toBe(1);
    });

    it('should not add city that exists in DEFAULT_CITIES', async () => {
      const defaultCity = DEFAULT_CITIES[0]; // Tokyo
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [] })
      );

      const result = await SettingsStorage.addCity(defaultCity);

      expect(result.customCities.length).toBe(0);
    });
  });

  describe('removeCity', () => {
    it('should remove city from customCities', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [customCity] })
      );

      const result = await SettingsStorage.removeCity('Kobe');

      expect(result.customCities.length).toBe(0);
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should reset selectedCity to default when removed city was selected', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Kobe', customCities: [customCity] })
      );

      const result = await SettingsStorage.removeCity('Kobe');

      expect(result.selectedCityName).toBe('Tokyo');
    });

    it('should not change selectedCity when removed city was not selected', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Osaka', customCities: [customCity] })
      );

      const result = await SettingsStorage.removeCity('Kobe');

      expect(result.selectedCityName).toBe('Osaka');
    });
  });

  describe('getAllCities', () => {
    it('should return DEFAULT_CITIES when no custom cities', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [] })
      );

      const result = await SettingsStorage.getAllCities();

      expect(result).toEqual(DEFAULT_CITIES);
    });

    it('should return combined DEFAULT_CITIES and customCities', async () => {
      const customCity: City = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ selectedCityName: 'Tokyo', customCities: [customCity] })
      );

      const result = await SettingsStorage.getAllCities();

      expect(result.length).toBe(DEFAULT_CITIES.length + 1);
      expect(result).toContainEqual(customCity);
    });
  });

  describe('DEFAULT_CITIES', () => {
    it('should have 5 default cities', () => {
      expect(DEFAULT_CITIES.length).toBe(5);
    });

    it('should include Tokyo as first city', () => {
      expect(DEFAULT_CITIES[0].name).toBe('Tokyo');
    });
  });
});
