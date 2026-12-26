import { useEffect, useRef } from "react";
import gsap from "gsap";
import { subscribeScrollState } from "../../hooks/useLenis";
import { portfolioData } from "../../data/portfolioData";
import { prefersReducedMotion } from "../../utils/animations";

const { marqueeItems } = portfolioData;

/**
 * Thin velocity-reactive architectural ticker breaking hard section borders.
 */
const MarqueeRibbon = () => {
  const trackRef = useRef(null);

  useEffect(() => {
    if (!trackRef.current || prefersReducedMotion()) return;

    const tween = gsap.to(trackRef.current, {
      xPercent: -50,
      duration: 24,
      ease: "none",
      repeat: -1,
    });

    let resetTimer = null;
    const unsubscribe = subscribeScrollState(({ velocity, direction }) => {
      const boost = Math.min(3.5, Math.abs(velocity) * 0.08);
      const dir = direction < 0 ? -1 : 1;
      tween.timeScale(dir * (1 + boost));

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        gsap.to(tween, { timeScale: dir, duration: 0.6, ease: "power2.out" });
      }, 120);
    });

    return () => {
      unsubscribe();
      clearTimeout(resetTimer);
      tween.kill();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden border-y border-white/15 py-3.5 bg-neutral-950/70 select-none"
    >
      <div ref={trackRef} className="flex w-max items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 pr-8">
            {marqueeItems.map((item, idx) => (
              <div key={`${dup}-${idx}`} className="flex items-center gap-8">
                <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-white/55 whitespace-nowrap">
                  {item}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/30 shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeRibbon;
