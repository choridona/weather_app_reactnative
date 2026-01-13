import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { CurrentWeather } from '../../../views/components/CurrentWeather';
import { WeatherData } from '../../../types/Weather';

const mockWeatherData: WeatherData = {
  location: '東京',
  current: {
    temperature: 15,
    weatherCode: 0,
    weatherDescription: '快晴',
    windSpeed: 10.5,
    humidity: 60,
  },
  hourly: [],
  daily: [],
};

describe('CurrentWeather', () => {
  it('都市名が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    expect(screen.getByText('東京')).toBeTruthy();
  });

  it('気温が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    expect(screen.getByText('15°')).toBeTruthy();
  });

  it('天気の説明が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    expect(screen.getByText('快晴')).toBeTruthy();
  });

  it('湿度が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    expect(screen.getByText('湿度')).toBeTruthy();
    expect(screen.getByText('60%')).toBeTruthy();
  });

  it('風速が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    expect(screen.getByText('風速')).toBeTruthy();
    expect(screen.getByText('10.5 km/h')).toBeTruthy();
  });

  it('天気アイコン（絵文字）が表示される', () => {
    render(<CurrentWeather data={mockWeatherData} />);

    // weatherCode 0 は快晴で ☀️
    expect(screen.getByText('☀️')).toBeTruthy();
  });
});
