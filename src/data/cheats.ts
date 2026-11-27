export const cheats = {
  HESOYAM: ["CHEAT ACTIVATED"],
  DEADLINE: ["WASTED"],
  PRODUCTION: ["BUSTED"],
  FAREWELL: ["MISSION PASSED", "Respect +100"],
  VICECITY: ["CHEAT ACTIVATED"],
  DVM: ["CHEAT ACTIVATED"],
  SLEEP: ["CHEAT FAILED", "DVM members cannot sleep."],
} as const;

export type Cheat = keyof typeof cheats;
