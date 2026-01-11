import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { getWeatherIcon } from '../../constants/cities';

interface HourlyForecastProps {
  data: {
    time: string;
    temperature: number;
    weatherCode: number;
  }[];
}

/**
 * 時間ごとの予報を表示するコンポーネント
 */
export const HourlyForecast: React.FC<HourlyForecastProps> = ({ data }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>時間ごとの予報</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {data.slice(0, 12).map((hour, index) => (
          <View key={index} style={styles.hourItem}>
            <Text style={styles.time}>{hour.time}</Text>
            <Text style={styles.icon}>{getWeatherIcon(hour.weatherCode)}</Text>
            <Text style={styles.temp}>{hour.temperature}°</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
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
  scrollContent: {
    paddingHorizontal: 16,
  },
  hourItem: {
    alignItems: 'center',
    marginRight: 20,
    minWidth: 50,
  },
  time: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  icon: {
    fontSize: 24,
    marginBottom: 8,
  },
  temp: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});
