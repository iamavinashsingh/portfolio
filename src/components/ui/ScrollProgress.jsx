import { useEffect, useRef } from "react";
import { subscribeScrollState } from "../../hooks/useLenis";

/**
 * Quiet fixed edge scroll coordinate indicator (00% -> 100%) visible on large screens.
 */
const ScrollProgress = () => {
  const fillRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeScrollState(({ progress }) => {
      const pct = Math.round(progress * 100);
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${progress})`;
      }
      if (labelRef.current) {
        labelRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
      }
    });

    return unsubscribe;
  }, []);

  return (
    <aside
      aria-hidden="true"
      className="hidden lg:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5 pointer-events-none mix-blend-difference select-none"
    >
      <div className="w-px h-16 bg-white/20 relative overflow-hidden">
        <div
          ref={fillRef}
          className="absolute inset-x-0 top-0 h-full bg-white origin-top"
          style={{ transform: "scaleY(0)" }}
        />
      </div>
      <span
        ref={labelRef}
        className="font-mono text-[11px] tracking-widest text-white/70 tabular-nums"
      >
        00%
      </span>
    </aside>
  );
};

export default ScrollProgress;
