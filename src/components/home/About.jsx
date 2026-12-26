import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { prefersReducedMotion } from "../../utils/animations";
import Button from "../common/Button";
import DrawAccent from "../ui/DrawAccent";
import TrackingEyes from "../ui/TrackingEyes";
import { useTransitionContext } from "../../context/hooks";
import { soundEngine } from "../../utils/sound";
import Icon from "../ui/Icon";

gsap.registerPlugin(ScrollTrigger);

const { about, personalInfo } = portfolioData;

const About = () => {
  const sectionRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const bioRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [mode, setMode] = useState("engineer");
  const { navigateWithTransition } = useTransitionContext();

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (portraitWrapRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          { clipPath: "circle(0% at 50% 50%)", scale: 0.92 },
          {
            clipPath: "circle(75% at 50% 50%)",
            scale: 1,
            duration: 1.1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      const elems = sectionRef.current.querySelectorAll(".about-reveal");
      gsap.from(elems, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle crossfade when toggling Engineer / Off-Clock view
  useEffect(() => {
    if (!bioRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bioRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
      );
    }, bioRef);
    return () => ctx.revert();
  }, [mode]);

  const activeParagraphs =
    mode === "engineer" ? about.engineerParagraphs : about.offClockParagraphs;

  return (
    <section
      ref={sectionRef}
      id="about"
      data-blueprint="About"
      className="py-20 md:py-32 px-6 md:px-10 border-b border-white/20"
    >
      {/* Unified Section Header (04) */}
      <div className="flex items-center justify-between mb-12 md:mb-16">
        <div className="flex items-center gap-4 opacity-60">
          <span className="text-xs font-mono">04</span>
          <h3 className="text-xs font-bold uppercase tracking-widest">
            About Me
          </h3>
        </div>
        <TrackingEyes size="sm" className="opacity-75" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center max-w-7xl mx-auto">
        {/* Monochrome Circular Portrait with Hover Depth */}
        <div className="md:col-span-4 flex justify-center md:justify-start">
          <div
            ref={portraitWrapRef}
            className="group w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full bg-neutral-900 border border-white/15 overflow-hidden relative grayscale contrast-125 hover:grayscale-0 transition-all duration-700"
            data-cursor-pointer
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-transparent to-white/5 z-10 pointer-events-none" />
            {!imgFailed && about.portrait ? (
              <img
                src={about.portrait}
                alt={`${personalInfo.name} portrait`}
                className="w-full h-full object-cover object-[50%_14%] grayscale-[25%] contrast-[1.06] group-hover:grayscale-0 group-hover:scale-105 transition-[transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                loading="lazy"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-neutral-300 relative select-none group-hover:scale-105 transition-transform duration-700">
                <span className="font-display text-6xl sm:text-7xl font-bold tracking-tighter text-white/80">
                  AS
                </span>
                <span className="mt-1 text-[10px] font-mono uppercase tracking-[0.25em] text-white/40">
                  Full Stack
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="md:col-span-8">
          <h2 className="about-reveal font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-[0.95] mb-8">
            {about.displayHeading.line1}{" "}
            <span className="text-white/45">
              {about.displayHeading.highlight1}
            </span>{" "}
            {about.displayHeading.connector} <br className="hidden sm:inline" />
            {about.displayHeading.line2}{" "}
            <DrawAccent strokeClassName="text-white/60">
              <span className="text-white/90">
                {about.displayHeading.highlight2}
              </span>
            </DrawAccent>
            .
          </h2>

          {/* Engineer / Off-Clock Accessible Tabs */}
          <div
            role="tablist"
            aria-label="About mode"
            className="about-reveal mb-6 inline-flex rounded-full border border-white/20 p-1"
          >
            {[
              { id: "engineer", label: "Engineer" },
              { id: "offclock", label: "Off-Clock" },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setMode(tab.id);
                  }}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-widest transition-colors duration-300 ${
                    active
                      ? "bg-white text-black font-semibold"
                      : "text-white/70 hover:text-white"
                  }`}
                  data-cursor-pointer
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            ref={bioRef}
            id={`panel-${mode}`}
            role="tabpanel"
            aria-labelledby={`tab-${mode}`}
            className="about-reveal grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-sm md:text-base leading-relaxed text-white/80"
          >
            {activeParagraphs.map((para, i) => (
              <p key={`${mode}-${i}`}>{para}</p>
            ))}
          </div>

          {/* Open to Work Indicator */}
          <div className="about-reveal mt-8 flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-white/75">
            <span className="w-2 h-2 rounded-full bg-white/85 inline-block" />
            <span>Open to Work</span>
          </div>

          {/* Action Pills */}
          <div className="about-reveal mt-8 flex flex-wrap gap-4">
            <Button
              label="Explore Story"
              onClick={() => navigateWithTransition("/about")}
              variant="filled"
              icon={<Icon name="ri-arrow-right-up-line" className="text-sm" />}
            />
            <Button
              label="Let's Talk"
              onClick={() => navigateWithTransition("/contact")}
              variant="outline"
            />
            <Button
              label="LinkedIn"
              href={personalInfo.contact.linkedin}
              variant="outline"
              icon={<Icon name="ri-arrow-right-up-line" className="text-sm" />}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
