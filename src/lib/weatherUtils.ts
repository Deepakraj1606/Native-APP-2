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
