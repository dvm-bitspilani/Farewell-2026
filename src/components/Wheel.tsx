import { useState, useEffect, useId, useRef } from "react";

import aftereffects from "../assets/aftereffects.png";
import appdev from "../assets/appdev.png";
import blender from "../assets/blender.png";
import dvmlogo from "../assets/dvmlogo.png";
import figma from "../assets/figma.png";
import python from "../assets/python.png";
import react from "../assets/react.png";

import type { Vertical } from "../data/members";

import "./Wheel.css";

const CENTER = 250;
const OUTER_RADIUS = 244;
const INNER_RADIUS = 90;
const ICON_RADIUS = 169;

const GAP = 7;
const EXTENSION = 310;
const ICON_TRAVEL = 215;
const ROTATION_SPEED = 360 / 28;

const sections: {
  id: Vertical;
  name: string;
  icon: string;
  size: number;
}[] = [
  {
    id: "video-2D",
    name: "Video",
    icon: aftereffects,
    size: 68,
  },
  {
    id: "video-3D",
    name: "Video 3D",
    icon: blender,
    size: 88,
  },
  {
    id: "frontend",
    name: "Frontend",
    icon: react,
    size: 90,
  },
  {
    id: "design",
    name: "Design",
    icon: figma,
    size: 84,
  },
  {
    id: "appdev",
    name: "App Development",
    icon: appdev,
    size: 66,
  },
  {
    id: "backend",
    name: "Backend",
    icon: python,
    size: 78,
  },
];

type WheelProps = {
  selected: Vertical | null;
  onSelect: (vertical: Vertical) => void;
  onClose: () => void;
};

function point(r: number, a: number) {
  const t = (a * Math.PI) / 180;

  return `${CENTER + r * Math.cos(t)} ${
    CENTER + r * Math.sin(t)
  }`;
}

function gap(r: number) {
  return (Math.asin(GAP / 2 / r) * 180) / Math.PI;
}

function arc(a: number, b: number, r: number) {
  return `
    M ${point(r, a + gap(r))}
    A ${r} ${r} 0 0 1 ${point(r, b - gap(r))}
  `;
}

function shape(a: number, b: number, r: number, innerRadius = INNER_RADIUS) {
  return `
    ${arc(a, b, r)}

    L ${point(innerRadius, b - gap(innerRadius))}

    A ${innerRadius} ${innerRadius} 0 0 0
      ${point(innerRadius, a + gap(innerRadius))}

    Z
  `;
}

export default function Wheel({
  selected,
  onSelect,
  onClose,
}: WheelProps) {
  const id = useId();
  const [locked, setLocked] = useState<Vertical | null>(null);

  const rotor = useRef<SVGGElement>(null);

  const groups = useRef<(SVGGElement | null)[]>([]);

  const gradients = useRef<
    (SVGRadialGradientElement | null)[]
  >([]);

  const angle = useRef(0);
  const target = useRef(0);

  const active = useRef<Vertical | null>(null);

  const hovered = useRef(false);
  const focused = useRef(false);

  const expansion = useRef(sections.map(() => 0));

  /* =========================================
     ROTATE SELECTED SECTION TOWARDS RIGHT
     ========================================= */

  useEffect(() => {
    active.current = selected;

    if (selected) {
      const desired =
        60 -
        sections.findIndex((s) => s.id === selected) * 60;

      target.current =
        angle.current +
        ((((desired - angle.current + 180) % 360) +
          360) %
          360) -
        180;
    }
  }, [selected]);

  /* =========================================
     MAIN ANIMATION LOOP
     ========================================= */

  useEffect(() => {
    let frame = 0;
    let previous = 0;
    let velocity = 0;
    let started = 0;
    let lastSelection: Vertical | null = null;
    let startAngle = 0;
    let settled = false;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const tick = (time: number) => {
      const dt = previous
        ? Math.min((time - previous) / 1000, 0.05)
        : 0;

      previous = time;

      const ease = reduced.matches
        ? 1
        : 1 - Math.exp(-8 * dt);

      if (lastSelection !== active.current) {
        lastSelection = active.current;
        started = time;
        startAngle = angle.current;
        settled = false;
        setLocked(null);
      }

      const elapsed = time - started;
      if (lastSelection) {
        velocity = 0;
        const progress = reduced.matches ? 1 : Math.min(elapsed / 480, 1);
        const remaining = progress - 1;
        const lock = 1 + 2.25 * remaining ** 3 + 1.25 * remaining ** 2;
        angle.current = startAngle + (target.current - startAngle) * lock;

        if (progress === 1 && !settled) {
          settled = true;
          setLocked(lastSelection);
        }
      } else {
        const paused = hovered.current || focused.current || reduced.matches ||
          rotor.current?.closest(".intro-playing");
        velocity += ((paused ? 0 : ROTATION_SPEED) - velocity) * (1 - Math.exp(-5 * dt));
        if (!reduced.matches) angle.current = (angle.current + velocity * dt) % 360;
      }

      rotor.current?.setAttribute(
        "transform",
        `rotate(${angle.current} 250 250)`
      );

      /* Individual section animations */

      sections.forEach((s, i) => {
        const goal = lastSelection === s.id && (reduced.matches || elapsed >= 320) ? 1 : 0;

        let e =
          expansion.current[i] +
          (goal - expansion.current[i]) * ease;

        if (Math.abs(goal - e) < 0.001) {
          e = goal;
        }

        const geometryChanged = expansion.current[i] !== e;
        expansion.current[i] = e;

        const r = OUTER_RADIUS + EXTENSION * e;
        const innerRadius = INNER_RADIUS + (OUTER_RADIUS - INNER_RADIUS) * e;

        const a = -90 + i * 60;
        const b = a + 60;

        const g = groups.current[i];

        if (!g) return;

        g.querySelector(".wheel-icon-rotation")?.setAttribute(
          "transform", "rotate(" + -angle.current + ")"
        );
        if (!geometryChanged) return;
        const d = shape(a, b, r, innerRadius);

        g.querySelector(".section-base")?.setAttribute(
          "d",
          d
        );

        g.querySelector(
          ".section-highlight"
        )?.setAttribute("d", d);

        g.querySelector(
          ".section-active-border"
        )?.setAttribute("d", arc(a, b, r));

        g.querySelector(".wheel-streak")?.setAttribute("d", arc(a, b, r));

        // Gradient follows the extended outer radius.

        gradients.current[i]?.setAttribute(
          "r",
          String(r)
        );

        // Move selected icon outwards.

        g.querySelector(
          ".wheel-icon-position"
        )?.setAttribute(
          "transform",
          `translate(${point(
            ICON_RADIUS + ICON_TRAVEL * e,
            a + 30
          )})`
        );

        // Slightly enlarge selected icon.

        const img = g.querySelector("image");

        const size = s.size * (1 + 0.9 * e);

        img?.setAttribute("width", String(size));
        img?.setAttribute("height", String(size));

        img?.setAttribute("x", String(-size / 2));
        img?.setAttribute("y", String(-size / 2));
      });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`wheel-container ${
        selected ? "wheel-open" : ""
      }`}
      onMouseEnter={() => {
        hovered.current = true;
      }}
      onMouseLeave={() => {
        hovered.current = false;
      }}
      onFocus={() => {
        focused.current = true;
      }}
      onBlur={(e) => {
        if (
          !e.currentTarget.contains(e.relatedTarget)
        ) {
          focused.current = false;
        }
      }}
    >
      <svg
        className="wheel-svg"
        viewBox="0 0 500 500"
      >
        <defs>
          {/* Normal section gradient */}

          <radialGradient
            id={`${id}-normal`}
            gradientUnits="userSpaceOnUse"
            cx="250"
            cy="250"
            r="244"
          >
            <stop
              offset="0%"
              stopColor="#202426"
              stopOpacity=".8"
            />

            <stop
              offset="45%"
              stopColor="#30292c"
              stopOpacity=".65"
            />

            <stop
              offset="80%"
              stopColor="#65404c"
              stopOpacity=".38"
            />

            <stop
              offset="100%"
              stopColor="#79505b"
              stopOpacity=".48"
            />
          </radialGradient>

          <radialGradient id={`${id}-open`} gradientUnits="userSpaceOnUse"
            cx={CENTER} cy={CENTER} r={OUTER_RADIUS}>
            <stop stopColor="#111921" stopOpacity=".92" />
            <stop offset="100%" stopColor="#111e29" stopOpacity=".78" />
          </radialGradient>

          {/* Separate animated gradient for each section */}

          {sections.map((s, i) => (
            <radialGradient
              key={s.id}
              ref={(el) => {
                gradients.current[i] = el;
              }}
              id={`${id}-active-${i}`}
              gradientUnits="userSpaceOnUse"
              cx="250"
              cy="250"
              r="244"
            >
              <stop
                offset="0%"
                stopColor="#191b20"
                stopOpacity=".25"
              />

              <stop
                offset="65%"
                stopColor="#292329"
                stopOpacity=".15"
              />

              <stop
                offset="85%"
                stopColor="#73354d"
                stopOpacity=".22"
              />

              <stop
                offset="95%"
                stopColor="#d54c7c"
                stopOpacity=".48"
              />

              <stop
                offset="100%"
                stopColor="#ff377b"
                stopOpacity=".75"
              />
            </radialGradient>
          ))}

          {/* Central circle gradient */}

          <linearGradient
            id={`${id}-center`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop stopColor="#555b5d" />

            <stop
              offset="50%"
              stopColor="#3c4244"
            />

            <stop
              offset="100%"
              stopColor="#303638"
            />
          </linearGradient>
        </defs>

        {/* Rotating outer wheel */}

        <g ref={rotor}>
          {sections.map((s, i) => {
            const a = -90 + i * 60;
            const b = a + 60;

            const d = shape(a, b, OUTER_RADIUS);

            return (
              <g key={s.id} className="wheel-assembly">
                <g
                  ref={(el) => {
                    groups.current[i] = el;
                  }}
                  className={`wheel-section ${
                    selected === s.id
                      ? "section-selected"
                      : ""
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-label={s.name}
                  aria-pressed={selected === s.id}
                  onClick={() => onSelect(s.id)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" ||
                      e.key === " "
                    ) {
                      e.preventDefault();
                      onSelect(s.id);
                    }
                  }}
                >
                  {/* Base section */}

                  <path
                    className="section-base"
                    d={d}
                    fill={`url(#${id}-${selected ? "open" : "normal"})`}
                  />

                  {/* Hover / selected gradient */}

                  <path
                    className="section-highlight"
                    d={d}
                    fill={`url(#${id}-active-${i})`}
                  />

                  {/* Glowing outer edge */}

                  <path
                    className="section-active-border"
                    d={arc(a, b, OUTER_RADIUS)}
                    fill="none"
                    stroke="#ff377b"
                    strokeWidth="3"
                  />

                  {locked === s.id && selected === s.id && (
                    <path className="wheel-streak"
                      d={arc(a, b, OUTER_RADIUS)}
                      ref={element => {
                        element?.setAttribute("d", arc(a, b, OUTER_RADIUS + EXTENSION * expansion.current[i]));
                      }}
                      pathLength="1" />
                  )}

                  {/* Section icon */}

                  <g
                    className="wheel-icon-position"
                    transform={`translate(${point(
                      ICON_RADIUS,
                      a + 30
                    )})`}
                  >
                    <g className="wheel-icon-rotation">
                      <image
                        href={s.icon}
                        x={-s.size / 2}
                        y={-s.size / 2}
                        width={s.size}
                        height={s.size}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    </g>
                  </g>
              </g>
              </g>
            );
          })}
        </g>

        {locked && locked === selected && (
          <circle key={locked} className="wheel-shockwave" cx={CENTER} cy={CENTER} r="91" />
        )}

        <circle className="intro-ring wheel-shockwave" cx={CENTER} cy={CENTER} r="91" />

        {/* Stationary central DVM logo */}

        <g
          className="wheel-center"
          role="button"
          tabIndex={0}
          aria-label="Return to main wheel"
          onClick={onClose}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" ||
              e.key === " "
            ) {
              e.preventDefault();
              onClose();
            }
          }}
        >
          <circle
            cx={CENTER}
            cy={CENTER}
            r="91"
            fill={`url(#${id}-center)`}
            stroke="#24282a"
            strokeWidth="1.5"
          />

          <image
            href={dvmlogo}
            x="185"
            y="185"
            width="130"
            height="130"
            preserveAspectRatio="xMidYMid meet"
            className="wheel-center-logo"
          />
        </g>
      </svg>
    </div>
  );
}