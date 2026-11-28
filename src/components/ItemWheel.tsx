import { useEffect, useId, useRef, useState } from "react";
import logo from "../assets/dvmlogo.png";
import { portraitModes, type PortraitMode } from "../data/portraitModes";
import "./ItemWheel.css";

const center = 250;
const innerRadius = 90;
const outerRadius = 244;
const arcSize = 360 / portraitModes.length;

type ItemWheelProps = {
  selected: PortraitMode;
  onSelect: (mode: PortraitMode) => void;
  disabled: boolean;
};

function point(radius: number, angle: number) {
  const radians = angle * Math.PI / 180;
  return `${center + radius * Math.cos(radians)} ${center + radius * Math.sin(radians)}`;
}

function gap(radius: number) {
  return Math.asin(3.5 / radius) * 180 / Math.PI;
}

function arc(start: number, end: number, radius: number) {
  return `M ${point(radius, start + gap(radius))}
    A ${radius} ${radius} 0 0 1 ${point(radius, end - gap(radius))}`;
}

export default function ItemWheel({ selected, onSelect, disabled }: ItemWheelProps) {
  const id = useId();
  const active = portraitModes.findIndex(mode => mode.id === selected);
  const desiredAngle = 90 - arcSize * (active + .5);
  const [frame, setFrame] = useState(() => ({
    angle: desiredAngle,
    expansion: portraitModes.map((_, index) => Number(index === active)),
    locked: active,
  }));
  const current = useRef(frame);

  useEffect(() => {
    const initial = current.current;
    if (initial.locked === active && initial.expansion[active] === 1) return;

    const delta = ((desiredAngle - initial.angle + 180) % 360 + 360) % 360 - 180;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let request: number;
    let started: number | undefined;

    function tick(time: number) {
      started ??= time;
      const elapsed = reduced.matches ? Infinity : time - started;
      const remaining = Math.min(elapsed / 480, 1) - 1;
      const rotation = 1 + 2.25 * remaining ** 3 + 1.25 * remaining ** 2;
      const expansion = initial.expansion.map((value, index) => {
        const selected = index === active;
        const age = Math.max(0, elapsed - (selected ? 320 : 0));
        const goal = Number(selected);
        return age >= 880 ? goal : goal + (value - goal) * Math.exp(-age * .008);
      });

      const next = {
        angle: initial.angle + delta * rotation,
        expansion,
        locked: elapsed >= 480 ? active : -1,
      };
      current.current = next;
      setFrame(next);

      if (elapsed < 1200) request = requestAnimationFrame(tick);
    }

    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [active, desiredAngle]);

  return (
    <div className="item-wheel" role="group" aria-label="Portrait variants">
      <svg viewBox="0 0 500 500" className="item-wheel-svg">
        <defs>
          <radialGradient id={`${id}-base`}>
            <stop stopColor="#111921" />
            <stop offset="100%" stopColor="#222937" />
          </radialGradient>
          {portraitModes.map(({ id: mode }, index) => (
            <radialGradient key={mode} id={`${id}-highlight-${index}`}
              gradientUnits="userSpaceOnUse" cx={center} cy={center}
              r={outerRadius + 310 * frame.expansion[index]}>
              <stop offset="85%" stopColor="#ff377b" stopOpacity="0" />
              <stop offset="96%" stopColor="#df5692" stopOpacity=".22" />
              <stop offset="100%" stopColor="#ff377b" stopOpacity=".55" />
            </radialGradient>
          ))}
        </defs>
        <g transform={`rotate(${frame.angle} ${center} ${center})`}>
          {portraitModes.map(({ id: mode, name, icon, size }, index) => {
            const e = frame.expansion[index];
            const start = -90 + index * arcSize;
            const end = start + arcSize;
            const outer = outerRadius + 310 * e;
            const inner = innerRadius + (outerRadius - innerRadius) * e;
            const edge = arc(start, end, outer);
            const shape = `${edge} L ${point(inner, end - gap(inner))}
              A ${inner} ${inner} 0 0 0 ${point(inner, start + gap(inner))} Z`;
            const iconSize = size * (1 + .9 * e);

            return (
              <g key={mode} className="item-wheel-slice" role="button" tabIndex={disabled ? -1 : 0}
                aria-label={name} aria-pressed={mode === selected} aria-disabled={disabled}
                onClick={() => { if (!disabled) onSelect(mode); }}
                onKeyDown={event => {
                  if (!disabled && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    onSelect(mode);
                  }
                }}>
                <path className="item-wheel-section" d={shape} fill={`url(#${id}-base)`} />
                <path className="item-wheel-highlight" d={shape} fill={`url(#${id}-highlight-${index})`} />
                <path className="item-wheel-edge" d={edge} />
                {frame.locked === index && mode === selected && frame.expansion[index] < 1 && (
                  <path className="item-wheel-streak" d={edge} pathLength="1" />
                )}
                <g transform={`translate(${point(169 + 215 * e, start + arcSize / 2)}) rotate(${-frame.angle})`}>
                  <image href={icon} x={-iconSize / 2} y={-iconSize / 2} width={iconSize} height={iconSize} />
                </g>
              </g>
            );
          })}
        </g>
        <g aria-hidden="true">
          <circle className="item-wheel-center" cx={center} cy={center} r="91" />
          <image href={logo} x="185" y="185" width="130" height="130" />
        </g>
      </svg>
    </div>
  );
}
