import { useRef, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import { prefersReducedMotion } from "../utils/animations";
import Button from "../components/common/Button";

const ProjectVisual = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.video) {
    return (
      <video
        src={project.video}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover"
      />
    );
  }

  if (!imgFailed && project.image) {
    return (
      <img
        src={project.image}
        alt={project.title}
        className="w-full h-full object-cover"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div className="w-full h-full p-8 sm:p-12 flex flex-col justify-between bg-gradient-to-br from-neutral-900 via-black to-neutral-950">
      <div className="flex justify-between text-xs font-mono uppercase text-white/40">
        <span>{project.tagline}</span>
        <span>{project.year}</span>
      </div>
      <div className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter text-white/20">
        {project.title}
      </div>
      <div className="flex flex-wrap gap-2">
        {project.techStack.map((tech) => (
          <span
            key={tech}
            className="px-3 py-1 rounded-full border border-white/20 text-xs font-mono uppercase text-white/75"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
};

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { navigateWithTransition } = useTransitionContext();
  const containerRef = useRef(null);

  const project = portfolioData.projects.find((p) => p.id === id);

  useEffect(() => {
    if (!containerRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".detail-reveal", {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [id]);

  if (!project) {
    return (
      <section className="min-h-[80vh] px-6 md:px-10 pt-32 pb-20 flex flex-col items-start justify-center border-b border-white/20">
        <p className="text-xs font-mono uppercase tracking-widest text-white/50 mb-4">
          Project Not Found
        </p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold uppercase tracking-tighter mb-8">
          Missing Entry
        </h1>
        <Button
          label="Back to Projects"
          onClick={() => navigateWithTransition("/projects")}
          variant="filled"
        />
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="min-h-screen px-6 md:px-10 pt-28 md:pt-36 pb-24 border-b border-white/20"
    >
      <div className="max-w-5xl mx-auto">
        <button
          type="button"
          onClick={() => navigateWithTransition("/projects")}
          className="detail-reveal inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white/60 hover:text-white transition-colors mb-10"
          data-cursor-pointer
        >
          <i className="ri-arrow-left-line" />
          <span>Back to Projects</span>
        </button>

        <div className="detail-reveal flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-widest text-white/50 mb-4">
          <span>{project.category}</span>
          <span>•</span>
          <span>{project.year}</span>
        </div>

        <h1 className="detail-reveal font-display text-6xl sm:text-8xl md:text-9xl font-bold uppercase tracking-tighter leading-[0.86] text-[var(--color-heading)]">
          {project.title}
        </h1>

        <p className="detail-reveal mt-6 text-lg sm:text-xl text-white/80 max-w-2xl leading-relaxed">
          {project.description}
        </p>

        {/* Preview Stage */}
        <div className="detail-reveal mt-12 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/15 bg-neutral-950">
          <ProjectVisual key={project.id} project={project} />
        </div>

        {/* Tech Stack & Actions */}
        <div className="detail-reveal mt-12 pt-8 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-white/45 mb-3">
              Tech Stack
            </p>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono uppercase text-white/80"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <Button
              label="View Live"
              href={project.links.live}
              variant="filled"
              icon={<i className="ri-arrow-right-up-line text-sm" />}
            />
            <Button
              label="Source Code"
              href={project.links.github}
              variant="outline"
              icon={<i className="ri-github-line text-sm" />}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectDetailsPage;
