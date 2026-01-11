import { WeatherApiResponse, WeatherData, City } from '../types/Weather';
import { getWeatherDescription } from '../constants/cities';

/**
 * 天気情報を取得するサービスクラス
 * Open-Meteo API（無料・API キー不要）を使用
 */
class WeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  /**
   * 指定した都市の天気情報を取得
   */
  async getWeather(city: City): Promise<WeatherData> {
    const params = new URLSearchParams({
      latitude: city.latitude.toString(),
      longitude: city.longitude.toString(),
      current_weather: 'true',
      hourly: 'temperature_2m,weathercode,relative_humidity_2m',
      daily: 'weathercode,temperature_2m_max,temperature_2m_min',
      timezone: 'Asia/Tokyo',
      forecast_days: '7',
    });

    const response = await fetch(`${this.baseUrl}?${params}`);

    if (!response.ok) {
      throw new Error(`天気情報の取得に失敗しました: ${response.status}`);
    }

    const data: WeatherApiResponse = await response.json();
    return this.transformResponse(data, city);
  }

  /**
   * APIレスポンスをアプリ内で使用する形式に変換
   */
  private transformResponse(response: WeatherApiResponse, city: City): WeatherData {
    // 現在時刻のインデックスを取得
    const currentHourIndex = this.getCurrentHourIndex(response.hourly.time);

    return {
      location: city.nameJa,
      current: {
        temperature: Math.round(response.current_weather.temperature),
        weatherCode: response.current_weather.weathercode,
        weatherDescription: getWeatherDescription(response.current_weather.weathercode),
        windSpeed: response.current_weather.windspeed,
        humidity: response.hourly.relative_humidity_2m[currentHourIndex] ?? 0,
      },
      hourly: response.hourly.time.slice(currentHourIndex, currentHourIndex + 24).map((time, index) => ({
        time: this.formatTime(time),
        temperature: Math.round(response.hourly.temperature_2m[currentHourIndex + index]),
        weatherCode: response.hourly.weathercode[currentHourIndex + index],
      })),
      daily: response.daily.time.map((date, index) => ({
        date: this.formatDate(date),
        maxTemp: Math.round(response.daily.temperature_2m_max[index]),
        minTemp: Math.round(response.daily.temperature_2m_min[index]),
        weatherCode: response.daily.weathercode[index],
      })),
    };
  }

  /**
   * 現在時刻に最も近いインデックスを取得
   */
  private getCurrentHourIndex(times: string[]): number {
    const now = new Date();
    const currentHour = now.toISOString().slice(0, 13);

    const index = times.findIndex(time => time.startsWith(currentHour));
    return index >= 0 ? index : 0;
  }

  /**
   * 時刻をフォーマット（例: "14:00"）
   */
  private formatTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * 日付をフォーマット（例: "1/15(月)"）
   */
  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = weekdays[date.getDay()];
    return `${month}/${day}(${weekday})`;
  }
}

// シングルトンインスタンスをエクスポート
export const weatherService = new WeatherService();
