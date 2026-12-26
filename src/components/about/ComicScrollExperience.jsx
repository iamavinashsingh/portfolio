import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "../common/Button";
import Icon from "../ui/Icon";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { smoothScrollTo } from "../../hooks/useLenis";
import { soundEngine } from "../../utils/sound";
import { COMIC_CHAPTERS, COMIC_STORY_META } from "../../data/storyData";

gsap.registerPlugin(ScrollTrigger);

const ETCHED_BARS = [
  { w: 6, h: "82%" },
  { w: 14, h: "96%" },
  { w: 5, h: "64%" },
  { w: 20, h: "100%" },
  { w: 8, h: "86%" },
  { w: 24, h: "94%" },
  { w: 6, h: "72%" },
  { w: 16, h: "100%" },
  { w: 10, h: "80%" },
  { w: 18, h: "92%" },
  { w: 5, h: "70%" },
  { w: 22, h: "98%" },
  { w: 7, h: "84%" },
  { w: 15, h: "90%" },
  { w: 6, h: "76%" },
  { w: 12, h: "95%" },
];

const HOLD_DURATION_MS = 950;
const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const ComicBox = ({ text, tone = "light", className = "" }) => {
  const isLight = tone === "light";
  return (
    <div
      className={`max-w-[calc(100vw-2rem)] sm:max-w-[350px] px-4 py-3.5 border-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.11em] leading-relaxed ${
        isLight
          ? "bg-[#f5f5f5] text-black border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,0.88)]"
          : "bg-black text-[#f5f5f5] border-white shadow-[8px_8px_0px_0px_rgba(0,0,0,0.85)]"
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
  const lastChargeTickRef = useRef(0);

  const { isPreloaderDone, navigateWithTransition } = useTransitionContext();

  const [holdProgress, setHoldProgress] = useState(0);
  const [holdUnlocked, setHoldUnlocked] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [reduced] = useState(() => prefersReducedMotion());

  const [ch1, ch2, ch3, ch4, ch5, ch6, ch7] = COMIC_CHAPTERS;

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
    soundEngine.playPing(780);
  }, [stopHoldLoop]);

  const startHold = useCallback(() => {
    if (holdUnlocked) return;
    stopHoldLoop();
    setIsHolding(true);
    soundEngine.playClick();
    holdStartRef.current = performance.now() - holdProgress * HOLD_DURATION_MS;
    lastChargeTickRef.current = 0;

    const tick = (now) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);

      if (now - lastChargeTickRef.current > 110) {
        lastChargeTickRef.current = now;
        soundEngine.playTick(520 + pct * 780);
      }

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
    setHoldProgress((prev) => (prev > 0.85 ? 1 : 0));
  }, [holdUnlocked, stopHoldLoop]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) cancelAnimationFrame(holdTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!holdUnlocked || reduced) return;
    const ctx = gsap.context(() => {
      if (flashOverlayRef.current) {
        gsap.fromTo(
          flashOverlayRef.current,
          { opacity: 0.82 },
          { opacity: 0, duration: 0.65, ease: "power2.out" }
        );
      }
      if (revealCardRef.current) {
        gsap.fromTo(
          revealCardRef.current,
          { y: 24, scale: 0.94, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" }
        );
      }
    }, rootRef);
    return () => ctx.revert();
  }, [holdUnlocked, reduced]);

  useEffect(() => {
    if (!isPreloaderDone || !rootRef.current || reduced) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Prologue entrance (pre-hidden in CSS so zero flash)
      gsap.to(".sant-hero-line", {
        y: "0%",
        duration: 1.0,
        stagger: 0.1,
        ease: "power4.out",
        clearProps: "transform",
      });

      gsap.to(".sant-hero-top", {
        xPercent: -8,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: "#comic-prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".sant-hero-bottom", {
        xPercent: 8,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: "#comic-prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Vertical etched woodcut ink curtain
      gsap.fromTo(
        ".etched-ink-bar",
        { scaleY: 0.08 },
        {
          scaleY: 1.0,
          stagger: { amount: 0.5, from: "edges" },
          ease: "none",
          scrollTrigger: {
            trigger: "#comic-ink-curtain",
            start: "top 95%",
            end: "bottom 35%",
            scrub: true,
          },
        }
      );

      // DESKTOP: True scroll-pinned Santioni theater sequences
      mm.add("(min-width: 768px)", () => {
        // CH.01 Storm Horizon — Pinned plate push-in + bat inset + staggered captions
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-01",
              start: "top top",
              end: "+=115%",
              pin: true,
              scrub: 0.75,
            },
          })
          .fromTo(".ch1-bg", { scale: 1.14 }, { scale: 1.0, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch1-inset",
            { yPercent: 60, opacity: 0, rotate: -2 },
            { yPercent: 0, opacity: 1, rotate: 0, ease: "power2.out", duration: 0.45 },
            0.05
          )
          .fromTo(
            ".ch1-cap-1",
            { xPercent: 30, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.35 },
            0.22
          )
          .fromTo(
            ".ch1-cap-2",
            { yPercent: 45, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.35 },
            0.52
          );

        // CH.02 Monumental Steps — Sliding vertical portrait cutout across archway
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-02",
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: 0.8,
            },
          })
          .fromTo(".ch2-bg", { scale: 1.02 }, { scale: 1.14, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch2-portrait",
            { xPercent: -55, yPercent: 18, opacity: 0.2 },
            { xPercent: 18, yPercent: -6, opacity: 1, ease: "none", duration: 0.72 },
            0
          )
          .fromTo(
            ".ch2-cap-1",
            { xPercent: 26, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.32 },
            0.2
          )
          .fromTo(
            ".ch2-inset",
            { yPercent: 65, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.38 },
            0.42
          )
          .fromTo(
            ".ch2-cap-2",
            { yPercent: 35, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.3 },
            0.66
          );

        // CH.03 Core 2 Duo — Nocturnal push toward smoking vent + keyboard inset
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-03",
              start: "top top",
              end: "+=110%",
              pin: true,
              scrub: 0.75,
            },
          })
          .fromTo(".ch3-bg", { scale: 1.0 }, { scale: 1.12, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch3-cap",
            { xPercent: -25, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.38 },
            0.12
          )
          .fromTo(
            ".ch3-inset",
            { yPercent: 55, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.42 },
            0.38
          );

        // CH.05 Colonnade — Iconic sliding 21:9 Eyes Strip descending straight across columns
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-05",
              start: "top top",
              end: "+=135%",
              pin: true,
              scrub: 0.8,
            },
          })
          .fromTo(".ch5-bg", { scale: 1.0 }, { scale: 1.16, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch5-eyes",
            { yPercent: -145, scale: 0.92, opacity: 0.4 },
            { yPercent: -6, scale: 1.02, opacity: 1, ease: "power2.out", duration: 0.6 },
            0.05
          )
          .fromTo(
            ".ch5-cap-1",
            { xPercent: -26, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.32 },
            0.42
          )
          .fromTo(
            ".ch5-cap-2",
            { xPercent: 26, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.32 },
            0.66
          );

        // CH.06 Gruner Stark #f5f5f5 Paper Act — Industrial zoom + monitors inset + telemetry
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-06",
              start: "top top",
              end: "+=105%",
              pin: true,
              scrub: 0.75,
            },
          })
          .fromTo(".ch6-bg", { scale: 1.08 }, { scale: 1.0, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch6-inset",
            { yPercent: 48, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.42 },
            0.18
          )
          .fromTo(
            ".ch6-cap",
            { xPercent: -22, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: "power2.out", duration: 0.38 },
            0.34
          );

        // CH.07 Storm Vortex — Dynamic pull-through into finale curtain
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#chapter-07",
              start: "top top",
              end: "+=90%",
              pin: true,
              scrub: 0.75,
            },
          })
          .fromTo(".ch7-bg", { scale: 1.0 }, { scale: 1.18, ease: "none", duration: 1 }, 0)
          .fromTo(
            ".ch7-cap",
            { yPercent: 40, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.45 },
            0.25
          );
      });

      // MOBILE: Smooth un-pinned vertical parallax (zero touch-scroll locking)
      mm.add("(max-width: 767px)", () => {
        gsap.utils.toArray(".mob-parallax").forEach((el) => {
          const band = el.closest(".comic-chapter");
          gsap.fromTo(
            el,
            { y: 28, opacity: 0.85 },
            {
              y: -18,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top 85%",
                end: "bottom 20%",
                scrub: true,
              },
            }
          );
        });
      });
    }, rootRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [isPreloaderDone, reduced]);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - holdProgress);
  const initialLineStyle = reduced ? undefined : { transform: "translateY(110%)" };

  return (
    <div
      ref={rootRef}
      className="relative w-full bg-black text-[#f5f5f5] overflow-x-clip selection:bg-white selection:text-black"
    >
      {/* ═══════════════════════════════════════════════════════════
          PROLOGUE CURTAIN
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="comic-prologue"
        className="relative min-h-[92svh] sm:min-h-screen w-full flex flex-col justify-between px-4 sm:px-8 md:px-12 pt-28 pb-10 border-b border-white/15 bg-black overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-white/65">
            {COMIC_STORY_META.eyebrow}
          </span>
          <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-white/65">
            {COMIC_STORY_META.chapterCount} // GRAPHIC NOVEL
          </span>
        </div>

        <div className="my-auto py-12 flex flex-col items-center text-center select-none">
          <div className="overflow-hidden sant-hero-top">
            <h1
              style={initialLineStyle}
              className="sant-hero-line font-display font-bold uppercase text-[14vw] sm:text-[12vw] lg:text-[9.5vw] leading-[0.86] tracking-[-0.03em] text-[#f5f5f5] will-change-transform"
            >
              {COMIC_STORY_META.titleLines[0]}
            </h1>
          </div>

          <div className="my-4 sm:my-6 px-4 py-1.5 border border-white/35 bg-black text-[11px] font-mono uppercase tracking-[0.26em] text-white/90">
            {COMIC_STORY_META.subtitle}
          </div>

          <div className="overflow-hidden sant-hero-bottom">
            <div
              aria-hidden="true"
              style={initialLineStyle}
              className="sant-hero-line font-display font-bold uppercase text-[14vw] sm:text-[12vw] lg:text-[9.5vw] leading-[0.86] tracking-[-0.03em] text-[#a3a3a3] will-change-transform"
            >
              {COMIC_STORY_META.titleLines[1]}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/15">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-white/65 text-center sm:text-left">
            Scroll slowly to play every chapter
          </p>
          <Button
            label="Enter Chapter 01 ↓"
            variant="filled"
            onClick={() => smoothScrollTo("#chapter-01")}
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 01 — STORM HORIZON (FULL-BLEED PINNED)
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch1.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch1.mainPlate}
          alt={ch1.mainAlt}
          width={1280}
          height={720}
          decoding="async"
          className="ch1-bg absolute inset-0 w-full h-full object-cover object-center opacity-92 pointer-events-none select-none will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/75 pointer-events-none" />

        <div className="relative z-10">
          <h2 className="inline-block bg-black border border-white/70 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f5f5f5]">
            CH.{ch1.index} — {ch1.label}
          </h2>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 py-8">
          <div className="ch1-inset mob-parallax w-[64vw] sm:w-[44vw] md:w-[23vw] max-w-[300px] border-2 border-[#f5f5f5] bg-black p-1 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.92)] will-change-transform">
            <div className={`w-full ${ch1.inset.aspect} overflow-hidden`}>
              <img
                src={ch1.inset.src}
                alt={ch1.inset.alt}
                width={560}
                height={420}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-black text-[#f5f5f5] px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] border-t border-white/30 flex justify-between">
              <span>{ch1.inset.badge}</span>
              <span className="text-white/65">1.1</span>
            </div>
          </div>

          <div className="flex flex-col gap-5 items-end self-end md:self-auto">
            <ComicBox text={ch1.captions[0].text} tone="light" className="ch1-cap-1 mob-parallax" />
            <ComicBox text={ch1.captions[1].text} tone="dark" className="ch1-cap-2 mob-parallax md:-translate-x-10" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 02 — MONUMENTAL STEPS + GLIDING SIDE PROFILE
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch2.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch2.mainPlate}
          alt={ch2.mainAlt}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="ch2-bg absolute inset-0 w-full h-full object-cover object-center opacity-88 pointer-events-none select-none will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/65 pointer-events-none" />

        <div className="relative z-10">
          <h2 className="inline-block bg-[#f5f5f5] text-black border-2 border-black px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em]">
            CH.{ch2.index} — {ch2.label}
          </h2>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-8 py-6">
          <div className="md:col-span-5 flex justify-start">
            <div className="ch2-portrait mob-parallax w-[60vw] sm:w-[40vw] md:w-[22vw] max-w-[290px] border-2 border-[#f5f5f5] bg-[#f5f5f5] p-1 shadow-[14px_14px_0px_0px_rgba(0,0,0,0.95)] will-change-transform">
              <div className="aspect-[3/4] w-full overflow-hidden border border-black">
                <img
                  src={ch2.portraitCutout.src}
                  alt={ch2.portraitCutout.alt}
                  width={760}
                  height={1013}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-black text-[#f5f5f5] px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] flex justify-between">
                <span>{ch2.portraitCutout.badge}</span>
                <span className="text-white/65">HBTU</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col items-end justify-between gap-6">
            <ComicBox text={ch2.captions[0].text} tone="light" className="ch2-cap-1 mob-parallax" />
            <div className="ch2-inset mob-parallax w-[58vw] sm:w-[38vw] md:w-[20vw] max-w-[260px] border-2 border-white bg-black p-1 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.9)] self-start md:self-end will-change-transform">
              <div className={`w-full ${ch2.inset.aspect} overflow-hidden`}>
                <img
                  src={ch2.inset.src}
                  alt={ch2.inset.alt}
                  width={560}
                  height={420}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-white/80">
                {ch2.inset.badge}
              </div>
            </div>
            <ComicBox text={ch2.captions[1].text} tone="dark" className="ch2-cap-2 mob-parallax" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 03 — HOSTEL GRIND (INTEL CORE 2 DUO + UNSTOP #1)
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch3.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch3.mainPlate}
          alt={ch3.mainAlt}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="ch3-bg absolute inset-0 w-full h-full object-cover object-center opacity-90 pointer-events-none select-none will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-transparent to-black/75 pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <h2 className="inline-block bg-black border border-white/80 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f5f5f5]">
            CH.{ch3.index} — {ch3.label}
          </h2>
          <div className="flex flex-wrap gap-2">
            {ch3.specs.map((spec) => (
              <span
                key={spec}
                className="bg-[#f5f5f5] text-black px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em] border border-black"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto mt-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8 pb-4">
          <ComicBox text={ch3.captions[0].text} tone="light" className="ch3-cap mob-parallax" />

          <div className="ch3-inset mob-parallax w-[68vw] sm:w-[46vw] md:w-[26vw] max-w-[340px] border-2 border-[#f5f5f5] bg-black p-1 self-end shadow-[12px_12px_0px_0px_rgba(0,0,0,0.95)] will-change-transform">
            <div className={`w-full ${ch3.inset.aspect} overflow-hidden`}>
              <img
                src={ch3.inset.src}
                alt={ch3.inset.alt}
                width={560}
                height={350}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5f5f5] border-t border-white/30">
              {ch3.inset.badge}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 04 — INTERACTIVE [ HOLD ] ORB OVER THE HAND SPARK
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch4.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch4.mainPlate}
          alt={ch4.mainAlt}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 pointer-events-none select-none ${
            holdUnlocked ? "opacity-95 contrast-125 scale-[1.03]" : "opacity-88"
          }`}
        />
        <div
          className={`absolute inset-0 transition-colors duration-500 pointer-events-none ${
            holdUnlocked ? "bg-black/35" : "bg-black/40"
          }`}
        />
        <div
          ref={flashOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#f5f5f5] opacity-0 pointer-events-none z-30"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <h2 className="inline-block bg-black border border-white/80 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f5f5f5]">
            CH.{ch4.index} — {ch4.label}
          </h2>
          <span className="bg-black/80 px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-white/80 border border-white/25">
            {holdUnlocked ? "UPGRADED RIG UNLOCKED" : "HOLD THE GLOWING ORB"}
          </span>
        </div>

        {/* Orb Hold Trigger positioned cleanly over the glowing white spark on desktop */}
        {!holdUnlocked ? (
          <>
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
              aria-label="Press and hold orb to ignite Blink Tech upgrade"
              className={`relative z-20 mx-auto my-12 md:my-0 md:absolute md:left-[55%] md:top-[39%] md:-translate-x-1/2 md:-translate-y-1/2 w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center bg-black/55 border border-white/45 transition-transform duration-300 select-none touch-none ${
                isHolding ? "scale-95 border-white shadow-[0_0_50px_rgba(255,255,255,0.45)]" : "hover:scale-105"
              }`}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="flex flex-col items-center gap-0.5">
                <span className="font-display font-bold text-xl tracking-[0.16em] text-white">
                  {isHolding ? `${Math.round(holdProgress * 100)}%` : "HOLD"}
                </span>
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-white/80">
                  {isHolding ? "CHARGING" : "ORB"}
                </span>
              </div>
            </button>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <ComicBox text={ch4.captionsBefore} tone="dark" />
              <button
                type="button"
                onClick={unlockGate}
                className="self-start sm:self-auto bg-black/85 border border-white/40 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/85 hover:bg-white hover:text-black transition-colors"
              >
                Click to reveal instantly ↗
              </button>
            </div>
          </>
        ) : (
          <div className="relative z-20 my-auto w-full max-w-xl border-2 border-white bg-black/95 p-6 sm:p-8 shadow-[14px_14px_0px_0px_rgba(255,255,255,0.18)]" ref={revealCardRef}>
            <div className="flex items-center justify-between border-b border-white/25 pb-3 mb-4 gap-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#f5f5f5]">
                {ch4.holdCompleteTitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  setHoldUnlocked(false);
                  setHoldProgress(0);
                }}
                className="text-[11px] font-mono uppercase tracking-[0.18em] text-white/75 hover:text-white shrink-0"
              >
                RESET ↺
              </button>
            </div>
            <p className="text-sm sm:text-base font-sans text-[#f5f5f5] leading-relaxed mb-5">
              {ch4.holdCompleteBody}
            </p>
            <div className="flex flex-wrap gap-2">
              {["BLINK TECH", "WORKSTATION UPGRADE", "GEMINI & LANGCHAIN", "RAG PIPELINES"].map((tag) => (
                <span key={tag} className="bg-[#f5f5f5] text-black px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════
          WOODCUT VERTICAL ETCHED INK CURTAIN (SANTIONI 00:30–00:32)
      ═══════════════════════════════════════════════════════════ */}
      <div
        id="comic-ink-curtain"
        aria-hidden="true"
        className="relative h-36 sm:h-48 w-full bg-[#f5f5f5] overflow-hidden flex items-start justify-between px-3 sm:px-8 border-y border-black"
      >
        {ETCHED_BARS.map((bar, idx) => (
          <span
            key={idx}
            className="etched-ink-bar origin-top bg-black block will-change-transform"
            style={{ width: `${bar.w}px`, height: bar.h }}
          />
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 05 — SEALED COLONNADE + SLIDING 21:9 EYES STRIP
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch5.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch5.mainPlate}
          alt={ch5.mainAlt}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="ch5-bg absolute inset-0 w-full h-full object-cover object-center opacity-88 pointer-events-none select-none will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80 pointer-events-none" />

        <div className="relative z-10">
          <h2 className="inline-block bg-[#f5f5f5] text-black border-2 border-black px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em]">
            CH.{ch5.index} — {ch5.label}
          </h2>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col items-center gap-8 py-6">
          <div className="ch5-eyes mob-parallax w-[92vw] sm:w-[78vw] md:w-[60vw] max-w-[820px] border-2 border-[#f5f5f5] bg-[#f5f5f5] p-1 shadow-[0_24px_60px_rgba(0,0,0,0.92)] will-change-transform">
            <img
              src={ch5.eyesStrip.src}
              alt={ch5.eyesStrip.alt}
              width={1280}
              height={320}
              loading="lazy"
              decoding="async"
              className="w-full h-auto block border border-black"
            />
          </div>

          <div className="w-full flex flex-col md:flex-row justify-between gap-6 items-start md:items-end">
            <ComicBox text={ch5.captions[0].text} tone="light" className="ch5-cap-1 mob-parallax" />
            <ComicBox text={ch5.captions[1].text} tone="dark" className="ch5-cap-2 mob-parallax" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CHAPTER 06 — INVERTED #f5f5f5 PAPER ACT: GRUNER AUTOMATION
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch6.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-black bg-[#f5f5f5] text-black flex flex-col justify-between py-16 md:py-12 px-4 sm:px-8 md:px-14"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-black/25 pb-3">
          <h2 className="inline-block bg-black text-[#f5f5f5] px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em]">
            CH.{ch6.index} — {ch6.label}
          </h2>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-black/75">
            JUN 01, 2026 — PRESENT // 7 MONTHS ONSITE
          </span>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto my-auto flex flex-col gap-5 py-4">
          <div className="relative w-full aspect-[16/9] max-h-[54vh] border-2 border-black overflow-hidden bg-black">
            <img
              src={ch6.mainPlate}
              alt={ch6.mainAlt}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="ch6-bg w-full h-full object-cover object-center will-change-transform"
            />
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 md:-mt-16 px-1 sm:px-6 relative z-20">
            <ComicBox text={ch6.captions[0].text} tone="dark" className="ch6-cap mob-parallax border-black" />

            <div className="ch6-inset mob-parallax w-[68vw] sm:w-[44vw] md:w-[23vw] max-w-[300px] border-2 border-black bg-[#f5f5f5] p-1 self-end shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] will-change-transform">
              <div className={`w-full ${ch6.inset.aspect} overflow-hidden border border-black`}>
                <img
                  src={ch6.inset.src}
                  alt={ch6.inset.alt}
                  width={560}
                  height={350}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-black text-[#f5f5f5] px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em]">
                {ch6.inset.badge}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border-2 border-black bg-[#f5f5f5]">
            {ch6.metrics.map((m, idx) => (
              <div
                key={m.label}
                className={`p-3.5 sm:p-4 flex flex-col gap-1 border-black/25 ${
                  idx < 2 ? "border-b lg:border-b-0" : ""
                } ${idx % 2 === 0 ? "border-r" : ""} ${idx === 1 ? "lg:border-r" : ""}`}
              >
                <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-black/70">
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
          CHAPTER 07 — STORM VORTEX
      ═══════════════════════════════════════════════════════════ */}
      <section
        id={ch7.id}
        className="comic-chapter relative min-h-[100svh] h-auto md:h-screen w-full overflow-hidden border-b border-white/15 bg-black flex flex-col justify-between py-20 md:py-16 px-4 sm:px-8 md:px-14"
      >
        <img
          src={ch7.mainPlate}
          alt={ch7.mainAlt}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="ch7-bg absolute inset-0 w-full h-full object-cover object-center opacity-88 pointer-events-none select-none will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black pointer-events-none" />

        <div className="relative z-10">
          <h2 className="inline-block bg-[#f5f5f5] text-black border-2 border-black px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em]">
            CH.{ch7.index} — {ch7.label}
          </h2>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto mt-auto pb-6 flex flex-col items-start md:items-end">
          <ComicBox text={ch7.captions[0].text} tone="light" className="ch7-cap mob-parallax" />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FINALE CURTAIN (Footer below renders compact bar only)
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative w-full py-24 sm:py-32 px-4 sm:px-8 md:px-14 bg-black text-[#f5f5f5] flex flex-col items-center text-center">
        <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-white/65 mb-8">
          {ch7.finale.eyebrow}
        </span>

        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#f5f5f5] mb-8 grayscale contrast-125 shadow-[0_0_40px_rgba(255,255,255,0.14)]">
          <img
            src="/images/comic/plate-02-profile.jpg"
            alt="Avinash Singh monochrome woodcut portrait"
            width={144}
            height={192}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <h2 className="font-display font-bold uppercase text-[11vw] sm:text-[9vw] md:text-[7vw] leading-[0.88] tracking-[-0.03em] text-[#f5f5f5]">
          {ch7.finale.headlineTop}
        </h2>
        <div className="font-display font-bold uppercase text-[7.5vw] sm:text-[5.5vw] md:text-[4vw] leading-[0.95] tracking-[-0.02em] text-[#a3a3a3] mt-3">
          {ch7.finale.headlineBottom}
        </div>

        <p className="max-w-xl mt-8 text-sm sm:text-base font-sans text-white/75 leading-relaxed">
          {ch7.finale.subcopy}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button
            label="Explore Projects"
            variant="filled"
            onClick={() => navigateWithTransition("/projects")}
            icon={<Icon name="ri-arrow-right-up-line" className="text-sm" />}
          />
          <Button
            label="Contact Sheet"
            variant="outline"
            onClick={() => navigateWithTransition("/contact")}
            icon={<Icon name="ri-arrow-right-up-line" className="text-sm" />}
          />
        </div>
      </section>
    </div>
  );
};

export default ComicScrollExperience;
