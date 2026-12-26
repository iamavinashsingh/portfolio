import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { useTransitionContext } from "../../context/hooks";
import { subscribeScrollState } from "../../hooks/useLenis";
import { prefersReducedMotion } from "../../utils/animations";
import RollLink from "../ui/RollLink";

gsap.registerPlugin(ScrollTrigger);

const { projects } = portfolioData;

const ProjectPreviewCard = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="w-72 lg:w-80 aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-950 border border-white/15 shadow-2xl relative">
      {project?.video ? (
        <video
          src={project.video}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      ) : !imgFailed && project?.image ? (
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-neutral-900 via-black to-neutral-950">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/50">
            <span>{project.category}</span>
            <span>{project.year}</span>
          </div>
          <div>
            <p className="font-display text-3xl font-bold uppercase tracking-tight text-white">
              {project.title}
            </p>
            <p className="text-xs text-white/60 mt-1 line-clamp-1">
              {project.tagline}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded-full border border-white/20 text-[10px] font-mono uppercase text-white/75"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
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

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isTouchDevice] = useState(() => {
    if (typeof window === "undefined") return false;
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  });
  const { navigateWithTransition } = useTransitionContext();

  // Scroll stagger + quickTo preview card + Lenis velocity-skew on display list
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

    // Subtle liquid-print skew reacting to scroll velocity
    let unsubscribe = () => {};
    let skewReset = null;
    if (listWrapRef.current && !isTouchDevice && !prefersReducedMotion()) {
      const skewTo = gsap.quickTo(listWrapRef.current, "skewY", {
        duration: 0.35,
        ease: "power3.out",
      });

      unsubscribe = subscribeScrollState(({ velocity }) => {
        const clamped = gsap.utils.clamp(-1.4, 1.4, velocity * 0.045);
        skewTo(clamped);
        clearTimeout(skewReset);
        skewReset = setTimeout(() => skewTo(0), 100);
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
      if (isTouchDevice || prefersReducedMotion() || !previewWrapRef.current) {
        return;
      }

      prevXRef.current = e.clientX;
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
      if (isTouchDevice || prefersReducedMotion() || !previewWrapRef.current) {
        return;
      }
      const dx = e.clientX - prevXRef.current;
      prevXRef.current = e.clientX;

      xToRef.current?.(e.clientX);
      yToRef.current?.(e.clientY);
      rotToRef.current?.(gsap.utils.clamp(-14, 14, dx * 0.6));
    },
    [isTouchDevice]
  );

  const handleListLeave = useCallback(() => {
    setHoveredIndex(null);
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
    hoveredIndex !== null ? projects[hoveredIndex] : projects[0];

  return (
    <section
      ref={sectionRef}
      id="projects"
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

      {/* Floating Cursor-Following Preview Card (Desktop) */}
      {!isTouchDevice && (
        <div
          ref={previewWrapRef}
          aria-hidden="true"
          className="project-hover-card hidden md:block"
        >
          <ProjectPreviewCard key={activeProject.id} project={activeProject} />
        </div>
      )}

      {/* Project Rows */}
      <div
        ref={listWrapRef}
        className="flex flex-col will-change-transform"
        onMouseLeave={handleListLeave}
      >
        {projects.map((project, index) => {
          const isDimmed = hoveredIndex !== null && hoveredIndex !== index;

          return (
            <div
              key={project.id}
              onMouseEnter={(e) => handleRowEnter(index, e)}
              onMouseMove={handleRowMove}
              className="project-row group relative w-full border-t border-white/20 last:border-b py-10 sm:py-14 md:py-20"
            >
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1 md:px-4 transition-opacity duration-300 ${
                  isDimmed ? "md:opacity-35" : "opacity-100"
                }`}
                data-cursor-label="VIEW ↗"
              >
                <div>
                  <h2 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl uppercase font-bold tracking-tighter text-[#a3a3a3] group-hover:text-white md:group-hover:translate-x-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                    {project.title}
                  </h2>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm font-mono uppercase tracking-wider text-white/60 group-hover:text-white/80 md:group-hover:translate-x-4 transition-all duration-300">
                    {project.tagline}
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end md:self-center">
                  <span className="text-xs font-mono uppercase text-white/40 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    {project.category}
                  </span>
                  <span className="text-sm font-mono text-white/60">
                    {project.year}
                  </span>
                  <i className="ri-arrow-right-up-line text-lg text-white/50 md:hidden" />
                </div>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProjectList;
