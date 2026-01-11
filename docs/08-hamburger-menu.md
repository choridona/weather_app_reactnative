# Step 8: ハンバーガーメニューと都市設定画面

## このステップで学ぶこと

- ハンバーガーメニューアイコンの作成
- サイドメニュー（ナビゲーションメニュー）の実装
- Modal と Animated を使ったアニメーション
- 画面遷移の実装（状態による画面切り替え）
- 都市設定画面の実装

## 完成イメージ

```
メイン画面:
┌─────────────────────────────────────────────────┐
│  ┌──────┐                                       │
│  │ ☰    │  東京の天気                            │
│  └──────┘                                       │
├─────────────────────────────────────────────────┤
│  [東京] [大阪] [名古屋] [札幌] [福岡] [神戸]      │ ← 都市セレクター
├─────────────────────────────────────────────────┤
│                                                 │
│  天気コンテンツ                                   │
│                                                 │
└─────────────────────────────────────────────────┘

ハンバーガーメニュータップ時:
┌─────────────────────────────────────────────────┐
│  ┌───────────────────────┐                      │
│  │ メニュー              │                      │
│  │ ─────────────────      │                      │
│  │ 🏙️ 都市設定    ›      │ ← タップで設定画面へ   │
│  │                       │                      │
│  │ [閉じる]              │                      │
│  └───────────────────────┘                      │
└─────────────────────────────────────────────────┘

都市設定画面:
┌─────────────────────────────────────────────────┐
│  ← 戻る        都市設定                          │
├─────────────────────────────────────────────────┤
│  表示中の都市                                     │
│  ─────────────────────────────────────────       │
│  東京    Tokyo    [デフォルト]                    │
│  大阪    Osaka    [デフォルト]                    │
│  名古屋  Nagoya   [デフォルト]                    │
│  神戸    Kobe     [削除]        ← カスタム都市    │
├─────────────────────────────────────────────────┤
│  都市を追加                                       │
│  ─────────────────────────────────────────       │
│  [検索...]                                       │
│  横浜    [+ 追加]                                 │
│  京都    [+ 追加]                                 │
│  仙台    [+ 追加]                                 │
└─────────────────────────────────────────────────┘
```

## 1. HamburgerIcon コンポーネント

3本線のメニューアイコンを作成します。

```typescript
// src/views/components/HamburgerIcon.tsx

import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

interface HamburgerIconProps {
  onPress: () => void;
  testID?: string;
}

export const HamburgerIcon: React.FC<HamburgerIconProps> = ({ onPress, testID }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.container}
      accessibilityLabel="メニューを開く"
      accessibilityRole="button"
      testID={testID}
    >
      <View style={styles.line} />
      <View style={styles.line} />
      <View style={styles.line} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  line: {
    width: 24,
    height: 3,
    backgroundColor: '#333',
    marginVertical: 2,
    borderRadius: 2,
  },
});
```

### ポイント

- `TouchableOpacity` でタップ可能にする
- `accessibilityLabel` でスクリーンリーダー対応
- 3つの `View` で3本線を表現

## 2. SideMenu コンポーネント（ナビゲーションメニュー）

Modal と Animated を組み合わせたナビゲーションメニューです。

```typescript
// src/views/components/SideMenu.tsx

import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';

export type MenuItemType = 'citySettings';

interface MenuItem {
  id: MenuItemType;
  label: string;
  icon: string;
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'citySettings', label: '都市設定', icon: '🏙️' },
];

interface SideMenuProps {
  visible: boolean;
  onNavigate: (screen: MenuItemType) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MENU_WIDTH = SCREEN_WIDTH * 0.75;

export const SideMenu: React.FC<SideMenuProps> = ({
  visible,
  onNavigate,
  onClose,
}) => {
  const slideAnim = useRef(new Animated.Value(-MENU_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -MENU_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, fadeAnim]);

  const handleMenuItemPress = (item: MenuItem) => {
    onNavigate(item.id);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.container}>
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.overlay, { opacity: fadeAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View style={[styles.menu, { transform: [{ translateX: slideAnim }] }]}>
          <Text style={styles.title}>メニュー</Text>

          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={() => handleMenuItemPress(item)}
            >
              <Text style={styles.menuItemIcon}>{item.icon}</Text>
              <Text style={styles.menuItemText}>{item.label}</Text>
              <Text style={styles.menuItemArrow}>›</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>閉じる</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};
```

### Animated の解説

```typescript
// Animated.Value で状態を管理
const slideAnim = useRef(new Animated.Value(-MENU_WIDTH)).current;

// Animated.timing でアニメーション実行
Animated.timing(slideAnim, {
  toValue: 0,           // 最終値
  duration: 250,        // 時間（ミリ秒）
  useNativeDriver: true // ネイティブスレッドで実行（高パフォーマンス）
}).start();

// transform で移動を適用
<Animated.View style={{ transform: [{ translateX: slideAnim }] }}>
```

## 3. CitySettingsScreen コンポーネント

都市の追加・削除を行う設定画面です。

```typescript
// src/views/screens/CitySettingsScreen.tsx

import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { City } from '../../types/Weather';
import { DEFAULT_CITIES } from '../../services/SettingsStorage';

// 追加可能な都市リスト（プリセット）
const AVAILABLE_CITIES: City[] = [
  { name: 'Yokohama', nameJa: '横浜', latitude: 35.4437, longitude: 139.6380 },
  { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 },
  { name: 'Kyoto', nameJa: '京都', latitude: 35.0116, longitude: 135.7681 },
  // ... 他の都市
];

interface CitySettingsScreenProps {
  cities: City[];
  onAddCity: (city: City) => void;
  onRemoveCity: (cityName: string) => void;
  onClose: () => void;
}

export const CitySettingsScreen: React.FC<CitySettingsScreenProps> = ({
  cities,
  onAddCity,
  onRemoveCity,
  onClose,
}) => {
  const [searchText, setSearchText] = useState('');

  // カスタム都市かどうかを判定
  const isCustomCity = (cityName: string): boolean => {
    return !DEFAULT_CITIES.some((c) => c.name === cityName);
  };

  // 追加可能な都市をフィルタリング
  const currentCityNames = cities.map((c) => c.name);
  const availableCitiesToAdd = AVAILABLE_CITIES.filter(
    (city) => !currentCityNames.includes(city.name)
  );

  // 検索結果をフィルタリング
  const filteredCities = searchText
    ? availableCitiesToAdd.filter(
        (city) =>
          city.nameJa.includes(searchText) ||
          city.name.toLowerCase().includes(searchText.toLowerCase())
      )
    : availableCitiesToAdd;

  // 都市を削除（確認ダイアログ付き）
  const handleRemoveCity = (city: City) => {
    Alert.alert(
      '都市を削除',
      `${city.nameJa}を削除しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '削除', style: 'destructive', onPress: () => onRemoveCity(city.name) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeButton}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>都市設定</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* 現在の都市リスト */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>表示中の都市</Text>
        <FlatList
          data={cities}
          renderItem={({ item }) => (
            <View style={styles.cityItem}>
              <View style={styles.cityInfo}>
                <Text style={styles.cityName}>{item.nameJa}</Text>
                <Text style={styles.cityNameEn}>{item.name}</Text>
                {!isCustomCity(item.name) && (
                  <Text style={styles.defaultBadge}>デフォルト</Text>
                )}
              </View>
              {isCustomCity(item.name) && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemoveCity(item)}
                >
                  <Text style={styles.removeButtonText}>削除</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          keyExtractor={(item) => item.name}
        />
      </View>

      {/* 都市を追加 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>都市を追加</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="都市名を検索..."
          value={searchText}
          onChangeText={setSearchText}
        />
        <FlatList
          data={filteredCities}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.availableCityItem}
              onPress={() => onAddCity(item)}
            >
              <Text style={styles.availableCityName}>{item.nameJa}</Text>
              <Text style={styles.addButtonText}>+ 追加</Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.name}
        />
      </View>
    </SafeAreaView>
  );
};
```

## 4. ViewModel の拡張

画面遷移と都市管理の状態を管理します。

```typescript
// useWeatherViewModel.ts に追加

export type ScreenType = 'weather' | 'citySettings';

// 状態を追加
const [currentScreen, setCurrentScreen] = useState<ScreenType>('weather');

// 画面遷移
const navigateTo = useCallback((screen: MenuItemType) => {
  if (screen === 'citySettings') {
    setCurrentScreen('citySettings');
  }
}, []);

// 前の画面に戻る
const goBack = useCallback(() => {
  setCurrentScreen('weather');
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

return {
  // 既存の値
  currentScreen,
  navigateTo,
  goBack,
  addCity,
  removeCity,
};
```

## 5. WeatherScreen の更新

画面遷移を統合します。

```typescript
// WeatherScreen.tsx

export const WeatherScreen: React.FC = () => {
  const {
    weatherData,
    isLoading,
    error,
    selectedCity,
    cities,
    isMenuOpen,
    isSettingsLoaded,
    currentScreen,
    selectCity,
    refresh,
    openMenu,
    closeMenu,
    navigateTo,
    goBack,
    addCity,
    removeCity,
  } = useWeatherViewModel();

  // 都市設定画面を表示
  if (currentScreen === 'citySettings') {
    return (
      <CitySettingsScreen
        cities={cities}
        onAddCity={addCity}
        onRemoveCity={removeCity}
        onClose={goBack}
      />
    );
  }

  // メイン画面
  return (
    <SafeAreaView style={styles.container}>
      <Header cityName={selectedCity.nameJa} onMenuPress={openMenu} />
      <ScrollView refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} />}>
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        {weatherData && (
          <>
            <CurrentWeather data={weatherData} />
            <HourlyForecast data={weatherData.hourly} />
            <DailyForecast data={weatherData.daily} />
          </>
        )}
      </ScrollView>
      <SideMenu
        visible={isMenuOpen}
        onNavigate={navigateTo}
        onClose={closeMenu}
      />
    </SafeAreaView>
  );
};
```

## まとめ

このステップでは以下を実装しました：

1. **HamburgerIcon**: 3本線のメニューアイコン
2. **SideMenu**: Modal + Animated を使ったナビゲーションメニュー
3. **Header**: ハンバーガーアイコンと都市名を表示するヘッダー
4. **CitySettingsScreen**: 都市の追加・削除を行う設定画面
5. **画面遷移**: ViewModel の状態による画面切り替え

### 学んだ技術

- React Native の `Modal` コンポーネント
- `Animated` API によるアニメーション
- `TouchableWithoutFeedback` でオーバーレイタップを検出
- `Dimensions` で画面サイズを取得
- `FlatList` でリスト表示
- `Alert` で確認ダイアログ表示
- 状態による簡易的な画面遷移

### アプリの動作フロー

```
1. メイン画面表示
   └── ハンバーガーメニューをタップ
       └── サイドメニュー表示
           └── 「都市設定」をタップ
               └── 都市設定画面に遷移
                   └── 都市を追加/削除
                       └── 「戻る」で メイン画面へ
                           └── 都市セレクターに反映
```

これでアプリが完成しました！

- ハンバーガーメニューから設定画面にアクセス
- 都市の追加・削除が可能
- 選択した都市とカスタム都市がアプリ再起動後も保持される
- メイン画面で都市セレクターから素早く都市を切り替え可能
