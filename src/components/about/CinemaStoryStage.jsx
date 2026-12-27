import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "../common/Button";
import Icon from "../ui/Icon";
import SceneAtmosphereCanvas from "./SceneAtmosphereCanvas";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { smoothScrollTo } from "../../hooks/useLenis";
import { soundEngine } from "../../utils/sound";
import { CINEMA_META, CINEMA_CHAPTERS, CINEMA_SCENES } from "../../data/storyData";

gsap.registerPlugin(ScrollTrigger);

const HOLD_MS = 900;
const RING_R = 44;
const RING_C = 2 * Math.PI * RING_R;
const SHUTTER_COLS = [0, 1, 2, 3, 4];

/**
 * Reduced-motion accessible fallback rendering all story beats cleanly in sequence.
 */
const ReducedCinemaFallback = ({ navigateWithTransition }) => {
  const { origins, hbtu, grind, spark, gates, plant, finale } = CINEMA_SCENES;
  const rows = [
    { key: "01", img: origins.plate, alt: origins.plateAlt, line1: origins.line1, line2: origins.line2, stamp: origins.stamp },
    { key: "02", img: hbtu.plate, alt: hbtu.plateAlt, line1: hbtu.line1, line2: hbtu.line2, stamp: hbtu.stamp },
    { key: "03", img: grind.plate, alt: grind.plateAlt, line1: grind.line1, line2: grind.line2, stamp: `${grind.stamp} · UNSTOP #1` },
    { key: "04", img: spark.plate, alt: spark.plateAlt, line1: spark.line1, line2: spark.unlockedCopy, stamp: spark.stamp },
    { key: "05", img: gates.plate, alt: gates.plateAlt, line1: gates.line1, line2: gates.eyeLine, stamp: gates.stamp },
    { key: "06", img: plant.plate, alt: plant.plateAlt, line1: plant.line1, line2: `${plant.line2} · 100% Accuracy · -20% Time · -25% Errors`, stamp: plant.stamp },
    { key: "07", img: finale.plate, alt: finale.plateAlt, line1: finale.line1, line2: finale.line2, stamp: finale.stamp },
  ];

  return (
    <div className="bg-black text-[#f5f5f5] pt-28 pb-20 px-6 md:px-10 space-y-16">
      <div className="max-w-5xl mx-auto">
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/60">
          {CINEMA_META.eyebrow}
        </span>
        <h1 className="mt-3 font-display text-6xl sm:text-8xl font-bold uppercase tracking-tighter leading-[0.86]">
          {CINEMA_META.titleTop} {CINEMA_META.titleBottom}
        </h1>
      </div>

      {rows.map((r) => (
        <article key={r.key} className="max-w-5xl mx-auto border-t border-white/15 pt-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 aspect-[16/9] overflow-hidden bg-neutral-950 border border-white/20">
            <img src={r.img} alt={r.alt} className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div className="md:col-span-5 space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">{r.key} // {r.stamp}</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-none">{r.line1}</h2>
            <p className="font-sans text-sm sm:text-base text-white/80 leading-relaxed">{r.line2}</p>
          </div>
        </article>
      ))}

      <div className="max-w-5xl mx-auto border-t border-white/20 pt-14 text-center space-y-6">
        <h2 className="font-display text-5xl sm:text-7xl font-bold uppercase tracking-tighter">{finale.headlineTop}</h2>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/65">{finale.headlineSub}</p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Button label="Explore Projects" variant="filled" onClick={() => navigateWithTransition("/projects")} />
          <Button label="Contact Sheet" variant="outline" onClick={() => navigateWithTransition("/contact")} />
        </div>
      </div>
    </div>
  );
};

/**
 * Single locked 100vh monochrome cinema stage driven seamlessly 0% -> 100% by scroll.
 * Features slit aperture reveals, portal archway match-cut, diagonal manga splits,
 * orb light-flood, vertical woodcut ink shutters, eye-slam strip, paper-white inversion,
 * vortex pull-through, and live atmospheric canvas particles.
 */
const CinemaStoryStage = () => {
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const scrubFillRef = useRef(null);
  const chapterLabelRef = useRef(null);
  const termLinesRef = useRef([]);
  const orbBtnRef = useRef(null);
  const finaleCurtainRef = useRef(null);
  const act04LayerRef = useRef(null);
  const act07LayerRef = useRef(null);
  const holdTimerRef = useRef(null);
  const holdStartRef = useRef(0);
  const lastTickRef = useRef(0);

  const { isPreloaderDone, navigateWithTransition } = useTransitionContext();
  const [reduced] = useState(() => prefersReducedMotion());
  const [holdProgress, setHoldProgress] = useState(0);
  const [orbUnlocked, setOrbUnlocked] = useState(false);
  const [isHolding, setIsHolding] = useState(false);

  const { origins, hbtu, grind, spark, gates, plant, finale } = CINEMA_SCENES;

  const stopHold = useCallback(() => {
    if (holdTimerRef.current) {
      cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  }, []);

  const completeHold = useCallback(() => {
    stopHold();
    setHoldProgress(1);
    setOrbUnlocked(true);
    soundEngine.playThock();
    soundEngine.playSweep();
    soundEngine.playPing(820);
  }, [stopHold]);

  const startHold = useCallback(() => {
    if (orbUnlocked) return;
    stopHold();
    setIsHolding(true);
    soundEngine.playClick();
    holdStartRef.current = performance.now() - holdProgress * HOLD_MS;
    lastTickRef.current = 0;

    const tick = (now) => {
      const pct = Math.min(1, (now - holdStartRef.current) / HOLD_MS);
      setHoldProgress(pct);
      if (now - lastTickRef.current > 105) {
        lastTickRef.current = now;
        soundEngine.playTick(540 + pct * 780);
      }
      if (pct >= 1) {
        completeHold();
        return;
      }
      holdTimerRef.current = requestAnimationFrame(tick);
    };
    holdTimerRef.current = requestAnimationFrame(tick);
  }, [holdProgress, orbUnlocked, stopHold, completeHold]);

  const releaseHold = useCallback(() => {
    if (orbUnlocked) return;
    stopHold();
    setHoldProgress((prev) => (prev > 0.85 ? 1 : 0));
  }, [orbUnlocked, stopHold]);

  useEffect(() => () => {
    if (holdTimerRef.current) cancelAnimationFrame(holdTimerRef.current);
  }, []);

  const jumpToChapter = (pct) => {
    if (!trackRef.current) return;
    soundEngine.playTick(920);
    const trackTop = trackRef.current.offsetTop;
    const maxScroll = Math.max(1, trackRef.current.offsetHeight - window.innerHeight);
    smoothScrollTo(trackTop + maxScroll * pct, { duration: 1.0 });
  };

  useEffect(() => {
    if (reduced || !isPreloaderDone || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current;

      // Master normalized 0..100 scroll timeline inside the locked 100vh cinema stage
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            const p = self.progress;
            progressRef.current = p;

            if (scrubFillRef.current) {
              scrubFillRef.current.style.transform = `scaleX(${p})`;
            }

            // Update active chapter label via DOM ref (zero React re-renders)
            if (chapterLabelRef.current) {
              let active = CINEMA_CHAPTERS[0];
              for (let i = 0; i < CINEMA_CHAPTERS.length; i += 1) {
                if (p >= CINEMA_CHAPTERS[i].progress - 0.04) active = CINEMA_CHAPTERS[i];
              }
              chapterLabelRef.current.textContent = `${active.index} // ${active.label}`;
            }

            // Drive Act 3 terminal boot lines directly with scroll
            const termActive = p >= 0.34 && p <= 0.49;
            termLinesRef.current.forEach((el, idx) => {
              if (!el) return;
              const threshold = 0.35 + idx * 0.025;
              const show = termActive && p >= threshold;
              el.style.opacity = show ? "1" : "0.18";
              el.style.transform = show ? "translateX(0px)" : "translateX(-8px)";
            });

            // Toggle clickability strictly for active interactive layers so hidden layers never intercept clicks
            if (orbBtnRef.current) {
              orbBtnRef.current.style.pointerEvents = p >= 0.49 && p <= 0.585 ? "auto" : "none";
            }
            if (act04LayerRef.current) {
              act04LayerRef.current.style.pointerEvents = p >= 0.49 && p <= 0.585 ? "auto" : "none";
            }
            if (act07LayerRef.current) {
              act07LayerRef.current.style.pointerEvents = p >= 0.92 ? "auto" : "none";
            }
            if (finaleCurtainRef.current) {
              finaleCurtainRef.current.style.pointerEvents = p >= 0.925 ? "auto" : "none";
            }
          },
        },
      });

      // Dummy anchor guaranteeing exact 0..100 timeline span
      tl.to({}, { duration: 100 }, 0);

      // ────────────────────────────────────────────────────────────
      // ACT 0 (0 -> 8): Cold Open Title slits open into Storm Horizon
      // ────────────────────────────────────────────────────────────
      tl.set(".act-00", { opacity: 1 }, 0)
        .fromTo(".act-00-top", { yPercent: 0 }, { yPercent: -120, opacity: 0, duration: 7, ease: "power2.in" }, 1)
        .fromTo(".act-00-bottom", { yPercent: 0 }, { yPercent: 120, opacity: 0, duration: 7, ease: "power2.in" }, 1)
        .fromTo(".act-00-sub", { opacity: 1 }, { opacity: 0, duration: 4 }, 1)
        .to(".act-00", { opacity: 0, duration: 2 }, 7)

        // ──────────────────────────────────────────────────────────
        // ACT 1 (0 -> 19): Slit-aperture reveal -> Storm Horizon + Diagonal Bat Slash
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-01",
          { clipPath: "inset(48% 0% 48% 0%)", opacity: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 9, ease: "power3.inOut" },
          1
        )
        .fromTo(".act-01-bg", { scale: 1.18 }, { scale: 1.0, duration: 18 }, 1)
        .fromTo(
          ".act-01-text1",
          { yPercent: 40, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 4, ease: "power2.out" },
          6
        )
        .fromTo(
          ".act-01-slash",
          { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
          { clipPath: "polygon(18% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 6, ease: "power3.out" },
          9
        )
        .fromTo(
          ".act-01-text2",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 3.5, ease: "power2.out" },
          12
        )
        .to(".act-01-hud", { opacity: 0, duration: 2.5 }, 16.5)

        // ──────────────────────────────────────────────────────────
        // ACT 2 (19 -> 34): Vertical Wipe -> HBTU + Sliding Profile + ARCH PORTAL ZOOM
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-02",
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 4, ease: "power3.inOut" },
          17.5
        )
        .fromTo(
          ".act-02-profile",
          { xPercent: -90, opacity: 0 },
          { xPercent: 0, opacity: 1, duration: 6, ease: "power2.out" },
          20
        )
        .fromTo(
          ".act-02-copy",
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 4, ease: "power2.out" },
          21.5
        )
        // Match-cut zoom literally THROUGH the black archway into Act 3
        .to(".act-02-profile", { xPercent: -120, opacity: 0, duration: 4 }, 27)
        .to(".act-02-copy", { opacity: 0, duration: 2.5 }, 27.5)
        .fromTo(
          ".act-02-bg",
          { scale: 1.0, transformOrigin: "50% 56%" },
          { scale: 2.85, duration: 7.5, ease: "power2.in" },
          26.5
        )
        .to(".act-02-blackout", { opacity: 1, duration: 2.5 }, 31.2)
        .set([".act-01", ".act-02"], { opacity: 0 }, 34.2)

        // ──────────────────────────────────────────────────────────
        // ACT 3 (33 -> 49): Dorm Room Emerges + Diagonal Split + Live Terminal
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-03",
          { opacity: 0 },
          { opacity: 1, duration: 3, ease: "power2.out" },
          33.2
        )
        .fromTo(".act-03-bg", { scale: 1.15 }, { scale: 1.02, duration: 15 }, 33.2)
        .fromTo(
          ".act-03-copy",
          { x: -34, opacity: 0 },
          { x: 0, opacity: 1, duration: 4, ease: "power2.out" },
          35.5
        )
        .fromTo(
          ".act-03-manga",
          { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
          { clipPath: "polygon(22% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 5.5, ease: "power3.out" },
          37.5
        )
        .fromTo(
          ".act-03-term",
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 3.5 },
          36.5
        )
        .to(".act-03", { opacity: 0, duration: 2.5 }, 47.2)

        // ──────────────────────────────────────────────────────────
        // ACT 4 (48 -> 61): Hand Spark Orb + Interactive Hold + Radial White Flood
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-04",
          { clipPath: "circle(0% at 50% 45%)", opacity: 1 },
          { clipPath: "circle(135% at 50% 45%)", duration: 5, ease: "power3.out" },
          47.5
        )
        .fromTo(".act-04-bg", { scale: 1.08 }, { scale: 1.0, duration: 11 }, 47.5)
        .fromTo(
          ".act-04-copy",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 3.5, ease: "power2.out" },
          50
        )
        .fromTo(
          ".act-04-orb-ui",
          { scale: 0.75, opacity: 0 },
          { scale: 1, opacity: 1, duration: 2.5, ease: "back.out(1.6)" },
          50.5
        )
        // Natural scroll flood directly out of the white orb -> slices open Act 5!
        .to(".act-04-orb-ui", { opacity: 0, duration: 1.5 }, 57)
        .fromTo(
          ".act-04-flood",
          { clipPath: "circle(0% at 55% 39%)", opacity: 1 },
          { clipPath: "circle(140% at 55% 39%)", duration: 4.5, ease: "power3.in" },
          57.2
        )
        .set([".act-03", ".act-04"], { opacity: 0 }, 62.2)

        // ──────────────────────────────────────────────────────────
        // ACT 5 (61 -> 74): 5 Vertical Ink Shutters -> Colonnade -> 21:9 EYE SLAM
        // ──────────────────────────────────────────────────────────
        .set(".act-05", { opacity: 1 }, 60.8)
        .fromTo(
          ".act-05-shutter",
          { scaleY: 0 },
          {
            scaleY: 1,
            stagger: { amount: 2.4, from: "edges" },
            duration: 3.2,
            ease: "power3.inOut",
          },
          60.5
        )
        .to(".act-04-flood", { opacity: 0, duration: 0.8 }, 62.8)
        .to(
          ".act-05-shutter",
          {
            yPercent: 100,
            stagger: { amount: 2.2, from: "center" },
            duration: 3.2,
            ease: "power3.inOut",
          },
          63.4
        )
        .fromTo(".act-05-bg", { scale: 1.0 }, { scale: 1.15, duration: 12 }, 62)
        .fromTo(
          ".act-05-stamp",
          { scale: 1.35, rotate: -6, opacity: 0 },
          { scale: 1, rotate: -4, opacity: 1, duration: 2.8, ease: "back.out(1.4)" },
          65.5
        )
        // Iconic razor-sharp macro EYE-SLAM full-width across the colonnade
        .fromTo(
          ".act-05-eyes",
          { clipPath: "inset(50% 0% 50% 0%)", opacity: 1, scale: 1.08 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1.0, duration: 4.0, ease: "expo.out" },
          68.2
        )
        .fromTo(
          ".act-05-eyeline",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 2.5 },
          70.6
        )

        // ──────────────────────────────────────────────────────────
        // ACT 6 (74 -> 86): Hard Black -> Paper #f5f5f5 Wipe (Gruner Floor)
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-06",
          { clipPath: "inset(0% 100% 0% 0%)", opacity: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 4.2, ease: "power4.inOut" },
          73.5
        )
        .fromTo(".act-06-bg", { scale: 1.08 }, { scale: 1.0, duration: 10 }, 74.5)
        .fromTo(
          ".act-06-inset",
          { y: 55, opacity: 0 },
          { y: 0, opacity: 1, duration: 4, ease: "power2.out" },
          76.5
        )
        .fromTo(
          ".act-06-metrics",
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 3.5, ease: "power2.out" },
          78.5
        )
        .set(".act-05", { opacity: 0 }, 78)

        // ──────────────────────────────────────────────────────────
        // ACT 7 (85 -> 100): Vortex Iris Pull-Through -> Quiet Black Closing Curtain
        // ──────────────────────────────────────────────────────────
        .fromTo(
          ".act-07",
          { clipPath: "circle(0% at 50% 45%)", opacity: 1 },
          { clipPath: "circle(135% at 50% 45%)", duration: 5, ease: "power3.inOut" },
          84.8
        )
        .fromTo(".act-07-bg", { scale: 1.0 }, { scale: 1.24, duration: 10 }, 85)
        .fromTo(
          ".act-07-reset",
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 3, ease: "power2.out" },
          87.5
        )
        .to(".act-07-reset", { opacity: 0, duration: 2 }, 91.5)
        .fromTo(
          ".act-07-curtain",
          { opacity: 0 },
          { opacity: 1, duration: 3.5, ease: "power2.inOut" },
          92
        )
        .fromTo(
          ".act-07-final",
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 4.5, ease: "power3.out" },
          93.5
        )
        .set(".act-06", { opacity: 0 }, 90);
    }, trackRef);

    return () => ctx.revert();
  }, [isPreloaderDone, reduced]);

  if (reduced) {
    return <ReducedCinemaFallback navigateWithTransition={navigateWithTransition} />;
  }

  const dashOffset = RING_C * (1 - holdProgress);

  return (
    <div ref={trackRef} className="relative w-full h-[760vh] md:h-[820vh] bg-black text-[#f5f5f5]">
      {/* SINGLE LOCKED 100VH CINEMA STAGE */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-black">
        {/* Atmospheric Living Canvas (Fog, Dust, Heat Vapor, Sparks, Rain, Vortex Ash) */}
        <SceneAtmosphereCanvas progressRef={progressRef} />

        {/* ── ACT 0: COLD OPEN TITLE ── */}
        <div className="act-00 absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center bg-black pointer-events-none select-none">
          <span className="act-00-sub font-mono text-[11px] uppercase tracking-[0.28em] text-white/65 mb-6">
            {CINEMA_META.eyebrow}
          </span>
          <div className="overflow-hidden">
            <h1 className="act-00-top font-display font-bold uppercase text-[15vw] sm:text-[13vw] md:text-[10vw] leading-[0.84] tracking-tighter text-white will-change-transform">
              {CINEMA_META.titleTop}
            </h1>
          </div>
          <div className="overflow-hidden">
            <div aria-hidden="true" className="act-00-bottom font-display font-bold uppercase text-[15vw] sm:text-[13vw] md:text-[10vw] leading-[0.84] tracking-tighter text-[#a3a3a3] will-change-transform">
              {CINEMA_META.titleBottom}
            </div>
          </div>
          <p className="act-00-sub mt-8 font-mono text-[11px] uppercase tracking-[0.26em] text-white/60">
            {CINEMA_META.subtitle} · Scroll ↓
          </p>
        </div>

        {/* ── ACT 1: STORM HORIZON + DIAGONAL BAT/CONTROLLER SLASH ── */}
        <div className="act-01 absolute inset-0 z-10 opacity-0 overflow-hidden bg-black">
          <img
            src={origins.plate}
            alt={origins.plateAlt}
            width={1280}
            height={720}
            decoding="async"
            fetchPriority="high"
            className="act-01-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/65" />

          {/* Diagonal Manga Slash Inset */}
          <div className="act-01-slash hidden sm:block absolute top-0 right-0 w-[44vw] max-w-[540px] h-[52vh] bg-black border-l-2 border-b-2 border-white overflow-hidden">
            <img
              src={origins.inset}
              alt={origins.insetAlt}
              width={560}
              height={420}
              decoding="async"
              className="w-full h-full object-cover grayscale contrast-125"
            />
          </div>

          <div className="act-01-hud relative z-30 h-full w-full flex flex-col justify-between p-6 md:p-12 pt-24 pb-20">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/75">
              01 // {origins.stamp}
            </span>
            <div className="max-w-3xl space-y-3">
              <div className="overflow-hidden">
                <h2 className="act-01-text1 font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-[0.86] text-white">
                  {origins.line1}
                </h2>
              </div>
              <p className="act-01-text2 font-sans text-lg sm:text-2xl font-light text-white/90">
                {origins.line2}
              </p>
            </div>
          </div>
        </div>

        {/* ── ACT 2: HBTU ARCHWAY PORTAL MATCH-CUT ── */}
        <div className="act-02 absolute inset-0 z-10 opacity-0 overflow-hidden bg-black">
          <img
            src={hbtu.plate}
            alt={hbtu.plateAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="act-02-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/75" />

          {/* Sliding Vertical Woodcut Profile Cutout */}
          <div className="act-02-profile hidden sm:block absolute left-6 md:left-14 bottom-20 w-[26vw] max-w-[280px] aspect-[3/4] border border-white/70 bg-[#f5f5f5] p-1 will-change-transform">
            <img
              src={hbtu.profile}
              alt={hbtu.profileAlt}
              width={760}
              height={1013}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="act-02-copy relative z-30 h-full w-full flex flex-col justify-between items-end text-right p-6 md:p-12 pt-24 pb-20">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/80">
              02 // {hbtu.stamp}
            </span>
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-[0.86] text-white">
                {hbtu.line1}
              </h2>
              <p className="font-sans text-lg sm:text-2xl font-light text-white/90">
                {hbtu.line2}
              </p>
            </div>
          </div>

          <div className="act-02-blackout absolute inset-0 bg-black opacity-0 pointer-events-none z-40" />
        </div>

        {/* ── ACT 3: CORE 2 DUO — 3-WAY DIAGONAL MANGA + LIVE TERMINAL ── */}
        <div className="act-03 absolute inset-0 z-10 opacity-0 overflow-hidden bg-black">
          <img
            src={grind.plate}
            alt={grind.plateAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="act-03-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-black/75" />

          {/* Diagonal Manga Keyboard Cut Panel */}
          <div className="act-03-manga hidden md:block absolute top-0 right-0 w-[40vw] max-w-[520px] h-[54vh] bg-black border-l-2 border-b-2 border-white overflow-hidden">
            <img
              src={grind.inset}
              alt={grind.insetAlt}
              width={560}
              height={350}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover contrast-125"
            />
          </div>

          <div className="relative z-30 h-full w-full flex flex-col justify-between p-6 md:p-12 pt-24 pb-20">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/75">
              03 // {grind.stamp}
            </span>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="act-03-copy max-w-xl space-y-3">
                <h2 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-[0.86] text-white">
                  {grind.line1}
                </h2>
                <p className="font-sans text-lg sm:text-2xl font-light text-white/90">
                  {grind.line2}
                </p>
              </div>

              {/* Scroll-Synced Live Terminal Beat */}
              <div className="act-03-term w-full max-w-xs border border-white/35 bg-black/90 p-4 font-mono text-[11px] uppercase tracking-[0.16em] space-y-1.5">
                {grind.terminalLines.map((ln, idx) => (
                  <div
                    key={ln}
                    ref={(el) => {
                      termLinesRef.current[idx] = el;
                    }}
                    className={`transition-all duration-300 ${
                      idx === 3 ? "text-white font-bold pt-1 border-t border-white/25" : "text-white/80"
                    }`}
                    style={{ opacity: 0.2 }}
                  >
                    &gt; {ln}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── ACT 4: SPARK ORB + INTERACTIVE HOLD + WHITE LIGHT FLOOD ── */}
        <div
          ref={act04LayerRef}
          className="act-04 absolute inset-0 z-10 opacity-0 overflow-hidden bg-black pointer-events-none"
        >
          <img
            src={spark.plate}
            alt={spark.plateAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="act-04-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-black/35" />

          <div className="relative z-30 h-full w-full flex flex-col justify-between p-6 md:p-12 pt-24 pb-20 pointer-events-none">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/80">
              04 // {spark.stamp}
            </span>

            {!orbUnlocked ? (
              <div className="act-04-copy max-w-xl space-y-2">
                <h2 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-[0.86] text-white">
                  {spark.line1}
                </h2>
                <p className="font-sans text-lg sm:text-2xl font-light text-white/90">
                  {spark.line2}
                </p>
              </div>
            ) : (
              <div className="max-w-lg border border-white bg-black/92 p-5 sm:p-6 pointer-events-auto">
                <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/75 mb-2">
                  {spark.unlockedTitle}
                </div>
                <p className="font-sans text-sm sm:text-base text-white/90 leading-relaxed">
                  {spark.unlockedCopy}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Orb Ring positioned directly over the glowing white spark */}
          <div className="act-04-orb-ui absolute inset-0 z-30 pointer-events-none flex items-center justify-center md:block">
            <button
              ref={orbBtnRef}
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
              aria-label="Hold orb to preview Blink Tech upgrade"
              className={`pointer-events-none md:absolute md:left-[55%] md:top-[39%] md:-translate-x-1/2 md:-translate-y-1/2 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center bg-black/50 border border-white/50 transition-transform duration-200 select-none touch-none ${
                isHolding ? "scale-95 border-white shadow-[0_0_60px_rgba(255,255,255,0.5)]" : "hover:scale-105"
              }`}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r={RING_R} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
                <circle
                  cx="50"
                  cy="50"
                  r={RING_R}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeDasharray={RING_C}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                {orbUnlocked ? "✓" : isHolding ? `${Math.round(holdProgress * 100)}%` : "HOLD"}
              </span>
            </button>
          </div>
        </div>

        {/* Radial White Light Flood Bridging Act 4 -> Act 5 */}
        <div
          aria-hidden="true"
          className="act-04-flood absolute inset-0 bg-[#f5f5f5] opacity-0 pointer-events-none z-30"
          style={{ clipPath: "circle(0% at 55% 39%)" }}
        />

        {/* ── ACT 5: 5 VERTICAL INK SHUTTERS -> COLONNADE -> FULL-WIDTH EYE SLAM ── */}
        <div className="act-05 absolute inset-0 z-10 opacity-0 overflow-hidden bg-black">
          <img
            src={gates.plate}
            alt={gates.plateAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="act-05-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80" />

          {/* Diagonal CS Only Rejection Stamp */}
          <div className="act-05-stamp absolute top-28 right-6 sm:right-14 px-5 py-2 border-2 border-white bg-black font-display text-2xl sm:text-4xl font-bold uppercase tracking-widest text-white">
            {gates.line1}
          </div>

          <div className="relative z-20 h-full w-full flex flex-col justify-between p-6 md:p-12 pt-24 pb-20">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/80">
              05 // {gates.stamp}
            </span>

            {/* Macro Horizontal Eye-Slam Strip */}
            <div className="act-05-eyes w-full max-w-5xl mx-auto my-auto flex flex-col items-center gap-4 will-change-transform">
              <div className="w-full border-y-2 border-white bg-black overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.95)]">
                <img
                  src={gates.eyes}
                  alt={gates.eyesAlt}
                  width={1280}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block"
                />
              </div>
              <h2 className="act-05-eyeline font-display text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[0.06em] text-white text-center drop-shadow-2xl">
                {gates.eyeLine}
              </h2>
            </div>

            <div className="h-4" />
          </div>

          {/* 5 Vertical Woodcut Ink Shutters */}
          <div aria-hidden="true" className="absolute inset-0 flex pointer-events-none z-40">
            {SHUTTER_COLS.map((c) => (
              <span
                key={c}
                className="act-05-shutter w-1/5 h-full bg-black origin-top border-r border-white/10 last:border-r-0 block will-change-transform"
              />
            ))}
          </div>
        </div>

        {/* ── ACT 6: HARD BLACK -> #f5f5f5 PAPER INVERSION (GRUNER FLOOR) ── */}
        <div className="act-06 absolute inset-0 z-20 opacity-0 overflow-hidden bg-[#f5f5f5] text-black">
          <div className="h-full w-full flex flex-col justify-between p-6 md:p-12 pt-24 pb-20 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-black/20 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/70">
                06 // {plant.stamp}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight leading-none">
                {plant.line1}{" "}
                <span className="text-black/45">{plant.line2}</span>
              </h2>
            </div>

            <div className="relative my-auto py-4 w-full">
              <div className="aspect-[16/9] max-h-[52vh] w-full overflow-hidden border-2 border-black bg-black mx-auto">
                <img
                  src={plant.plate}
                  alt={plant.plateAlt}
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="act-06-bg w-full h-full object-cover object-center will-change-transform"
                />
              </div>

              <div className="act-06-inset hidden md:block absolute -bottom-4 right-6 w-64 border-2 border-black bg-[#f5f5f5] p-1 shadow-[10px_10px_0px_rgba(0,0,0,1)]">
                <img
                  src={plant.inset}
                  alt={plant.insetAlt}
                  width={560}
                  height={350}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover border border-black"
                />
              </div>
            </div>

            <div className="act-06-metrics grid grid-cols-3 border-t-2 border-black pt-4 gap-4">
              {plant.metrics.map((m) => (
                <div key={m.label}>
                  <div className="font-display text-3xl sm:text-5xl md:text-6xl font-bold leading-none tracking-tight">
                    {m.value}
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-black/70">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── ACT 7: VORTEX IRIS PULL-THROUGH -> QUIET CLOSING CURTAIN ── */}
        <div
          ref={act07LayerRef}
          className="act-07 absolute inset-0 z-30 opacity-0 overflow-hidden bg-black text-[#f5f5f5] pointer-events-none"
        >
          <img
            src={finale.plate}
            alt={finale.plateAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="act-07-bg absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85" />

          <div className="act-07-reset relative z-20 h-full w-full flex flex-col items-center justify-center text-center px-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-white/75 mb-4">
              07 // {finale.stamp}
            </span>
            <h2 className="font-display text-6xl sm:text-8xl md:text-9xl font-bold uppercase tracking-tighter leading-[0.86] text-white">
              {finale.line1}
            </h2>
            <p className="mt-4 font-sans text-xl sm:text-3xl font-light text-white/90">
              {finale.line2}
            </p>
          </div>

          {/* Closing Black Stillness Curtain */}
          <div
            ref={finaleCurtainRef}
            className="act-07-curtain absolute inset-0 bg-black opacity-0 z-30 flex items-center justify-center px-6 pointer-events-none"
          >
            <div className="act-07-final flex flex-col items-center text-center max-w-2xl">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-white mb-6 bg-[#f5f5f5]">
                <img
                  src="/images/avinash-stencil.png"
                  alt={finale.profileAlt}
                  width={128}
                  height={128}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <h2 className="font-display font-bold uppercase text-5xl sm:text-7xl md:text-8xl leading-[0.86] tracking-tighter text-white">
                {finale.headlineTop}
              </h2>
              <div className="font-display font-bold uppercase text-2xl sm:text-4xl text-[#a3a3a3] mt-2 tracking-tight">
                {finale.headlineSub}
              </div>

              <p className="mt-5 font-sans text-sm sm:text-base text-white/75 leading-relaxed max-w-lg">
                {finale.subcopy}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4">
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
            </div>
          </div>
        </div>

        {/* ── RAZOR-THIN BOTTOM FILM SCRUBBER & CHAPTER HUD ── */}
        <div className="absolute bottom-0 inset-x-0 z-40 px-4 sm:px-8 md:px-12 pb-4 pt-3 mix-blend-difference text-white select-none">
          <div className="h-[2px] w-full bg-white/25 overflow-hidden mb-2.5">
            <div
              ref={scrubFillRef}
              className="h-full w-full bg-white origin-left"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span ref={chapterLabelRef}>00 // OPEN</span>
            <div className="hidden sm:flex items-center gap-4">
              {CINEMA_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.progress)}
                  className="text-white/70 hover:text-white transition-colors"
                  data-cursor-pointer
                >
                  {ch.index}
                </button>
              ))}
            </div>
            <span className="text-white/70">SCROLL FILM</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CinemaStoryStage;
