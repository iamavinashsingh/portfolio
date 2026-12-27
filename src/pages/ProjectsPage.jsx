import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import { prefersReducedMotion } from "../utils/animations";
import { soundEngine } from "../utils/sound";
import { handleSpotlightMove } from "../utils/spotlight";
import Button from "../components/common/Button";
import RollLink from "../components/ui/RollLink";
import Icon from "../components/ui/Icon";

const { projects } = portfolioData;
const categories = ["All", ...new Set(projects.map((p) => p.category))];

const ArchiveCardVisual = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.video) {
    return (
      <video
        src={project.video}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
    );
  }

  if (!imgFailed && project.image) {
    return (
      <img
        src={project.image}
        alt={project.title}
        className="w-full h-full object-cover grayscale-[45%] contrast-[1.06] group-hover:grayscale-0 group-hover:scale-105 transition-[transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div className="w-full h-full p-6 flex flex-col justify-between bg-gradient-to-br from-neutral-900 via-black to-neutral-950 group-hover:from-neutral-800 transition-colors duration-500">
      <div className="flex justify-between items-center text-xs font-mono text-white/40 uppercase">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>
      <span className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[0.95] text-white/80">
        {project.title}
      </span>
      <span className="text-xs font-mono text-white/50 uppercase">
        {project.techStack.join(" / ")}
      </span>
    </div>
  );
};

const ProjectsPage = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const containerRef = useRef(null);
  const isFirstRenderRef = useRef(true);
  const { navigateWithTransition } = useTransitionContext();

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!containerRef.current || prefersReducedMotion()) return;

    const delay = isFirstRenderRef.current ? 0.06 : 0;
    isFirstRenderRef.current = false;

    const ctx = gsap.context(() => {
      gsap.from(".projects-stagger", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        delay,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <section
      ref={containerRef}
      data-blueprint="ProjectsPage"
      className="min-h-screen px-6 md:px-10 pt-28 md:pt-36 pb-20 border-b border-white/20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/20">
          <div>
            <div className="flex items-center gap-4 opacity-60 mb-4">
              <span className="text-xs font-mono">01</span>
              <span className="text-xs font-bold uppercase tracking-widest">
                All Works
              </span>
            </div>
            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-[0.88] text-[var(--color-heading)]">
              Projects
            </h1>
          </div>
          <Button
            label="Back Home"
            onClick={() => navigateWithTransition("/")}
            variant="outline"
            icon={<Icon name="ri-arrow-left-line" className="text-sm" />}
          />
        </div>

        {/* Category Filters with Counts */}
        <div className="flex flex-wrap gap-3 py-8 border-b border-white/10">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat;
            const count =
              cat === "All"
                ? projects.length
                : projects.filter((p) => p.category === cat).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  setActiveCategory(cat);
                }}
                className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider border transition-colors duration-300 inline-flex items-center gap-2 ${
                  isSelected
                    ? "bg-white text-black border-white font-semibold"
                    : "border-white/20 text-white/70 hover:border-white hover:text-white"
                }`}
                data-cursor-pointer
              >
                <span>{cat}</span>
                <span className="opacity-55">{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>

        {/* Spotlight Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-12">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              onMouseMove={handleSpotlightMove}
              onMouseEnter={() => soundEngine.playTick()}
              className="spotlight-card projects-stagger group border border-white/15 bg-neutral-950/60 flex flex-col justify-between overflow-hidden hover:border-white/40 transition-colors duration-300"
            >
              <div className="relative z-10">
                <button
                  type="button"
                  onClick={() =>
                    navigateWithTransition(`/projects/${project.id}`)
                  }
                  className="block w-full aspect-[16/10] overflow-hidden border-b border-white/15 text-left"
                  data-cursor-label="CASE ↗"
                >
                  <ArchiveCardVisual project={project} />
                </button>

                <div className="p-6">
                  <div className="flex items-center justify-between text-xs font-mono uppercase text-white/50 mb-3">
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>
                  <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
                    {project.title}
                  </h2>
                  <p className="mt-2 text-sm text-white/70 leading-relaxed">
                    {project.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-full border border-white/15 text-[11px] font-mono uppercase text-white/70"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative z-10 px-6 py-4 border-t border-white/10 flex items-center justify-between text-xs font-mono uppercase tracking-wider">
                <RollLink
                  label="Case Study"
                  onClick={() =>
                    navigateWithTransition(`/projects/${project.id}`)
                  }
                  arrow
                  className="text-white hover:opacity-80 transition-opacity"
                />
                <div className="flex items-center gap-4">
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/60 hover:text-white transition-colors"
                    data-cursor-pointer
                  >
                    GitHub ↗
                  </a>
                  {project.links.live ? (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-white transition-colors"
                      data-cursor-pointer
                    >
                      Live ↗
                    </a>
                  ) : project.links.pr ? (
                    <a
                      href={project.links.pr}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-white transition-colors"
                      data-cursor-pointer
                    >
                      PR ↗
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsPage;
