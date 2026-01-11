import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { HamburgerIcon } from './HamburgerIcon';

interface HeaderProps {
  cityName: string;
  onMenuPress: () => void;
}

/**
 * アプリヘッダーコンポーネント
 * ハンバーガーメニューアイコンと現在の都市名を表示
 */
export const Header: React.FC<HeaderProps> = ({ cityName, onMenuPress }) => {
  return (
    <View style={styles.container} testID="header">
      <HamburgerIcon onPress={onMenuPress} testID="hamburger-icon" />
      <Text style={styles.title} testID="header-title">
        {cityName}の天気
      </Text>
      <View style={styles.spacer} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  spacer: {
    width: 40,
  },
});
