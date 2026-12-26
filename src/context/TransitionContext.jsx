import { useState, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../utils/animations";
import { smoothScrollTo } from "../hooks/useLenis";
import { soundEngine } from "../utils/sound";
import {
  STAIR_INDICES,
  STAIR_COLUMN_CLASS,
  STAIR_COVER_TWEEN,
  STAIR_UNVEIL_TWEEN,
} from "../utils/stairTransition";
import { TransitionContext } from "./contexts";

gsap.registerPlugin(ScrollTrigger);

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const curtainRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const [isPreloaderDone, setIsPreloaderDone] = useState(() => {
    if (typeof window === "undefined") return true;
    return prefersReducedMotion();
  });

  const markPreloaderDone = useCallback(() => {
    setIsPreloaderDone(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  /**
   * Uses the exact same 8-column stair opening/closing transition as the Menu
   * across every route and section navigation (> 1s total).
   */
  const navigateWithTransition = useCallback(
    (target) => {
      if (!target) return;

      let resolvedTarget = target;
      if (resolvedTarget.startsWith("#")) {
        resolvedTarget = `/${resolvedTarget}`;
      }

      const [rawPath, hashPart] = resolvedTarget.split("#");
      const nextPath = rawPath || "/";
      const hashTarget = hashPart ? `#${hashPart}` : null;

      const performJump = () => {
        if (location.pathname !== nextPath) {
          navigate(nextPath);
          window.scrollTo(0, 0);
        }

        requestAnimationFrame(() => {
          if (hashTarget) {
            smoothScrollTo(hashTarget, { immediate: true });
          } else {
            smoothScrollTo(0, { immediate: true });
          }
          ScrollTrigger.refresh();
        });
      };

      if (prefersReducedMotion() || !curtainRef.current) {
        performJump();
        return;
      }

      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;

      const curtain = curtainRef.current;
      const stairs = curtain.querySelectorAll(".transition-stair");

      // Exact same 8-column cover (0.66s) -> switch (0.10s) -> unveil (0.68s) = 1.44s
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtain, { display: "none" });
          gsap.set(stairs, { yPercent: -100 });
          isTransitioningRef.current = false;
          ScrollTrigger.refresh();
        },
      });

      tl.set(curtain, { display: "block" })
        .set(stairs, { yPercent: -100 })
        .add(() => soundEngine.playSweep())
        .to(stairs, STAIR_COVER_TWEEN)
        .add(() => {
          performJump();
        }, "+=0.1")
        .add(() => soundEngine.playSweep())
        .to(stairs, STAIR_UNVEIL_TWEEN);
    },
    [location.pathname, navigate]
  );

  return (
    <TransitionContext.Provider
      value={{
        isPreloaderDone,
        markPreloaderDone,
        navigateWithTransition,
      }}
    >
      {children}

      {/* Unified 8-Column Stair Transition Curtain (Matches Menu Transition 1:1) */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 z-[9000] pointer-events-none hidden"
      >
        <div className="flex h-full w-full">
          {STAIR_INDICES.map((col) => (
            <div
              key={col}
              className={`transition-stair ${STAIR_COLUMN_CLASS}`}
            />
          ))}
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
