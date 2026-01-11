# Step 7: 設定の永続化（AsyncStorage）

## このステップで学ぶこと

- AsyncStorage の基本的な使い方
- ユーザー設定の保存と読み込み
- カスタム都市リストの管理
- アプリ起動時の設定復元

## AsyncStorage とは？

AsyncStorage は React Native でデータを永続化するためのシンプルなキーバリューストレージです。Web ブラウザの localStorage に相当します。

### 特徴

- 非同期 API（Promise ベース）
- 文字列のみ保存可能（オブジェクトは JSON.stringify が必要）
- アプリを閉じてもデータが保持される
- デバイスのストレージに保存される

## インストール

```bash
npm install @react-native-async-storage/async-storage
```

## 型定義の追加

まず、ユーザー設定の型を定義します。

```typescript
// src/types/Weather.ts に追加

// ユーザー設定
export interface UserSettings {
  selectedCityName: string; // 選択された都市の英語名
  customCities: City[];     // ユーザーが追加した都市リスト
}
```

## SettingsStorage サービスの実装

AsyncStorage をラップしたサービスを作成します。

```typescript
// src/services/SettingsStorage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings, City } from '../types/Weather';

const SETTINGS_KEY = '@weather_app_settings';
const DEFAULT_CITY_NAME = 'Tokyo';

// デフォルトの都市リスト
export const DEFAULT_CITIES: City[] = [
  { name: 'Tokyo', nameJa: '東京', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Osaka', nameJa: '大阪', latitude: 34.6937, longitude: 135.5023 },
  { name: 'Nagoya', nameJa: '名古屋', latitude: 35.1815, longitude: 136.9066 },
  { name: 'Sapporo', nameJa: '札幌', latitude: 43.0618, longitude: 141.3545 },
  { name: 'Fukuoka', nameJa: '福岡', latitude: 33.5904, longitude: 130.4017 },
];

const DEFAULT_SETTINGS: UserSettings = {
  selectedCityName: DEFAULT_CITY_NAME,
  customCities: [],
};

export const SettingsStorage = {
  /**
   * ユーザー設定を保存する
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
   * 都市を追加する
   */
  async addCity(city: City): Promise<UserSettings> {
    const settings = await this.loadSettings();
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
```

### ポイント解説

1. **キーの命名規則**: `@` プレフィックスを使うのが慣例（他のライブラリとの競合を避ける）
2. **エラーハンドリング**: 読み込み失敗時はデフォルト値を返す（アプリがクラッシュしない）
3. **JSON変換**: オブジェクトは `JSON.stringify` / `JSON.parse` で変換
4. **後方互換性**: 古い設定形式からの移行に対応

## ViewModel への統合

SettingsStorage を ViewModel に統合します。

```typescript
// src/viewmodels/useWeatherViewModel.ts の変更点

import { SettingsStorage, DEFAULT_CITIES } from '../services/SettingsStorage';

// 新しい状態を追加
const [isSettingsLoaded, setIsSettingsLoaded] = useState<boolean>(false);
const [cities, setCities] = useState<City[]>(DEFAULT_CITIES);

// 起動時に設定を読み込む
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

// 都市を追加
const addCity = useCallback(async (city: City) => {
  const settings = await SettingsStorage.addCity(city);
  const allCities = [...DEFAULT_CITIES, ...settings.customCities];
  setCities(allCities);
}, []);

// 都市を削除
const removeCity = useCallback(async (cityName: string) => {
  const settings = await SettingsStorage.removeCity(cityName);
  const allCities = [...DEFAULT_CITIES, ...settings.customCities];
  setCities(allCities);
}, []);
```

## テストの書き方

AsyncStorage のモックを使ってテストを書きます。

```typescript
// jest.setup.js にモックを追加
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
```

```typescript
// src/__tests__/services/SettingsStorage.test.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsStorage, DEFAULT_CITIES } from '../../services/SettingsStorage';

describe('SettingsStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('should save and load settings', async () => {
    const settings = { selectedCityName: 'Osaka', customCities: [] };

    await SettingsStorage.saveSettings(settings);
    const loaded = await SettingsStorage.loadSettings();

    expect(loaded).toEqual(settings);
  });

  it('should add custom city', async () => {
    const newCity = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };

    const result = await SettingsStorage.addCity(newCity);

    expect(result.customCities).toContainEqual(newCity);
  });

  it('should remove custom city', async () => {
    const newCity = { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 };
    await SettingsStorage.addCity(newCity);

    const result = await SettingsStorage.removeCity('Kobe');

    expect(result.customCities).not.toContainEqual(newCity);
  });
});
```

## まとめ

このステップでは以下を学びました：

1. AsyncStorage のインストールと基本的な使い方
2. 設定を保存・読み込みするサービスの実装
3. カスタム都市の追加・削除機能
4. ViewModel との統合
5. テストの書き方（モックの使用）

次のステップでは、ハンバーガーメニューを実装して、都市設定画面を作成します。

次のステップ: [Step 8: ハンバーガーメニューの実装](./08-hamburger-menu.md)
