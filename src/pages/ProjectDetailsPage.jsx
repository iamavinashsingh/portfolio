import { useRef, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import { prefersReducedMotion } from "../utils/animations";
import { soundEngine } from "../utils/sound";
import Button from "../components/common/Button";

const { projects } = portfolioData;

const CabzyDispatchDemo = () => {
  const [distanceKm, setDistanceKm] = useState(8);
  const [tier, setTier] = useState("Sedan");
  const tiers = [
    { name: "Hatch", rate: 14, etaBase: 3 },
    { name: "Sedan", rate: 18, etaBase: 4 },
    { name: "Prime", rate: 24, etaBase: 5 },
  ];
  const selected = tiers.find((t) => t.name === tier) || tiers[1];
  const estimatedFare = 45 + distanceKm * selected.rate;
  const driverEta = selected.etaBase + Math.round(distanceKm * 0.25);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/55">
          Interactive Sandbox // Dispatch &amp; Fare Routing Model
        </span>
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/80 tabular-nums">
          ETA {driverEta} MIN · EST. ₹{estimatedFare}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
        <div>
          <label className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-white/55 mb-2">
            <span>Trip Distance</span>
            <span className="text-white tabular-nums">{distanceKm} km</span>
          </label>
          <input
            type="range"
            min={2}
            max={35}
            value={distanceKm}
            onChange={(e) => {
              soundEngine.playTick(920 + Number(e.target.value) * 10);
              setDistanceKm(Number(e.target.value));
            }}
            className="w-full accent-white"
          />
        </div>
        <div className="flex items-end gap-2">
          {tiers.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setTier(t.name);
              }}
              className={`flex-1 py-2 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-colors ${
                tier === t.name
                  ? "bg-white text-black border-white font-semibold"
                  : "border-white/20 text-white/70 hover:border-white/60"
              }`}
              data-cursor-pointer
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const PrepAceRubricDemo = () => {
  const [role, setRole] = useState("Frontend React");
  const prompts = {
    "Frontend React": {
      question:
        "Explain how you prevent unnecessary re-renders when streaming tokens at 30fps in React.",
      rubric: "Memoized Message Boundary · Batched State · Ref Scrolling",
      score: "94 / 100",
    },
    "GenAI / RAG": {
      question:
        "How do you handle chunk overlap and metadata filtering when hybrid-searching technical docs?",
      rubric: "Semantic + BM25 Fusion · Context Grounding · Citation Guardrails",
      score: "96 / 100",
    },
    "Backend API": {
      question:
        "Design an idempotent webhook ingestion queue tolerating transient downstream timeouts.",
      rubric: "Idempotency Key · Dead-Letter Retry · Backoff Budget",
      score: "92 / 100",
    },
  };
  const active = prompts[role];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/55">
          Interactive Sandbox // Adaptive Prompt &amp; Rubric Matrix
        </span>
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/80 tabular-nums">
          BENCHMARK {active.score}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.keys(prompts).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setRole(key);
            }}
            className={`px-3.5 py-1.5 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-colors ${
              role === key
                ? "bg-white text-black border-white font-semibold"
                : "border-white/20 text-white/70 hover:border-white/60"
            }`}
            data-cursor-pointer
          >
            {key}
          </button>
        ))}
      </div>
      <div className="pt-3 border-t border-white/10 space-y-2">
        <p className="text-sm text-white/85 leading-relaxed">
          “{active.question}”
        </p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">
          Evaluation Signals: {active.rubric}
        </p>
      </div>
    </div>
  );
};

const OchiMotionDemo = () => {
  const [curveKey, setCurveKey] = useState("expo");
  const [atEnd, setAtEnd] = useState(false);
  const curves = {
    expo: { label: "Expo Snap", easing: "cubic-bezier(0.16, 1, 0.3, 1)", ms: 720 },
    whip: { label: "Editorial Whip", easing: "cubic-bezier(0.87, 0, 0.13, 1)", ms: 640 },
    glide: { label: "Smooth Glide", easing: "cubic-bezier(0.22, 1, 0.36, 1)", ms: 900 },
  };
  const current = curves[curveKey];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/55">
          Interactive Sandbox // Motion Curve Choreography
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/65">
          {current.easing} · {current.ms}ms
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(curves).map(([k, val]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setCurveKey(k);
              setAtEnd((prev) => !prev);
            }}
            className={`px-3.5 py-1.5 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-colors ${
              curveKey === k
                ? "bg-white text-black border-white font-semibold"
                : "border-white/20 text-white/70 hover:border-white/60"
            }`}
            data-cursor-pointer
          >
            {val.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTick();
            setAtEnd((prev) => !prev);
          }}
          className="px-3.5 py-1.5 rounded-full border border-white/20 font-mono text-[10px] uppercase tracking-wider text-white/65 hover:border-white hover:text-white transition-colors"
          data-cursor-pointer
        >
          Trigger →
        </button>
      </div>
      <div className="relative h-10 bg-black border border-white/15 overflow-hidden flex items-center">
        <div
          style={{
            left: atEnd ? "calc(100% - 76px)" : "12px",
            transitionProperty: "left",
            transitionDuration: `${current.ms}ms`,
            transitionTimingFunction: current.easing,
          }}
          className="absolute h-5 w-16 bg-white flex items-center justify-center font-mono text-[9px] font-bold text-black uppercase"
        >
          KEYFRAME
        </div>
      </div>
    </div>
  );
};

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

const handleSpotlightMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { navigateWithTransition } = useTransitionContext();
  const containerRef = useRef(null);

  const currentIndex = projects.findIndex((p) => p.id === id);
  const project = currentIndex >= 0 ? projects[currentIndex] : null;
  const nextProject =
    currentIndex >= 0
      ? projects[(currentIndex + 1) % projects.length]
      : projects[0];

  useEffect(() => {
    if (!containerRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".detail-reveal", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        delay: 0.35,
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
      data-blueprint="CaseStudy"
      className="min-h-screen px-6 md:px-10 pt-28 md:pt-36 pb-16 border-b border-white/20"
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

        {/* Visual Showcase Stage with Spotlight Sheen */}
        <div
          onMouseMove={handleSpotlightMove}
          className="spotlight-card detail-reveal mt-12 aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/15 bg-neutral-950"
        >
          <ProjectVisual key={project.id} project={project} />
        </div>

        {/* Interactive Case Study Sandbox */}
        <div
          onMouseMove={handleSpotlightMove}
          className="spotlight-card detail-reveal mt-8 border border-white/15 bg-neutral-950/75 p-6 sm:p-8"
        >
          {project.id === "proj-1" && <CabzyDispatchDemo />}
          {project.id === "proj-2" && <PrepAceRubricDemo />}
          {project.id === "proj-3" && <OchiMotionDemo />}
        </div>

        {/* Architectural Breakdown: Challenge -> Stack Decision -> Outcome */}
        <div className="detail-reveal mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { num: "01", title: "The Challenge", body: project.challenge },
            { num: "02", title: "Stack Decision", body: project.stackDecision },
            { num: "03", title: "Outcome", body: project.outcome },
          ].map((block) => (
            <div
              key={block.num}
              onMouseMove={handleSpotlightMove}
              className="spotlight-card border border-white/15 bg-neutral-950/60 p-6 flex flex-col justify-between"
            >
              <div className="relative z-10">
                <span className="font-mono text-xs text-white/40 block mb-3">
                  {block.num} //
                </span>
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-white mb-3">
                  {block.title}
                </h2>
                <p className="text-sm text-white/75 leading-relaxed">
                  {block.body}
                </p>
              </div>
            </div>
          ))}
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

        {/* Massive Chained Next Project Banner */}
        <div className="detail-reveal mt-20 border-t border-white/20 pt-10">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              navigateWithTransition(`/projects/${nextProject.id}`);
            }}
            onMouseEnter={() => soundEngine.playTick()}
            onMouseMove={handleSpotlightMove}
            className="spotlight-card group w-full border border-white/15 hover:border-white/50 bg-neutral-950/60 p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-left transition-colors duration-300"
            data-cursor-label="NEXT ↗"
          >
            <div className="relative z-10">
              <span className="font-mono text-xs uppercase tracking-widest text-white/45 block mb-2">
                Next Project →
              </span>
              <span className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter text-[#a3a3a3] group-hover:text-white group-hover:translate-x-2 inline-block transition-all duration-300">
                {nextProject.title}
              </span>
            </div>
            <div className="relative z-10 flex items-center gap-4 text-xs font-mono uppercase tracking-widest text-white/60 group-hover:text-white">
              <span>{nextProject.category}</span>
              <span>•</span>
              <span>{nextProject.year}</span>
              <i className="ri-arrow-right-up-line text-2xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProjectDetailsPage;
