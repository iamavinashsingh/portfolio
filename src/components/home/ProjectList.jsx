import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { useTransitionContext } from "../../context/hooks";
import { subscribeScrollState } from "../../hooks/useLenis";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";
import RollLink from "../ui/RollLink";
import RipplePreviewCanvas from "../ui/RipplePreviewCanvas";
import TrackingEyes from "../ui/TrackingEyes";
import Icon from "../ui/Icon";

gsap.registerPlugin(ScrollTrigger);

const featuredProjects = portfolioData.projects.filter((p) => p.featured);

const ProjectPreviewCard = ({ project, velocityRef, isActive }) => {
  return (
    <div className="w-72 lg:w-80 aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-950 border border-white/15 shadow-2xl relative">
      {project?.video ? (
        <video
          src={project.video}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover grayscale contrast-125"
        />
      ) : (
        <RipplePreviewCanvas
          project={project}
          velocityRef={velocityRef}
          isActive={isActive}
        />
      )}
    </div>
  );
};

const ProjectList = () => {
  const sectionRef = useRef(null);
  const listWrapRef = useRef(null);
  const previewWrapRef = useRef(null);
  const xToRef = useRef(null);
  const yToRef = useRef(null);
  const rotToRef = useRef(null);
  const prevXRef = useRef(0);
  const prevYRef = useRef(0);
  const rippleVelRef = useRef(0);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isTouchDevice] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  });
  const { navigateWithTransition } = useTransitionContext();

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const rows = sectionRef.current.querySelectorAll(".project-row");

      if (!prefersReducedMotion()) {
        gsap.from(rows, {
          y: 40,
          opacity: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      }

      if (previewWrapRef.current && !isTouchDevice && !prefersReducedMotion()) {
        gsap.set(previewWrapRef.current, {
          xPercent: -50,
          yPercent: -50,
          scale: 0.85,
          opacity: 0,
        });

        xToRef.current = gsap.quickTo(previewWrapRef.current, "x", {
          duration: 0.35,
          ease: "power3.out",
        });
        yToRef.current = gsap.quickTo(previewWrapRef.current, "y", {
          duration: 0.35,
          ease: "power3.out",
        });
        rotToRef.current = gsap.quickTo(previewWrapRef.current, "rotate", {
          duration: 0.45,
          ease: "power3.out",
        });
      }
    }, sectionRef);

    let unsubscribe = () => {};
    let skewReset = null;
    if (listWrapRef.current && !isTouchDevice && !prefersReducedMotion()) {
      const skewTargets = listWrapRef.current.querySelectorAll(
        ".project-skew-target"
      );
      const skewSetters = Array.from(skewTargets).map((el) =>
        gsap.quickTo(el, "skewY", {
          duration: 0.35,
          ease: "power3.out",
        })
      );

      unsubscribe = subscribeScrollState(({ velocity }) => {
        const clamped = gsap.utils.clamp(-1.4, 1.4, velocity * 0.045);
        skewSetters.forEach((setSkew) => setSkew(clamped));
        clearTimeout(skewReset);
        skewReset = setTimeout(
          () => skewSetters.forEach((setSkew) => setSkew(0)),
          100
        );
      });
    }

    return () => {
      unsubscribe();
      clearTimeout(skewReset);
      ctx.revert();
    };
  }, [isTouchDevice]);

  const handleRowEnter = useCallback(
    (index, e) => {
      setHoveredIndex(index);
      soundEngine.playTick();

      if (isTouchDevice || prefersReducedMotion() || !previewWrapRef.current) {
        return;
      }

      prevXRef.current = e.clientX;
      prevYRef.current = e.clientY;
      xToRef.current?.(e.clientX);
      yToRef.current?.(e.clientY);

      gsap.to(previewWrapRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: "power3.out",
      });
    },
    [isTouchDevice]
  );

  const handleRowMove = useCallback(
    (e) => {
      const dx = e.clientX - prevXRef.current;
      const dy = e.clientY - prevYRef.current;
      const speed = Math.hypot(dx, dy);
      prevXRef.current = e.clientX;
      prevYRef.current = e.clientY;

      if (speed > 6) {
        soundEngine.playWhoosh(speed);
      }

      if (isTouchDevice || prefersReducedMotion() || !previewWrapRef.current) {
        return;
      }

      rippleVelRef.current = dx;
      xToRef.current?.(e.clientX);
      yToRef.current?.(e.clientY);
      rotToRef.current?.(gsap.utils.clamp(-14, 14, dx * 0.6));
    },
    [isTouchDevice]
  );

  const handleListLeave = useCallback(() => {
    setHoveredIndex(null);
    rippleVelRef.current = 0;
    if (!previewWrapRef.current) return;

    gsap.to(previewWrapRef.current, {
      opacity: 0,
      scale: 0.85,
      rotate: 0,
      duration: 0.3,
      ease: "power3.out",
    });
  }, []);

  const activeProject =
    hoveredIndex !== null ? featuredProjects[hoveredIndex] : featuredProjects[0];

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-blueprint="ProjectList"
      className="py-20 md:py-32 px-6 md:px-10 border-b border-white/20 relative"
    >
      {/* Unified Section Header (01) */}
      <div className="flex items-center justify-between mb-12 md:mb-16">
        <div className="flex items-center gap-4 opacity-60">
          <span className="text-xs font-mono">01</span>
          <h3 className="text-xs font-bold uppercase tracking-widest">
            Selected Works
          </h3>
        </div>
        <RollLink
          label="All Projects"
          onClick={() => navigateWithTransition("/projects")}
          arrow
          className="text-xs font-mono uppercase tracking-widest text-white/60 hover:text-white transition-colors"
        />
      </div>

      {/* Floating Cursor-Following Ripple Preview Card (Desktop) */}
      {!isTouchDevice && (
        <div
          ref={previewWrapRef}
          aria-hidden="true"
          className="project-hover-card hidden md:block"
        >
          <ProjectPreviewCard
            project={activeProject}
            velocityRef={rippleVelRef}
            isActive={hoveredIndex !== null}
          />
        </div>
      )}

      {/* Project Rows */}
      <div
        ref={listWrapRef}
        className="flex flex-col will-change-transform"
        onMouseLeave={handleListLeave}
      >
        {featuredProjects.map((project, index) => {
          const isDimmed = hoveredIndex !== null && hoveredIndex !== index;
          const isOchi = project.title.toLowerCase() === "ochi";

          return (
            <div
              key={project.id}
              onMouseEnter={(e) => handleRowEnter(index, e)}
              onMouseMove={handleRowMove}
              onClick={(e) => {
                if (e.target.closest("a, button")) return;
                soundEngine.playTick();
                navigateWithTransition(`/projects/${project.id}`);
              }}
              className="project-row group relative w-full border-t border-white/20 last:border-b py-10 sm:py-14 md:py-20"
            >
              <div
                className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1 md:px-4 transition-opacity duration-300 ${
                  isDimmed ? "md:opacity-35" : "opacity-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    navigateWithTransition(`/projects/${project.id}`);
                  }}
                  className="project-skew-target w-full md:w-auto text-left focus-visible:outline-none focus-visible:underline underline-offset-4"
                  data-cursor-label="CASE STUDY"
                >
                  <div className="flex items-center gap-5">
                    <h2 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl uppercase font-bold tracking-tighter text-[#a3a3a3] group-hover:text-white md:group-hover:translate-x-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                      {project.title}
                    </h2>
                    {isOchi && (
                      <TrackingEyes
                        size="md"
                        className="hidden sm:inline-flex md:group-hover:translate-x-4 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm font-mono uppercase tracking-wider text-white/60 group-hover:text-white/80 md:group-hover:translate-x-4 transition-all duration-300">
                    {project.tagline}
                  </p>
                </button>

                <div className="flex items-center gap-4 self-end md:self-center shrink-0">
                  <span className="text-xs font-mono uppercase text-white/65 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    {project.category}
                  </span>
                  <span className="text-sm font-mono text-white/70">
                    {project.year}
                  </span>
                  {project.links?.live ? (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open live ${project.title} deployment`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/20 text-[10px] font-mono uppercase tracking-widest text-white/70 hover:bg-white hover:text-black hover:border-white transition-colors"
                      data-cursor-pointer
                    >
                      <span>Live</span>
                      <Icon name="ri-arrow-right-up-line" className="text-xs" />
                    </a>
                  ) : project.links?.pr ? (
                    <a
                      href={project.links.pr}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} pull request`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/20 text-[10px] font-mono uppercase tracking-widest text-white/70 hover:bg-white hover:text-black hover:border-white transition-colors"
                      data-cursor-pointer
                    >
                      <span>PR ↗</span>
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Mobile Visual Parity Preview Card */}
              {project.image && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    navigateWithTransition(`/projects/${project.id}`);
                  }}
                  aria-label={`View ${project.title} case study`}
                  className="mt-5 md:hidden block w-full aspect-[16/10] overflow-hidden border border-white/15 bg-neutral-950"
                >
                  <img
                    src={project.image}
                    alt={`${project.title} preview`}
                    className="w-full h-full object-cover grayscale contrast-125"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProjectList;
