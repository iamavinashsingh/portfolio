import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { portfolioData } from "../../data/portfolioData";
import { useAppState, useTransitionContext } from "../../context/hooks";
import { soundEngine } from "../../utils/sound";

const { personalInfo, about, projects, experience, skills } = portfolioData;

function getQuickFact(query) {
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
    q.includes("gruner") ||
    q.includes("civil") ||
    q.includes("billing") ||
    q.includes("automation") ||
    q.includes("copilot")
  ) {
    return {
      tag: "EXPERIENCE // GRUNER",
      answer:
        "Joined Gruner Renewable Energies (June 1, 2026, onsite Noida). Owned whole-plant billing across Mechanical, Electrical, Civil, and IT using Excel & Copilot automation — 100% accuracy, -20% estimation time, -25% manual errors.",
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
        "Completed a paid AI & Full-Stack Internship at Blink Tech (Jun–Nov 2025), optimizing GenAI prompts to cut operational token costs. Works across RAG, LangChain, Gemini API, and System Design.",
    };
  }

  if (
    q.includes("nhai") ||
    q.includes("hackathon") ||
    q.includes("award") ||
    q.includes("unstop")
  ) {
    return {
      tag: "ACHIEVEMENTS",
      answer:
        "Ranked Top 200 finalist in the NHAI Road Safety Hackathon (2025) building AI-driven road triage prototypes, and reached Rank #1 on Unstop.",
    };
  }

  if (
    q.includes("village") ||
    q.includes("sanctuary") ||
    q.includes("cleanyourtv") ||
    q.includes("tv")
  ) {
    return {
      tag: "OPEN SOURCE // CLEAN YOUR TV PR #5217",
      answer:
        "Village Sanctuary (2026) is an open-source Android TV DreamService pixel-art screensaver (320×180, zero per-frame allocations, 30 fps at ~10.3 MB PSS on a 1 GB Mi TV 4A) with sunrise/sunset palettes and Open-Meteo weather sync.",
    };
  }

  if (
    q.includes("movie") ||
    q.includes("graphrag") ||
    q.includes("neo4j") ||
    q.includes("pinecone")
  ) {
    return {
      tag: "PROJECT // GRAPHRAG MOVIE ENGINE",
      answer:
        "GraphRAG Movie Engine (2026) pairs Neo4j relational graphs with Pinecone vector search, Next.js, and LangChain.js to route factual, similarity, and descriptive queries accurately.",
    };
  }

  if (
    q.includes("pothole") ||
    q.includes("smart city") ||
    q.includes("yolo")
  ) {
    return {
      tag: "PROJECT // AI-SMART CITY",
      answer:
        "AI-Smart City (2026) uses React 19, FastAPI, YOLOv12, OpenCV, Cloudinary, and MongoDB Atlas for real-time crowdsourced pothole detection and municipal heatmaps.",
    };
  }

  if (q.includes("cabzy")) {
    return {
      tag: "PROJECT // CABZY",
      answer:
        "CABZY (2025) is a pre-AI full-stack MERN ride-hailing platform with dual JWT auth, WebSockets, HERE Maps, and dynamic fare calculation.",
    };
  }

  if (q.includes("placement") || q.includes("c++")) {
    return {
      tag: "PROJECT // PLACEMENT PREDICTOR",
      answer:
        "Placement Predictor (2026) is a modern C++17 neural network built from scratch with multi-threaded SGD and a distributed Parameter Server mode.",
    };
  }

  if (q.includes("spylt")) {
    return {
      tag: "PROJECT // SPYLT",
      answer:
        "Spylt (2026) is an Awwwards-style motion frontend showcase built with React 19, Tailwind CSS v4, and GSAP ScrollTrigger.",
    };
  }

  if (q.includes("ochi")) {
    return {
      tag: "PROJECT // OCHI",
      answer:
        "Ochi (2025) is an interactive agency frontend clone built with React, Tailwind CSS, Framer Motion, and Locomotive Scroll.",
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
      answer: `${personalInfo.name} is a Civil Engineering graduate from HBTU Kanpur (2022–2026, CGPA 7.8) turned Full Stack & GenAI engineer — ${experience[0].company} (2026), ${experience[1].company} Intern (Jun–Nov 2025), and Rank #1 on Unstop.`,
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
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const optionRefs = useRef([]);
  const lastFocusedRef = useRef(null);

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

  // Focus trap + restore focus on open/close
  useEffect(() => {
    if (isPaletteOpen) {
      lastFocusedRef.current = document.activeElement;
      const focusId = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });

      const handleTrap = (e) => {
        if (e.key !== "Tab" || !dialogRef.current) return;
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };

      document.addEventListener("keydown", handleTrap);
      return () => {
        cancelAnimationFrame(focusId);
        document.removeEventListener("keydown", handleTrap);
      };
    } else if (lastFocusedRef.current) {
      const prev = lastFocusedRef.current;
      lastFocusedRef.current = null;
      if (typeof prev.focus === "function") prev.focus();
    }
  }, [isPaletteOpen]);

  // Keep keyboard-selected row visible in scroll container
  useEffect(() => {
    if (!isPaletteOpen) return;
    optionRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex, isPaletteOpen]);

  const actions = useMemo(() => {
    const base = [
      {
        id: "go-contact",
        label: "Open Transmission Sheet (Contact)",
        hint: "/contact",
        category: "Navigate",
        keywords: "contact email hire role freelance inquiry",
        run: () => {
          closePalette();
          navigateWithTransition("/contact");
        },
      },
      {
        id: "go-lab",
        label: "Open Orbit Lab (Space Easter Egg)",
        hint: "/lab",
        category: "Navigate",
        keywords: "lab game asteroids slingshot space play easter egg",
        run: () => {
          closePalette();
          navigateWithTransition("/lab");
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
        keywords: "experience gruner blink tech nhai unstop hackathon 2025 2026",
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
        id: "download-resume",
        label: "Download Resume (PDF)",
        hint: "PDF",
        category: "Action",
        keywords: "resume cv pdf download hire",
        run: () => {
          closePalette();
          const a = document.createElement("a");
          a.href = about.resumeLink;
          a.download = "Resume_Avinash_Singh_FullStack.pdf";
          a.click();
        },
      },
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
        label: "Replay Monograph Cover Reveal",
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

  const reply = useMemo(() => getQuickFact(query), [query]);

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
        ref={dialogRef}
        className="w-full max-w-2xl bg-[#070707] border border-white/25 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/15">
          <span className="font-mono text-xs text-white/65">&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            aria-label="Search portfolio commands and experience"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder='Search experience, stack, or jump (e.g. "Gruner", "stack")...'
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-white/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            className="px-2 py-1 border border-white/25 font-mono text-[11px] uppercase text-white/70 hover:text-white hover:border-white/60"
          >
            ESC
          </button>
        </div>

        {/* Instant Portfolio Fact Lookup */}
        {reply && (
          <div className="px-5 py-4 bg-white/[0.04] border-b border-white/15">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/70">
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
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    soundEngine.playPing(680);
                    action.run();
                  }}
                  className={`w-full px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors ${
                    isSelected
                      ? "bg-white text-black"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-widest shrink-0 ${
                        isSelected ? "text-black/70" : "text-white/60"
                      }`}
                    >
                      {action.category}
                    </span>
                    <span className="text-sm font-medium truncate">
                      {action.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[11px] uppercase shrink-0 ${
                      isSelected ? "text-black/75" : "text-white/60"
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
        <div className="px-5 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-widest text-white/60">
          <span>↑↓ Navigate • ↵ Execute</span>
          <span>Hold X for X-Ray • ⌘K Toggle</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
