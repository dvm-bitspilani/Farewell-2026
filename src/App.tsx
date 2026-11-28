import { useState, useRef, useEffect, useEffectEvent, useLayoutEffect, type CSSProperties } from "react";

import bg from "./assets/farewell-sunset.jpg";

import wanted from "./assets/wanted.png";
import oasisLogo from "./assets/festivals/oasis.png";
import apogeeLogo from "./assets/festivals/apogee.svg";

import { FarewellMap, MemberVitals } from "./components/FarewellNavigation";
import Profile from "./components/Profile";
import ItemWheel from "./components/ItemWheel";
import type { ProfileView, ScanRequest } from "./components/useCharacterTransition";

import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import CheatEffects from "./components/CheatEffects";
import { cheats, type Cheat } from "./data/cheats";
import { adjacentVerticalMember, members, type Vertical } from "./data/members";
import type { PortraitMode } from "./data/portraitModes";

const accents: Record<Vertical, string> = {
  "video-2D": "#bd86ff", "game-dev": "#ffaf69", frontend: "#78d7f8",
  design: "#ff83b7", appdev: "#a8eda8", backend: "#ffd581",
};
gsap.registerPlugin(Flip);

const motionQuery = "(prefers-reduced-motion: reduce)";
const mapDirections = new Map<string, [number, number]>([
  ["arrowleft", [-1, 0]], ["a", [-1, 0]],
  ["arrowright", [1, 0]], ["d", [1, 0]],
  ["arrowup", [0, -1]], ["w", [0, -1]],
  ["arrowdown", [0, 1]], ["s", [0, 1]],
]);

function shouldPlayIntro() {
  if (matchMedia(motionQuery).matches) return false;
  try {
    return sessionStorage.getItem("dvm-farewell-intro") !== "seen";
  } catch {
    return true;
  }
}

import "./App.css";

type ChatMessage = { id: string; text: string };
const chatOwnershipKey = "farewell-chat-message-keys";

function readChatKeys(): Record<string, string> | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(chatOwnershipKey) ?? "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved as Record<string, string>
      : {};
  } catch {
    return null;
  }
}

function makeDeleteToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)),
    byte => byte.toString(16).padStart(2, "0")).join("");
}

const festivalLinks = [
  { name: "Oasis", url: "https://bits-oasis.org", logo: oasisLogo, theme: "oasis" },
  { name: "APOGEE", url: "https://bits-apogee.org", logo: apogeeLogo, theme: "apogee" },
] as const;

function App() {
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [portraitMode, setPortraitMode] = useState<PortraitMode>("base");
  const [direction, setDirection] = useState(1);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [cheat, setCheat] = useState<Cheat | null>(null);
  const [fishRun, setFishRun] = useState(0);
  const [boostedMembers, setBoostedMembers] = useState<ReadonlySet<string>>(() => new Set());
  const [scan, setScan] = useState<ScanRequest | null>(null);
  const appRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapPosition = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const mapAnimation = useRef<gsap.core.Timeline | null>(null);
  const selectedVertical = profile?.vertical ?? null;
  const activeMember = profile ? members[profile.vertical][profile.index] : null;
  const docked = selectedVertical !== null;
  const effect = cheat;

  useLayoutEffect(() => {
    if (!intro || !appRef.current) return;

    const context = gsap.context(() => {
      gsap.timeline({ onComplete: () => setIntro(false) })
        .from(".background", { filter: "blur(13px) brightness(.45)", duration: 1.65 }, 0)
        .to(".intro-cover", { opacity: 0, duration: 1.1 }, .15)
        .from(".map-stage", { opacity: 0, y: 12, duration: .55 }, .38);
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
    if (!cheat) return;
    const timer = window.setTimeout(() => setCheat(null), 2600);
    return () => window.clearTimeout(timer);
  }, [cheat]);

  useLayoutEffect(() => {
    const position = mapPosition.current;
    mapPosition.current = null;
    const map = mapRef.current;
    if (!map) return;
    const viewport = map.querySelector<HTMLElement>(".map-viewport");
    const centerOverview = () => {
      if (!viewport) return;
      viewport.scrollLeft = Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2);
      // The central pins sit a little north of the midpoint of the poster.
      viewport.scrollTop = Math.max(0, viewport.scrollHeight * .45 - viewport.clientHeight / 2);
    };
    if (!docked) centerOverview();
    if (!position) return;

    const duration = .94;
    const fromArt = map.querySelector(docked ? ".map-art--overview" : ".map-art--dock");
    const toArt = map.querySelector(docked ? ".map-art--dock" : ".map-art--overview");
    const overviewUi = map.querySelectorAll(".map-heading, .map-pin span");
    const transition = Flip.from(position, {
      duration, ease: "power2.inOut", onUpdate: docked ? undefined : centerOverview,
    });
    mapAnimation.current = transition;

    if (fromArt && toArt) {
      // Keep an opaque map underneath the dissolving layer for the entire handoff.
      transition
        .set(fromArt, { autoAlpha: 1 }, 0)
        .fromTo(toArt, { autoAlpha: 0 }, { autoAlpha: 1, duration: .46 }, .22)
        .to(fromArt, { autoAlpha: 0, duration: .28 }, .44)
        .set([fromArt, toArt], { clearProps: "opacity,visibility" }, duration);
    }

    transition
      .fromTo(overviewUi, { autoAlpha: docked ? 1 : 0 },
        { autoAlpha: docked ? 0 : 1, duration: .24 }, docked ? .03 : .64)
      .set(overviewUi, { clearProps: "opacity,visibility" }, duration);

    if (docked && appRef.current) {
      const dockUi = appRef.current.querySelectorAll(".map-expand, .map-meter, .mission-brief, .farewell-sidebar");
      transition.fromTo(dockUi, { autoAlpha: 0 }, { autoAlpha: 1, duration: .28 }, .6)
        .set(dockUi, { clearProps: "opacity,visibility" }, duration);
    }
  }, [docked]);

  useLayoutEffect(() => () => {
    mapAnimation.current?.kill();
  }, []);

  const saveMapPosition = () => {
    const map = mapRef.current;
    if (!map || matchMedia(motionQuery).matches) return;
    mapPosition.current = Flip.getState(map);
  };

  const openOverview = () => {
    if (!profile || mapAnimation.current?.isActive()) return;
    saveMapPosition();
    setScan(null);
    setProfile(null);
    setPortraitMode("base");
  };

  const startScan = (next: ProfileView, step: number) => {
    if (mapAnimation.current?.isActive()) return;
    setScan(current => current ?? { ...next, direction: step });
  };

  const selectVertical = (vertical: Vertical) => {
    if (mapAnimation.current?.isActive()) return;
    if (!members[vertical].length) return;
    const next = { vertical, index: 0 };
    if (!profile) {
      saveMapPosition();
      setDirection(1);
      setProfile(next);
    } else if (profile.vertical !== next.vertical) {
      startScan(next, 1);
    }
  };

  const finishScan = (request: ScanRequest) => {
    if (scan !== request) return;
    const next = { vertical: request.vertical, index: request.index };
    setDirection(request.direction);
    setPortraitMode("base");
    setProfile(next);
    setScan(null);
  };

  const navigateVertical = (step: number) => {
    if (!profile) return;
    const next = adjacentVerticalMember(profile.vertical, step);
    if (next) startScan(next, step);
  };

  const navigateMember = (step: number) => {
    if (!profile) return;
    const index = profile.index + step;
    if (index >= 0 && index < members[profile.vertical].length) {
      startScan({ ...profile, index }, step);
    } else navigateVertical(step);
  };

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [ownedMessages, setOwnedMessages] = useState(() => readChatKeys() ?? {});
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (event.key === chatOwnershipKey) setOwnedMessages(readChatKeys() ?? {});
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  const rememberChatKey = (id: string, token?: string) => {
    const next = { ...(readChatKeys() ?? ownedMessages) };
    if (token) next[id] = token;
    else delete next[id];
    const retained = Object.fromEntries(Object.entries(next).slice(-100));
    setOwnedMessages(retained);
    try { localStorage.setItem(chatOwnershipKey, JSON.stringify(retained)); } catch { /* Storage may be unavailable. */ }
  };
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let socket: WebSocket | undefined;
    let retry: number | undefined;
    let ping: number | undefined;
    let attempts = 0;
    let stopped = false;

    const connect = () => {
      const url = new URL("/api/chat/ws", location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(url);
      socket = ws;
      ws.onopen = () => {
        attempts = 0;
        setConnected(true);
        ping = window.setInterval(() => ws.send("ping"), 30_000);
      };
      ws.onmessage = (event: MessageEvent<string>) => {
        if (event.data === "pong") return;
        const { type, data } = JSON.parse(event.data) as { type: string; data: unknown };
        if (type === "history") setMessages(data as ChatMessage[]);
        else if (type === "chat") setMessages(current => [...current.slice(-49), data as ChatMessage]);
        else if (type === "delete") setMessages(current => current.filter(item => item.id !== data));
      };
      ws.onclose = () => {
        window.clearInterval(ping);
        setConnected(false);
        if (!stopped) retry = window.setTimeout(connect, Math.min(10_000, 500 * 2 ** attempts++));
      };
    };

    const onVisibility = () => {
      if (!document.hidden && socket?.readyState === WebSocket.CLOSED) {
        window.clearTimeout(retry);
        attempts = 0;
        connect();
      }
    };

    connect();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      window.clearTimeout(retry);
      window.clearInterval(ping);
      document.removeEventListener("visibilitychange", onVisibility);
      socket?.close();
    };
  }, []);

  const sendMessage = async () => {
    const text = message.trim();
    if (!text) return;

    const command = text.toUpperCase();
    if (command === "SHAYON" || command === "DIP") {
      setFishRun(run => run + 1);
      setMessage("");
      return;
    }

    if (Object.hasOwn(cheats, command)) {
      if (command === "HESOYAM" && activeMember) {
        const memberId = activeMember.id;
        setBoostedMembers(current => current.has(memberId) ? current : new Set([...current, memberId]));
      }
      if (!effect) setCheat(command as Cheat);
      setMessage("");
      return;
    }

    if (sending) return;
    if (!connected) {
      setChatError("Chat reconnecting. Try again shortly.");
      return;
    }

    const token = makeDeleteToken();
    setSending(true);
    setChatError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, token }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        setChatError(response.status === 429 ? "Wait a moment before sending again." : "Message failed to send.");
        return;
      }
      const { id } = await response.json() as { id: string };
      rememberChatKey(id, token);
      setMessage(current => current === message ? "" : current);
    } catch {
      setChatError("Message failed to send.");
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (id: string) => {
    const token = ownedMessages[id];
    if (!token || deletingId) return;
    setDeletingId(id);
    setChatError("");
    try {
      const response = await fetch("/api/chat", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, token }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok && response.status !== 404) throw new Error("Delete failed");
      setMessages(current => current.filter(item => item.id !== id));
      rememberChatKey(id);
    } catch {
      setChatError("Message could not be deleted.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop =
        chatRef.current.scrollHeight;
    }
  }, [messages, docked]);

  const handleNavigationKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      openOverview();
      return;
    }

    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || intro) return;

    const field = event.target;
    if (field instanceof HTMLElement && (field.isContentEditable ||
      field.closest("input, textarea, select, [role='textbox']"))) return;

    if (!profile) {
      const direction = mapDirections.get(event.key.toLowerCase());
      const viewport = mapRef.current?.querySelector<HTMLElement>(".map-viewport");
      if (!direction || !viewport) return;
      event.preventDefault();
      if (mapAnimation.current?.isActive()) return;
      const [x, y] = direction;
      const step = event.repeat ? 56 : 112;
      viewport.scrollBy({
        left: x * step,
        top: y * step,
        behavior: event.repeat || matchMedia(motionQuery).matches ? "instant" : "smooth",
      });
      return;
    }

    if (event.repeat || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    navigateVertical(event.key === "ArrowLeft" ? -1 : 1);
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => handleNavigationKey(event);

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
      className={`App farewell-layout ${docked ? "map-docked" : "map-overview"} ${effect ? "effect-" + effect.toLowerCase() : ""}`}
      style={selectedVertical ? { "--accent": accents[selectedVertical], "--profile-accent": accents[selectedVertical] } as CSSProperties : undefined}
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
        {activeMember && (
          <header className="profile-hud">
            <MemberVitals member={activeMember} boosted={boostedMembers.has(activeMember.id)} />
            <img src={wanted} alt="Wanted HUD" className="wanted" draggable={false} />
          </header>
        )}

        {profile && (
          <Profile {...profile} portraitMode={portraitMode} direction={direction} exiting={false} scan={scan}
            onScanComplete={finishScan} onNavigate={navigateMember} />
        )}

        <aside className="farewell-sidebar" aria-label="Portrait controls, cheat codes, and live chat" hidden={!docked}>
          <ItemWheel selected={scan ? "base" : portraitMode} onSelect={setPortraitMode} disabled={!!scan} />
          <section className="cheat-code-box" aria-labelledby="cheat-code-heading">
            <h2 id="cheat-code-heading">Cheat codes</h2>
            <ul>
              {Object.keys(cheats).map(code => <li key={code}><code>{code}</code></li>)}
            </ul>
          </section>
          <div className="chat-container">
            <div className="chat-status" role="status">
              {chatError || (connected ? "Live chat" : "Connecting to chat?")}
            </div>
            <div
              className="chat-messages"
              ref={chatRef}
              role="log"
              aria-label="Live chat messages"
            >
              {messages.map(({ id, text }) => (
                <div
                  className="chat-message"
                  key={id}
                >
                  <span>{text}</span>
                  {ownedMessages[id] && (
                    <button type="button" className="chat-delete"
                      disabled={!!deletingId} onClick={() => void deleteMessage(id)}>
                      {deletingId === id ? "Deleting?" : "Delete"}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              className="chat-input-container"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
            >
              <input
                type="text"
                className="chat-input"
                placeholder="Message or cheat code"
                aria-label="Message or cheat code"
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
        </aside>

        <section className="map-stage" aria-label="Farewell map">
          <FarewellMap mapRef={mapRef} selected={selectedVertical} busy={!!scan}
            onSelect={selectVertical} onExpand={openOverview} />
          {docked && (
            <aside className="mission-brief">
              <h2>Missions</h2>
              <ul>
                <li>Don't break the server</li>
                <li>Pull all nighter</li>
              </ul>
            </aside>
          )}
        </section>

        <nav className="festival-links" aria-label="BITS Pilani festivals" inert={!docked}>
          {festivalLinks.map(({ name, url, logo, theme }) => (
            <a key={name} className={`festival-link festival-link--${theme}`}
              href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
              <img src={logo} alt="" />
            </a>
          ))}
        </nav>
      </div>
      {intro && <div className="intro-cover" aria-hidden="true" />}
      {effect && <CheatEffects key={effect} effect={effect} />}
      {fishRun > 0 && (
        <div key={fishRun} className="farewell-fish" aria-hidden="true">
          <span>🐟</span>
        </div>
      )}
    </section>
  );
}

export default App;
