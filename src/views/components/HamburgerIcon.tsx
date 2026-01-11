import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

interface HamburgerIconProps {
  onPress: () => void;
  testID?: string;
}

/**
 * ハンバーガーメニューアイコン
 * 3本線のメニューアイコンを表示し、タップでonPressを呼び出す
 */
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
