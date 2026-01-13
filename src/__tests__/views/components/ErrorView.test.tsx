import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { ErrorView } from '../../../views/components/ErrorView';

describe('ErrorView', () => {
  const mockOnRetry = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('エラーメッセージが表示される', () => {
    const errorMessage = '天気情報の取得に失敗しました';

    render(<ErrorView message={errorMessage} onRetry={mockOnRetry} />);

    expect(screen.getByText(errorMessage)).toBeTruthy();
  });

  it('警告アイコンが表示される', () => {
    render(<ErrorView message="Error" onRetry={mockOnRetry} />);

    expect(screen.getByText('⚠️')).toBeTruthy();
  });

  it('再試行ボタンが表示される', () => {
    render(<ErrorView message="Error" onRetry={mockOnRetry} />);

    expect(screen.getByText('再試行')).toBeTruthy();
  });

  it('再試行ボタンをタップするとonRetryが呼ばれる', () => {
    render(<ErrorView message="Error" onRetry={mockOnRetry} />);

    fireEvent.press(screen.getByText('再試行'));

    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });
});
