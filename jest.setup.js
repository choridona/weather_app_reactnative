import '@testing-library/react-native/extend-expect';

// グローバルなfetchのモック
global.fetch = jest.fn();

// AsyncStorageのモック
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// コンソールの警告を抑制（テスト中のノイズを減らす）
const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args[0];
  if (
    typeof message === 'string' &&
    (message.includes('Animated') ||
      message.includes('useNativeDriver') ||
      message.includes('React does not recognize') ||
      message.includes('shadow'))
  ) {
    return;
  }
  originalWarn(...args);
};

const originalError = console.error;
console.error = (...args) => {
  const message = args[0];
  if (
    typeof message === 'string' &&
    (message.includes('React does not recognize') ||
      message.includes('Invalid DOM property') ||
      message.includes('invalid container') ||
      message.includes('not wrapped in act'))
  ) {
    return;
  }
  originalError(...args);
};
