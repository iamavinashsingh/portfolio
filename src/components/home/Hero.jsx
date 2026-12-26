import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { useTransitionContext } from "../../context/hooks";
import { smoothScrollTo } from "../../hooks/useLenis";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";
import RollLink from "../ui/RollLink";
import KineticHeadline from "../ui/KineticHeadline";

gsap.registerPlugin(ScrollTrigger);

const { personalInfo } = portfolioData;

const Hero = () => {
  const containerRef = useRef(null);
  const line1WrapRef = useRef(null);
  const line2WrapRef = useRef(null);
  const heroFooterRef = useRef(null);
  const dotWrapRef = useRef(null);
  const dotRef = useRef(null);
  const [dotHovered, setDotHovered] = useState(false);

  const { isPreloaderDone } = useTransitionContext();

  // Entrance choreography synced with Preloader completion
  useEffect(() => {
    if (!isPreloaderDone || !containerRef.current) return;

    const elems = containerRef.current.querySelectorAll(".boundingElem");

    if (prefersReducedMotion()) {
      gsap.set(elems, { y: 0 });
      gsap.set(heroFooterRef.current, { y: 0, opacity: 1 });
      gsap.set(dotRef.current, { scale: 1, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.08 });

      tl.to(elems, {
        y: 0,
        ease: "expo.out",
        duration: 1.25,
        stagger: 0.11,
      })
        .fromTo(
          dotRef.current,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2)" },
          "-=0.8"
        )
        .fromTo(
          heroFooterRef.current,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.85"
        );

      // Scroll-split parallax parting FULL STACK & DEVELOPER outward on scroll
      if (line1WrapRef.current && line2WrapRef.current) {
        const isDesktop = window.innerWidth >= 768;
        const drift = isDesktop ? 42 : 16;

        gsap.to(line1WrapRef.current, {
          x: -drift,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        });

        gsap.to(line2WrapRef.current, {
          x: drift,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isPreloaderDone]);

  // Magnetic proximity attraction on Hero signature white dot (desktop)
  useEffect(() => {
    const wrap = dotWrapRef.current;
    const dot = dotRef.current;
    if (!wrap || !dot || prefersReducedMotion()) return;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const xTo = gsap.quickTo(dot, "x", {
      duration: 0.45,
      ease: "elastic.out(1, 0.4)",
    });
    const yTo = gsap.quickTo(dot, "y", {
      duration: 0.45,
      ease: "elastic.out(1, 0.4)",
    });

    const handleMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 110) {
        xTo(dx * 0.38);
        yTo(dy * 0.38);
      } else {
        xTo(0);
        yTo(0);
      }
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      data-blueprint="Hero"
      className="min-h-[100svh] flex flex-col justify-between relative px-6 md:px-10 pt-24 pb-8 md:pb-10"
    >
      {/* Main Elastic-Letter Typography */}
      <div className="relative z-10 select-none my-auto pt-6 md:pt-10">
        <div ref={line1WrapRef} className="will-change-transform">
          <div className="bounding">
            <h1 className="boundingElem font-display font-bold text-[14.5vw] sm:text-[13vw] md:text-[11vw] lg:text-[9.5rem] xl:text-[11.5rem] uppercase brutalist-text tracking-tighter text-[var(--color-heading)]">
              <KineticHeadline text="Full Stack" />
            </h1>
          </div>
        </div>

        <div
          ref={line2WrapRef}
          className="md:pl-[12vw] lg:pl-[13vw] w-fit max-w-full mt-1 md:mt-0 will-change-transform"
        >
          <div className="bounding">
            <h2 className="boundingElem font-display font-bold text-[14.5vw] sm:text-[13vw] md:text-[11vw] lg:text-[9.5rem] xl:text-[11.5rem] uppercase brutalist-text tracking-tighter text-[var(--color-heading)]">
              <KineticHeadline text="Developer" />
            </h2>
          </div>

          <div className="flex justify-end mt-2 md:mt-3">
            <div className="bounding">
              <p className="boundingElem text-[11px] sm:text-xs md:text-sm font-bold tracking-widest uppercase text-white/90">
                {personalInfo.location}
              </p>
            </div>
          </div>
        </div>

        {/* Magnetic Center Dot Accent */}
        <div className="flex justify-center md:justify-start md:pl-[62%] mt-8 md:mt-6">
          <div
            ref={dotWrapRef}
            onMouseEnter={() => {
              setDotHovered(true);
              soundEngine.playTick(1350);
            }}
            onMouseLeave={() => setDotHovered(false)}
            className="relative inline-flex items-center justify-center p-4 -m-4"
            data-cursor-pointer
          >
            <span
              ref={dotRef}
              style={{ opacity: isPreloaderDone ? 1 : 0 }}
              className={`inline-flex items-center justify-center rounded-full bg-white text-black font-mono text-[9px] font-bold uppercase tracking-widest whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                dotHovered ? "px-3 py-1" : "w-2 h-2"
              }`}
            >
              {dotHovered ? "Open to Work" : null}
            </span>
          </div>
        </div>
      </div>

      {/* Hero Footer */}
      <div
        ref={heroFooterRef}
        style={{ opacity: isPreloaderDone ? 1 : 0 }}
        className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-6 items-end w-full relative z-20 pt-10"
      >
        {/* Social Links */}
        <div className="flex items-center gap-8 md:gap-20 text-xs sm:text-sm font-bold uppercase tracking-wide order-2 sm:order-1">
          <RollLink
            label="LinkedIn"
            href={personalInfo.contact.linkedin}
            external
            arrow
            className="hover:opacity-70 transition-opacity"
          />
          <RollLink
            label="GitHub"
            href={personalInfo.contact.github}
            external
            arrow
            className="hover:opacity-70 transition-opacity"
          />
        </div>

        {/* Right Side: Availability + Looping Drop-Through Scroll Cues */}
        <div className="flex items-end justify-between sm:justify-end gap-6 order-1 sm:order-2">
          <div className="flex flex-col sm:items-end gap-1 text-left sm:text-right">
            <div className="bounding">
              <p className="boundingElem uppercase font-bold tracking-wide text-xs sm:text-sm md:text-base leading-tight">
                {personalInfo.availability}
              </p>
            </div>
            <div className="bounding">
              <p className="boundingElem text-white/60 uppercase font-medium tracking-wide text-xs sm:text-sm">
                {personalInfo.workPreference}
              </p>
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => smoothScrollTo("#projects")}
              onMouseEnter={() => soundEngine.playTick(920)}
              aria-label="Scroll to selected works"
              className="scroll-circle"
              data-cursor-pointer
            >
              <i className="ri-arrow-down-line scroll-arrow-primary" />
              <i
                className="ri-arrow-down-line scroll-arrow-clone"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#about")}
              onMouseEnter={() => soundEngine.playTick(920)}
              aria-label="Scroll to about section"
              className="scroll-circle"
              data-cursor-pointer
            >
              <i className="ri-arrow-down-line scroll-arrow-primary" />
              <i
                className="ri-arrow-down-line scroll-arrow-clone"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
