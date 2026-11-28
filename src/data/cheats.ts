export const cheats = {
  HESOYAM: ["CHEAT ACTIVATED"],
  DEADLINE: ["WASTED"],
  RPM: ["BUSTED"],
  PIZZ: ["WASTED"],
  PIZZERIA: ["WASTED"],
  BACK: ["GHAPLA 🤑"],
  BACKEND: ["GHAPLA 🤑"],
  FAREWELL: ["MISSION PASSED", "Respect +100"],
  SUTT: ["SUTT LITE"],
  DVM: ["DVM BEST HAI BC"],
  SLEEP: ["CHEAT FAILED", "DVM members cannot sleep."],
} as const;

export type Cheat = keyof typeof cheats;
