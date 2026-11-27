import { cheats, type Cheat } from "../data/cheats";

const feedback: Partial<Record<Cheat, string>> = {
  HESOYAM: "Green pulse activated",
  VICECITY: "Sunset lighting enabled",
  DVM: "DVM logo powered up",
};

export default function CheatEffects({ effect, detail }: { effect: Cheat; detail?: string }) {
  const [title, subtitle] = cheats[effect];
  const layout = effect === "FAREWELL" ? "mission"
    : effect === "DEADLINE" || effect === "PRODUCTION" ? "cinematic" : "notice";

  return (
    <div className={`cheat-effect cheat-${layout} cheat-${effect.toLowerCase()}`} role="status">
      <div className="cheat-banner">
        <strong>{title}</strong>
        {(subtitle || feedback[effect]) && <span>{subtitle ?? feedback[effect]}</span>}
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}
