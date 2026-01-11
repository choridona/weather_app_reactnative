import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useWeatherViewModel } from '../../viewmodels/useWeatherViewModel';
import {
  Header,
  SideMenu,
  CitySelector,
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  LoadingView,
  ErrorView,
} from '../components';
import { CitySettingsScreen } from './CitySettingsScreen';

/**
 * 天気画面（メイン画面）
 *
 * MVVMパターンにおけるViewの役割:
 * - UIの描画
 * - ユーザーインタラクションの受付
 * - ViewModelからの状態を表示
 */
export const WeatherScreen: React.FC = () => {
  // ViewModelを使用
  const viewModel = useWeatherViewModel();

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
  } = viewModel;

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

  // 設定読み込み中
  if (!isSettingsLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <LoadingView />
      </SafeAreaView>
    );
  }

  // 初回ローディング時
  if (isLoading && !weatherData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <Header cityName={selectedCity.nameJa} onMenuPress={openMenu} />
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        <LoadingView />
        <SideMenu
          visible={isMenuOpen}
          onNavigate={navigateTo}
          onClose={closeMenu}
        />
      </SafeAreaView>
    );
  }

  // エラー時
  if (error && !weatherData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <Header cityName={selectedCity.nameJa} onMenuPress={openMenu} />
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onSelectCity={selectCity}
        />
        <ErrorView message={error} onRetry={refresh} />
        <SideMenu
          visible={isMenuOpen}
          onNavigate={navigateTo}
          onClose={closeMenu}
        />
      </SafeAreaView>
    );
  }

  // データ表示
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <Header cityName={selectedCity.nameJa} onMenuPress={openMenu} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} />
        }
      >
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    // AndroidではStatusBarの高さ分のパディングを追加
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  scrollView: {
    flex: 1,
  },
});
