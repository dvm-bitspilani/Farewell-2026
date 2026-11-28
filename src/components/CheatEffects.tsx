import activated from "../assets/cheats/cheat-activated.png";
import busted from "../assets/cheats/busted.png";
import dvm from "../assets/cheats/dvm.png";
import failed from "../assets/cheats/cheat-failed.png";
import missionPassed from "../assets/cheats/mission-passed.png";
import wasted from "../assets/cheats/wasted.png";
import { cheats, type Cheat } from "../data/cheats";

type CheatTitle = (typeof cheats)[Cheat][0];

const titleArt: Record<Exclude<CheatTitle, "SUTT LITE">, string> = {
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

export default function CheatEffects({ effect }: { effect: Cheat }) {
  const [title, subtitle] = cheats[effect];
  const detail = subtitle ?? feedback[effect];

  return (
    <div className={`cheat-effect cheat-${effect.toLowerCase()}`} role="status">
      <div className="cheat-title">
        {title === "SUTT LITE"
          ? <strong className="cheat-title-text">{title}</strong>
          : <img src={titleArt[title]} alt={title} draggable={false} />}
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}
