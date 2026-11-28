import type { CSSProperties, Ref } from "react";
import cityMap from "../assets/leonida-map.jpg";
import aftereffects from "../assets/aftereffects.png";
import appdev from "../assets/appdev.png";
import blender from "../assets/blender.png";
import design from "../assets/figma.png";
import frontend from "../assets/react.png";
import backend from "../assets/python.png";
import logo from "../assets/dvmlogo.png";
import { verticalNames, type Vertical } from "../data/members";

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

export function VerticalDirectory({ selected, busy, onSelect }: NavigationProps) {
  return (
    <nav className="vertical-directory" aria-label="Farewell verticals">
      {locations.map(({ id, label, icon, color }) => (
        <button key={id} type="button" aria-pressed={selected === id} aria-disabled={busy}
          style={{ backgroundColor: color }} onClick={() => onSelect(id)}>
          <span className="directory-icon"><img src={icon} alt="" /></span>
          {label}
        </button>
      ))}
    </nav>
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

const wheelItems = ["🚬", "🍺", "💻", null, "🍋", "🎧"] as const;
const wheelItemNames = ["Cigarette", "Beer", "Laptop", "Hookah", "Lemon", "Headphones"] as const;

export function ItemWheel({ selected, busy, onSelect, onExpand }: Omit<MapProps, "mapRef">) {
  const activeIndex = locations.findIndex(location => location.id === selected);

  return (
    <nav className="item-wheel" aria-label="Item wheel vertical shortcuts"
      style={{ "--active-slice": `${activeIndex * 60 - 30}deg` } as CSSProperties}>
      {locations.map(({ id }, index) => (
        <button key={id} type="button" className="item-wheel-slice"
          aria-label={wheelItemNames[index] + " ? " + verticalNames[id]}
          title={verticalNames[id]} aria-pressed={selected === id} aria-disabled={busy}
          style={{ "--item-angle": `${index * 60}deg` } as CSSProperties}
          onClick={() => { if (!busy) onSelect(id); }}>
          {wheelItems[index]
            ? <span aria-hidden="true">{wheelItems[index]}</span>
            : <span className="hookah-icon" aria-hidden="true" />}
        </button>
      ))}
      <button type="button" className="item-wheel-center" aria-label="Open full map" onClick={onExpand}>
        <img src={logo} alt="" />
      </button>
    </nav>
  );
}
