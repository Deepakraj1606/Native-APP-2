import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { 
  GeocodingResult, 
  CurrentWeather, 
  DailyForecast, 
  HourlyForecast, 
  RuleRecommendations, 
  AIInsights, 
  WeatherData 
} from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK if API key is provided
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("GEMINI_API_KEY is not defined in environment. AI Weather Insights will be disabled.");
}

// Weather API Endpoint
app.get("/api/weather", async (req, res) => {
  const cityQuery = req.query.city;
  
  if (!cityQuery || typeof cityQuery !== "string") {
    return res.status(400).json({ error: "City name parameter is required." });
  }

  try {
    // 1. Resolve City via Open-Meteo Geocoding API
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityQuery)}&count=1&language=en&format=json`;
    const geocodeResponse = await fetch(geocodeUrl);
    
    if (!geocodeResponse.ok) {
      throw new Error("Failed to contact the Geocoding service.");
    }
    
    const geocodeData = await geocodeResponse.json() as { results?: any[] };
    
    if (!geocodeData.results || geocodeData.results.length === 0) {
      return res.status(404).json({ error: `City "${cityQuery}" not found. Please verify the spelling.` });
    }

    const cityMatch: GeocodingResult = {
      name: geocodeData.results[0].name,
      latitude: geocodeData.results[0].latitude,
      longitude: geocodeData.results[0].longitude,
      country: geocodeData.results[0].country,
      admin1: geocodeData.results[0].admin1,
      country_code: geocodeData.results[0].country_code,
    };

    // 2. Fetch Forecast from Open-Meteo Forecast API
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${cityMatch.latitude}&longitude=${cityMatch.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&hourly=temperature_2m,precipitation_probability&timezone=auto`;
    const forecastResponse = await fetch(forecastUrl);
    
    if (!forecastResponse.ok) {
      throw new Error("Failed to fetch weather forecast details.");
    }

    const forecastData = await forecastResponse.json() as any;

    // Map current conditions
    const current: CurrentWeather = {
      temperature: forecastData.current.temperature_2m,
      apparentTemperature: forecastData.current.apparent_temperature,
      weatherCode: forecastData.current.weather_code,
      windSpeed: forecastData.current.wind_speed_10m,
      humidity: forecastData.current.relative_humidity_2m,
      isDay: forecastData.current.is_day === 1,
    };

    // Map 7-day daily forecast
    const daily: DailyForecast = {
      time: forecastData.daily.time,
      weatherCode: forecastData.daily.weather_code,
      temperatureMax: forecastData.daily.temperature_2m_max,
      temperatureMin: forecastData.daily.temperature_2m_min,
      precipitationProbability: forecastData.daily.precipitation_probability_max,
      windSpeedMax: forecastData.daily.wind_speed_10m_max,
    };

    // Map hourly forecast (take first 24 slots for line chart)
    const hourly: HourlyForecast = {
      time: forecastData.hourly.time.slice(0, 24),
      temperature: forecastData.hourly.temperature_2m.slice(0, 24),
      precipitationProbability: forecastData.hourly.precipitation_probability.slice(0, 24),
    };

    // 3. Create Rule-based planning recommendations
    const recommendations: RuleRecommendations = {
      carryUmbrella: false,
      wearLightClothes: false,
      carryJacket: false,
      reasons: [],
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

    // 4. Optionally Generate AI-based Weather Insights with Gemini
    let aiInsights: AIInsights | null = null;
    if (ai) {
      try {
        const prompt = `You are an expert Weather Intelligence Analyst. Analyze the following weather forecast for "${cityMatch.name}, ${cityMatch.country} (${cityMatch.admin1 || ''})" and provide practical intelligence.

Current Weather:
- Temperature: ${current.temperature}°C (Feels like: ${current.apparentTemperature}°C)
- Humidity: ${current.humidity}%
- Wind Speed: ${current.windSpeed} km/h
- Condition Code: ${current.weatherCode}
- Time of Day: ${current.isDay ? 'Daytime' : 'Nighttime'}

7-Day Forecast Overview:
${daily.time.map((date, i) => {
  return `  - ${date}: Temp Range ${daily.temperatureMin[i]}°C to ${daily.temperatureMax[i]}°C, Precip Prob: ${daily.precipitationProbability[i]}%, Wind Max: ${daily.windSpeedMax[i]} km/h, Weather Code: ${daily.weatherCode[i]}`;
}).join('\n')}

Generate helpful insights in JSON format matching this schema:
{
  "summary": "Brief 1-2 sentence overall briefing of what to expect.",
  "clothing": "Clothing recommendations based on the daily temperature ranges and conditions (layering, materials, footwear).",
  "activities": "2-3 outdoor or indoor activity suggestions fitting the weather conditions.",
  "packing": "Crucial items to pack in a bag for the day (e.g., umbrella, sunscreen, sunglasses, water, specific layers).",
  "travelAdvisory": "Any safety alerts, road conditions, flight delays risk, or general travel advice."
}

Do not include any markdown styling, code wrappers, or headers. Ensure it is valid parsable JSON.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                clothing: { type: Type.STRING },
                activities: { type: Type.STRING },
                packing: { type: Type.STRING },
                travelAdvisory: { type: Type.STRING }
              },
              required: ["summary", "clothing", "activities", "packing", "travelAdvisory"]
            }
          }
        });

        if (response.text) {
          aiInsights = JSON.parse(response.text.trim()) as AIInsights;
        }
      } catch (geminiError) {
        console.error("Gemini AI Insights Generation failed:", geminiError);
        // Fall back to rule-based recommendations only, let insights be null
      }
    }

    const responsePayload: WeatherData = {
      city: cityMatch,
      current,
      daily,
      hourly,
      recommendations,
      aiInsights,
    };

    return res.json(responsePayload);

  } catch (error: any) {
    console.error("Weather endpoint error:", error);
    return res.status(500).json({ error: error.message || "An unexpected error occurred while processing weather intelligence." });
  }
});

// Configure Vite or Static Assets serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
