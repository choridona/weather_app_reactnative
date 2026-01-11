import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getWeatherIcon } from '../../constants/cities';

interface DailyForecastProps {
  data: {
    date: string;
    maxTemp: number;
    minTemp: number;
    weatherCode: number;
  }[];
}

/**
 * 週間予報を表示するコンポーネント
 */
export const DailyForecast: React.FC<DailyForecastProps> = ({ data }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>週間予報</Text>
      {data.map((day, index) => (
        <View key={index} style={styles.dayRow}>
          <Text style={styles.date}>{index === 0 ? '今日' : day.date}</Text>
          <Text style={styles.icon}>{getWeatherIcon(day.weatherCode)}</Text>
          <View style={styles.tempContainer}>
            <Text style={styles.maxTemp}>{day.maxTemp}°</Text>
            <Text style={styles.minTemp}>{day.minTemp}°</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginBottom: 32,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  date: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  icon: {
    fontSize: 24,
    marginHorizontal: 16,
  },
  tempContainer: {
    flexDirection: 'row',
    gap: 12,
    minWidth: 80,
    justifyContent: 'flex-end',
  },
  maxTemp: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  minTemp: {
    fontSize: 14,
    color: '#999',
  },
});
