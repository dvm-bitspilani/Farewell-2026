import { useLayoutEffect, useRef, type Ref } from "react";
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
  const viewport = useRef<HTMLDivElement>(null);
  const overviewScroll = useRef<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element || selected) return;
    const position = overviewScroll.current;
    element.scrollLeft = position?.left ?? Math.max(0, (element.scrollWidth - element.clientWidth) / 2);
    element.scrollTop = position?.top ?? 0;
  }, [selected]);
  return (
    <div ref={mapRef} className="farewell-map" role="group" aria-label="Map of farewell verticals">
      <div className="map-heading" aria-hidden={!!selected}>
        <img src={logo} alt="" />
        <div>
          <h1>Dept of Visual Media</h1>
          <p className="map-scroll-hint">Scroll to explore<span className="map-key-hint"> ? Arrows / WASD</span></p>
        </div>
      </div>
      <span className="map-north" aria-hidden="true">N</span>
      <div className="map-viewport" ref={viewport} tabIndex={selected ? undefined : 0}
        role="region" aria-label={selected ? "Minimap" : "Scrollable map of Leonida"}>
        <div className="map-board">
          <img className="map-art map-art--overview" src={cityMap} alt="" draggable={false} />
          <img className="map-art map-art--dock" src={cityMap} alt="" draggable={false} />
          {selected && (
            <button type="button" className="map-expand" onClick={onExpand} aria-label="Open full map">
              <span>Map</span>
            </button>
          )}
          {locations.map(({ id, label, color, icon, position }) => (
            <button key={id} type="button" className="map-pin" style={{ ...position, backgroundColor: color }}
              aria-label={verticalNames[id]} aria-pressed={selected === id} aria-disabled={busy}
              onClick={() => {
                if (!selected && viewport.current) {
                  overviewScroll.current = { left: viewport.current.scrollLeft, top: viewport.current.scrollTop };
                }
                onSelect(id);
              }}>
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
