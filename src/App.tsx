import { useState, useRef, useEffect, useEffectEvent, useLayoutEffect, type CSSProperties } from "react";

import bg from "./assets/Firefly_Gemini Flash_remove the UI from this iamge 38551 1.png";

import wanted from "./assets/wanted.png";
import topleft from "./assets/topleft.png";

import Wheel from "./components/Wheel";
import Profile from "./components/Profile";
import type { ProfileView, ScanRequest } from "./components/useCharacterTransition";

import { gsap } from "gsap";
import CheatEffects from "./components/CheatEffects";
import { cheats, type Cheat } from "./data/cheats";
import { adjacentVerticalMember, members, type Vertical } from "./data/members";

const accents: Record<Vertical, string> = {
  "video-2D": "#bd86ff", "video-3D": "#ffaf69", frontend: "#78d7f8",
  design: "#ff83b7", appdev: "#a8eda8", backend: "#ffd581",
};
const motionQuery = "(prefers-reduced-motion: reduce)";

function shouldPlayIntro() {
  if (matchMedia(motionQuery).matches) return false;
  try {
    return sessionStorage.getItem("dvm-farewell-intro") !== "seen";
  } catch {
    return true;
  }
}

import "./App.css";

const useNetlifyChat = import.meta.env.VITE_NETLIFY_CHAT === "true";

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

function App() {
  const [target, setTarget] = useState<ProfileView | null>(null);
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [direction, setDirection] = useState(1);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [cheat, setCheat] = useState<Cheat | null>(null);
  const [scan, setScan] = useState<ScanRequest | null>(null);
  const appRef = useRef<HTMLElement>(null);
  const selectedVertical = target?.vertical ?? null;
  const exiting = !!profile && profile !== target;
  const effect = cheat;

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
    if (!cheat) return;
    const timer = window.setTimeout(() => setCheat(null), 2600);
    return () => window.clearTimeout(timer);
  }, [cheat]);

  const startScan = (next: ProfileView, step: number) => {
    if (!profile || profile !== target) return;
    setScan(current => current ?? { ...next, direction: step });
  };

  const selectVertical = (vertical: Vertical) => {
    if (target?.vertical === vertical) return;
    const next = { vertical, index: 0 };
    if (profile && profile === target) startScan(next, 1);
    else {
      setDirection(1);
      setTarget(next);
    }
  };

  const finishScan = (request: ScanRequest) => {
    if (scan !== request || !target) return;
    const next = { vertical: request.vertical, index: request.index };
    setDirection(request.direction);
    setProfile(next);
    setTarget(next);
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

  const closeProfile = () => {
    setScan(null);
    setTarget(null);
  };

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [ownedMessages, setOwnedMessages] = useState(() => readChatKeys() ?? {});
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deletionRevision = useRef(0);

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
    if (useNetlifyChat) {
      const controller = new AbortController();
      let timer: number | undefined;
      let etag: string | null = null;
      let polling = false;
      const poll = async () => {
        if (polling || document.hidden || controller.signal.aborted) return;
        window.clearTimeout(timer);
        polling = true;
        const revision = deletionRevision.current;
        try {
          const response = await fetch("/api/chat", {
            headers: etag ? { "If-None-Match": etag } : undefined,
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(7000)]),
            cache: "no-store",
          });
          if (response.status !== 304) {
            if (!response.ok) throw new Error("Chat unavailable");
            const history = await response.json() as ChatMessage[];
            if (controller.signal.aborted || revision !== deletionRevision.current) return;
            etag = response.headers.get("ETag");
            setMessages(history);
          }
          if (!controller.signal.aborted) setConnected(true);
        } catch {
          if (!controller.signal.aborted) setConnected(false);
        } finally {
          polling = false;
          if (!controller.signal.aborted && !document.hidden) {
            timer = window.setTimeout(() => void poll(), 3000);
          }
        }
      };
      const onVisibility = () => {
        if (document.hidden) window.clearTimeout(timer);
        else void poll();
      };

      document.addEventListener("visibilitychange", onVisibility);
      void poll();
      return () => {
        controller.abort();
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }

    const stream = new EventSource("/api/chat/events");
    stream.onopen = () => setConnected(true);
    stream.onerror = () => setConnected(false);
    stream.addEventListener("history", (event: MessageEvent<string>) => {
      setMessages(JSON.parse(event.data) as ChatMessage[]);
    });
    stream.addEventListener("chat", (event: MessageEvent<string>) => {
      const entry = JSON.parse(event.data) as ChatMessage;
      setMessages(current => [...current.slice(-49), entry]);
    });
    stream.addEventListener("delete", (event: MessageEvent<string>) => {
      const id = JSON.parse(event.data) as string;
      setMessages(current => current.filter(item => item.id !== id));
    });
    return () => stream.close();
  }, []);

  const sendMessage = async () => {
    const text = message.trim();
    if (!text) return;

    const command = text.toUpperCase();
    if (Object.hasOwn(cheats, command)) {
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
      deletionRevision.current++;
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
  }, [messages]);

  const handleNavigationKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeProfile();
      return;
    }

    if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || !profile ||
      (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;

    const field = event.target;
    if (field instanceof HTMLElement && (field.isContentEditable ||
      field.closest("input, textarea, select, [role='textbox']"))) return;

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
          onClose={closeProfile}
        />

        {/* Profile section */}

        {profile && (
          <Profile
            {...profile} direction={direction} exiting={exiting} scan={scan} onScanComplete={finishScan}
            onNavigate={navigateMember} />
        )}

        {/* Bottom left chat */}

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
      </div>
      {intro && <div className="intro-cover" aria-hidden="true" />}
      {effect && <CheatEffects key={effect} effect={effect} />}
    </section>
  );
}

export default App;