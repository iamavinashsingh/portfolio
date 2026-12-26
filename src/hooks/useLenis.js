import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../utils/animations";

gsap.registerPlugin(ScrollTrigger);

let activeLenis = null;
const scrollSubscribers = new Set();

/**
 * Subscribe to real-time scroll progress & velocity ({ velocity, progress, direction, scroll }).
 * Works smoothly with Lenis on desktop and falls back cleanly to native scroll listeners.
 */
export function subscribeScrollState(callback) {
  scrollSubscribers.add(callback);
  return () => {
    scrollSubscribers.delete(callback);
  };
}

function emitScrollState(payload) {
  scrollSubscribers.forEach((cb) => cb(payload));
}

/**
 * Smoothly scrolls to a selector, element, or numeric y-position (e.g. 0 for top).
 */
export function smoothScrollTo(target, options = {}) {
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset: options.offset ?? 0,
      duration: options.duration ?? 1.2,
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }

  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (el) {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export function setLenisPaused(paused) {
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}

export default function useLenis() {
  const lenisRef = useRef(null);

  useEffect(() => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const reduced = prefersReducedMotion();

    // Native scroll fallback telemetry for touch devices or reduced motion
    if (isTouch || reduced) {
      let lastScroll = window.scrollY;
      const onNativeScroll = () => {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
        const velocity = window.scrollY - lastScroll;
        const direction = velocity >= 0 ? 1 : -1;
        lastScroll = window.scrollY;

        emitScrollState({
          velocity: reduced ? 0 : velocity,
          progress: Math.min(1, Math.max(0, progress)),
          direction,
          scroll: window.scrollY,
        });
      };

      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;
    activeLenis = lenis;

    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      emitScrollState({
        velocity: e.velocity ?? 0,
        progress: e.progress ?? 0,
        direction: e.direction ?? 1,
        scroll: e.scroll ?? window.scrollY,
      });
    });

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  return lenisRef;
}
