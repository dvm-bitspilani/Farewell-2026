import type { Ref } from "react";
import cityMap from "../assets/leonida-map.jpg";
import frontendPortrait from "../assets/map-portraits/frontend.webp";
import designPortrait from "../assets/map-portraits/design.webp";
import appDevPortrait from "../assets/map-portraits/appdev.webp";
import backendPortrait from "../assets/map-portraits/backend.webp";
import aftereffects from "../assets/aftereffects.png";
import appdev from "../assets/appdev.png";
import blender from "../assets/blender.png";
import design from "../assets/figma.png";
import frontend from "../assets/react.png";
import backend from "../assets/python.png";
import logo from "../assets/dvmlogo.png";
import { members, verticalNames, type Member, type Vertical } from "../data/members";

const locations = [
  { id: "design", label: "Design", icon: design, color: "#ffa0c9", position: { left: "31%", top: "35%" } },
  { id: "video-2D", label: "Video 2D", icon: aftereffects, color: "#ffdf77", position: { left: "53%", top: "18%" } },
  { id: "game-dev", label: "Game Dev", icon: blender, color: "#ffa477", position: { left: "73%", top: "34%" } },
  { id: "backend", label: "Backend", icon: backend, color: "#ba91ff", position: { left: "66%", top: "51%" } },
  { id: "frontend", label: "Frontend", icon: frontend, color: "#ffba73", position: { left: "34%", top: "56%" } },
  { id: "appdev", label: "App Dev", icon: appdev, color: "#6edbf4", position: { left: "40%", top: "82%" } },
] as const;

const mapPortraits = [
  { image: frontendPortrait, position: { left: "27%", top: "53%" } },
  { image: designPortrait, position: { left: "24%", top: "32%" } },
  { image: appDevPortrait, position: { left: "47%", top: "78%", opacity: .4 } },
  { image: backendPortrait, position: { left: "72%", top: "50%", opacity: .4 } },
];

type NavigationProps = {
  selected: Vertical | null;
  busy: boolean;
  onSelect: (vertical: Vertical) => void;
};

export function MemberVitals({ member, boosted }: { member: Member; boosted: boolean }) {
  return (
    <aside className="member-vitals" aria-label={member.name + " stats"}>
      {(["health", "high"] as const).map(stat => (
        <div className={`vital vital--${stat}`} key={stat}>
          <span>{stat === "health" ? "Health" : "High"}</span>
          <meter min={0} max={100} value={boosted ? 100 : member[stat]} aria-label={stat === "health" ? "Health" : "High"} />
          <strong>{boosted ? 100 : member[stat]}</strong>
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
      <div className="map-heading" aria-hidden={!!selected}>
        <img src={logo} alt="" />
        <h1>Dept of Visual Media</h1>
      </div>
      <span className="map-north" aria-hidden="true">N</span>
      <div className="map-viewport" tabIndex={selected ? undefined : 0}
        role="region" aria-label={selected ? "Minimap" : "Scrollable map of Leonida"}>
        <div className="map-board">
          <img className="map-art map-art--overview" src={cityMap} alt="" draggable={false} />
          <img className="map-art map-art--dock" src={cityMap} alt="" draggable={false} />
          {mapPortraits.map(({ image, position }) => (
            <img key={image} className="map-portrait" src={image} style={position} alt="" draggable={false} />
          ))}
          {selected && (
            <button type="button" className="map-expand" onClick={onExpand} aria-label="Open full map">
              <span>Map</span>
            </button>
          )}
          {locations.map(({ id, label, color, icon, position }) => (
            <button key={id} type="button" className="map-pin" style={{ ...position, backgroundColor: color }}
              aria-label={verticalNames[id]} aria-pressed={selected === id} aria-disabled={busy}
              disabled={!members[id].length}
              onClick={() => onSelect(id)}>
              <img src={selected === id ? logo : icon} alt="" />
              <span aria-hidden="true">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="map-meter" aria-hidden="true" />
    </div>
  );
}
