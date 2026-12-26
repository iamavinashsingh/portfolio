import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "../common/Button";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { smoothScrollTo } from "../../hooks/useLenis";
import { soundEngine } from "../../utils/sound";
import { COMIC_CHAPTERS, COMIC_STORY_META } from "../../data/storyData";

gsap.registerPlugin(ScrollTrigger);

const ETCHED_BARS = [
  { w: 6, h: "78%" },
  { w: 12, h: "96%" },
  { w: 4, h: "68%" },
  { w: 18, h: "100%" },
  { w: 8, h: "84%" },
  { w: 22, h: "92%" },
  { w: 5, h: "74%" },
  { w: 14, h: "98%" },
  { w: 9, h: "82%" },
  { w: 16, h: "94%" },
  { w: 6, h: "72%" },
  { w: 11, h: "90%" },
];

const HOLD_DURATION_MS = 1050;
const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const ComicCaptionBox = ({
  text,
  tone = "light",
  className = "",
}) => {
  const isLight = tone === "light";
  return (
    <div
      className={`comic-caption max-w-[calc(100vw-2rem)] sm:max-w-[340px] px-4 py-3.5 border text-[11px] sm:text-xs font-mono uppercase tracking-[0.12em] leading-relaxed shadow-[6px_6px_0px_0px_rgba(0,0,0,0.45)] ${
        isLight
          ? "bg-[#f5f5f5] text-black border-black"
          : "bg-black text-[#f5f5f5] border-white/80"
      } ${className}`}
    >
      {text}
    </div>
  );
};

const ComicScrollExperience = () => {
  const rootRef = useRef(null);
  const holdTimerRef = useRef(null);
  const holdStartRef = useRef(0);
  const revealCardRef = useRef(null);
  const flashOverlayRef = useRef(null);

  const { isPreloaderDone, navigateWithTransition } = useTransitionContext();

  const [holdProgress, setHoldProgress] = useState(0);
  const [holdUnlocked, setHoldUnlocked] = useState(false);
  const [isHolding, setIsHolding] = useState(false);

  const ch1 = COMIC_CHAPTERS[0];
  const ch2 = COMIC_CHAPTERS[1];
  const ch3 = COMIC_CHAPTERS[2];
  const ch4 = COMIC_CHAPTERS[3];
  const ch5 = COMIC_CHAPTERS[4];
  const ch6 = COMIC_CHAPTERS[5];
  const ch7 = COMIC_CHAPTERS[6];

  const stopHoldLoop = useCallback(() => {
    if (holdTimerRef.current) {
      cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  }, []);

  const unlockGate = useCallback(() => {
    stopHoldLoop();
    setHoldProgress(1);
    setHoldUnlocked(true);
    soundEngine.playThock();
    soundEngine.playSweep();
    soundEngine.playPing(740);
  }, [stopHoldLoop]);

  const startHold = useCallback(() => {
    if (holdUnlocked) return;
    stopHoldLoop();
    setIsHolding(true);
    soundEngine.playClick();
    holdStartRef.current = performance.now() - holdProgress * HOLD_DURATION_MS;

    const tick = (now) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        unlockGate();
        return;
      }
      holdTimerRef.current = requestAnimationFrame(tick);
    };

    holdTimerRef.current = requestAnimationFrame(tick);
  }, [holdProgress, holdUnlocked, stopHoldLoop, unlockGate]);

  const releaseHold = useCallback(() => {
    if (holdUnlocked) return;
    stopHoldLoop();
    // If tapped past 18%, smooth reset back to 0 so user understands Hold affordance
    setHoldProgress((prev) => (prev > 0.85 ? 1 : 0));
  }, [holdUnlocked, stopHoldLoop]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) cancelAnimationFrame(holdTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!holdUnlocked || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (flashOverlayRef.current) {
        gsap.fromTo(
          flashOverlayRef.current,
          { opacity: 0.72 },
          { opacity: 0, duration: 0.65, ease: "power2.out" }
        );
      }
      if (revealCardRef.current) {
        gsap.fromTo(
          revealCardRef.current,
          { y: 26, scale: 0.94, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "power3.out" }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [holdUnlocked]);

  useEffect(() => {
    if (!isPreloaderDone || !rootRef.current) return;

    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      if (reduced) return;

      // Prologue hero entrance + scroll disperse
      gsap.from(".comic-hero-line", {
        y: "110%",
        duration: 1.05,
        stagger: 0.1,
        ease: "power4.out",
      });

      gsap.to(".comic-hero-top", {
        xPercent: -6,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: "#comic-prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".comic-hero-bottom", {
        xPercent: 6,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: "#comic-prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Subtle continuous breathing scale on every full-bleed comic plate + scrub parallax drift
      gsap.utils.toArray(".comic-plate-bg").forEach((img) => {
        const chapter = img.closest(".comic-chapter");
        gsap.fromTo(
          img,
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1.0,
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: chapter,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      // Santioni overlapping inset panels gliding vertically against background rate
      gsap.utils.toArray(".comic-inset-float").forEach((panel) => {
        const chapter = panel.closest(".comic-chapter");
        const speedY = Number(panel.dataset.speedY || -44);
        const driftX = Number(panel.dataset.driftX || 0);
        gsap.fromTo(
          panel,
          { y: -speedY * 0.7, x: -driftX },
          {
            y: speedY,
            x: driftX,
            ease: "none",
            scrollTrigger: {
              trigger: chapter,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.9,
            },
          }
        );
      });

      // Signature Santioni CH.02 vertical portrait sliding right across HBTU bridge plates
      const slidingPortrait = rootRef.current.querySelector(".comic-portrait-glide");
      if (slidingPortrait) {
        gsap.fromTo(
          slidingPortrait,
          { xPercent: -14, yPercent: 18 },
          {
            xPercent: 10,
            yPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: "#chapter-02",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          }
        );
      }

      // Signature Santioni CH.05 macro 21:9 Eyes Strip scrubbing smoothly down across the colonnade
      const eyesStrip = rootRef.current.querySelector(".comic-eyes-scrub");
      if (eyesStrip) {
        gsap.fromTo(
          eyesStrip,
          { yPercent: -52, scale: 0.96 },
          {
            yPercent: 48,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: "#chapter-05",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
            },
          }
        );
      }

      // Etched woodcut vertical ink bars curtain between CH.04 and CH.05
      gsap.fromTo(
        ".etched-ink-bar",
        { scaleY: 0.12 },
        {
          scaleY: 1.0,
          stagger: { amount: 0.45, from: "center" },
          ease: "none",
          scrollTrigger: {
            trigger: "#comic-ink-curtain",
            start: "top bottom",
            end: "bottom 35%",
            scrub: true,
          },
        }
      );

      // Narrative caption boxes gently glide into frame
      gsap.utils.toArray(".comic-caption").forEach((box) => {
        const chapter = box.closest(".comic-chapter") || box;
        gsap.fromTo(
          box,
          { y: 42, opacity: 0 },
          {
            y: -12,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: chapter,
              start: "top 82%",
              end: "center center",
              scrub: 0.8,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [isPreloaderDone]);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - holdProgress);

  return (
    <div
      ref={rootRef}
      className="relative w-full bg-black text-[#f5f5f5] overflow-x-clip selection:bg-white selection:text-black"
    >
      {/* ═══════════════════════════════════════════════════════════
          PROLOGUE CURTAIN — NOTTURNO MONOCHROME OPENING
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="comic-prologue"
        className="relative min-h-[92vh] sm:min-h-screen w-full flex flex-col justify-between px-4 sm:px-8 md:px-12 pt-28 pb-10 border-b border-white/15 bg-black"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#a3a3a3]">
            {COMIC_STORY_META.eyebrow}
          </span>
          <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#a3a3a3]">
            {COMIC_STORY_META.chapterCount} // GRAPHIC NOVEL
          </span>
        </div>

        <div className="my-auto py-12 flex flex-col items-center text-center select-none">
          <div className="overflow-hidden comic-hero-top">
            <h1 className="comic-hero-line font-display font-bold uppercase text-[14vw] sm:text-[12vw] lg:text-[9.5vw] leading-[0.86] tracking-[-0.03em] text-[#f5f5f5]">
              {COMIC_STORY_META.titleLines[0]}
            </h1>
          </div>

          <div className="my-4 sm:my-6 px-4 py-1.5 border border-white/40 bg-black text-[10px] sm:text-xs font-mono uppercase tracking-[0.3em] text-white/90">
            {COMIC_STORY_META.subtitle}
          </div>

          <div className="overflow-hidden comic-hero-bottom">
            <div
              aria-hidden="true"
              className="comic-hero-line font-display font-bold uppercase text-[14vw] sm:text-[12vw] lg:text-[9.5vw] leading-[0.86] tracking-[-0.03em] text-[#a3a3a3]"
            >
              {COMIC_STORY_META.titleLines[1]}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/15">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#a3a3a3] text-center sm:text-left">
            {COMIC_STORY_META.factsNotice}
          </p>
          <Button
            label="Enter Chapter 01 ↓"
            variant="filled"
            onClick={() => {
              soundEngine.playClick();
              smoothScrollTo("#chapter-01");
            }}
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 01 — STORM HORIZON (BAT + GAMEPAD + INSET)
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch1.id}
        className="comic-chapter relative min-h-[110vh] sm:min-h-[125vh] w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch1.mainPlate}
          alt={ch1.mainAlt}
          className="comic-plate-bg absolute inset-0 w-full h-full object-cover object-center opacity-90 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/80 pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-block bg-black/90 border border-white/60 px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em] text-[#f5f5f5]">
            CH.{ch1.index} — {ch1.label}
          </span>
        </div>

        {/* Floating Santioni inset comic panel + rectangular captions */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 py-12">
          <div
            data-speed-y="-55"
            data-drift-x="10"
            className="comic-inset-float w-[60vw] sm:w-[42vw] md:w-[23vw] max-w-[300px] border-2 border-[#f5f5f5] bg-black p-1 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.9)]"
          >
            <div className={`w-full ${ch1.inset.aspect} overflow-hidden`}>
              <img
                src={ch1.inset.src}
                alt={ch1.inset.alt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-black text-[#f5f5f5] px-2.5 py-1.5 text-[9px] font-mono uppercase tracking-[0.2em] border-t border-white/40 flex justify-between">
              <span>{ch1.inset.badge}</span>
              <span>FIG 1.1</span>
            </div>
          </div>

          <div className="flex flex-col gap-5 items-end self-end md:self-auto">
            <ComicCaptionBox text={ch1.captions[0].text} tone="light" />
            <ComicCaptionBox
              text={ch1.captions[1].text}
              tone="dark"
              className="md:-translate-x-8"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 02 — MONUMENTAL STEPS + GLIDING SIDE PROFILE
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch2.id}
        className="comic-chapter relative min-h-[115vh] sm:min-h-[135vh] w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch2.mainPlate}
          alt={ch2.mainAlt}
          className="comic-plate-bg absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/70 pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-block bg-[#f5f5f5] text-black border border-black px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em]">
            CH.{ch2.index} — {ch2.label}
          </span>
        </div>

        {/* Center/Left vertical portrait cutout sliding across perspective */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-8 py-10">
          <div className="md:col-span-5 flex justify-start">
            <div className="comic-portrait-glide w-[58vw] sm:w-[40vw] md:w-[22vw] max-w-[290px] border-2 border-[#f5f5f5] bg-[#f5f5f5] p-1 shadow-[14px_14px_0px_0px_rgba(0,0,0,0.95)]">
              <div className="aspect-[3/4] w-full overflow-hidden border border-black">
                <img
                  src={ch2.portraitCutout.src}
                  alt={ch2.portraitCutout.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-black text-[#f5f5f5] px-2.5 py-1.5 text-[9px] font-mono uppercase tracking-[0.2em] flex justify-between">
                <span>{ch2.portraitCutout.badge}</span>
                <span>KANPUR</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col items-end justify-between gap-6">
            <ComicCaptionBox text={ch2.captions[0].text} tone="light" />
            <div
              data-speed-y="-60"
              data-drift-x="-10"
              className="comic-inset-float w-[54vw] sm:w-[36vw] md:w-[20vw] max-w-[260px] border-2 border-white bg-black p-1 self-start md:self-end"
            >
              <div className={`w-full ${ch2.inset.aspect} overflow-hidden`}>
                <img
                  src={ch2.inset.src}
                  alt={ch2.inset.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 py-1 text-[9px] font-mono uppercase tracking-[0.18em] text-[#a3a3a3]">
                {ch2.inset.badge}
              </div>
            </div>
            <ComicCaptionBox text={ch2.captions[1].text} tone="dark" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 03 — HOSTEL GRIND (INTEL CORE 2 DUO + UNSTOP #1)
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch3.id}
        className="comic-chapter relative min-h-[110vh] sm:min-h-[125vh] w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch3.mainPlate}
          alt={ch3.mainAlt}
          className="comic-plate-bg absolute inset-0 w-full h-full object-cover object-center opacity-88 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-transparent to-black/75 pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <span className="inline-block bg-black/95 border border-white/75 px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em] text-[#f5f5f5]">
            CH.{ch3.index} — {ch3.label}
          </span>
          <div className="flex flex-wrap gap-2">
            {ch3.specs.map((spec) => (
              <span
                key={spec}
                className="bg-[#f5f5f5] text-black px-2.5 py-1 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.18em] border border-black"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8 pt-24 pb-8">
          <ComicCaptionBox text={ch3.captions[0].text} tone="light" />

          <div
            data-speed-y="-50"
            className="comic-inset-float w-[66vw] sm:w-[46vw] md:w-[25vw] max-w-[330px] border-2 border-[#f5f5f5] bg-black p-1 self-end shadow-[12px_12px_0px_0px_rgba(0,0,0,0.95)]"
          >
            <div className={`w-full ${ch3.inset.aspect} overflow-hidden`}>
              <img
                src={ch3.inset.src}
                alt={ch3.inset.alt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-2.5 py-1.5 text-[9px] font-mono uppercase tracking-[0.2em] text-[#f5f5f5] border-t border-white/30">
              {ch3.inset.badge}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 04 — INTERACTIVE [ HOLD ] UPGRADE GATE
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch4.id}
        className="comic-chapter relative min-h-[105vh] sm:min-h-[115vh] w-full overflow-hidden bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch4.mainPlate}
          alt={ch4.mainAlt}
          className={`comic-plate-bg absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 pointer-events-none select-none ${
            holdUnlocked ? "opacity-95 contrast-125 scale-[1.02]" : "opacity-80"
          }`}
        />
        <div
          className={`absolute inset-0 transition-colors duration-500 pointer-events-none ${
            holdUnlocked ? "bg-black/35" : "bg-black/55"
          }`}
        />
        <div
          ref={flashOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#f5f5f5] opacity-0 pointer-events-none z-20"
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-block bg-black border border-white/75 px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em] text-[#f5f5f5]">
            CH.{ch4.index} — {ch4.label}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#a3a3a3]">
            {holdUnlocked ? "STATE // UPGRADED RIG UNLOCKED" : "INTERACTION // HOLD ORB"}
          </span>
        </div>

        {/* Center/Left Hold Trigger mirroring Santioni 00:25-00:27 */}
        <div className="relative z-10 w-full max-w-5xl mx-auto my-auto flex flex-col items-start md:items-center justify-center gap-8 py-12">
          {!holdUnlocked ? (
            <div className="flex flex-col items-center gap-6 text-center mx-auto">
              <button
                type="button"
                onMouseDown={startHold}
                onMouseUp={releaseHold}
                onMouseLeave={releaseHold}
                onTouchStart={startHold}
                onTouchEnd={releaseHold}
                onTouchCancel={releaseHold}
                onKeyDown={(e) => {
                  if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                    e.preventDefault();
                    startHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === " " || e.key === "Enter") releaseHold();
                }}
                aria-label="Press and hold to ignite Blink Tech upgrade chapter"
                className={`group relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center bg-black/75 border border-white/40 backdrop-blur-sm transition-transform duration-300 select-none touch-none ${
                  isHolding ? "scale-95 border-white" : "hover:scale-105"
                }`}
              >
                <svg
                  className="absolute inset-0 w-full h-full -rotate-90"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>

                <div className="flex flex-col items-center gap-1">
                  <span className="font-display font-bold text-lg sm:text-xl tracking-[0.18em] text-[#f5f5f5]">
                    {isHolding ? `${Math.round(holdProgress * 100)}%` : "HOLD"}
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#a3a3a3]">
                    {isHolding ? "CHARGING" : "PRESS & HOLD"}
                  </span>
                </div>
              </button>

              <ComicCaptionBox
                text={ch4.captionsBefore}
                tone="dark"
                className="text-center"
              />

              <button
                type="button"
                onClick={unlockGate}
                className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/60 hover:text-white underline underline-offset-4 transition-colors"
              >
                OR CLICK TO REVEAL INSTANTLY ↗
              </button>
            </div>
          ) : (
            <div
              ref={revealCardRef}
              className="w-full max-w-xl mx-auto border-2 border-white bg-black/95 p-6 sm:p-8 shadow-[14px_14px_0px_0px_rgba(255,255,255,0.18)] text-left"
            >
              <div className="flex items-center justify-between border-b border-white/25 pb-3 mb-4">
                <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em] text-[#f5f5f5]">
                  {ch4.holdCompleteTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick(920);
                    setHoldUnlocked(false);
                    setHoldProgress(0);
                  }}
                  className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#a3a3a3] hover:text-white"
                >
                  RESET ↺
                </button>
              </div>
              <p className="text-sm sm:text-base font-sans text-[#f5f5f5] leading-relaxed mb-5">
                {ch4.holdCompleteBody}
              </p>
              <div className="flex flex-wrap gap-2">
                {["BLINK TECH", "WORKSTATION UPGRADE", "GEMINI & LANGCHAIN", "RAG PIPELINES"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="bg-[#f5f5f5] text-black px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.18em]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          WOODCUT VERTICAL ETCHED INK CURTAIN (SANTIONI 00:30-00:32)
      ═══════════════════════════════════════════════════════════ */}
      <div
        id="comic-ink-curtain"
        aria-hidden="true"
        className="relative h-36 sm:h-48 w-full bg-[#f5f5f5] overflow-hidden flex items-start justify-between px-4 sm:px-10 border-y border-black"
      >
        {ETCHED_BARS.map((bar, idx) => (
          <span
            key={idx}
            className="etched-ink-bar origin-top bg-black block"
            style={{ width: `${bar.w}px`, height: bar.h }}
          />
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 05 — SEALED COLONNADE DOORS + SLIDING 21:9 EYES STRIP
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch5.id}
        className="comic-chapter relative min-h-[120vh] sm:min-h-[145vh] w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch5.mainPlate}
          alt={ch5.mainAlt}
          className="comic-plate-bg absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80 pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-block bg-[#f5f5f5] text-black border border-black px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em]">
            CH.{ch5.index} — {ch5.label}
          </span>
        </div>

        {/* Iconic wide 21:9 sliding Eye Strip passing smoothly across the colonnade */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col items-center gap-10 py-10">
          <div className="comic-eyes-scrub w-[92vw] sm:w-[78vw] md:w-[58vw] max-w-[820px] border-2 border-[#f5f5f5] bg-[#f5f5f5] p-1 shadow-[0_24px_60px_rgba(0,0,0,0.9)]">
            <img
              src={ch5.eyesStrip.src}
              alt={ch5.eyesStrip.alt}
              className="w-full h-auto block border border-black"
            />
          </div>

          <div className="w-full flex flex-col md:flex-row justify-between gap-6 items-start md:items-end pt-6">
            <ComicCaptionBox text={ch5.captions[0].text} tone="light" />
            <ComicCaptionBox text={ch5.captions[1].text} tone="dark" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 06 — INVERTED PAPER BAND: GRUNER PLANT AUTOMATION
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch6.id}
        className="comic-chapter relative min-h-[115vh] sm:min-h-[130vh] w-full overflow-hidden border-b border-black bg-[#f5f5f5] text-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-black/25 pb-4">
          <span className="inline-block bg-black text-[#f5f5f5] px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em]">
            CH.{ch6.index} — {ch6.label}
          </span>
          <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.22em] text-black/70">
            JUN 01, 2026 — PRESENT // 7 MONTHS ONSITE
          </span>
        </div>

        {/* Framed full-bleed woodcut plate on crisp paper ground + floating dual monitors inset */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto py-8 flex flex-col gap-6">
          <div className="relative w-full aspect-[16/9] border-2 border-black overflow-hidden bg-black">
            <img
              src={ch6.mainPlate}
              alt={ch6.mainAlt}
              className="comic-plate-bg w-full h-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 -mt-4 sm:-mt-10 md:-mt-14 px-2 sm:px-6 relative z-20">
            <ComicCaptionBox
              text={ch6.captions[0].text}
              tone="dark"
              className="border-2 border-black"
            />

            <div
              data-speed-y="-36"
              className="comic-inset-float w-[66vw] sm:w-[44vw] md:w-[24vw] max-w-[320px] border-2 border-black bg-[#f5f5f5] p-1 self-end shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className={`w-full ${ch6.inset.aspect} overflow-hidden border border-black`}>
                <img
                  src={ch6.inset.src}
                  alt={ch6.inset.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-black text-[#f5f5f5] px-2.5 py-1 text-[9px] font-mono uppercase tracking-[0.18em]">
                {ch6.inset.badge}
              </div>
            </div>
          </div>

          {/* Gruner impact ledger */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-2 border-black bg-[#f5f5f5] mt-2">
            {ch6.metrics.map((m, idx) => (
              <div
                key={m.label}
                className={`p-4 flex flex-col gap-1 ${
                  idx < 3 ? "border-b lg:border-b-0 lg:border-r border-black/25" : ""
                } ${idx % 2 === 0 ? "border-r sm:border-r lg:border-r border-black/25" : ""}`}
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/60">
                  {m.label}
                </span>
                <span className="font-display font-bold text-lg sm:text-xl uppercase tracking-tight text-black">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 07 — STORM VORTEX + CLOSING MANIFESTO (SANTIONI 00:48-00:54)
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch7.id}
        className="comic-chapter relative min-h-[115vh] w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-12 sm:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch7.mainPlate}
          alt={ch7.mainAlt}
          className="comic-plate-bg absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-block bg-[#f5f5f5] text-black border border-black px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.24em]">
            CH.{ch7.index} — {ch7.label}
          </span>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto mt-auto pt-36 pb-8 flex flex-col items-start md:items-end">
          <ComicCaptionBox text={ch7.captions[0].text} tone="light" />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FINALE CURTAIN — REAL PORTRAIT + MONUMENTAL OPEN TO WORK CTA
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative w-full py-24 sm:py-32 px-4 sm:px-8 md:px-14 bg-black text-[#f5f5f5] flex flex-col items-center text-center border-b border-white/15">
        <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#a3a3a3] mb-8">
          {ch7.finale.eyebrow}
        </span>

        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#f5f5f5] mb-8 grayscale contrast-125 shadow-[0_0_40px_rgba(255,255,255,0.12)]">
          <img
            src={ch7.portrait}
            alt="Avinash Singh monochrome portrait"
            className="w-full h-full object-cover"
          />
        </div>

        <h2 className="font-display font-bold uppercase text-[11vw] sm:text-[9vw] md:text-[7vw] leading-[0.88] tracking-[-0.03em] text-[#f5f5f5]">
          {ch7.finale.headlineTop}
        </h2>
        <div className="font-display font-bold uppercase text-[7.5vw] sm:text-[5.5vw] md:text-[4vw] leading-[0.95] tracking-[-0.02em] text-[#a3a3a3] mt-3">
          {ch7.finale.headlineBottom}
        </div>

        <p className="max-w-xl mt-8 text-sm sm:text-base font-sans text-[#a3a3a3] leading-relaxed">
          {ch7.finale.subcopy}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button
            label="Explore Projects ↗"
            variant="filled"
            onClick={() => {
              soundEngine.playClick();
              navigateWithTransition("/projects");
            }}
          />
          <Button
            label="Open Contact Space ↗"
            variant="outline"
            onClick={() => {
              soundEngine.playClick();
              navigateWithTransition("/contact");
            }}
          />
        </div>
      </section>
    </div>
  );
};

export default ComicScrollExperience;
