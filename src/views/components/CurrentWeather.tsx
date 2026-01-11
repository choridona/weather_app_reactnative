import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WeatherData } from '../../types/Weather';
import { getWeatherIcon } from '../../constants/cities';

interface CurrentWeatherProps {
  data: WeatherData;
}

/**
 * 現在の天気を表示するコンポーネント
 */
export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ data }) => {
  const { current, location } = data;

  return (
    <View style={styles.container}>
      <Text style={styles.location}>{location}</Text>
      <Text style={styles.icon}>{getWeatherIcon(current.weatherCode)}</Text>
      <Text style={styles.temperature}>{current.temperature}°</Text>
      <Text style={styles.description}>{current.weatherDescription}</Text>
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>湿度</Text>
          <Text style={styles.detailValue}>{current.humidity}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>風速</Text>
          <Text style={styles.detailValue}>{current.windSpeed} km/h</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  location: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  icon: {
    fontSize: 80,
    marginVertical: 8,
  },
  temperature: {
    fontSize: 72,
    fontWeight: '200',
    color: '#333',
  },
  description: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
  },
  detailsRow: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 40,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
