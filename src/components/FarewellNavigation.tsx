import aftereffects from "../assets/aftereffects.png";
import appdev from "../assets/appdev.png";
import blender from "../assets/blender.png";
import design from "../assets/figma.png";
import frontend from "../assets/react.png";
import backend from "../assets/python.png";
import logo from "../assets/dvmlogo.png";
import { verticalNames, type Vertical } from "../data/members";

const locations = [
  { id: "design", label: "Design", icon: design, color: "#ffa0c9", position: { left: "25%", top: "25%" } },
  { id: "video-2D", label: "Video 2D", icon: aftereffects, color: "#ffdf77", position: { left: "60%", top: "20%" } },
  { id: "video-3D", label: "Video 3D", icon: blender, color: "#ffa477", position: { left: "78%", top: "42%" } },
  { id: "backend", label: "Backend", icon: backend, color: "#ba91ff", position: { left: "48%", top: "49%" } },
  { id: "frontend", label: "Frontend", icon: frontend, color: "#ffba73", position: { left: "24%", top: "69%" } },
  { id: "appdev", label: "App Dev", icon: appdev, color: "#6edbf4", position: { left: "72%", top: "75%" } },
] as const;

type NavigationProps = {
  selected: Vertical;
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

const streets = [
  { left: "-18%", top: "24%", width: "136%", angle: -29 },
  { left: "-10%", top: "71%", width: "122%", angle: 18 },
  { left: "5%", top: "53%", width: "102%", angle: -36 },
  { left: "-8%", top: "42%", width: "100%", angle: 57 },
  { left: "19%", top: "53%", width: "86%", angle: -73 },
  { left: "45%", top: "44%", width: "65%", angle: 75 },
] as const;

export function FarewellMap({ selected, busy, onSelect }: NavigationProps) {
  return (
    <div className="farewell-map" role="group" aria-label="Minimap vertical navigation">
      <div className="map-grid" aria-hidden="true">
        {streets.map(({ left, top, width, angle }) => (
          <span key={angle} style={{ left, top, width, transform: `rotate(${angle}deg)` }} />
        ))}
      </div>
      <span className="map-north" aria-hidden="true">N</span>
      {locations.map(({ id, color, position }) => (
        <button key={id} type="button" className="map-pin" style={{ ...position, backgroundColor: color }}
          aria-label={verticalNames[id]} aria-pressed={selected === id} aria-disabled={busy}
          onClick={() => onSelect(id)}>
          {selected === id && <img src={logo} alt="" />}
        </button>
      ))}
      <div className="map-meter" aria-hidden="true" />
    </div>
  );
}
