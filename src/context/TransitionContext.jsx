import { useState, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../utils/animations";
import { isSlowConnection } from "../utils/network";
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

function preloadRouteChunk(pathname) {
  if (pathname === "/projects") return import("../pages/ProjectsPage");
  if (pathname.startsWith("/projects/")) return import("../pages/ProjectDetailsPage");
  if (pathname === "/about") return import("../pages/AboutPage");
  if (pathname === "/contact") return import("../pages/ContactPage");
  if (pathname === "/lab") return import("../pages/LabPage");
  return Promise.resolve();
}

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const curtainRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const [isPreloaderDone, setIsPreloaderDone] = useState(() => {
    if (typeof window === "undefined") return true;
    return prefersReducedMotion();
  });

  const [isBrandReady, setIsBrandReady] = useState(() => {
    if (typeof window === "undefined") return true;
    return prefersReducedMotion();
  });

  const [preloaderRun, setPreloaderRun] = useState(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) {
      return { runId: 0, durationMs: 0, skipped: true };
    }
    return {
      runId: 0,
      durationMs: isSlowConnection() ? 1100 : 1900,
      skipped: false,
    };
  });

  const markPreloaderDone = useCallback(() => {
    setIsPreloaderDone(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const markBrandReady = useCallback(() => {
    setIsBrandReady(true);
  }, []);

  const replayPreloader = useCallback(() => {
    if (prefersReducedMotion()) return;
    setIsPreloaderDone(false);
    setIsBrandReady(false);
    setPreloaderRun((prev) => ({
      runId: prev.runId + 1,
      durationMs: 1900,
      skipped: false,
    }));
  }, []);

  /**
   * Direct smooth scroll for same-page anchors; crisp ~0.7s 8-column stair transition
   * strictly for cross-route navigation (preloading lazy route chunks before unveiling).
   */
  const navigateWithTransition = useCallback(
    (target) => {
      if (!target) return;

      let resolvedTarget = target;
      if (resolvedTarget.startsWith("#")) {
        if (location.pathname === "/") {
          smoothScrollTo(resolvedTarget);
          return;
        }
        resolvedTarget = `/${resolvedTarget}`;
      }

      const [rawPath, hashPart] = resolvedTarget.split("#");
      const nextPath = rawPath || "/";
      const hashTarget = hashPart ? `#${hashPart}` : null;

      // Same-route click skips the curtain entirely
      if (location.pathname === nextPath) {
        if (hashTarget) {
          smoothScrollTo(hashTarget);
        } else {
          smoothScrollTo(0);
        }
        return;
      }

      const performJump = () => {
        navigate(nextPath);
        window.scrollTo(0, 0);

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

      const isOffline =
        typeof navigator !== "undefined" && navigator.onLine === false;
      const chunkPromise = isOffline
        ? Promise.resolve()
        : Promise.race([
            preloadRouteChunk(nextPath).catch(() => {}),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]);
      const curtain = curtainRef.current;
      const stairs = curtain.querySelectorAll(".transition-stair");
      const stage = document.querySelector("[data-transition-stage]");

      const unveil = () => {
        performJump();
        if (stage) gsap.set(stage, { opacity: 0.85 });

        const outTl = gsap.timeline({
          onComplete: () => {
            gsap.set(curtain, { display: "none" });
            gsap.set(stairs, { yPercent: -100 });
            if (stage) gsap.set(stage, { clearProps: "opacity" });
            isTransitioningRef.current = false;
            ScrollTrigger.refresh();
          },
        });

        outTl
          .add(() => soundEngine.playSweep())
          .to(stairs, STAIR_UNVEIL_TWEEN)
          .to(
            stage,
            {
              opacity: 1,
              duration: 0.34,
              ease: "power3.out",
            },
            "<0.04"
          );
      };

      const inTl = gsap.timeline({
        onComplete: () => {
          chunkPromise.finally(() => {
            requestAnimationFrame(unveil);
          });
        },
      });

      inTl
        .set(curtain, { display: "block" })
        .set(stairs, { yPercent: -100 })
        .add(() => soundEngine.playSweep())
        .to(stairs, STAIR_COVER_TWEEN)
        .to(
          stage,
          {
            opacity: 0.78,
            duration: 0.28,
            ease: "power2.in",
          },
          "<"
        );
    },
    [location.pathname, navigate]
  );

  return (
    <TransitionContext.Provider
      value={{
        isPreloaderDone,
        isBrandReady,
        markPreloaderDone,
        markBrandReady,
        preloaderRun,
        replayPreloader,
        navigateWithTransition,
      }}
    >
      {children}

      {/* Unified 8-Column Stair Transition Curtain */}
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
