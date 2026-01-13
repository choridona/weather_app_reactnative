import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { HourlyForecast } from '../../../views/components/HourlyForecast';

const mockHourlyData = [
  { time: '10:00', temperature: 15, weatherCode: 0 },
  { time: '11:00', temperature: 16, weatherCode: 1 },
  { time: '12:00', temperature: 17, weatherCode: 2 },
];

describe('HourlyForecast', () => {
  it('タイトルが表示される', () => {
    render(<HourlyForecast data={mockHourlyData} />);

    expect(screen.getByText('時間ごとの予報')).toBeTruthy();
  });

  it('時間が表示される', () => {
    render(<HourlyForecast data={mockHourlyData} />);

    expect(screen.getByText('10:00')).toBeTruthy();
    expect(screen.getByText('11:00')).toBeTruthy();
    expect(screen.getByText('12:00')).toBeTruthy();
  });

  it('気温が表示される', () => {
    render(<HourlyForecast data={mockHourlyData} />);

    expect(screen.getByText('15°')).toBeTruthy();
    expect(screen.getByText('16°')).toBeTruthy();
    expect(screen.getByText('17°')).toBeTruthy();
  });

  it('天気アイコンが表示される', () => {
    render(<HourlyForecast data={mockHourlyData} />);

    // weatherCode 0 = ☀️, 1 = 🌤️, 2 = ⛅
    expect(screen.getByText('☀️')).toBeTruthy();
    expect(screen.getByText('🌤️')).toBeTruthy();
    expect(screen.getByText('⛅')).toBeTruthy();
  });

  it('最大12件までしか表示されない', () => {
    const manyData = Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temperature: 15 + i,
      weatherCode: 0,
    }));

    render(<HourlyForecast data={manyData} />);

    // 12件目まで表示される
    expect(screen.getByText('11:00')).toBeTruthy();
    // 13件目以降は表示されない
    expect(screen.queryByText('12:00')).toBeNull();
  });
});
