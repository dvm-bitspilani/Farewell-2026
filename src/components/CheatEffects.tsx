import { cheats, type Cheat } from "../data/cheats";

const feedback: Partial<Record<Cheat, string>> = {
  HESOYAM: "Green pulse activated",
  VICECITY: "Sunset lighting enabled",
};

export default function CheatEffects({ effect }: { effect: Cheat }) {
  const [title, subtitle] = cheats[effect];

  return (
    <div className={`cheat-effect cheat-${effect.toLowerCase()}`} role="status">
      <div className="cheat-banner">
        <strong>{title}</strong>
        {(subtitle || feedback[effect]) && <span>{subtitle ?? feedback[effect]}</span>}
      </div>
    </div>
  );
}
