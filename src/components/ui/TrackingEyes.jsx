import { useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../../utils/animations";

/**
 * Minimalist Ochi-homage tracking eyes micro-widget.
 * Both monochrome pupils follow the pointer angle smoothly with subtle blinks.
 */
const TrackingEyes = ({ size = "sm", className = "" }) => {
  const containerRef = useRef(null);
  const pupilRefs = useRef([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const pupils = pupilRefs.current.filter(Boolean);
    const setters = pupils.map((el) => ({
      el,
      xTo: gsap.quickTo(el, "x", { duration: 0.22, ease: "power3.out" }),
      yTo: gsap.quickTo(el, "y", { duration: 0.22, ease: "power3.out" }),
    }));

    const maxTravel = size === "md" ? 6 : 4;

    const onMove = (e) => {
      setters.forEach(({ el, xTo, yTo }) => {
        const parent = el.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
        xTo(Math.cos(angle) * maxTravel);
        yTo(Math.sin(angle) * maxTravel);
      });
    };

    const blinkInterval = setInterval(() => {
      const sockets = container.querySelectorAll(".eye-socket");
      gsap.to(sockets, {
        scaleY: 0.08,
        duration: 0.08,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
      });
    }, 4600);

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      clearInterval(blinkInterval);
    };
  }, [size]);

  const dim = size === "md" ? "w-8 h-8" : "w-6 h-6";
  const pupilDim = size === "md" ? "w-2.5 h-2.5" : "w-2 h-2";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center gap-1.5 ${className}`}
    >
      {[0, 1].map((idx) => (
        <span
          key={idx}
          className={`eye-socket ${dim} rounded-full border border-white/35 bg-neutral-950 flex items-center justify-center relative`}
        >
          <span
            ref={(el) => {
              pupilRefs.current[idx] = el;
            }}
            className={`${pupilDim} rounded-full bg-white block`}
          />
        </span>
      ))}
    </div>
  );
};

export default TrackingEyes;
