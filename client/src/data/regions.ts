// Regions + countries for the Chatrio Plus "Teleport" picker and the
// Global/continent toggle. The per-region counts shown in the UI are an
// *illustrative* share of the shared OnlineNow figure (same spirit as
// components/OnlineCount.tsx) — never a precise live reading.

export type RegionOption = { id: string; label: string; flag: string; group?: string };

// Big regions for the Global / continent toggle and Teleport groups.
export const REGION_GROUPS: RegionOption[] = [
  { id: "global", label: "Global", flag: "🌍" },
  { id: "na", label: "North America", flag: "🌎" },
  { id: "eu", label: "Europe", flag: "🇪🇺" },
  { id: "asia", label: "Asia", flag: "🌏" },
  { id: "latam", label: "Latin America", flag: "🌴" },
  { id: "mena", label: "Middle East", flag: "🕌" },
  { id: "africa", label: "Africa", flag: "🦁" },
  { id: "oceania", label: "Oceania", flag: "🏝️" },
];

// Rough share of online users per region — only used to render an illustrative
// "~N" next to each region. Values are a guess, not analytics.
export const REGION_WEIGHTS: Record<string, number> = {
  global: 1,
  na: 0.26,
  eu: 0.24,
  asia: 0.28,
  latam: 0.1,
  mena: 0.05,
  africa: 0.04,
  oceania: 0.03,
};

// Popular countries for the Teleport picker, grouped by region.
export const COUNTRIES: RegionOption[] = [
  { id: "us", label: "United States", flag: "🇺🇸", group: "na" },
  { id: "ca", label: "Canada", flag: "🇨🇦", group: "na" },
  { id: "mx", label: "Mexico", flag: "🇲🇽", group: "latam" },
  { id: "br", label: "Brazil", flag: "🇧🇷", group: "latam" },
  { id: "ar", label: "Argentina", flag: "🇦🇷", group: "latam" },
  { id: "co", label: "Colombia", flag: "🇨🇴", group: "latam" },
  { id: "gb", label: "United Kingdom", flag: "🇬🇧", group: "eu" },
  { id: "ie", label: "Ireland", flag: "🇮🇪", group: "eu" },
  { id: "fr", label: "France", flag: "🇫🇷", group: "eu" },
  { id: "de", label: "Germany", flag: "🇩🇪", group: "eu" },
  { id: "es", label: "Spain", flag: "🇪🇸", group: "eu" },
  { id: "it", label: "Italy", flag: "🇮🇹", group: "eu" },
  { id: "nl", label: "Netherlands", flag: "🇳🇱", group: "eu" },
  { id: "se", label: "Sweden", flag: "🇸🇪", group: "eu" },
  { id: "pl", label: "Poland", flag: "🇵🇱", group: "eu" },
  { id: "ru", label: "Russia", flag: "🇷🇺", group: "eu" },
  { id: "tr", label: "Turkey", flag: "🇹🇷", group: "mena" },
  { id: "ae", label: "UAE", flag: "🇦🇪", group: "mena" },
  { id: "sa", label: "Saudi Arabia", flag: "🇸🇦", group: "mena" },
  { id: "eg", label: "Egypt", flag: "🇪🇬", group: "mena" },
  { id: "in", label: "India", flag: "🇮🇳", group: "asia" },
  { id: "pk", label: "Pakistan", flag: "🇵🇰", group: "asia" },
  { id: "ph", label: "Philippines", flag: "🇵🇭", group: "asia" },
  { id: "id", label: "Indonesia", flag: "🇮🇩", group: "asia" },
  { id: "jp", label: "Japan", flag: "🇯🇵", group: "asia" },
  { id: "kr", label: "South Korea", flag: "🇰🇷", group: "asia" },
  { id: "ng", label: "Nigeria", flag: "🇳🇬", group: "africa" },
  { id: "za", label: "South Africa", flag: "🇿🇦", group: "africa" },
  { id: "au", label: "Australia", flag: "🇦🇺", group: "oceania" },
];
