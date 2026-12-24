// Kept out of theme.tsx: server components read this list too.
export const THEMES = [
  { id: "ink", label: "Ballpoint" },
  { id: "paper", label: "Paper planes" },
  { id: "night", label: "Night sky" },
  { id: "rain", label: "Rainy day" },
  { id: "garden", label: "Garden" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];
