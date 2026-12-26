import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";

gsap.registerPlugin(ScrollTrigger);

const { experience } = portfolioData;

const Timeline = () => {
  const sectionRef = useRef(null);
  const progressLineRef = useRef(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current.querySelector(".timeline-track"),
              start: "top 75%",
              end: "bottom 45%",
              scrub: 0.35,
            },
          }
        );
      }

      const rows = sectionRef.current.querySelectorAll(".timeline-row");
      rows.forEach((row, index) => {
        const isLast = index === rows.length - 1;
        const yearEl = row.querySelector(".timeline-year");
        const detailEl = row.querySelector(".timeline-detail");
        const dotEl = row.querySelector(".timeline-dot");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 86%",
            end: isLast ? "top 45%" : "bottom 20%",
            scrub: 0.4,
          },
        });

        tl.fromTo(
          row,
          { opacity: 0.55 },
          { opacity: 1, duration: 0.45, ease: "none" }
        );

        if (!isLast) {
          tl.to(row, { opacity: 0.65, duration: 0.35, ease: "none" }, "+=0.25");
        }

        if (yearEl && detailEl) {
          gsap.fromTo(
            [yearEl, detailEl],
            { y: 28 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: row,
                start: "top 90%",
                end: "bottom 15%",
                scrub: 0.5,
              },
            }
          );
        }

        if (dotEl) {
          gsap.fromTo(
            dotEl,
            { scale: 0.85, backgroundColor: "#000000" },
            {
              scale: 1.25,
              backgroundColor: "#ffffff",
              scrollTrigger: {
                trigger: row,
                start: "top 68%",
                end: "bottom 35%",
                toggleActions: "play reverse play reverse",
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleExpand = (id) => {
    soundEngine.playTick();
    setExpandedId((prev) => (prev === id ? null : id));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <section
      ref={sectionRef}
      id="experience"
      data-blueprint="Timeline"
      className="py-20 md:py-32 px-6 md:px-10 border-b border-white/20 relative"
    >
      {/* Unified Section Header (03) */}
      <div className="flex items-center justify-between mb-16 md:mb-24">
        <div className="flex items-center gap-4 opacity-60">
          <span className="text-xs font-mono">03</span>
          <h3 className="text-xs font-bold uppercase tracking-widest">
            Experience
          </h3>
        </div>
        <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-white/60">
          Click Milestone for Impact
        </span>
      </div>

      {/* Timeline Track */}
      <div className="timeline-track relative max-w-5xl mx-auto">
        <div
          aria-hidden="true"
          className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-white/15 md:-translate-x-1/2"
        />

        <div
          ref={progressLineRef}
          aria-hidden="true"
          className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-white/80 md:-translate-x-1/2 origin-top"
        />

        {experience.map((exp, index) => {
          const isEven = index % 2 === 0;
          const isExpanded = expandedId === exp.id;

          return (
            <div
              key={exp.id}
              onClick={(e) => {
                if (e.target.closest("button, a")) return;
                toggleExpand(exp.id);
              }}
              className="timeline-row group relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 mb-20 md:mb-28 last:mb-0 pl-10 md:pl-0"
              data-cursor-pointer
            >
              {/* Center Dot */}
              <div className="flex items-center justify-center absolute left-3 md:left-1/2 top-2 md:top-3 -translate-x-1/2 z-10">
                <div className="timeline-dot w-3 h-3 rounded-full border-2 border-white bg-black transition-colors duration-300" />
              </div>

              {/* Massive Condensed Year */}
              <div
                className={`timeline-year ${
                  isEven
                    ? "md:text-right md:order-1"
                    : "md:text-left md:order-2"
                }`}
              >
                <span className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold leading-none tracking-tighter text-white">
                  {exp.year}
                </span>
              </div>

              {/* Role, Company & Expandable Highlights */}
              <div
                className={`timeline-detail flex flex-col justify-center ${
                  isEven
                    ? "md:text-left md:order-2"
                    : "md:text-right md:order-1 md:items-end"
                }`}
              >
                <h4 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-tight leading-none text-white">
                  {exp.role}
                </h4>
                <p className="text-xs font-mono text-white/60 mt-2 uppercase tracking-widest">
                  {exp.company}
                </p>
                <p className="mt-4 text-sm md:text-base text-white/75 leading-relaxed max-w-sm">
                  {exp.description}
                </p>

                {/* Expandable Impact Drawer */}
                {exp.highlights?.length > 0 && (
                  <div className="mt-4 max-w-sm w-full">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(exp.id);
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-white/50 group-hover:text-white/85 focus-visible:text-white focus-visible:outline-none focus-visible:underline underline-offset-4 transition-colors"
                    >
                      <span>{isExpanded ? "Hide Impact" : "Impact Notes"}</span>
                      <span>{isExpanded ? "−" : "+"}</span>
                    </button>

                    {isExpanded && (
                      <ul
                        className={`mt-3 pt-3 border-t border-white/15 flex flex-col gap-2 text-xs text-white/70 leading-relaxed ${
                          isEven ? "text-left" : "md:text-right text-left"
                        }`}
                      >
                        {exp.highlights.map((note, idx) => (
                          <li key={idx}>• {note}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Timeline;
