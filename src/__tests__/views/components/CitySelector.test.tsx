import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { CitySelector } from '../../../views/components/CitySelector';
import { City } from '../../../types/Weather';

const mockCities: City[] = [
  { name: 'Tokyo', nameJa: '東京', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Osaka', nameJa: '大阪', latitude: 34.6937, longitude: 135.5023 },
  { name: 'Nagoya', nameJa: '名古屋', latitude: 35.1815, longitude: 136.9066 },
];

describe('CitySelector', () => {
  const mockOnSelectCity = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('すべての都市が表示される', () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity={mockCities[0]}
        onSelectCity={mockOnSelectCity}
      />
    );

    expect(screen.getByText('東京')).toBeTruthy();
    expect(screen.getByText('大阪')).toBeTruthy();
    expect(screen.getByText('名古屋')).toBeTruthy();
  });

  it('都市をタップするとonSelectCityが呼ばれる', () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity={mockCities[0]}
        onSelectCity={mockOnSelectCity}
      />
    );

    fireEvent.press(screen.getByText('大阪'));

    expect(mockOnSelectCity).toHaveBeenCalledTimes(1);
    expect(mockOnSelectCity).toHaveBeenCalledWith(mockCities[1]);
  });

  it('選択中の都市ボタンをタップしてもonSelectCityが呼ばれる', () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity={mockCities[0]}
        onSelectCity={mockOnSelectCity}
      />
    );

    fireEvent.press(screen.getByText('東京'));

    expect(mockOnSelectCity).toHaveBeenCalledWith(mockCities[0]);
  });
});
