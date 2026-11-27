export const cheats = {
  HESOYAM: ["CHEAT ACTIVATED"],
  DEADLINE: ["WASTED"],
  RPM: ["BUSTED"],
  FAREWELL: ["MISSION PASSED", "Respect +100"],
  VICECITY: ["CHEAT ACTIVATED"],
  DVM: ["DVM BEST HAI BC"],
  SLEEP: ["CHEAT FAILED", "DVM members cannot sleep."],
} as const;

export type Cheat = keyof typeof cheats;
