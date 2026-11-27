import { useState, useRef, useEffect } from "react";

import bg from "./assets/Firefly_Gemini Flash_remove the UI from this iamge 38551 1.png";

import wanted from "./assets/wanted.png";
import topleft from "./assets/topleft.png";

import Wheel from "./components/Wheel";
import Profile from "./components/Profile";

import type { Vertical } from "./data/members";

import "./App.css";

function App() {
  const [selectedVertical, setSelectedVertical] =
    useState<Vertical | null>(null);

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<string[]>([
    "CHAT for inserting more eastereggs cuz meko nhi pata",
  ]);

  const chatRef = useRef<HTMLDivElement>(null);

  const sendMessage = () => {
    if (!message.trim()) return;

    setMessages((prev) => [...prev, message.trim()]);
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
        setSelectedVertical(null);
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
      className={`App ${
        selectedVertical ? "profile-open" : ""
      }`}
    >
      {/* Background */}

      <div
        className="background"
        style={{ backgroundImage: `url(${bg})` }}
      />

      <div className="background-overlay" />

      <div className="content">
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
          onSelect={setSelectedVertical}
          onClose={() => setSelectedVertical(null)}
        />

        {/* Profile section */}

        {selectedVertical && (
          <Profile
            key={selectedVertical}
            vertical={selectedVertical}
          />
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
    </section>
  );
}

export default App;