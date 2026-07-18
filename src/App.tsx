import { useState, useEffect, FormEvent } from "react";
import { 
  Search, 
  Wind, 
  Droplets, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Umbrella, 
  Sun, 
  Loader, 
  Navigation,
  Shirt,
  Compass,
  Briefcase,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { WeatherData } from "./types.js";
import { 
  getWeatherCondition, 
  formatDayName, 
  formatShortDay, 
  formatMonthAndDay, 
  formatHourTime,
  generateClientIntelligence
} from "./lib/weatherUtils.js";

const PRESET_CITIES = [
  { name: "New York", icon: "🏙️" },
  { name: "Tokyo", icon: "🗼" },
  { name: "London", icon: "🎡" },
  { name: "Sydney", icon: "⛵" },
  { name: "Reykjavik", icon: "🌋" },
  { name: "Cairo", icon: "🐫" }
];

export default function App() {
  const [cityInput, setCityInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("New York");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch weather data when searchQuery changes
  useEffect(() => {
    async function fetchWeather() {
      setIsLoading(true);
      setError(null);
      try {
        // 1. Resolve City via Open-Meteo Geocoding API directly from browser
        const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=1&language=en&format=json`;
        const geocodeResponse = await fetch(geocodeUrl);
        
        if (!geocodeResponse.ok) {
          throw new Error("Unable to contact the Geocoding service. Please check your connection.");
        }
        
        const geocodeData = await geocodeResponse.json();
        
        if (!geocodeData.results || geocodeData.results.length === 0) {
          throw new Error(`City "${searchQuery}" not found. Please check spelling or try another city.`);
        }

        const resolvedCity = geocodeData.results[0];
        const cityMatch = {
          name: resolvedCity.name,
          latitude: resolvedCity.latitude,
          longitude: resolvedCity.longitude,
          country: resolvedCity.country,
          admin1: resolvedCity.admin1,
          country_code: resolvedCity.country_code,
        };

        // 2. Fetch Forecast from Open-Meteo Forecast API directly from browser
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${cityMatch.latitude}&longitude=${cityMatch.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&hourly=temperature_2m,precipitation_probability&timezone=auto`;
        const forecastResponse = await fetch(forecastUrl);
        
        if (!forecastResponse.ok) {
          throw new Error("Failed to download real-time weather forecast details.");
        }

        const forecastData = await forecastResponse.json();

        // Map current conditions
        const current = {
          temperature: forecastData.current.temperature_2m,
          apparentTemperature: forecastData.current.apparent_temperature,
          weatherCode: forecastData.current.weather_code,
          windSpeed: forecastData.current.wind_speed_10m,
          humidity: forecastData.current.relative_humidity_2m,
          isDay: forecastData.current.is_day === 1,
        };

        // Map 7-day daily forecast
        const daily = {
          time: forecastData.daily.time,
          weatherCode: forecastData.daily.weather_code,
          temperatureMax: forecastData.daily.temperature_2m_max,
          temperatureMin: forecastData.daily.temperature_2m_min,
          precipitationProbability: forecastData.daily.precipitation_probability_max,
          windSpeedMax: forecastData.daily.wind_speed_10m_max,
        };

        // Map hourly forecast (take first 24 slots for line chart)
        const hourly = {
          time: forecastData.hourly.time.slice(0, 24),
          temperature: forecastData.hourly.temperature_2m.slice(0, 24),
          precipitationProbability: forecastData.hourly.precipitation_probability.slice(0, 24),
        };

        // 3. Create Rule-based planning recommendations
        const recommendations = {
          carryUmbrella: false,
          wearLightClothes: false,
          carryJacket: false,
          reasons: [] as string[],
        };

        const todayPrecipProb = daily.precipitationProbability[0] || 0;
        const currentTemp = current.temperature;
        const todayMaxTemp = daily.temperatureMax[0] || currentTemp;
        const todayMinTemp = daily.temperatureMin[0] || currentTemp;

        // Rain warning rule
        if (todayPrecipProb >= 40 || current.weatherCode >= 51) {
          recommendations.carryUmbrella = true;
          recommendations.reasons.push(
            `High precipitation probability today (${todayPrecipProb}%) or active precipitation. You should carry an umbrella!`
          );
        }

        // Hot weather rule
        if (todayMaxTemp >= 30) {
          recommendations.wearLightClothes = true;
          recommendations.reasons.push(
            `Warm peak temperatures expected today (${todayMaxTemp}°C). Wear light, breathable clothes and stay hydrated!`
          );
        }

        // Cold weather rule
        if (todayMinTemp <= 15) {
          recommendations.carryJacket = true;
          recommendations.reasons.push(
            `Chilly low temperatures expected today (${todayMinTemp}°C). Be sure to carry a jacket or warm layers!`
          );
        }

        if (recommendations.reasons.length === 0) {
          recommendations.reasons.push("The weather looks pleasant and comfortable today. Enjoy your day!");
        }

        // 4. Generate client-side intelligence suggestions (replacing Gemini)
        const clientAdvisory = generateClientIntelligence(
          cityMatch.name,
          current.temperature,
          current.apparentTemperature,
          current.humidity,
          current.windSpeed,
          current.weatherCode,
          todayMaxTemp,
          todayMinTemp,
          todayPrecipProb
        );

        const compiledData: WeatherData = {
          city: cityMatch,
          current,
          daily,
          hourly,
          recommendations,
          aiInsights: clientAdvisory,
        };

        setWeatherData(compiledData);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "An error occurred while fetching meteorology models.");
      } finally {
        setIsLoading(false);
      }
    }

    if (searchQuery.trim()) {
      fetchWeather();
    }
  }, [searchQuery]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setSearchQuery(cityInput.trim());
    }
  };

  const handlePresetClick = (city: string) => {
    setCityInput("");
    setSearchQuery(city);
  };

  // Extract chart data
  const chartData = weatherData ? weatherData.hourly.time.map((time, idx) => ({
    time: formatHourTime(time),
    temp: Math.round(weatherData.hourly.temperature[idx]),
    rain: Math.round(weatherData.hourly.precipitationProbability[idx])
  })) : [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Header section */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md" id="app-header">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
              <Sun className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Weather <span className="text-indigo-600">Intelligence</span>
              </h1>
              <p className="hidden text-xs font-medium text-slate-400 sm:block">
                Precision Forecast & AI Advisories
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
              <span className="mr-1 h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Connection
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" id="app-main">
        {/* Search & presets control panel */}
        <section className="mb-8" id="search-section">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <form onSubmit={handleSearchSubmit} className="relative flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter a city name (e.g. San Francisco, Tokyo, Paris...)"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pr-4 pl-12 font-medium text-slate-800 placeholder-slate-400 transition-all duration-200 hover:bg-slate-100/50 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  id="city-search-input"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3.5 font-display font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-150 cursor-pointer"
                id="search-btn"
              >
                {isLoading ? (
                  <>
                    <Loader className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Explore Forecast"
                )}
              </button>
            </form>

            {/* Presets links */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
                Quick Presets:
              </span>
              {PRESET_CITIES.map((city) => (
                <button
                  key={city.name}
                  onClick={() => handlePresetClick(city.name)}
                  disabled={isLoading}
                  className={`inline-flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150 ${
                    searchQuery.toLowerCase() === city.name.toLowerCase()
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm"
                      : "bg-slate-50 text-slate-600 border border-slate-200/60 hover:bg-slate-100 hover:text-slate-800"
                  } disabled:opacity-50 cursor-pointer`}
                  id={`preset-${city.name.toLowerCase()}`}
                >
                  <span>{city.icon}</span>
                  <span>{city.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic States (Loading, Error, Display Data) */}
        <AnimatePresence mode="wait">
          {isLoading && !weatherData && (
            <motion.div
              key="loading-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col items-center justify-center py-20 text-center"
              id="loading-container"
            >
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute h-12 w-12 rounded-full border-4 border-indigo-200 animate-ping"></span>
                <Loader className="h-10 w-10 animate-spin text-indigo-600" />
              </div>
              <h3 className="mt-6 font-display text-lg font-bold text-slate-900">
                Parsing Weather Intelligence
              </h3>
              <p className="mt-2 text-sm text-slate-400 max-w-sm">
                Resolving geocoding coordinates, downloading weather models, and compiling AI planning recommendation metrics...
              </p>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-center shadow-sm"
              id="error-container"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-rose-900">
                Weather Lookup Failed
              </h3>
              <p className="mt-2 text-sm text-rose-700 max-w-md mx-auto">
                {error}
              </p>
              <button
                onClick={() => setSearchQuery("New York")}
                className="mt-5 rounded-lg bg-rose-900/10 hover:bg-rose-900/20 px-4 py-2 text-xs font-semibold text-rose-900 transition-colors cursor-pointer"
              >
                Reset to New York
              </button>
            </motion.div>
          )}

          {weatherData && (
            <motion.div
              key="dashboard-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
              id="weather-dashboard-view"
            >
              {/* Bento Grid Layer 1: Core Hero & Current metrics */}
              <div className="grid gap-6 md:grid-cols-12">
                
                {/* Weather Hero Card (7 columns) */}
                <div className="md:col-span-7 flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200 relative">
                  
                  {/* Dynamic background gradient accent based on condition */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${getWeatherCondition(weatherData.current.weatherCode).bgGradient} opacity-60 z-0`} />

                  <div className="p-6 sm:p-8 z-10 flex flex-col h-full justify-between gap-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="inline-flex items-center space-x-1.5 rounded-full bg-indigo-50/80 backdrop-blur-sm border border-indigo-100/50 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{weatherData.city.name}</span>
                        </div>
                        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                          {weatherData.city.name}, {weatherData.city.country}
                        </h2>
                        {weatherData.city.admin1 && (
                          <p className="text-sm font-medium text-slate-400 mt-0.5">
                            {weatherData.city.admin1} Region
                          </p>
                        )}
                      </div>
                      
                      {/* Conditions weather icon */}
                      <div className="rounded-2xl bg-white p-3 shadow-md border border-slate-100/50">
                        {(() => {
                          const iconObj = getWeatherCondition(weatherData.current.weatherCode);
                          const IconComp = iconObj.icon;
                          return <IconComp className={`h-12 w-12 ${iconObj.colorClass} animate-bounce-slow`} />;
                        })()}
                      </div>
                    </div>

                    <div className="flex items-end justify-between mt-4">
                      <div>
                        <div className="flex items-baseline">
                          <span className="font-display text-6xl font-extrabold tracking-tight text-slate-900 sm:text-7xl">
                            {Math.round(weatherData.current.temperature)}
                          </span>
                          <span className="font-display text-3xl font-bold text-slate-400 ml-1">°C</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-500 mt-1">
                          Feels like <strong className="text-slate-800 font-bold">{Math.round(weatherData.current.apparentTemperature)}°C</strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="inline-flex items-center rounded-md bg-slate-900 text-white px-2.5 py-1 text-xs font-mono uppercase tracking-wide">
                          {weatherData.current.isDay ? "Daytime" : "Nighttime"}
                        </span>
                        <p className="mt-2 font-display text-lg font-bold text-slate-800">
                          {getWeatherCondition(weatherData.current.weatherCode).label}
                        </p>
                        <p className="text-xs font-medium text-slate-400">
                          Updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid Metrics Card (5 columns) */}
                <div className="md:col-span-5 grid grid-cols-2 gap-4">
                  {/* Feels Like Metric */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 border border-orange-100">
                      <Thermometer className="h-5 w-5" />
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Apparent Temp
                      </p>
                      <h4 className="mt-1 font-display text-2xl font-bold text-slate-800">
                        {Math.round(weatherData.current.apparentTemperature)}°C
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Thermal sensation index
                      </p>
                    </div>
                  </div>

                  {/* Humidity Metric */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                      <Droplets className="h-5 w-5" />
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Relative Humidity
                      </p>
                      <h4 className="mt-1 font-display text-2xl font-bold text-slate-800">
                        {weatherData.current.humidity}%
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Water vapor saturation
                      </p>
                    </div>
                  </div>

                  {/* Wind Metric */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between col-span-2">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 border border-teal-100">
                        <Wind className="h-5 w-5 animate-spin-slow" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          Wind Speed
                        </p>
                        <h4 className="font-display text-xl font-bold text-slate-800">
                          {weatherData.current.windSpeed} <span className="text-xs text-slate-400">km/h</span>
                        </h4>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-slate-400 border-t border-slate-50 pt-2">
                      Peak gusts for this hour are projected to stay around standard atmospheric pressure guidelines.
                    </p>
                  </div>
                </div>

              </div>

              {/* Bento Grid Layer 2: Weather Intelligence & Planning Recommendations */}
              <div className="grid gap-6 lg:grid-cols-12" id="insights-grid">
                
                {/* Rule-based Advisories (5 columns) */}
                <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
                      <Compass className="h-5 w-5 text-indigo-600" />
                      <span>Planning Recommendations</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-1">
                      Algorithmic checkmarks for your immediate itinerary
                    </p>

                    <div className="mt-5 space-y-3">
                      {/* Carry Umbrella advisory */}
                      <div className={`flex items-start space-x-3.5 rounded-xl border p-4 transition-all duration-200 ${
                        weatherData.recommendations.carryUmbrella
                          ? "bg-amber-50/60 border-amber-200"
                          : "bg-slate-50/50 border-slate-150 text-slate-400"
                      }`}>
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          weatherData.recommendations.carryUmbrella
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-400"
                        }`}>
                          <Umbrella className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h4 className={`text-sm font-bold ${
                            weatherData.recommendations.carryUmbrella ? "text-amber-900" : "text-slate-600 font-semibold"
                          }`}>
                            Carry an Umbrella
                          </h4>
                          <p className="text-xs mt-0.5 leading-relaxed">
                            {weatherData.recommendations.carryUmbrella 
                              ? "Precipitation probability is high today. Pack a waterproof gear."
                              : "No rain expected inside today's main forecast horizon."}
                          </p>
                        </div>
                      </div>

                      {/* Wear Light Clothes advisory */}
                      <div className={`flex items-start space-x-3.5 rounded-xl border p-4 transition-all duration-200 ${
                        weatherData.recommendations.wearLightClothes
                          ? "bg-amber-50/60 border-amber-200"
                          : "bg-slate-50/50 border-slate-150 text-slate-400"
                      }`}>
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          weatherData.recommendations.wearLightClothes
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-400"
                        }`}>
                          <Shirt className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h4 className={`text-sm font-bold ${
                            weatherData.recommendations.wearLightClothes ? "text-amber-900" : "text-slate-600 font-semibold"
                          }`}>
                            Wear Light Clothing
                          </h4>
                          <p className="text-xs mt-0.5 leading-relaxed">
                            {weatherData.recommendations.wearLightClothes
                              ? "Peak temperatures exceed 30°C. Choose light fabrics to stay dry."
                              : "Temperatures are moderate or cool. Dress accordingly."}
                          </p>
                        </div>
                      </div>

                      {/* Jacket advisory */}
                      <div className={`flex items-start space-x-3.5 rounded-xl border p-4 transition-all duration-200 ${
                        weatherData.recommendations.carryJacket
                          ? "bg-blue-50/60 border-blue-200"
                          : "bg-slate-50/50 border-slate-150 text-slate-400"
                      }`}>
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          weatherData.recommendations.carryJacket
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-400"
                        }`}>
                          <Thermometer className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h4 className={`text-sm font-bold ${
                            weatherData.recommendations.carryJacket ? "text-blue-900" : "text-slate-600 font-semibold"
                          }`}>
                            Carry a Jacket
                          </h4>
                          <p className="text-xs mt-0.5 leading-relaxed">
                            {weatherData.recommendations.carryJacket
                              ? "Temperatures are cold or falling below 15°C. Layering is highly advised."
                              : "Mild temperatures. Heavy outerwear might not be necessary."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary of advisories reasons */}
                  <div className="mt-5 border-t border-slate-100 pt-4 bg-slate-50 -mx-6 -mb-6 p-4 rounded-b-3xl">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Logic Diagnostic Messages
                    </h5>
                    <ul className="space-y-1.5">
                      {weatherData.recommendations.reasons.map((reason, i) => (
                        <li key={i} className="text-xs text-slate-600 flex items-start space-x-1.5">
                          <CheckCircle className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Meteorological Intelligence Tips (7 columns) */}
                <div className="lg:col-span-7 rounded-3xl border border-indigo-200/50 bg-gradient-to-b from-indigo-500/[0.03] to-indigo-500/[0.01] p-6 shadow-sm relative overflow-hidden">
                  
                  {/* Glowing dynamic gradient bubble */}
                  <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
                        <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse" />
                        <span>Meteorological Advisory Engine</span>
                      </h3>
                      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xxs font-bold uppercase tracking-wider text-indigo-700 border border-indigo-200">
                        Rule Reasoner
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-400 mt-1">
                      Contextualized planning and garment suggestions computed for {weatherData.city.name}
                    </p>

                    {weatherData.aiInsights ? (
                      <div className="mt-5 space-y-4">
                        
                        {/* Overall AI Summary */}
                        <div className="rounded-xl bg-white p-4 shadow-xs border border-indigo-100/40">
                          <p className="text-sm font-semibold text-slate-800 italic leading-relaxed">
                            "{weatherData.aiInsights.summary}"
                          </p>
                        </div>

                        {/* Bento Sub-grid details */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          
                          {/* AI Clothing */}
                          <div className="rounded-xl bg-white p-4 border border-slate-100 flex flex-col justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                                <Shirt className="h-3.5 w-3.5 text-indigo-500" />
                                <span>Fabric & Layers</span>
                              </h5>
                              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                {weatherData.aiInsights.clothing}
                              </p>
                            </div>
                          </div>

                          {/* AI Packing list */}
                          <div className="rounded-xl bg-white p-4 border border-slate-100 flex flex-col justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                                <Briefcase className="h-3.5 w-3.5 text-indigo-500" />
                                <span>What to Pack</span>
                              </h5>
                              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                {weatherData.aiInsights.packing}
                              </p>
                            </div>
                          </div>

                          {/* AI Activities */}
                          <div className="rounded-xl bg-white p-4 border border-slate-100 flex flex-col justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                                <Compass className="h-3.5 w-3.5 text-indigo-500" />
                                <span>Suggested Activities</span>
                              </h5>
                              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                {weatherData.aiInsights.activities}
                              </p>
                            </div>
                          </div>

                          {/* AI Advisory */}
                          <div className="rounded-xl bg-indigo-50/50 p-4 border border-indigo-100 flex flex-col justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center space-x-1.5">
                                <AlertTriangle className="h-3.5 w-3.5 text-indigo-600" />
                                <span>Travel Advisory</span>
                              </h5>
                              <p className="text-xs text-indigo-950 mt-2 leading-relaxed">
                                {weatherData.aiInsights.travelAdvisory}
                              </p>
                            </div>
                          </div>

                        </div>

                      </div>
                    ) : (
                      <div className="mt-8 rounded-xl bg-slate-50 border border-slate-200 p-6 text-center">
                        <AlertCircle className="h-8 w-8 text-slate-400 mx-auto" />
                        <h4 className="font-display text-sm font-bold text-slate-700 mt-3">
                          Planning Advisory Temporarily Offline
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          Please ensure that the meteorological metrics are downloaded to compute heuristics.
                        </p>
                      </div>
                    )}

                  </div>
                </div>

              </div>

              {/* Bento Grid Layer 3: Temperature Forecast Chart */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-indigo-600" />
                      <span>24-Hour Micro Forecast</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-1">
                      Hourly temperature and rain probability trends
                    </p>
                  </div>
                  
                  {/* Legend / Info badges */}
                  <div className="flex items-center space-x-3 text-xs font-semibold">
                    <span className="inline-flex items-center space-x-1">
                      <span className="h-3 w-3 rounded-full bg-indigo-600"></span>
                      <span className="text-slate-600">Temperature (°C)</span>
                    </span>
                    <span className="inline-flex items-center space-x-1">
                      <span className="h-3 w-3 rounded-full bg-teal-400"></span>
                      <span className="text-slate-600">Rain Prob (%)</span>
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full" id="hourly-chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="time" 
                        tick={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'JetBrains Mono' }} 
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        yAxisId="left"
                        tick={{ fontSize: 10, fill: '#4f46e5', fontFamily: 'JetBrains Mono' }} 
                        axisLine={false}
                        tickLine={false}
                        unit="°"
                      />
                      <YAxis 
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 10, fill: '#0d9488', fontFamily: 'JetBrains Mono' }} 
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                        domain={[0, 100]}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          border: 'none', 
                          borderRadius: '12px',
                          color: '#fff',
                          fontFamily: 'JetBrains Mono',
                          fontSize: '11px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="temp" 
                        name="Temperature"
                        stroke="#4f46e5" 
                        strokeWidth={3}
                        dot={{ r: 4, strokeWidth: 1, fill: '#fff' }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="rain" 
                        name="Rain Probability"
                        stroke="#0d9488" 
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bento Grid Layer 4: 7-Day Forecast */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-indigo-600" />
                    <span>7-Day Strategic Forecast</span>
                  </h3>
                  <p className="text-xs font-medium text-slate-400 mt-1">
                    Extended trend mapping for long-range planning
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7" id="forecast-cards-grid">
                  {weatherData.daily.time.map((day, idx) => {
                    const iconObj = getWeatherCondition(weatherData.daily.weatherCode[idx]);
                    const IconComponent = iconObj.icon;
                    const maxTemp = Math.round(weatherData.daily.temperatureMax[idx]);
                    const minTemp = Math.round(weatherData.daily.temperatureMin[idx]);
                    const isToday = idx === 0;

                    return (
                      <div
                        key={day}
                        className={`rounded-2xl border p-4 flex flex-col justify-between h-48 transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
                          isToday 
                            ? "bg-indigo-600/5 border-indigo-500/30 ring-1 ring-indigo-500/20" 
                            : "bg-slate-50/50 border-slate-200/60"
                        }`}
                      >
                        {/* Header */}
                        <div>
                          <p className={`text-sm font-extrabold ${isToday ? "text-indigo-700" : "text-slate-800"}`}>
                            {isToday ? "Today" : formatShortDay(day)}
                          </p>
                          <p className="text-xxs font-medium text-slate-400">
                            {formatMonthAndDay(day)}
                          </p>
                        </div>

                        {/* Condition Icon */}
                        <div className="my-3 flex items-center justify-between">
                          <IconComponent className={`h-8 w-8 ${iconObj.colorClass}`} />
                          <div className="text-right">
                            <span className="text-xxs font-extrabold text-teal-600 flex items-center justify-end space-x-0.5">
                              <Umbrella className="h-3 w-3" />
                              <span>{weatherData.daily.precipitationProbability[idx]}%</span>
                            </span>
                          </div>
                        </div>

                        {/* Temperatures */}
                        <div>
                          <div className="flex items-baseline justify-between text-sm">
                            <span className="font-display font-extrabold text-slate-800">{maxTemp}°</span>
                            <span className="text-slate-400 text-xs font-medium">{minTemp}°</span>
                          </div>
                          
                          {/* Temperature bar */}
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden relative">
                            <div 
                              className="absolute h-full bg-gradient-to-r from-blue-400 to-indigo-600 rounded-full"
                              style={{ 
                                left: `${Math.max(0, (minTemp + 10) * 2)}%`, 
                                right: `${Math.max(0, 100 - (maxTemp + 10) * 2)}%` 
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-4 py-8 text-center text-xs font-semibold text-slate-400 sm:px-6 lg:px-8 border-t border-slate-100 mt-16">
        <p>Weather Intelligence Dashboard &bull; Designed strictly with high-contrast bento-grid layouts</p>
        <p className="mt-1 font-mono text-[10px] text-slate-300">
          Geocoding & Forecast APIs courtesy of Open-Meteo | Cognitive reasoning powered by Google Gemini 3.5 Flash
        </p>
      </footer>
    </div>
  );
}
