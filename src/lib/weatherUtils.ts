import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Wind, 
  Droplets, 
  Thermometer, 
  HelpCircle 
} from "lucide-react";

export interface WeatherCondition {
  label: string;
  icon: any; // Lucide icon component
  colorClass: string; // Tailwind color classes for icons
  bgGradient: string; // Tailwind background gradient for theme cards
}

export function getWeatherCondition(code: number): WeatherCondition {
  // WMO Weather interpretation codes
  switch (code) {
    case 0:
      return {
        label: "Clear Sky",
        icon: Sun,
        colorClass: "text-amber-500",
        bgGradient: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
      };
    case 1:
    case 2:
      return {
        label: "Mainly Clear / Partly Cloudy",
        icon: CloudSun,
        colorClass: "text-sky-500",
        bgGradient: "from-sky-400/20 to-blue-500/10 border-sky-400/30",
      };
    case 3:
      return {
        label: "Overcast",
        icon: Cloud,
        colorClass: "text-slate-500",
        bgGradient: "from-slate-400/20 to-slate-500/10 border-slate-400/30",
      };
    case 45:
    case 48:
      return {
        label: "Fog / Depositing Rime Fog",
        icon: CloudFog,
        colorClass: "text-zinc-500",
        bgGradient: "from-zinc-400/20 to-zinc-500/10 border-zinc-400/30",
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Drizzle: Light to Dense",
        icon: CloudDrizzle,
        colorClass: "text-teal-500",
        bgGradient: "from-teal-400/20 to-teal-500/10 border-teal-400/30",
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        icon: CloudDrizzle,
        colorClass: "text-cyan-600",
        bgGradient: "from-cyan-400/20 to-cyan-600/10 border-cyan-400/30",
      };
    case 61:
    case 63:
      return {
        label: "Rain: Slight to Moderate",
        icon: CloudRain,
        colorClass: "text-blue-500",
        bgGradient: "from-blue-400/20 to-indigo-500/10 border-blue-400/30",
      };
    case 65:
      return {
        label: "Heavy Rain",
        icon: CloudRain,
        colorClass: "text-indigo-600",
        bgGradient: "from-indigo-400/20 to-purple-500/10 border-indigo-400/30",
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        icon: CloudRain,
        colorClass: "text-cyan-700",
        bgGradient: "from-cyan-500/20 to-blue-600/10 border-cyan-500/30",
      };
    case 71:
    case 73:
    case 75:
      return {
        label: "Snowfall",
        icon: CloudSnow,
        colorClass: "text-sky-300",
        bgGradient: "from-sky-100/30 to-sky-300/10 border-sky-200/30",
      };
    case 77:
      return {
        label: "Snow Grains",
        icon: CloudSnow,
        colorClass: "text-sky-200",
        bgGradient: "from-sky-50/30 to-sky-200/10 border-sky-100/30",
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        icon: CloudRain,
        colorClass: "text-blue-400",
        bgGradient: "from-blue-300/20 to-indigo-400/10 border-blue-300/30",
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        icon: CloudSnow,
        colorClass: "text-sky-400",
        bgGradient: "from-sky-300/20 to-sky-400/10 border-sky-300/30",
      };
    case 95:
      return {
        label: "Thunderstorm",
        icon: CloudLightning,
        colorClass: "text-yellow-600",
        bgGradient: "from-yellow-400/20 to-amber-600/10 border-yellow-400/30",
      };
    case 96:
    case 99:
      return {
        label: "Thunderstorm with Hail",
        icon: CloudLightning,
        colorClass: "text-red-500",
        bgGradient: "from-red-400/20 to-amber-600/10 border-red-400/30",
      };
    default:
      return {
        label: "Unknown Conditions",
        icon: HelpCircle,
        colorClass: "text-gray-400",
        bgGradient: "from-gray-400/10 to-gray-500/10 border-gray-400/20",
      };
  }
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[date.getDay()];
}

export function formatShortDay(dateStr: string): string {
  const date = new Date(dateStr);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[date.getDay()];
}

export function formatMonthAndDay(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatHourTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export interface ClientIntelligence {
  summary: string;
  clothing: string;
  activities: string;
  packing: string;
  travelAdvisory: string;
}

export function generateClientIntelligence(
  cityName: string,
  temp: number,
  apparentTemp: number,
  humidity: number,
  windSpeed: number,
  weatherCode: number,
  dailyMax: number,
  dailyMin: number,
  dailyPrecipProb: number
): ClientIntelligence {
  let summary = "";
  let clothing = "";
  let packing = "";
  let activities = "";
  let travelAdvisory = "";

  // 1. Compile Summary based on weatherCode and temperatures
  const conditionLabel = getWeatherCondition(weatherCode).label;
  if (dailyPrecipProb >= 50) {
    summary = `Unsettled, wet day ahead in ${cityName} with ${conditionLabel.toLowerCase()}. Expect persistent showers and moderate humidity.`;
  } else if (dailyMax >= 30) {
    summary = `Warm and bright conditions dominate ${cityName} today. Peak heat reaches ${Math.round(dailyMax)}°C under primarily ${conditionLabel.toLowerCase()}.`;
  } else if (dailyMin <= 8) {
    summary = `Chilly morning starting at ${Math.round(dailyMin)}°C in ${cityName}. Clear skies but cold gusty breezes expected later in the evening.`;
  } else {
    summary = `Pleasant, stable weather in ${cityName} today. A high of ${Math.round(dailyMax)}°C and comfortable humidity levels of ${humidity}%.`;
  }

  // 2. Clothing recommendations based on temperature bounds
  if (dailyMax >= 30) {
    clothing = "Opt for loose, lightweight cotton or linen garments. Light colors, open-toe sandals or breathable trainers, and UV-filtering sunglasses are ideal.";
  } else if (dailyMax >= 20 && dailyMax < 30) {
    clothing = "Comfortable mild-weather attire. A simple t-shirt, light chinos, or denim works perfectly. Keep a thin cardigan or jersey on hand for cooler shaded areas.";
  } else if (dailyMax >= 10 && dailyMax < 20) {
    clothing = "Cooler climate layer guidelines apply. Wear a long-sleeved shirt under a smart crewneck or light jacket. Denim or thick trousers protect against wind drafts.";
  } else {
    clothing = "Heavy thermal layering advised. A snug wool sweater, heavy coat, gloves, a warm scarf, and insulated footwear are essential to lock in body heat.";
  }

  // 3. Packing recommendations based on precipitation and heat
  if (dailyPrecipProb >= 45 || weatherCode >= 51) {
    packing = "Compact telescopic umbrella, rain jacket with a hood, water-resistant pack cover, and soft tissues for lenses or screens.";
  } else if (dailyMax >= 26) {
    packing = "Broad-spectrum sunscreen (SPF 30+), double-walled insulated water bottle, polaroid sunglasses, and a wide-brimmed sun hat.";
  } else if (dailyMin <= 12) {
    packing = "Pocket hand-warmers, moisturizing lip balm, a light neck gaiter, and an insulated flask filled with a hot beverage.";
  } else {
    packing = "A reusable water container, active-use sunglasses, wallet/transit cards, and a fully-charged lightweight battery power bank.";
  }

  // 4. Activity recommendations based on code & temp
  if (dailyPrecipProb >= 55 || weatherCode >= 61) {
    activities = "Perfect for indoor locations: browse local art galleries, visit an interactive science museum, or unwind inside a scenic specialty coffee roastery.";
  } else if (dailyMax >= 34) {
    activities = "Focus on cooling indoor air-conditioned activities, take an indoor ice-skating trial, or enjoy a refreshing swim in a shaded pool.";
  } else if (dailyMax >= 15 && dailyMax < 30) {
    activities = "Optimal for active outdoor exploration! Plan a morning hike, take a bike tour along the riverfront, or set up a scenic park picnic.";
  } else {
    activities = "Ideal for low-intensity brisk historic walking tours, exploring heated outdoor street food markets, or capturing sharp cityscape photography.";
  }

  // 5. Travel Advisories
  if (weatherCode >= 95) {
    travelAdvisory = "Active Thunderstorm Alert. Heavy lightning could cause brief mass transit disruptions or flight delays. Avoid taking shelter under tall structures.";
  } else if (windSpeed >= 32) {
    travelAdvisory = "Gale Advisory. Be prepared for strong crosswinds on elevated highways and bridges. Keep a tight hold on personal luggage items.";
  } else if (dailyMin <= 0) {
    travelAdvisory = "Frost/Freeze Alert. Potential for slick black-ice patches on early morning pedestrian walkways and overpasses. Move with extra caution.";
  } else if (dailyPrecipProb >= 60) {
    travelAdvisory = "Wet Roads Advisory. Reduced visibility and extended braking distances on arterial roads. Allow an extra 10-15 minutes for airport or rail transfers.";
  } else {
    travelAdvisory = "Optimal travel conditions reported. Local highway networks, regional train lines, and airport runways are operating under normal schedule guidelines.";
  }

  return {
    summary,
    clothing,
    packing,
    activities,
    travelAdvisory
  };
}
