import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { City } from '../../types/Weather';

interface CitySelectorProps {
  cities: City[];
  selectedCity: City;
  onSelectCity: (city: City) => void;
}

/**
 * 都市選択コンポーネント
 */
export const CitySelector: React.FC<CitySelectorProps> = ({
  cities,
  selectedCity,
  onSelectCity,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {cities.map((city) => (
          <TouchableOpacity
            key={city.name}
            style={[
              styles.cityButton,
              selectedCity.name === city.name && styles.selectedButton,
            ]}
            onPress={() => onSelectCity(city)}
          >
            <Text
              style={[
                styles.cityText,
                selectedCity.name === city.name && styles.selectedText,
              ]}
            >
              {city.nameJa}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  cityButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  selectedButton: {
    backgroundColor: '#007AFF',
  },
  cityText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedText: {
    color: '#fff',
  },
});
