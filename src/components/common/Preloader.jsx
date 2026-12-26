import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";

const Preloader = () => {
  const { isPreloaderDone, markPreloaderDone } = useTransitionContext();
  const rootRef = useRef(null);
  const fillRef = useRef(null);
  const wordWrapRef = useRef(null);
  const counterRef = useRef(null);
  const [visible, setVisible] = useState(() => !isPreloaderDone);

  useEffect(() => {
    if (isPreloaderDone || prefersReducedMotion() || !rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const stairs = rootRef.current.querySelectorAll(".preloader-stair");
      const counter = { value: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
        },
      });

      // Phase 1: Brand fill sweep & crisp counter 00 -> 100
      tl.to(
        fillRef.current,
        {
          width: "100%",
          duration: 1.05,
          ease: "power2.inOut",
        },
        0
      )
        .to(
          counter,
          {
            value: 100,
            duration: 1.05,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = `${String(
                  Math.round(counter.value)
                ).padStart(2, "0")}%`;
              }
            },
          },
          0
        )
        // Phase 2: Lift wordmark & counter cleanly
        .to(
          [wordWrapRef.current, counterRef.current],
          {
            y: -24,
            opacity: 0,
            duration: 0.35,
            ease: "power3.in",
          },
          "+=0.1"
        )
        // Notify Hero & Navbar to begin rising right as stairs peel away
        .add(() => {
          markPreloaderDone();
        })
        // Phase 3: Video 1-inspired 5-column staggered stair peel-out
        .to(stairs, {
          yPercent: 100,
          duration: 0.65,
          stagger: { amount: 0.24, from: "start" },
          ease: "expo.inOut",
        });
    }, rootRef);

    return () => ctx.revert();
  }, [isPreloaderDone, markPreloaderDone]);

  if (!visible || isPreloaderDone) return null;

  return (
    <div
      ref={rootRef}
      id="preloader"
      aria-hidden="true"
      className="!bg-transparent pointer-events-auto"
    >
      {/* 5-Column Dark Stair Background */}
      <div className="absolute inset-0 flex h-full w-full">
        {[0, 1, 2, 3, 4].map((col) => (
          <div
            key={col}
            className="preloader-stair h-full w-1/5 bg-[#0a0a0a] border-r border-white/[0.04] last:border-r-0"
          />
        ))}
      </div>

      {/* Centered Brand Wipe */}
      <div ref={wordWrapRef} className="relative z-10 px-6">
        <div className="preloader-word uppercase">
          AVINASH...
          <span ref={fillRef} className="preloader-fill">
            AVINASH...
          </span>
        </div>
      </div>

      {/* Bottom Right Minimal Counter */}
      <span
        ref={counterRef}
        className="absolute bottom-6 right-6 md:bottom-10 md:right-10 z-10 font-mono text-xs md:text-sm tracking-widest text-white/60"
      >
        00%
      </span>
    </div>
  );
};

export default Preloader;
