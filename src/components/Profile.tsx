import { useState, type CSSProperties } from "react";

import {
  members,
  verticalNames,
  type Vertical,
} from "../data/members";

import "./Profile.css";

type ProfileProps = {
  vertical: Vertical;
  index: number;
  direction: number;
  exiting: boolean;
  onNavigate: (direction: number) => void;
};

export default function Profile({
  vertical, index, direction, exiting, onNavigate,
}: ProfileProps) {
  const [failedPhoto, setFailedPhoto] = useState(false);

  const people = members[vertical];
  const person = people[index];

  if (!person) return null;

  return (
    <div className={`profile-container ${exiting ? "profile-exiting" : ""} ${direction < 0 ? "profile-reverse" : ""}`}
      inert={exiting}>
      <div className="profile-photo-container">
        <div className="profile-graffiti" aria-hidden="true">
          {verticalNames[vertical]}
          <span className="graffiti-spray" />
        </div>
        <span className="profile-back-name" aria-hidden="true">{person.name}</span>
        <div className="profile-photo-motion" style={{ "--photo-mask": "url(" + JSON.stringify(person.photo) + ")" } as CSSProperties}>
          {failedPhoto ? (
            <span className="profile-photo-missing">Photo unavailable</span>
          ) : (
            <img
              src={person.photo}
              alt={person.name}
              className="profile-photo"
              draggable={false}
              onError={() => setFailedPhoto(true)}
            />
          )}
        </div>
      </div>

      {/* =========================================
          VERTICAL AND BATCH
          ========================================= */}

      <div className="profile-details">
        <div>
          Vertical : {verticalNames[vertical]}
        </div>

        <div>Batch of : {person.batch}</div>
      </div>

      {/* =========================================
          DESCRIPTION AREA
          ========================================= */}

      <div className="profile-card">
        {/* Floating shimmer particles */}

        <div
          className="shimmer-particles"
          aria-hidden="true"
        >
          {Array.from({ length: 55 }, (_, i) => (
            <span
              key={i}
              className="shimmer-particle"
              style={{
                left: `${(i * 73.17) % 100}%`,

                top: `${(i * 37.81) % 100}%`,

                width: `${0.7 + (i % 4) * 0.35}px`,

                height: `${0.7 + (i % 4) * 0.35}px`,

                animationDelay: `${
                  -(i * 0.37) % 8
                }s`,

                animationDuration: `${3 + (i % 6)}s`,
              }}
            />
          ))}
        </div>

        {/* =========================================
            NAME AND NAVIGATION
            ========================================= */}

        <div className="profile-heading">
          {/* Previous person */}

          <button
            className="profile-arrow previous"
            onClick={() => onNavigate(-1)}
            disabled={people.length <= 1}
            aria-label="Previous person"
          >
            <svg viewBox="0 0 40 40">
              <path d="M30 5 L8 20 L30 35 Z" />

              <path d="M35 5 V35" />
            </svg>
          </button>

          {/* Person's name */}

          <h1
            key={person.name}
            className="profile-name"
          >
            {person.name}
          </h1>

          {/* Next person */}

          <button
            className="profile-arrow next"
            onClick={() => onNavigate(1)}
            disabled={people.length <= 1}
            aria-label="Next person"
          >
            <svg viewBox="0 0 40 40">
              <path d="M10 5 L32 20 L10 35 Z" />

              <path d="M5 5 V35" />
            </svg>
          </button>
        </div>

        {/* =========================================
            FAREWELL MESSAGE
            ========================================= */}

        <div className="profile-message">
          <p className="message-first">
            You made our time here{" "}
            <span className="highlight-pink">
              special!
            </span>
          </p>

          <p>
            This journey had tons of{" "}
            <span className="highlight-blue">
              learning
            </span>
            , fun and
          </p>

          <p>
            <span className="highlight-brown">
              memories
            </span>{" "}
            along the way.
          </p>

          <p className="message-last">
            Here's to a{" "}
            <span>bright future!</span>
          </p>
        </div>
      </div>
    </div>
  );
}