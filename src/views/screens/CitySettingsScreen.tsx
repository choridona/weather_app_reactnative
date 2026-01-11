import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  StatusBar as RNStatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { City } from '../../types/Weather';
import { DEFAULT_CITIES } from '../../services/SettingsStorage';

/**
 * 追加可能な都市リスト（Geocoding APIを使わない場合のプリセット）
 */
const AVAILABLE_CITIES: City[] = [
  { name: 'Yokohama', nameJa: '横浜', latitude: 35.4437, longitude: 139.6380 },
  { name: 'Kobe', nameJa: '神戸', latitude: 34.6901, longitude: 135.1956 },
  { name: 'Kyoto', nameJa: '京都', latitude: 35.0116, longitude: 135.7681 },
  { name: 'Sendai', nameJa: '仙台', latitude: 38.2682, longitude: 140.8694 },
  { name: 'Hiroshima', nameJa: '広島', latitude: 34.3853, longitude: 132.4553 },
  { name: 'Naha', nameJa: '那覇', latitude: 26.2124, longitude: 127.6809 },
  { name: 'Niigata', nameJa: '新潟', latitude: 37.9026, longitude: 139.0236 },
  { name: 'Kanazawa', nameJa: '金沢', latitude: 36.5944, longitude: 136.6256 },
  { name: 'Kagoshima', nameJa: '鹿児島', latitude: 31.5966, longitude: 130.5571 },
  { name: 'Matsuyama', nameJa: '松山', latitude: 33.8395, longitude: 132.7658 },
];

interface CitySettingsScreenProps {
  cities: City[];
  onAddCity: (city: City) => void;
  onRemoveCity: (cityName: string) => void;
  onClose: () => void;
}

/**
 * 都市設定画面
 * 都市の追加・削除を行う
 */
export const CitySettingsScreen: React.FC<CitySettingsScreenProps> = ({
  cities,
  onAddCity,
  onRemoveCity,
  onClose,
}) => {
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // 現在の都市名リスト
  const currentCityNames = cities.map((c) => c.name);

  // 追加可能な都市（まだ追加されていない都市）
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

  // カスタム都市かどうかを判定
  const isCustomCity = (cityName: string): boolean => {
    return !DEFAULT_CITIES.some((c) => c.name === cityName);
  };

  // 都市を追加
  const handleAddCity = (city: City) => {
    onAddCity(city);
    setSearchText('');
  };

  // 都市を削除（確認ダイアログ付き）
  const handleRemoveCity = (city: City) => {
    Alert.alert(
      '都市を削除',
      `${city.nameJa}を削除しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: () => onRemoveCity(city.name),
        },
      ]
    );
  };

  // 現在の都市リストをレンダリング
  const renderCityItem = ({ item }: { item: City }) => {
    const isDefault = !isCustomCity(item.name);
    return (
      <View style={styles.cityItem}>
        <View style={styles.cityInfo}>
          <Text style={styles.cityName}>{item.nameJa}</Text>
          <Text style={styles.cityNameEn}>{item.name}</Text>
          {isDefault && <Text style={styles.defaultBadge}>デフォルト</Text>}
        </View>
        {!isDefault && (
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveCity(item)}
            testID={`remove-city-${item.name}`}
          >
            <Text style={styles.removeButtonText}>削除</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // 追加可能な都市をレンダリング
  const renderAvailableCity = ({ item }: { item: City }) => (
    <TouchableOpacity
      style={styles.availableCityItem}
      onPress={() => handleAddCity(item)}
      testID={`add-city-${item.name}`}
    >
      <Text style={styles.availableCityName}>{item.nameJa}</Text>
      <Text style={styles.addButtonText}>+ 追加</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />

      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} testID="close-settings">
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
          renderItem={renderCityItem}
          keyExtractor={(item) => item.name}
          style={styles.cityList}
          scrollEnabled={false}
        />
      </View>

      {/* 都市を追加 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>都市を追加</Text>

        {/* 検索入力 */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="都市名を検索..."
            value={searchText}
            onChangeText={setSearchText}
            testID="city-search-input"
          />
          {isSearching && <ActivityIndicator size="small" color="#007AFF" />}
        </View>

        {/* 追加可能な都市リスト */}
        {filteredCities.length > 0 ? (
          <FlatList
            data={filteredCities}
            renderItem={renderAvailableCity}
            keyExtractor={(item) => item.name}
            style={styles.availableCityList}
          />
        ) : (
          <Text style={styles.emptyText}>
            {searchText ? '該当する都市がありません' : '追加可能な都市がありません'}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  closeButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerSpacer: {
    width: 60,
  },
  section: {
    marginTop: 16,
    backgroundColor: '#fff',
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  cityList: {
    maxHeight: 300,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cityName: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  cityNameEn: {
    fontSize: 12,
    color: '#999',
    marginRight: 8,
  },
  defaultBadge: {
    fontSize: 10,
    color: '#007AFF',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffebee',
    borderRadius: 4,
  },
  removeButtonText: {
    fontSize: 14,
    color: '#f44336',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  availableCityList: {
    maxHeight: 200,
  },
  availableCityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  availableCityName: {
    fontSize: 16,
    color: '#333',
  },
  addButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    paddingVertical: 20,
  },
});
