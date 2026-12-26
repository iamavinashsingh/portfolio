import { useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";

/**
 * Splits display words into individual interactive characters.
 * Caches character centers on enter/resize/scroll to avoid per-mousemove layout thrashing.
 */
const KineticHeadline = ({
  text,
  className = "",
  baseColor = "#a3a3a3",
  hoverSound = true,
}) => {
  const wrapRef = useRef(null);
  const lastSoundIdxRef = useRef(-1);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || prefersReducedMotion()) return;

    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (isTouch || !hasFinePointer) return;

    const chars = Array.from(wrap.querySelectorAll(".kinetic-char"));
    if (!chars.length) return;

    const controllers = chars.map((el, idx) => ({
      el,
      idx,
      cx: 0,
      cy: 0,
      xTo: gsap.quickTo(el, "x", { duration: 0.28, ease: "power3.out" }),
      yTo: gsap.quickTo(el, "y", { duration: 0.28, ease: "power3.out" }),
      syTo: gsap.quickTo(el, "scaleY", { duration: 0.28, ease: "power3.out" }),
    }));

    const measure = () => {
      controllers.forEach((ctrl) => {
        const rect = ctrl.el.getBoundingClientRect();
        ctrl.cx = rect.left + rect.width / 2;
        ctrl.cy = rect.top + rect.height / 2;
      });
    };

    const radius = 125;

    const handleMove = (e) => {
      let closestIdx = -1;
      let closestDist = 9999;

      controllers.forEach(({ el, idx, cx, cy, xTo, yTo, syTo }) => {
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy);

        if (dist < radius) {
          const power = 1 - dist / radius;
          const angle = Math.atan2(dy, dx);
          xTo(Math.cos(angle) * power * 6);
          yTo(Math.sin(angle) * power * 4);
          syTo(1 + power * 0.16);
          el.style.color = power > 0.35 ? "#ffffff" : baseColor;

          if (dist < closestDist && dist < 56) {
            closestDist = dist;
            closestIdx = idx;
          }
        } else {
          xTo(0);
          yTo(0);
          syTo(1);
          el.style.color = "";
        }
      });

      if (hoverSound && closestIdx !== -1 && closestIdx !== lastSoundIdxRef.current) {
        lastSoundIdxRef.current = closestIdx;
        soundEngine.playCharChime(closestIdx);
      }
    };

    const handleLeave = () => {
      lastSoundIdxRef.current = -1;
      controllers.forEach(({ el, xTo, yTo, syTo }) => {
        xTo(0);
        yTo(0);
        syTo(1);
        el.style.color = "";
      });
    };

    measure();
    wrap.addEventListener("mouseenter", measure);
    wrap.addEventListener("mousemove", handleMove, { passive: true });
    wrap.addEventListener("mouseleave", handleLeave);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });

    return () => {
      wrap.removeEventListener("mouseenter", measure);
      wrap.removeEventListener("mousemove", handleMove);
      wrap.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [baseColor, hoverSound]);

  const words = text.split(" ");

  return (
    <span ref={wrapRef} className={`inline-block ${className}`}>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {word.split("").map((char, cIdx) => (
            <span
              key={`${wIdx}-${cIdx}`}
              className="kinetic-char inline-block origin-bottom transition-colors duration-200 will-change-transform"
            >
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 ? (
            <span className="inline-block">&nbsp;</span>
          ) : null}
        </span>
      ))}
    </span>
  );
};

export default KineticHeadline;
