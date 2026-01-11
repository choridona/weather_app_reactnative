import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

/**
 * ローディング表示コンポーネント
 */
export const LoadingView: React.FC = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
