import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { portfolioData } from "../../data/portfolioData";
import { useAppState, useTransitionContext } from "../../context/hooks";
import { soundEngine } from "../../utils/sound";

const { personalInfo, projects, experience, skills } = portfolioData;

function getAssistantReply(query) {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) return null;

  if (
    q.includes("hire") ||
    q.includes("freelance") ||
    q.includes("available") ||
    q.includes("work") ||
    q.includes("email") ||
    q.includes("contact")
  ) {
    return {
      tag: "AVAILABILITY",
      answer: `${personalInfo.name} is ${personalInfo.availability.toLowerCase()} (${personalInfo.workPreference}, ${personalInfo.location}). Head to the interactive Contact Space or copy ${personalInfo.contact.emailLabel}.`,
    };
  }

  if (
    q.includes("ai") ||
    q.includes("genai") ||
    q.includes("gemini") ||
    q.includes("rag") ||
    q.includes("langchain") ||
    q.includes("blink")
  ) {
    return {
      tag: "GENAI & INTERNSHIP",
      answer:
        "Built GenAI workflows and prompt optimizations as an AI Intern at Blink Tech (2026) to cut operational costs, plus built PrepAce with Gemini API and works across RAG, LangChain, and System Design.",
    };
  }

  if (q.includes("nhai") || q.includes("hackathon") || q.includes("award")) {
    return {
      tag: "HACKATHON WIN",
      answer:
        "Ranked Top 200 out of 40,000+ participants in the NHAI Road Safety Hackathon (2025), building AI-driven automated infrastructure and road hazard solutions.",
    };
  }

  if (q.includes("cabzy")) {
    return {
      tag: "PROJECT // CABZY",
      answer:
        "CABZY (2025) is a full-stack taxi booking & dispatch platform built with React, Node.js, and MongoDB.",
    };
  }

  if (q.includes("prepace")) {
    return {
      tag: "PROJECT // PREPACE",
      answer:
        "PrepAce (2025) is an AI-powered interview practice platform built with React, Tailwind CSS, and the Gemini API.",
    };
  }

  if (q.includes("ochi")) {
    return {
      tag: "PROJECT // OCHI",
      answer:
        "Ochi (2024) is an interactive kinetic UI showcase recreating smooth GSAP scroll choreography and Framer Motion interactions.",
    };
  }

  if (
    q.includes("stack") ||
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("react") ||
    q.includes("node")
  ) {
    const summary = skills
      .map((s) => `${s.category}: ${s.technologies.join(", ")}`)
      .join(" | ");
    return {
      tag: "TECH STACK",
      answer: summary,
    };
  }

  if (
    q.includes("who") ||
    q.includes("avinash") ||
    q.includes("hbtu") ||
    q.includes("about")
  ) {
    return {
      tag: "PROFILE",
      answer: `${personalInfo.name} is a final-year CS student at HBTU and Full Stack + GenAI developer (${experience[0].role} @ ${experience[0].company}).`,
    };
  }

  return null;
}

const CommandPalette = () => {
  const {
    isPaletteOpen,
    closePalette,
    soundEnabled,
    toggleSound,
    isXray,
    toggleXray,
  } = useAppState();
  const { navigateWithTransition, replayPreloader } = useTransitionContext();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef(null);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.contact.emailLabel);
      setCopiedNotice(true);
      soundEngine.playPing(820);
      setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      window.location.assign(personalInfo.contact.email);
    }
  }, []);

  useEffect(() => {
    if (isPaletteOpen) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isPaletteOpen]);

  const actions = useMemo(() => {
    const base = [
      {
        id: "go-contact",
        label: "Launch Interactive Contact Space",
        hint: "/contact",
        category: "Navigate",
        keywords: "contact space game zero-g launch email hire",
        run: () => {
          closePalette();
          navigateWithTransition("/contact");
        },
      },
      {
        id: "go-projects",
        label: "View All Projects Archive",
        hint: "/projects",
        category: "Navigate",
        keywords: "projects works archive portfolio",
        run: () => {
          closePalette();
          navigateWithTransition("/projects");
        },
      },
      {
        id: "go-skills",
        label: "Jump to Capabilities & Stack",
        hint: "#skills",
        category: "Section",
        keywords: "skills stack react node genai devops",
        run: () => {
          closePalette();
          navigateWithTransition("#skills");
        },
      },
      {
        id: "go-experience",
        label: "Jump to Experience Timeline",
        hint: "#experience",
        category: "Section",
        keywords: "experience blink tech nhai hackathon 2025 2026",
        run: () => {
          closePalette();
          navigateWithTransition("#experience");
        },
      },
      {
        id: "go-about",
        label: "Explore Story (About Me)",
        hint: "/about",
        category: "Navigate",
        keywords:
          "about me scroll story journey hbtu core 2 duo blink tech gruner unstop",
        run: () => {
          closePalette();
          navigateWithTransition("/about");
        },
      },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        label: `Open ${p.title} Case Study`,
        hint: p.year,
        category: "Case Study",
        keywords: `${p.title} ${p.category} ${p.techStack.join(" ")}`,
        run: () => {
          closePalette();
          navigateWithTransition(`/projects/${p.id}`);
        },
      })),
      {
        id: "copy-email",
        label: copiedNotice
          ? "Email Copied ✓"
          : `Copy ${personalInfo.contact.emailLabel}`,
        hint: "Clipboard",
        category: "Action",
        keywords: "copy email mail hire contact",
        run: handleCopyEmail,
      },
      {
        id: "toggle-sound",
        label: `Soundscape: ${soundEnabled ? "Turn OFF" : "Turn ON"}`,
        hint: soundEnabled ? "ON" : "OFF",
        category: "System",
        keywords: "sound audio mute unmute web audio",
        run: () => {
          toggleSound();
        },
      },
      {
        id: "toggle-xray",
        label: `Blueprint X-Ray: ${isXray ? "Disable" : "Enable"}`,
        hint: "Hold X",
        category: "System",
        keywords: "blueprint xray wireframe inspect grid",
        run: () => {
          toggleXray();
        },
      },
      {
        id: "replay-intro",
        label: "Replay Rocket Launch Intro",
        hint: "Intro",
        category: "System",
        keywords: "replay rocket preloader intro animation launch",
        run: () => {
          closePalette();
          replayPreloader();
        },
      },
    ];

    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return base;
    const filtered = base.filter((item) => {
      const haystack = `${item.label} ${item.category} ${item.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
    return filtered.length > 0 ? filtered : base.slice(0, 4);
  }, [
    query,
    closePalette,
    navigateWithTransition,
    soundEnabled,
    toggleSound,
    isXray,
    toggleXray,
    replayPreloader,
    copiedNotice,
    handleCopyEmail,
  ]);

  const reply = useMemo(() => getAssistantReply(query), [query]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % actions.length);
      soundEngine.playTick();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + actions.length) % actions.length);
      soundEngine.playTick();
    } else if (e.key === "Enter" && actions[selectedIndex]) {
      e.preventDefault();
      soundEngine.playPing(680);
      actions[selectedIndex].run();
    } else if (e.key === "Escape") {
      closePalette();
    }
  };

  if (!isPaletteOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[9500] flex items-start justify-center pt-[12vh] px-4 bg-black/80 backdrop-blur-sm"
      onClick={closePalette}
    >
      <div
        className="w-full max-w-2xl bg-[#070707] border border-white/25 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Terminal Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/15">
          <span className="font-mono text-xs text-white/45">&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder='Ask about Avinash (e.g. "Gemini", "NHAI", "stack") or jump...'
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            className="px-2 py-1 border border-white/20 font-mono text-[10px] uppercase text-white/50 hover:text-white hover:border-white/50"
          >
            ESC
          </button>
        </div>

        {/* Instant Portfolio Fact Lookup */}
        {reply && (
          <div className="px-5 py-4 bg-white/[0.04] border-b border-white/15">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/55">
                {reply.tag}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {reply.answer}
            </p>
          </div>
        )}

        {/* Action List */}
        <ul className="max-h-[48vh] overflow-y-auto py-2">
          {actions.map((action, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <li key={action.id}>
                <button
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    soundEngine.playPing(680);
                    action.run();
                  }}
                  className={`w-full px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors ${
                    isSelected
                      ? "bg-white text-black"
                      : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-widest shrink-0 ${
                        isSelected ? "text-black/60" : "text-white/40"
                      }`}
                    >
                      {action.category}
                    </span>
                    <span className="text-sm font-medium truncate">
                      {action.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[10px] uppercase shrink-0 ${
                      isSelected ? "text-black/70" : "text-white/45"
                    }`}
                  >
                    {action.hint}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Bottom Shortcut Guide */}
        <div className="px-5 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest text-white/40">
          <span>↑↓ Navigate • ↵ Execute</span>
          <span>Hold X for X-Ray • ⌘K Toggle</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
