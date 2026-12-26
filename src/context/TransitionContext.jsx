import { useState, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../utils/animations";
import { smoothScrollTo } from "../hooks/useLenis";
import { TransitionContext } from "./contexts";

gsap.registerPlugin(ScrollTrigger);

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const curtainRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const [isPreloaderDone, setIsPreloaderDone] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      Boolean(sessionStorage.getItem("portfolio-loaded")) ||
      prefersReducedMotion()
    );
  });

  const markPreloaderDone = useCallback(() => {
    sessionStorage.setItem("portfolio-loaded", "true");
    setIsPreloaderDone(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  /**
   * Navigates between routes (and optional hash targets) behind a 5-column GSAP stair wipe.
   */
  const navigateWithTransition = useCallback(
    (target) => {
      if (!target) return;

      if (target.startsWith("#")) {
        if (location.pathname === "/") {
          smoothScrollTo(target);
          return;
        }
        target = `/${target}`;
      }

      const [rawPath, hashPart] = target.split("#");
      const nextPath = rawPath || "/";
      const hashTarget = hashPart ? `#${hashPart}` : null;

      if (location.pathname === nextPath) {
        if (hashTarget) {
          smoothScrollTo(hashTarget);
        } else {
          smoothScrollTo(0);
        }
        return;
      }

      if (prefersReducedMotion() || !curtainRef.current) {
        navigate(nextPath);
        window.scrollTo(0, 0);
        if (hashTarget) {
          setTimeout(() => smoothScrollTo(hashTarget), 60);
        }
        return;
      }

      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;

      const curtain = curtainRef.current;
      const stairs = curtain.querySelectorAll(".transition-stair");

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
        .to(stairs, {
          yPercent: 0,
          duration: 0.42,
          stagger: { amount: 0.16, from: "start" },
          ease: "power4.inOut",
        })
        .add(() => {
          navigate(nextPath);
          window.scrollTo(0, 0);
          if (hashTarget) {
            setTimeout(() => smoothScrollTo(hashTarget), 80);
          }
        })
        .to(
          stairs,
          {
            yPercent: 100,
            duration: 0.48,
            stagger: { amount: 0.18, from: "start" },
            ease: "power4.inOut",
          },
          "+=0.08"
        );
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

      {/* 5-Column Stair Route Transition Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 z-[9000] pointer-events-none hidden"
      >
        <div className="flex h-full w-full">
          {[0, 1, 2, 3, 4].map((col) => (
            <div
              key={col}
              className="transition-stair h-full w-1/5 bg-[#0a0a0a] border-r border-white/[0.04] last:border-r-0"
            />
          ))}
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
