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

  const [preloaderRun, setPreloaderRun] = useState(() => {
    if (typeof window === "undefined") {
      return { runId: 0, durationMs: 2100 };
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem("as_preloader_seen") === "1";
    } catch {
      seen = false;
    }
    return {
      runId: 0,
      durationMs: seen ? 700 : 2100,
    };
  });

  const markPreloaderDone = useCallback(() => {
    setIsPreloaderDone(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const replayPreloader = useCallback(() => {
    if (prefersReducedMotion()) return;
    setIsPreloaderDone(false);
    setPreloaderRun((prev) => ({
      runId: prev.runId + 1,
      durationMs: 2100,
    }));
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
      const stage = document.querySelector("[data-transition-stage]");

      // Exact same 8-column cover -> switch -> unveil synchronized with subtle stage fade
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtain, { display: "none" });
          gsap.set(stairs, { yPercent: -100 });
          if (stage) gsap.set(stage, { clearProps: "opacity" });
          isTransitioningRef.current = false;
          ScrollTrigger.refresh();
        },
      });

      tl.set(curtain, { display: "block" })
        .set(stairs, { yPercent: -100 })
        .add(() => soundEngine.playSweep())
        .to(stairs, STAIR_COVER_TWEEN)
        .to(
          stage,
          {
            opacity: 0.72,
            duration: 0.45,
            ease: "power2.in",
          },
          "<"
        )
        .add(() => {
          performJump();
          if (stage) gsap.set(stage, { opacity: 0.78 });
        }, "+=0.08")
        .add(() => soundEngine.playSweep())
        .to(stairs, STAIR_UNVEIL_TWEEN)
        .to(
          stage,
          {
            opacity: 1,
            duration: 0.56,
            ease: "power3.out",
          },
          "<0.06"
        );
    },
    [location.pathname, navigate]
  );

  return (
    <TransitionContext.Provider
      value={{
        isPreloaderDone,
        markPreloaderDone,
        preloaderRun,
        replayPreloader,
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
