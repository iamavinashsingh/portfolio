import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { portfolioData } from "../../data/portfolioData";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";
import Icon from "../ui/Icon";

const { skills, projects } = portfolioData;

function getMatchingProjects(tech) {
  const normalized = tech.toLowerCase();
  return projects.filter((project) =>
    project.techStack.some((t) => t.toLowerCase().includes(normalized))
  );
}

const SkillStrip = ({
  skill,
  index,
  isActive,
  onActivate,
  onDeactivate,
  isLast,
  onSelectProject,
}) => {
  const stripRef = useRef(null);
  const watermarkRef = useRef(null);
  const itemsRef = useRef(null);
  const [hoveredTech, setHoveredTech] = useState(null);

  useEffect(() => {
    if (!stripRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = itemsRef.current?.querySelectorAll(".skill-tech-item");

      if (isActive) {
        if (watermarkRef.current) {
          gsap.fromTo(
            watermarkRef.current,
            { scale: 0.85, opacity: 0 },
            {
              scale: 1.08,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
            }
          );
        }
        if (items?.length) {
          gsap.fromTo(
            items,
            { x: -16, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.42,
              stagger: 0.045,
              delay: 0.08,
              ease: "power3.out",
            }
          );
        }
      } else {
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            scale: 0.9,
            opacity: 0,
            duration: 0.25,
            ease: "power2.in",
          });
        }
        if (items?.length) {
          gsap.set(items, { opacity: 0 });
        }
      }
    }, stripRef);

    return () => ctx.revert();
  }, [isActive]);

  const matchingProjects = hoveredTech ? getMatchingProjects(hoveredTech) : [];

  return (
    <div
      ref={stripRef}
      onMouseEnter={onActivate}
      onMouseLeave={() => {
        setHoveredTech(null);
        onDeactivate();
      }}
      onClick={(e) => {
        if (e.target.closest("button, a")) return;
        if (isActive) {
          setHoveredTech(null);
          onDeactivate();
        } else {
          onActivate();
        }
      }}
      style={{
        flexGrow: isActive ? 2.8 : 1,
      }}
      className={`relative overflow-hidden border-white/20 ${
        isLast ? "" : "border-b md:border-b-0 md:border-r"
      } transition-[flex-grow,background-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isActive
          ? "bg-[#f5f5f5] text-black"
          : "bg-black text-white hover:bg-neutral-950"
      } md:flex-1 flex flex-col justify-between p-6 md:p-8 select-none`}
      data-cursor-pointer
    >
      {/* Explosion Ghost Watermark */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        style={{ opacity: isActive && prefersReducedMotion() ? 1 : 0 }}
        className="pointer-events-none absolute inset-0 flex items-center justify-end md:justify-center overflow-hidden select-none"
      >
        <span className="font-display font-bold uppercase tracking-tighter text-[18vw] md:text-[18vh] lg:text-[22vh] leading-none text-black/[0.06] md:writing-vertical whitespace-nowrap">
          {skill.category}
        </span>
      </div>

      {/* Top Metadata Row: Index + Icon */}
      <div className="relative z-10 flex items-center justify-between">
        <span
          className={`text-xs font-mono transition-opacity duration-300 ${
            isActive ? "opacity-100" : "opacity-50"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-3">
          <Icon
            name={skill.icon}
            className={`text-lg transition-opacity duration-300 ${
              isActive ? "opacity-100" : "opacity-40 md:opacity-0"
            }`}
          />
          <span className="md:hidden text-xs font-mono uppercase opacity-60">
            {isActive ? "−" : "+"}
          </span>
        </div>
      </div>

      {/* Main Layout: Rotated Title + Revealed Stack List */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5 mt-4 md:mt-0 md:flex-1">
        <button
          type="button"
          aria-expanded={isActive}
          aria-label={`${skill.category} stack`}
          onClick={(e) => {
            e.stopPropagation();
            if (isActive) {
              setHoveredTech(null);
              onDeactivate();
            } else {
              onActivate();
            }
          }}
          className="text-left focus-visible:outline-none focus-visible:underline underline-offset-4"
        >
          <h3 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl uppercase font-bold tracking-tighter writing-vertical whitespace-nowrap leading-none">
            {skill.category}
          </h3>
        </button>

        {/* Tech Items (Snap & Reveal + Cross-Link to Projects) */}
        <div
          ref={itemsRef}
          className={`${
            isActive ? "flex" : "hidden md:flex md:pointer-events-none"
          } flex-col gap-1.5 sm:gap-2 pb-1 md:pb-0 md:absolute md:left-[28%] lg:left-[32%] md:right-6 md:top-1/2 md:-translate-y-1/2`}
        >
          {skill.technologies.map((tech, techIdx) => {
            const isTechHighlighted = hoveredTech === tech;
            const matched = getMatchingProjects(tech);
            const isInteractive = isActive && matched.length > 0;

            if (isInteractive) {
              return (
                <button
                  key={tech}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredTech(tech);
                    soundEngine.playTick(1160 + techIdx * 85);
                  }}
                  onFocus={() => setHoveredTech(tech)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProject(matched[0].id);
                  }}
                  style={{
                    opacity: prefersReducedMotion() ? 1 : 0,
                  }}
                  className={`skill-tech-item text-left font-display text-xl sm:text-2xl lg:text-3xl font-bold uppercase tracking-tight leading-tight whitespace-nowrap transition-transform duration-200 focus-visible:outline-none focus-visible:underline underline-offset-4 ${
                    isTechHighlighted
                      ? "translate-x-2 underline underline-offset-4"
                      : ""
                  }`}
                >
                  {tech}
                </button>
              );
            }

            return (
              <span
                key={tech}
                onMouseEnter={() => {
                  setHoveredTech(tech);
                  if (isActive) {
                    soundEngine.playTick(1160 + techIdx * 85);
                  }
                }}
                style={{
                  opacity: isActive && prefersReducedMotion() ? 1 : 0,
                }}
                className={`skill-tech-item font-display text-xl sm:text-2xl lg:text-3xl font-bold uppercase tracking-tight leading-tight whitespace-nowrap transition-transform duration-200 ${
                  isTechHighlighted
                    ? "translate-x-2 underline underline-offset-4"
                    : ""
                }`}
              >
                {tech}
              </span>
            );
          })}

          {/* Cross-Link Footer Line inside Expanded Blade */}
          {isActive && (
            <div className="mt-4 pt-3 border-t border-black/15 text-[11px] font-mono uppercase tracking-widest text-black/70">
              {hoveredTech && matchingProjects.length > 0 ? (
                <span>
                  Used in →{" "}
                  {matchingProjects.map((p, idx) => (
                    <span key={p.id}>
                      {idx > 0 ? " · " : ""}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(p.id);
                        }}
                        className="font-bold text-black underline underline-offset-2 hover:opacity-70"
                      >
                        {p.title}
                      </button>
                    </span>
                  ))}
                </span>
              ) : hoveredTech ? (
                <span>Core Stack · Production Ready</span>
              ) : (
                <span>Hover stack to trace projects</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Skills = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const { navigateWithTransition } = useTransitionContext();

  return (
    <section
      id="skills"
      data-blueprint="Skills"
      aria-label="Capabilities and technical skills"
      className="border-b border-white/20 bg-black"
    >
      {/* Unified Section Header (02) */}
      <div className="px-6 md:px-10 py-6 border-b border-white/15 flex items-center justify-between">
        <div className="flex items-center gap-4 opacity-60">
          <span className="text-xs font-mono">02</span>
          <h3 className="text-xs font-bold uppercase tracking-widest">
            Capabilities &amp; Stack
          </h3>
        </div>
        <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-white/60">
          Hover / Tap Blade
        </span>
      </div>

      {/* 4 Kinetic Vertical Strips */}
      <div className="min-h-[50vh] md:h-[76vh] flex flex-col md:flex-row">
        {skills.map((skill, index) => (
          <SkillStrip
            key={skill.category}
            skill={skill}
            index={index}
            isActive={activeIndex === index}
            onActivate={() => {
              if (activeIndex !== index) {
                soundEngine.playThock();
              }
              setActiveIndex(index);
            }}
            onDeactivate={() =>
              setActiveIndex((prev) => (prev === index ? null : prev))
            }
            onSelectProject={(projectId) =>
              navigateWithTransition(`/projects/${projectId}`)
            }
            isLast={index === skills.length - 1}
          />
        ))}
      </div>
    </section>
  );
};

export default Skills;
