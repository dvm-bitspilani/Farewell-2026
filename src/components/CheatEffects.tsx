import type { CSSProperties } from "react";
import activated from "../assets/cheats/cheat-activated.png";
import busted from "../assets/cheats/busted.png";
import dvm from "../assets/cheats/dvm.png";
import failed from "../assets/cheats/cheat-failed.png";
import missionPassed from "../assets/cheats/mission-passed.png";
import wasted from "../assets/cheats/wasted.png";
import { cheats, type Cheat } from "../data/cheats";

type CheatTitle = (typeof cheats)[Cheat][0];

const titleArt: Partial<Record<CheatTitle, string>> = {
  "CHEAT ACTIVATED": activated,
  "CHEAT FAILED": failed,
  "MISSION PASSED": missionPassed,
  "BUSTED": busted,
  "WASTED": wasted,
  "DVM BEST HAI BC": dvm,
};

const feedback: Partial<Record<Cheat, string>> = {
  HESOYAM: "Green pulse activated",
};

const cash = Array.from({ length: 36 }, (_, i) => ({
  "--x": `${(i * 37) % 100}%`,
  "--delay": `${(i * 0.13) % 1.4}s`,
  "--duration": `${1.4 + (i % 5) * 0.25}s`,
  "--spin": `${(i % 2 ? 1 : -1) * (180 + (i % 4) * 90)}deg`,
}) as CSSProperties);

export default function CheatEffects({ effect }: { effect: Cheat }) {
  const [title, subtitle] = cheats[effect];
  const detail = (subtitle as string | undefined) ?? feedback[effect];
  const art = titleArt[title];

  return (
    <div className={`cheat-effect cheat-${effect.toLowerCase()}`} role="status">
      {title === "GHAPLA 🤑" && (
        <div className="cash-rain" aria-hidden="true">
          {cash.map((style, i) => <span key={i} style={style}>{i % 3 ? "💵" : "💸"}</span>)}
        </div>
      )}
      <div className="cheat-title">
        {art
          ? <img src={art} alt={title} draggable={false} />
          : <strong className="cheat-title-text">{title}</strong>}
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}
