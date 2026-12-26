import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const EASE_OUT_EXPO = "expo.out";
export const EASE_IN_OUT_EXPO = "expo.inOut";
export const EASE_OUT_POWER = "power3.out";

/**
 * Returns true if the user has requested reduced motion.
 */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Staggered fade-up animation for hero text lines
 */
export function staggerFadeUp(targets, options = {}) {
  if (prefersReducedMotion()) {
    return gsap.set(targets, { y: 0, opacity: 1 });
  }
  return gsap.from(targets, {
    y: options.y ?? 100,
    opacity: 0,
    duration: options.duration || 1.1,
    ease: options.ease || "power4.out",
    stagger: options.stagger || 0.12,
    delay: options.delay || 0,
  });
}

/**
 * Scroll-triggered fade-up for section elements
 */
export function scrollFadeUp(target, options = {}) {
  if (prefersReducedMotion()) {
    return gsap.set(target, { y: 0, opacity: 1 });
  }
  return gsap.from(target, {
    y: options.y ?? 48,
    opacity: 0,
    duration: options.duration || 0.9,
    ease: options.ease || EASE_OUT_POWER,
    stagger: options.stagger || 0,
    scrollTrigger: {
      trigger: options.trigger || target,
      start: options.start || "top 86%",
      end: options.end || "top 55%",
      toggleActions: "play none none none",
    },
  });
}

/**
 * Animates an SVG stroke path (hand-drawn line/oval reveal) using strokeDashoffset
 */
export function animateSvgStroke(pathEl, options = {}) {
  if (!pathEl) return null;
  const length = pathEl.getTotalLength();

  if (prefersReducedMotion()) {
    gsap.set(pathEl, {
      strokeDasharray: length,
      strokeDashoffset: 0,
      opacity: 1,
    });
    return null;
  }

  gsap.set(pathEl, {
    strokeDasharray: length,
    strokeDashoffset: length,
    opacity: 1,
  });

  const config = {
    strokeDashoffset: 0,
    duration: options.duration || 1.15,
    delay: options.delay || 0,
    ease: options.ease || "power2.inOut",
  };

  if (options.trigger) {
    config.scrollTrigger = {
      trigger: options.trigger,
      start: options.start || "top 80%",
      toggleActions: "play none none none",
    };
  }

  return gsap.to(pathEl, config);
}

/**
 * Magnetic pull effect for interactive elements
 */
export function createMagnetic(element, strength = 0.3) {
  if (!element || prefersReducedMotion()) return () => {};

  const xTo = gsap.quickTo(element, "x", {
    duration: 0.55,
    ease: "elastic.out(1, 0.35)",
  });
  const yTo = gsap.quickTo(element, "y", {
    duration: 0.55,
    ease: "elastic.out(1, 0.35)",
  });

  const onMove = (e) => {
    const rect = element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    xTo((e.clientX - cx) * strength);
    yTo((e.clientY - cy) * strength);
  };

  const onLeave = () => {
    xTo(0);
    yTo(0);
  };

  element.addEventListener("mousemove", onMove);
  element.addEventListener("mouseleave", onLeave);

  return () => {
    element.removeEventListener("mousemove", onMove);
    element.removeEventListener("mouseleave", onLeave);
  };
}
