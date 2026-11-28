import { useState, type CSSProperties } from "react";
import dvmLogo from "../assets/dvmlogo.png";
import dvmTitle from "../assets/dvm-title.png";

import {
  members,
  verticalNames,
  type Member,
  type Vertical,
} from "../data/members";
import { getPortraitVariant, type PortraitMode } from "../data/portraitModes";

import { useCharacterTransition, type ScanRequest } from "./useCharacterTransition";

import "./Profile.css";

type ProfileProps = {
  vertical: Vertical;
  index: number;
  portraitMode: PortraitMode;
  direction: number;
  exiting: boolean;
  scan: ScanRequest | null;
  onScanComplete: (request: ScanRequest) => void;
  onNavigate: (direction: number) => void;
};

const nameplates = import.meta.glob<string>("../assets/nameplates/*.png", {
  eager: true, import: "default", query: "?url",
});

function getNameplate(name: string) {
  return nameplates["../assets/nameplates/" + name.toLowerCase().replace(/\s+/g, "-") + ".png"];
}

function CharacterPhoto({ person, mode }: { person: Member; mode: PortraitMode }) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const variant = getPortraitVariant(person.id, mode);
  const photo = variant && variant !== failedPhoto ? variant : person.photo;
  if (failedPhoto === photo) {
    return <span className="profile-photo-missing">Photo unavailable</span>;
  }
  return <img src={photo} alt={person.name} className="profile-photo"
    draggable={false} onError={() => setFailedPhoto(photo)} />;
}

export default function Profile({
  vertical, index, portraitMode, direction, exiting, scan, onScanComplete, onNavigate,
}: ProfileProps) {
  const people = members[vertical];
  const person = people[index];

  const nextPerson = scan && members[scan.vertical][scan.index];
  const nextNameplate = nextPerson ? getNameplate(nextPerson.name) : undefined;
  const { root, prepared, hasNavigated } = useCharacterTransition(scan, onScanComplete);

  if (!person) return null;
  const nameplate = getNameplate(person.name);

  return (
    <div ref={root}
      className={`profile-container ${prepared ? "character-switching" : ""} ${hasNavigated ? "character-swapped" : ""} ${exiting ? "profile-exiting" : ""} ${direction < 0 ? "profile-reverse" : ""}`}
      inert={exiting}>
      <div className="invitation-title">
        <img className="invitation-wordmark" src={dvmTitle} alt="Dept of Visual Media" />
        <div className="invitation-emblem">
          <img src={dvmLogo} alt="" />
        </div>
      </div>
      <div className="profile-photo-container">
        <div key={person.id} className="profile-photo-motion character-current">
          <CharacterPhoto key={portraitMode} person={person} mode={portraitMode} />
        </div>
        {nextPerson && (
          <div key={nextPerson.id} className="profile-photo-motion character-incoming" aria-hidden="true">
            <CharacterPhoto person={nextPerson} mode="base" />
          </div>
        )}
        {prepared && (
          <>
            <div className="character-brackets" aria-hidden="true">
              <i /><i /><i /><i />
            </div>
            <span className="character-status character-scanning" aria-hidden="true">
              SCANNING {verticalNames[vertical].toUpperCase()}
            </span>
          </>
        )}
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
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="shimmer-particle"
              style={{
                left: `${(i * 73.17) % 100}%`,
                top: `${(i * 37.81) % 100}%`,
                "--mote-size": `${1.1 + (i % 5) * .46}px`,
                "--mote-drift": `${(i % 9 - 4) * 2}px`,
                animationDelay: `${-(i * .83) % 10}s`,
                animationDuration: `${4 + (i % 7)}s`,
              } as CSSProperties}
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
            aria-disabled={!!scan}
            aria-label="Previous person"
          >
            <svg viewBox="0 0 40 40">
              <path d="M30 5 L8 20 L30 35 Z" />

              <path d="M35 5 V35" />
            </svg>
          </button>

          {/* Person's name */}

          <div className="profile-name-slot" aria-live="polite">
            <h1 key={person.id} className="profile-name profile-name-current">
              {nameplate ? (
                <img className="profile-nameplate" src={nameplate} alt={person.name} draggable={false} />
              ) : person.name}
            </h1>
            {nextPerson && (
              <h1 key={nextPerson.id} className="profile-name profile-name-incoming" aria-hidden="true">
                {nextNameplate ? (
                  <img className="profile-nameplate" src={nextNameplate} alt={nextPerson.name} draggable={false} />
                ) : nextPerson.name}
              </h1>
            )}
          </div>

          {/* Next person */}

          <button
            className="profile-arrow next"
            onClick={() => onNavigate(1)}
            aria-disabled={!!scan}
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
