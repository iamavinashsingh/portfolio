import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";

/**
 * Crisp archival monograph cover reveal (replaces flying rocket motif).
 * Runs quickly once per fresh browser session; skipped on reloads unless replayed via Command Search.
 */
const PreloaderStage = ({ durationMs, skipped, markPreloaderDone }) => {
  const rootRef = useRef(null);
  const barRef = useRef(null);
  const countRef = useRef(null);
  const markDoneRef = useRef(markPreloaderDone);

  const [visible, setVisible] = useState(
    () => !skipped && !prefersReducedMotion() && durationMs > 0
  );

  useEffect(() => {
    markDoneRef.current = markPreloaderDone;
  }, [markPreloaderDone]);

  useEffect(() => {
    if (skipped || prefersReducedMotion() || durationMs <= 0) {
      markDoneRef.current?.();
      return;
    }

    try {
      sessionStorage.setItem("as_preloader_seen", "1");
    } catch {
      // ignore restricted storage contexts
    }

    const totalSec = Math.max(0.75, durationMs / 1000);
    const counterObj = { val: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
        },
      });

      tl.fromTo(
        ".plate-intro-line",
        { yPercent: 108 },
        { yPercent: 0, duration: 0.48, stagger: 0.06, ease: "power4.out" },
        0
      )
        .to(
          barRef.current,
          { scaleX: 1, duration: totalSec * 0.62, ease: "power2.inOut" },
          0.08
        )
        .to(
          counterObj,
          {
            val: 100,
            duration: totalSec * 0.62,
            ease: "power2.inOut",
            onUpdate: () => {
              if (countRef.current) {
                countRef.current.textContent = String(
                  Math.round(counterObj.val)
                ).padStart(2, "0");
              }
            },
          },
          0.08
        )
        .add(() => {
          markDoneRef.current?.();
        }, totalSec * 0.65)
        .to(
          rootRef.current,
          {
            yPercent: -100,
            duration: 0.56,
            ease: "expo.inOut",
          },
          totalSec * 0.68
        );
    }, rootRef);

    return () => ctx.revert();
  }, [durationMs, skipped]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      id="preloader"
      aria-hidden="true"
      className="flex flex-col justify-between p-6 md:p-10 bg-[#050505] text-[#f5f5f5] select-none"
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-[#a3a3a3]">
        <span>Avinash Singh // Monograph</span>
        <span>26.45°N 80.33°E</span>
      </div>

      <div className="my-auto flex flex-col items-start">
        <div className="overflow-hidden">
          <div className="plate-intro-line font-display text-[13vw] sm:text-[9vw] md:text-[7vw] font-bold uppercase leading-[0.88] tracking-tighter text-[#f5f5f5]">
            Avinash Singh
          </div>
        </div>
        <div className="overflow-hidden mt-3">
          <div className="plate-intro-line font-mono text-xs uppercase tracking-[0.22em] text-[#a3a3a3]">
            Full Stack Developer · GenAI Builder
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-px w-full bg-[#f5f5f5]/15 overflow-hidden">
          <div
            ref={barRef}
            className="h-full w-full bg-[#f5f5f5] origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-[#a3a3a3]">
          <span>Plate Loading</span>
          <span ref={countRef} className="text-[#f5f5f5] tabular-nums">
            00
          </span>
        </div>
      </div>
    </div>
  );
};

const Preloader = () => {
  const { markPreloaderDone, preloaderRun } = useTransitionContext();

  return (
    <PreloaderStage
      key={preloaderRun.runId}
      durationMs={preloaderRun.durationMs}
      skipped={preloaderRun.skipped}
      markPreloaderDone={markPreloaderDone}
    />
  );
};

export default Preloader;
