import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { DailyForecast } from '../../../views/components/DailyForecast';

const mockDailyData = [
  { date: '1/15(月)', maxTemp: 16, minTemp: 8, weatherCode: 0 },
  { date: '1/16(火)', maxTemp: 17, minTemp: 9, weatherCode: 1 },
  { date: '1/17(水)', maxTemp: 14, minTemp: 7, weatherCode: 3 },
];

describe('DailyForecast', () => {
  it('タイトルが表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    expect(screen.getByText('週間予報')).toBeTruthy();
  });

  it('最初の日は「今日」と表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    expect(screen.getByText('今日')).toBeTruthy();
  });

  it('2日目以降は日付が表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    expect(screen.getByText('1/16(火)')).toBeTruthy();
    expect(screen.getByText('1/17(水)')).toBeTruthy();
  });

  it('最高気温が表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    expect(screen.getByText('16°')).toBeTruthy();
    expect(screen.getByText('17°')).toBeTruthy();
    expect(screen.getByText('14°')).toBeTruthy();
  });

  it('最低気温が表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    expect(screen.getByText('8°')).toBeTruthy();
    expect(screen.getByText('9°')).toBeTruthy();
    expect(screen.getByText('7°')).toBeTruthy();
  });

  it('天気アイコンが表示される', () => {
    render(<DailyForecast data={mockDailyData} />);

    // weatherCode 0 = ☀️, 1 = 🌤️, 3 = ☁️
    expect(screen.getByText('☀️')).toBeTruthy();
    expect(screen.getByText('🌤️')).toBeTruthy();
    expect(screen.getByText('☁️')).toBeTruthy();
  });
});
