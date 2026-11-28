import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

import type { Vertical } from "../data/members";

const motionQuery = "(prefers-reduced-motion: reduce)";

export type ProfileView = { vertical: Vertical; index: number };
export type ScanRequest = ProfileView & { direction: number };

export function useCharacterTransition(
  request: ScanRequest | null,
  onCommit: (request: ScanRequest) => void,
) {
  const root = useRef<HTMLDivElement>(null);
  const commit = useRef(onCommit);
  const [ready, setReady] = useState<ScanRequest | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);
  const prepared = ready === request ? ready : null;

  useLayoutEffect(() => { commit.current = onCommit; }, [onCommit]);

  useEffect(() => {
    const container = root.current;
    if (!request || !container) return;
    const images = container.querySelectorAll<HTMLImageElement>(
      ".character-incoming img, .profile-name-incoming img",
    );
    let active = true;

    // Decode the displayed elements so the reveal reuses the same pixels on commit.
    void Promise.allSettled(Array.from(images, image => image.decode())).then(() => {
      if (active) setReady(request);
    });
    return () => { active = false; };
  }, [request]);

  useLayoutEffect(() => {
    const container = root.current;
    if (!prepared || !container) return;
    const motion = matchMedia(motionQuery);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setHasNavigated(true);
      setReady(null);
      commit.current(prepared);
    };

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: finish });
      if (motion.matches) {
        timeline
          .to(".character-current, .profile-name-current", { opacity: 0, duration: .18 }, 0)
          .to(".character-incoming, .profile-name-incoming", { opacity: 1, duration: .18 }, 0);
        return;
      }

      const offset = 8 * prepared.direction;
      timeline
        .to(".character-brackets, .character-scanning", { opacity: .8, duration: .14 }, 0)
        .to(".character-current", { opacity: 0, x: -offset, duration: .56, ease: "power1.inOut" }, .09)
        .fromTo(".character-incoming", { opacity: 0, x: offset },
          { opacity: 1, x: 0, duration: .56, ease: "power1.inOut" }, .09)
        .to(".profile-name-current", { opacity: 0, duration: .22, ease: "power1.in" }, .12)
        .to(".profile-name-incoming", { opacity: 1, duration: .32, ease: "power1.out" }, .32)
        .to(".character-brackets, .character-scanning", { opacity: 0, duration: .24 }, .42);
    }, container);

    const reduce = () => { if (motion.matches) finish(); };
    motion.addEventListener("change", reduce);
    return () => {
      context.revert();
      motion.removeEventListener("change", reduce);
    };
  }, [prepared]);

  return { root, prepared, hasNavigated };
}
