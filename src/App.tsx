import { useState, useRef, useEffect, useLayoutEffect, type CSSProperties } from "react";

import bg from "./assets/Firefly_Gemini Flash_remove the UI from this iamge 38551 1.png";

import wanted from "./assets/wanted.png";
import topleft from "./assets/topleft.png";

import Wheel from "./components/Wheel";
import Profile from "./components/Profile";

import { gsap } from "gsap";
import CheatEffects from "./components/CheatEffects";
import { cheats, type Cheat } from "./data/cheats";
import { members, verticalNames, type Vertical } from "./data/members";

const verticals = Object.keys(members) as Vertical[];
const accents: Record<Vertical, string> = {
  "video-2D": "#bd86ff", "video-3D": "#ffaf69", frontend: "#78d7f8",
  design: "#ff83b7", appdev: "#a8eda8", backend: "#ffd581",
};
const memberIds = (vertical: Vertical) => members[vertical].map(person => person.photo);
const progressKey = "dvm-farewell-viewed";
const motionQuery = "(prefers-reduced-motion: reduce)";

function readViewed(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? "[]");
    return Array.isArray(saved)
      ? verticals.flatMap(memberIds).filter(id => saved.includes(id))
      : [];
  } catch {
    return [];
  }
}

function shouldPlayIntro() {
  if (matchMedia(motionQuery).matches) return false;
  try {
    return sessionStorage.getItem("dvm-farewell-intro") !== "seen";
  } catch {
    return true;
  }
}

type ProfileView = { vertical: Vertical; index: number };

import "./App.css";

function App() {
  const [target, setTarget] = useState<ProfileView | null>(null);
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [direction, setDirection] = useState(1);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [viewed, setViewed] = useState(readViewed);
  const [cheat, setCheat] = useState<Cheat | null>(null);
  const [missions, setMissions] = useState<Vertical[]>([]);
  const appRef = useRef<HTMLElement>(null);
  const selectedVertical = target?.vertical ?? null;
  const exiting = !!profile && profile !== target;
  const mission = missions[0];
  const effect = cheat ?? (mission ? "FAREWELL" : null);

  useLayoutEffect(() => {
    if (!intro || !appRef.current) return;

    const context = gsap.context(() => {
      gsap.timeline({ onComplete: () => setIntro(false) })
        .from(".background", { filter: "blur(13px) brightness(.45)", duration: 1.65 }, 0)
        .to(".intro-cover", { opacity: 0, duration: 1.1 }, .15)
        .from(".top-left", { clipPath: "inset(0 100% 0 0)", duration: .5 }, .65)
        .from(".wanted", { opacity: 0, x: 16, duration: .45 }, 1)
        .from(".wheel-assembly", {
          scale: .32, svgOrigin: "250 250", opacity: 0, duration: .54, stagger: .075,
        }, 1.2)
        .from(".wheel-center", { scale: .7, svgOrigin: "250 250", opacity: 0, duration: .4 }, 1.96)
        .fromTo(".intro-ring", { scale: .6, svgOrigin: "250 250", opacity: 0 },
          { scale: 1.45, svgOrigin: "250 250", keyframes: { opacity: [0, .55, 0] }, duration: .53 }, 2.03)
        .from(".chat-container", { y: 50, opacity: 0, duration: .48 }, 2.32);
    }, appRef);

    try { sessionStorage.setItem("dvm-farewell-intro", "seen"); } catch { /* Storage can be disabled. */ }
    const motion = matchMedia(motionQuery);
    const stop = () => { if (motion.matches) setIntro(false); };
    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      context.revert();
    };
  }, [intro]);

  useEffect(() => {
    if (profile === target) return;
    const reduced = matchMedia(motionQuery).matches;
    const wheelSelection = target && target.vertical !== profile?.vertical;
    const delay = reduced ? 0 : wheelSelection ? 340 : profile ? 220 : 0;
    const timer = window.setTimeout(() => setProfile(target), delay);
    return () => window.clearTimeout(timer);
  }, [profile, target]);

  useEffect(() => {
    if (!profile || profile !== target) return;
    const { vertical, index } = profile;
    const id = members[vertical][index].photo;
    if (viewed.includes(id)) return;
    const timer = window.setTimeout(() => {
      const next = [...viewed, id];
      setViewed(next);
      try { localStorage.setItem(progressKey, JSON.stringify(next)); } catch { /* Storage can be disabled. */ }
      if (memberIds(vertical).every(memberId => next.includes(memberId))) {
        setMissions(queue => [...queue, vertical]);
      }
    }, matchMedia(motionQuery).matches ? 0 : 540);
    return () => window.clearTimeout(timer);
  }, [profile, target, viewed]);

  useEffect(() => {
    if (!effect) return;
    const timer = window.setTimeout(() => {
      if (cheat) setCheat(null);
      else setMissions(queue => queue.slice(1));
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [effect, cheat, mission]);

  const selectVertical = (vertical: Vertical) => {
    setDirection(1);
    setTarget(current => current?.vertical === vertical ? current : { vertical, index: 0 });
  };

  const navigate = (step: number) => {
    if (!profile || profile !== target) return;
    const length = members[profile.vertical].length;
    setDirection(step);
    setTarget({ ...profile, index: (profile.index + step + length) % length });
  };

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<string[]>([
    "CHAT for inserting more eastereggs cuz meko nhi pata",
  ]);

  const chatRef = useRef<HTMLDivElement>(null);

  const sendMessage = () => {
    if (!message.trim()) return;

    const command = message.trim().toUpperCase();
    if (Object.hasOwn(cheats, command)) {
      if (!effect) setCheat(command as Cheat);
    } else {
      setMessages((prev) => [...prev, message.trim()]);
    }
    setMessage("");
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop =
        chatRef.current.scrollHeight;
    }
  }, [messages]);

  // Escape key returns to the main wheel.

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTarget(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  return (
    <section
      ref={appRef}
      className={`App ${
        selectedVertical ? "profile-open" : ""
      } ${intro ? "intro-playing" : ""} ${effect ? "effect-" + effect.toLowerCase() : ""}`}
      style={{ "--accent": selectedVertical ? accents[selectedVertical] : "transparent",
        "--profile-accent": profile ? accents[profile.vertical] : "transparent" } as CSSProperties}
    >
      {/* Background */}

      <div className="background" style={{ backgroundImage: `url(${bg})` }} />
      <div className="environment" aria-hidden="true">
        <div className="sunset-light" />
        <div className="vertical-light" />
        <div className="police-lights" />
      </div>

      <div className="background-overlay" />

      <div className="content" inert={intro}>
        {/* Top left HUD */}

        <img
          src={topleft}
          alt="Department skill bars"
          className="top-left"
          draggable={false}
        />

        {/* Wanted HUD */}

        <img
          src={wanted}
          alt="Wanted HUD"
          className="wanted"
          draggable={false}
        />

        {/* Interactive wheel */}

        <Wheel
          selected={selectedVertical}
          onSelect={selectVertical}
          onClose={() => setTarget(null)}
        />

        {/* Profile section */}

        {profile && (
          <Profile key={members[profile.vertical][profile.index].photo}
            {...profile} direction={direction} exiting={exiting} onNavigate={navigate} />
        )}

        {/* Bottom left chat */}

        <div className="chat-container">
          <div
            className="chat-messages"
            ref={chatRef}
          >
            {messages.map((text, index) => (
              <div
                className="chat-message"
                key={index}
              >
                {text}
              </div>
            ))}
          </div>

          <form
            className="chat-input-container"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              type="text"
              className="chat-input"
              placeholder="Type something"
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              autoComplete="off"
              maxLength={250}
            />

            <button
              type="submit"
              className="chat-send"
              aria-label="Send message"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M3 3L22 12L3 21L3 14L15 12L3 10Z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
      {intro && <div className="intro-cover" aria-hidden="true" />}
      {effect && <CheatEffects key={cheat ?? mission} effect={effect}
        detail={mission && !cheat ? verticalNames[mission] : undefined} />}
    </section>
  );
}

export default App;