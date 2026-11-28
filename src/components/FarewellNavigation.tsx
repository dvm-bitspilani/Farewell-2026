import { useState, type CSSProperties, type Ref } from "react";
import cityMap from "../assets/leonida-map.jpg";
import aftereffects from "../assets/aftereffects.png";
import appdev from "../assets/appdev.png";
import blender from "../assets/blender.png";
import design from "../assets/figma.png";
import frontend from "../assets/react.png";
import backend from "../assets/python.png";
import logo from "../assets/dvmlogo.png";
import { verticalNames, type Member, type Vertical } from "../data/members";

const locations = [
  { id: "design", label: "Design", icon: design, color: "#ffa0c9", position: { left: "31%", top: "35%" } },
  { id: "video-2D", label: "Video 2D", icon: aftereffects, color: "#ffdf77", position: { left: "53%", top: "18%" } },
  { id: "video-3D", label: "Video 3D", icon: blender, color: "#ffa477", position: { left: "73%", top: "34%" } },
  { id: "backend", label: "Backend", icon: backend, color: "#ba91ff", position: { left: "66%", top: "51%" } },
  { id: "frontend", label: "Frontend", icon: frontend, color: "#ffba73", position: { left: "34%", top: "56%" } },
  { id: "appdev", label: "App Dev", icon: appdev, color: "#6edbf4", position: { left: "40%", top: "82%" } },
] as const;

type NavigationProps = {
  selected: Vertical | null;
  busy: boolean;
  onSelect: (vertical: Vertical) => void;
};

export function MemberVitals({ member }: { member: Member }) {
  return (
    <aside className="member-vitals" aria-label={member.name + " stats"}>
      {(["health", "high"] as const).map(stat => (
        <div className={`vital vital--${stat}`} key={stat}>
          <span>{stat === "health" ? "Health" : "High"}</span>
          <meter min={0} max={100} value={member[stat]} aria-label={stat === "health" ? "Health" : "High"} />
          <strong>{member[stat]}</strong>
        </div>
      ))}
    </aside>
  );
}

type MapProps = NavigationProps & {
  mapRef: Ref<HTMLDivElement>;
  onExpand: () => void;
};

export function FarewellMap({ selected, busy, mapRef, onSelect, onExpand }: MapProps) {
  return (
    <div ref={mapRef} className="farewell-map" role="group" aria-label="Map of farewell verticals">
      {!selected && (
        <div className="map-heading">
          <img src={logo} alt="" />
          <div>
            <h1>Dept of Visual Media</h1>
          </div>
        </div>
      )}
      <span className="map-north" aria-hidden="true">N</span>
      <div className="map-board">
        <img className="map-art" src={cityMap} alt="" draggable={false} />
        {selected && (
          <button type="button" className="map-expand" onClick={onExpand} aria-label="Open full map">
            <span>Map</span>
          </button>
        )}
        {locations.map(({ id, label, color, icon, position }) => (
          <button key={id} type="button" className="map-pin" style={{ ...position, backgroundColor: color }}
            aria-label={verticalNames[id]} aria-pressed={selected === id} aria-disabled={busy}
            onClick={() => onSelect(id)}>
            <img src={selected === id ? logo : icon} alt="" />
            {!selected && <span>{label}</span>}
          </button>
        ))}
      </div>
      {!selected && (
        <a className="map-credit" href="https://www.rockstargames.com/VI/media/artwork-wallpapers"
          target="_blank" rel="noreferrer">Map by Rockstar Games</a>
      )}
      <div className="map-meter" aria-hidden="true" />
    </div>
  );
}

const wheelItems = ["cigarette", "bottle", "laptop", "hookah", "lemon", "headphones"] as const;

function shuffleWheel() {
  const items = [...wheelItems];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return { items, active: Math.floor(Math.random() * items.length) };
}

export function ItemWheel() {
  const [{ items, active }] = useState(shuffleWheel);

  return (
    <div className="item-wheel" aria-hidden="true"
      style={{ "--active-slice": `${active * 60 - 30}deg` } as CSSProperties}>
      {items.map((item, index) => (
        <span key={item} className="item-wheel-slice" data-active={active === index}
          style={{ "--item-angle": `${index * 60}deg` } as CSSProperties}>
          <span className={`wheel-icon wheel-icon--${item}`} />
        </span>
      ))}
      <span className="item-wheel-center"><img src={logo} alt="" /></span>
    </div>
  );
}
