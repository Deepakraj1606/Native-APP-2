export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // State/Province/Region
  country_code?: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

export interface DailyForecast {
  time: string[];
  weatherCode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
  precipitationProbability: number[];
  windSpeedMax: number[];
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  precipitationProbability: number[];
}

export interface RuleRecommendations {
  carryUmbrella: boolean;
  wearLightClothes: boolean;
  carryJacket: boolean;
  reasons: string[];
}

export interface AIInsights {
  summary: string;
  clothing: string;
  activities: string;
  packing: string;
  travelAdvisory: string;
}

export interface WeatherData {
  city: GeocodingResult;
  current: CurrentWeather;
  daily: DailyForecast;
  hourly: HourlyForecast;
  recommendations: RuleRecommendations;
  aiInsights: AIInsights | null;
}
