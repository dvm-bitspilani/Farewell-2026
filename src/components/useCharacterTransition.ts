import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

import { members, type Vertical } from "../data/members";
import { createSmoke, portraitTiming } from "./characterSmoke";

const TRANSITION_SECONDS = 1.4;
const DECODE_TIMEOUT_MS = 450;
const motionQuery = "(prefers-reduced-motion: reduce)";
const glyphs = "AEKNRSTXZ0123456789";

export type ProfileView = { vertical: Vertical; index: number };
export type ScanRequest = ProfileView & { direction: number };
type Prepared = { request: ScanRequest; image: HTMLImageElement | null };

function scrambled(name: string, frame: number, resolved: number) {
  return Array.from(name, (letter, index) => {
    if (index < resolved || /\s/.test(letter) || (index + frame) % 5 > 1) return letter;
    return glyphs[(index * 7 + frame * 11) % glyphs.length];
  }).join("");
}

export function useCharacterTransition(
  profile: ProfileView, request: ScanRequest | null, nameplate: string | undefined,
  onCommit: (request: ScanRequest) => void,
) {
  const root = useRef<HTMLDivElement>(null);
  const commit = useRef(onCommit);
  const [decoded, setDecoded] = useState<Prepared | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);
  const prepared = decoded?.request === request ? decoded : null;
  const outgoing = members[profile.vertical][profile.index];

  useLayoutEffect(() => { commit.current = onCommit; }, [onCommit]);

  useEffect(() => {
    if (!request) return;
    const source = members[request.vertical][request.index].photo;
    const currentImage = root.current?.querySelector<HTMLImageElement>(".character-current img");
    const image = currentImage?.getAttribute("src") === source && currentImage.naturalWidth
      ? currentImage
      : new Image();
    let active = true;
    let decodedPhoto: HTMLImageElement | null = null;
    const finish = () => {
      if (!active) return;
      active = false;
      window.clearTimeout(timeout);
      setDecoded({ request, image: decodedPhoto });
    };
    const timeout = window.setTimeout(finish, DECODE_TIMEOUT_MS);
    if (image !== currentImage) image.src = source;
    const photoReady = image.decode().then(() => { decodedPhoto = image; }, () => {});
    const nameplateImage = nameplate ? new Image() : null;
    if (nameplateImage && nameplate) nameplateImage.src = nameplate;
    const nameplateReady = nameplateImage?.decode().catch(() => {});
    void Promise.all([photoReady, nameplateReady]).then(finish);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [request, nameplate]);

  useLayoutEffect(() => {
    const container = root.current;
    if (!prepared || !container) return;
    const { request, image: incomingImage } = prepared;
    const motion = matchMedia(motionQuery);
    const finish = () => {
      setHasNavigated(true);
      setDecoded(null);
      commit.current(request);
    };

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: finish });
      const oldLayer = ".character-current";
      const newLayer = ".character-incoming";
      const oldName = ".profile-name-current";
      const newName = ".profile-name-incoming";

      if (motion.matches) {
        timeline
          .to([newLayer, newName], { opacity: 1, duration: .17 }, 0)
          .to([oldLayer, oldName], { opacity: 0, duration: .14 }, .08);
        return;
      }

      const incomingName = members[request.vertical][request.index].name;
      const outgoingName = outgoing.name;
      const outgoingGlyphs = container.querySelector(".name-outgoing-glyphs");
      const incomingGlyphs = container.querySelector(".name-incoming-glyphs");
      const canvas = container.querySelector<HTMLCanvasElement>(".character-smoke");
      const image = container.querySelector<HTMLImageElement>(".character-current img");
      const draw = canvas && createSmoke(canvas, image, incomingImage, request.direction);
      const clock = { seconds: 0 };
      let previousFrame = -1;

      timeline.to(clock, {
        seconds: TRANSITION_SECONDS, duration: TRANSITION_SECONDS, ease: "none",
        onUpdate: () => {
          const time = clock.seconds;
          if (draw) draw(time);
          const frame = Math.floor(time * 23);
          if (previousFrame === frame) return;
          previousFrame = frame;
          if (outgoingGlyphs && time >= .23 && time < .54) {
            outgoingGlyphs.textContent = scrambled(outgoingName, frame, 0);
          }
          if (incomingGlyphs && time >= .82) {
            const resolved = Math.round((time - .82) / .33 * incomingName.length);
            incomingGlyphs.textContent = scrambled(incomingName, frame, resolved);
          }
        },
      }, 0);

      const { scanStart, scanEnd, revealStart, revealEnd, smokeEnd } = portraitTiming;
      const scanDuration = scanEnd - scanStart;
      const revealDuration = revealEnd - revealStart;

      timeline
        .fromTo(request.direction > 0 ? ".profile-arrow.next svg" : ".profile-arrow.previous svg",
          { scale: .83 }, { scale: 1, duration: .16 }, 0)
        .to(".character-brackets", { opacity: 1, duration: .14 }, 0)
        .to(".character-scanning", { opacity: 1, duration: .12 }, .02)
        .to(".character-scanning", { opacity: 0, duration: .12 }, .50)
        .to(oldLayer, { filter: "grayscale(.7) brightness(.75)", duration: .3 }, .13)
        .fromTo(oldLayer, { clipPath: "inset(0% 0 0)" },
          { clipPath: "inset(100% 0 0)", duration: scanDuration, ease: "none" }, scanStart)
        .fromTo(".character-scan-beam", { "--scan-y": "0%", opacity: 1 },
          { "--scan-y": "100%", duration: scanDuration, ease: "none", immediateRender: false }, scanStart)
        .to(".character-scan-beam", { opacity: 0, duration: .1 }, scanEnd - .1)
        .fromTo(newLayer,
          { opacity: 0, filter: "grayscale(.85) brightness(.68)" },
          { opacity: 1, duration: revealDuration, ease: "power1.out" }, revealStart)
        .to(newLayer, { filter: "grayscale(0) brightness(1)", duration: smokeEnd - revealStart - .12 },
          revealStart + .12)
        .fromTo(".character-reveal-beam", { "--scan-y": "0%", opacity: .55 },
          { "--scan-y": "100%", duration: revealDuration, ease: "none", immediateRender: false }, revealStart)
        .to(".character-reveal-beam", { opacity: 0, duration: .16 }, revealEnd - .08)
        .to(".character-brackets", { opacity: 0, duration: .24 }, 1.13)
        .to(".character-identified", { opacity: 1, duration: .10 }, 1.11)
        .to(".character-identified", { opacity: 0, duration: .12 }, 1.28)
        .fromTo(".profile-name-glint", { backgroundPositionX: "100%", opacity: .85 },
          { backgroundPositionX: "0%", opacity: 0, duration: .23 }, .13)
        .to(oldName, { opacity: 0, x: -request.direction * 14, filter: "blur(2px)", duration: .3 }, .23)
        .fromTo(newName, { opacity: 0, maskPositionX: "100%" },
          { opacity: 1, maskPositionX: "0%", duration: .36, ease: "power2.out" }, .84)
        .fromTo(".profile-name-glint", { backgroundPositionX: "100%", opacity: .9 },
          { backgroundPositionX: "0%", opacity: 0, duration: .24, immediateRender: false }, 1.1)
        .to(".profile-message .highlight-pink, .profile-message .highlight-blue, .profile-message .highlight-brown",
          { backgroundSize: "0% 100%", duration: .13, stagger: .05 }, .15)
        .fromTo(".profile-message p", { maskPositionX: "0%", opacity: 1 },
          { maskPositionX: "100%", opacity: 0, duration: .25, stagger: .05 }, .29)
        .to(".profile-message p",
          { maskPositionX: "0%", opacity: 1, duration: .29, stagger: .05, ease: "power2.out" }, .84)
        .to(".profile-message .highlight-pink, .profile-message .highlight-blue, .profile-message .highlight-brown",
          { backgroundSize: "100% 100%", duration: .17, stagger: .05 }, 1.07)
        .fromTo(".message-last span", { textShadow: "0 0 10px #ffdd81" },
          { textShadow: "0 0 0 transparent", duration: .22 }, 1.18)
        .fromTo(".shimmer-particles", { filter: "brightness(1)" },
          { filter: "brightness(1.8)", duration: .14 }, .89)
        .to(".shimmer-particles", { filter: "brightness(1)", duration: .28 }, 1.03);
    }, container);

    const reduce = () => { if (motion.matches) finish(); };
    motion.addEventListener("change", reduce);
    return () => {
      context.revert();
      motion.removeEventListener("change", reduce);
    };
  }, [prepared, outgoing]);

  return { root, prepared, hasNavigated };
}
