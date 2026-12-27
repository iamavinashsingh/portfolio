import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { portfolioData } from "../../data/portfolioData";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { isSlowConnection } from "../../utils/network";

const { personalInfo } = portfolioData;

/**
 * Seamless hero-name FLIP preloader.
 * Opens with "AVINASH SINGH" oversized in dead center (same Oswald display font
 * as the Navbar), then smoothly scales and glides straight into the top-left
 * navbar brand position as the black veil dissolves.
 */
const PreloaderStage = ({
  durationMs,
  skipped,
  markPreloaderDone,
  markBrandReady,
}) => {
  const backdropRef = useRef(null);
  const nameRef = useRef(null);
  const chromeRef = useRef(null);
  const barRef = useRef(null);
  const countRef = useRef(null);
  const markDoneRef = useRef(markPreloaderDone);
  const markBrandRef = useRef(markBrandReady);

  const [visible, setVisible] = useState(
    () => !skipped && !prefersReducedMotion() && durationMs > 0
  );

  useEffect(() => {
    markDoneRef.current = markPreloaderDone;
    markBrandRef.current = markBrandReady;
  }, [markPreloaderDone, markBrandReady]);

  useEffect(() => {
    if (skipped || prefersReducedMotion() || durationMs <= 0) {
      markDoneRef.current?.();
      markBrandRef.current?.();
      return;
    }

    const totalSec = Math.max(1.4, durationMs / 1000);
    const loadEnd = totalSec * 0.52;
    const morphStart = totalSec * 0.56;
    const morphDur = Math.max(0.7, totalSec - morphStart);
    const counterObj = { val: 0 };
    let cancelled = false;
    let ctx;

    const run = async () => {
      try {
        if (document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((resolve) =>
              setTimeout(resolve, isSlowConnection() ? 220 : 350)
            ),
          ]);
        }
      } catch {
        // continue gracefully if fonts API unavailable
      }

      if (cancelled || !nameRef.current || !backdropRef.current) return;

      ctx = gsap.context(() => {
        const nameEl = nameRef.current;
        const backdropEl = backdropRef.current;
        const chromeEl = chromeRef.current;
        const tl = gsap.timeline();

        tl.fromTo(
          nameEl,
          { clipPath: "inset(100% 0% 0% 0%)", y: 28, opacity: 1 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.52,
            ease: "power4.out",
          },
          0
        )
          .to(
            barRef.current,
            { scaleX: 1, duration: loadEnd, ease: "power2.inOut" },
            0.06
          )
          .to(
            counterObj,
            {
              val: 100,
              duration: loadEnd,
              ease: "power2.inOut",
              onUpdate: () => {
                if (countRef.current) {
                  countRef.current.textContent = String(
                    Math.round(counterObj.val)
                  ).padStart(2, "0");
                }
              },
            },
            0.06
          )
          .to(
            chromeEl,
            {
              opacity: 0,
              duration: 0.28,
              ease: "power2.in",
            },
            morphStart - 0.14
          )
          .add(() => {
            markDoneRef.current?.();

            const targetEl = document.querySelector("[data-nav-brand]");
            if (!targetEl || !nameEl) {
              gsap.to(backdropEl, {
                opacity: 0,
                duration: 0.45,
                ease: "power2.out",
                onComplete: () => {
                  markBrandRef.current?.();
                  setVisible(false);
                },
              });
              return;
            }

            // Reset y just before measuring exact screen coordinates
            gsap.set(nameEl, { x: 0, y: 0, scale: 1 });
            const bigRect = nameEl.getBoundingClientRect();
            const targetRect = targetEl.getBoundingClientRect();
            const bigSize = parseFloat(getComputedStyle(nameEl).fontSize) || 1;
            const targetSize =
              parseFloat(getComputedStyle(targetEl).fontSize) || 1;
            const targetScale = targetSize / bigSize;
            const dx = targetRect.left - bigRect.left;
            const dy = targetRect.top - bigRect.top;

            gsap.set(nameEl, { transformOrigin: "left top" });

            const morphTl = gsap.timeline({
              onComplete: () => {
                // Hand off seamlessly in the exact same frame
                targetEl.style.opacity = "1";
                markBrandRef.current?.();
                setVisible(false);
              },
            });

            morphTl
              .to(
                nameEl,
                {
                  x: dx,
                  y: dy,
                  scale: targetScale,
                  duration: morphDur,
                  ease: "expo.inOut",
                },
                0
              )
              .to(
                backdropEl,
                {
                  opacity: 0,
                  duration: morphDur * 0.72,
                  ease: "power2.inOut",
                },
                morphDur * 0.16
              );
          }, morphStart);
      });
    };

    run();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [durationMs, skipped]);

  if (!visible) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[9600] pointer-events-auto select-none">
      {/* Black seamless veil */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#000000]"
      />

      {/* Centered oversized name matching Navbar Oswald typography */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none px-4">
        <span
          ref={nameRef}
          className="font-display font-bold uppercase tracking-tight leading-none whitespace-nowrap text-[#f5f5f5] text-[13vw] sm:text-[10.5vw] md:text-[8.5vw] lg:text-[7.5rem] will-change-transform"
        >
          {personalInfo.name}
        </span>
      </div>

      {/* Subtle hairline progress & counter */}
      <div
        ref={chromeRef}
        className="absolute inset-0 flex flex-col justify-between p-6 md:p-10 pointer-events-none text-[#a3a3a3]"
      >
        <div className="flex items-center justify-end font-mono text-[11px] uppercase tracking-[0.22em]">
          <span>26.45°N 80.33°E</span>
        </div>

        <div className="space-y-3">
          <div className="h-px w-full bg-[#f5f5f5]/15 overflow-hidden">
            <div
              ref={barRef}
              className="h-full w-full bg-[#f5f5f5] origin-left"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em]">
            <span>Full Stack · GenAI</span>
            <span ref={countRef} className="text-[#f5f5f5] tabular-nums">
              00
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Preloader = () => {
  const { markPreloaderDone, markBrandReady, preloaderRun } =
    useTransitionContext();

  return (
    <PreloaderStage
      key={preloaderRun.runId}
      durationMs={preloaderRun.durationMs}
      skipped={preloaderRun.skipped}
      markPreloaderDone={markPreloaderDone}
      markBrandReady={markBrandReady}
    />
  );
};

export default Preloader;
