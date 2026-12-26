import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import useTime from "../hooks/useTime";
import { prefersReducedMotion } from "../utils/animations";
import { soundEngine } from "../utils/sound";
import Button from "../components/common/Button";
import SpaceArenaCanvas from "../components/contact/SpaceArenaCanvas";

const { personalInfo } = portfolioData;

const SOCIAL_TARGETS = [
  {
    id: "twitter",
    short: "TWITTER",
    label: "Twitter / X",
    url: personalInfo.contact.twitter,
    type: "link",
  },
  {
    id: "github",
    short: "GITHUB",
    label: "GitHub",
    url: personalInfo.contact.github,
    type: "link",
  },
  {
    id: "email",
    short: "EMAIL",
    label: "Email",
    url: personalInfo.contact.email,
    emailText: personalInfo.contact.emailLabel,
    type: "email",
  },
  {
    id: "linkedin",
    short: "LINKEDIN",
    label: "LinkedIn",
    url: personalInfo.contact.linkedin,
    type: "link",
  },
];

const ContactPage = () => {
  const { navigateWithTransition } = useTransitionContext();
  const time = useTime({ hour12: true, showZone: true });

  const coordRef = useRef(null);
  const arenaRef = useRef(null);
  const pillRefs = useRef([]);

  const [gameMode, setGameMode] = useState("asteroids"); // asteroids | slingshot
  const [stats, setStats] = useState({ score: 0, cleared: 0, orbitCount: 0 });
  const [zeroG, setZeroG] = useState(true);
  const [copied, setCopied] = useState(false);
  const [launchCount, setLaunchCount] = useState(0);
  const [hitNotice, setHitNotice] = useState(null);

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    scope: "Full Stack",
    message: "",
  });
  const [launchPhase, setLaunchPhase] = useState("idle");

  const unlockedPriority =
    gameMode === "asteroids" ? stats.cleared >= 5 : stats.orbitCount >= 3;

  // Handle when an asteroid tagged with a social link is hit by a missile
  const handleSocialHit = useCallback((social) => {
    if (!social) return;

    if (social.type === "email") {
      navigator.clipboard?.writeText(social.emailText).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      const win = window.open(social.url, "_blank", "noopener,noreferrer");
      setHitNotice({
        label: social.label,
        url: social.url,
        message: win
          ? `HIT: EMAIL COPIED & OPENING MAIL`
          : `HIT: EMAIL (${social.emailText}) COPIED ✓`,
      });
      return;
    }

    const win = window.open(social.url, "_blank", "noopener,noreferrer");
    setHitNotice({
      label: social.label,
      url: social.url,
      message: win
        ? `TARGET HIT: OPENED ${social.label.toUpperCase()} ↗`
        : `TARGET HIT: ${social.label.toUpperCase()} (CLICK TO OPEN ↗)`,
    });
  }, []);

  // Wide Open-Arena Zero-G Floating Contact Pills with Gravity Pull
  useEffect(() => {
    const arena = arenaRef.current;
    const pills = pillRefs.current.filter(Boolean);
    if (!arena || !pills.length) return;

    if (!zeroG || prefersReducedMotion()) {
      pills.forEach((el) => {
        gsap.to(el, {
          x: 0,
          y: 0,
          rotate: 0,
          duration: 0.55,
          ease: "elastic.out(1, 0.55)",
        });
      });
      return;
    }

    const bodies = pills.map((el, i) => ({
      el,
      x: 0,
      y: 0,
      vx: (i % 2 === 0 ? 1 : -1) * (0.45 + Math.random() * 0.5),
      vy: (Math.random() - 0.5) * 0.7,
      rot: 0,
      vrot: (Math.random() - 0.5) * 0.25,
    }));

    let pointer = { x: -9999, y: -9999 };
    const onMove = (e) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let rafId = null;
    const step = () => {
      const rect = arena.getBoundingClientRect();
      const maxX = Math.max(40, rect.width * 0.16);
      const maxY = 38;

      bodies.forEach((b) => {
        const elRect = b.el.getBoundingClientRect();
        const cx = elRect.left + elRect.width / 2;
        const cy = elRect.top + elRect.height / 2;

        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 18) {
          b.vx += (dx / dist) * 0.14;
          b.vy += (dy / dist) * 0.14;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.rot = gsap.utils.clamp(-8, 8, b.rot + b.vrot);

        if (b.x > maxX || b.x < -maxX) b.vx *= -0.88;
        if (b.y > maxY || b.y < -maxY) b.vy *= -0.88;

        b.x = Math.max(-maxX, Math.min(maxX, b.x));
        b.y = Math.max(-maxY, Math.min(maxY, b.y));
        b.vx *= 0.985;
        b.vy *= 0.985;

        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rot}deg)`;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
    };
  }, [zeroG]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.contact.emailLabel);
      setCopied(true);
      soundEngine.playPing(840);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.assign(personalInfo.contact.email);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) return;
    setLaunchCount((c) => c + 1);
    setLaunchPhase("sent");
    soundEngine.playRocketLaunch(1.2);
  };

  const scopeOptions = [
    "Full Stack",
    "GenAI / RAG",
    "Interactive UI",
    ...(unlockedPriority ? ["Priority Signal"] : []),
  ];

  return (
    <section
      data-blueprint="ContactSpace"
      className="min-h-screen relative px-4 sm:px-6 md:px-10 pt-22 md:pt-24 pb-8 flex flex-col justify-between gap-6 border-b border-white/20 overflow-hidden"
    >
      {/* Top Bar: Back + Game Mode Switchers */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
        <div className="flex items-center gap-4">
          <Button
            label="Home"
            onClick={() => navigateWithTransition("/")}
            variant="outline"
            icon={<i className="ri-arrow-left-line text-sm" />}
            className="!px-5 !py-2.5"
          />
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/45 block">
              Interactive Playground
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight leading-none text-white">
              Contact Space
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setGameMode("asteroids");
            }}
            className={`px-3.5 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              gameMode === "asteroids"
                ? "bg-white text-black border-white font-semibold"
                : "border-white/25 text-white/75 hover:border-white"
            }`}
            data-cursor-pointer
          >
            Asteroids
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setGameMode("slingshot");
            }}
            className={`px-3.5 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              gameMode === "slingshot"
                ? "bg-white text-black border-white font-semibold"
                : "border-white/25 text-white/75 hover:border-white"
            }`}
            data-cursor-pointer
          >
            Black-Hole Slingshot
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playThock();
              setZeroG((prev) => !prev);
            }}
            className={`px-3.5 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              zeroG
                ? "bg-white text-black border-white font-semibold"
                : "border-white/25 text-white/75 hover:border-white"
            }`}
            data-cursor-pointer
          >
            Zero-G: {zeroG ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Open Playable Space Arena */}
        <div
          ref={arenaRef}
          className="lg:col-span-7 xl:col-span-8 relative min-h-[54vh] lg:min-h-[68vh] border border-white/15 bg-black/50 overflow-hidden flex flex-col justify-between p-5 sm:p-6"
        >
          <SpaceArenaCanvas
            mode={gameMode}
            socials={SOCIAL_TARGETS}
            onStatsChange={setStats}
            onSocialHit={handleSocialHit}
            coordRef={coordRef}
            launchSignalCount={launchCount}
          />

          {/* Top Arena HUD */}
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 pointer-events-none select-none">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-white/80">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>
                  {gameMode === "asteroids"
                    ? "Armed Spaceship // Shoot Social Asteroids"
                    : "Black-Hole Gravity // Live"}
                </span>
              </span>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/50">
                {gameMode === "asteroids"
                  ? "Click / tap or press F to fire missiles • Hit TWITTER, GITHUB, EMAIL, LINKEDIN to launch links"
                  : "Sweep cursor near white orbs to pull into black-hole orbit • Click for gravity pulse"}
              </p>
            </div>

            <div className="text-right font-mono text-xs uppercase tracking-widest">
              <div className="text-white font-semibold tabular-nums">
                SCORE: {String(stats.score).padStart(4, "0")}
              </div>
              <div className="text-[10px] text-white/55 mt-0.5 tabular-nums">
                {gameMode === "asteroids"
                  ? `CLEARED: ${stats.cleared}`
                  : `ORBITING: ${stats.orbitCount}`}
              </div>
            </div>
          </div>

          {/* Center-Top Social Asteroid Hit Toast (Popup-blocker safe fallback) */}
          {hitNotice && (
            <div className="relative z-20 self-start my-auto">
              <a
                href={hitNotice.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-4 py-2 bg-white text-black font-mono text-[11px] font-bold uppercase tracking-widest shadow-xl hover:bg-neutral-200 transition-colors"
                data-cursor-pointer
              >
                <span>{hitNotice.message}</span>
                <i className="ri-arrow-right-up-line text-sm" />
              </a>
            </div>
          )}

          {/* Floating Zero-G Contact Pills along Open Arena Base */}
          <div className="relative z-10 pt-4">
            {unlockedPriority && (
              <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 bg-white text-black font-mono text-[10px] font-bold uppercase tracking-widest">
                <span>✓ Priority Frequency Unlocked in Form</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                ref={(el) => {
                  pillRefs.current[0] = el;
                }}
                type="button"
                onClick={handleCopyEmail}
                className="px-4 py-2 rounded-full border border-white/30 bg-black/85 text-xs font-mono uppercase tracking-wider hover:bg-white hover:text-black transition-colors will-change-transform"
                data-cursor-label={copied ? "COPIED ✓" : "COPY"}
              >
                {copied ? "Copied ✓" : personalInfo.contact.emailLabel}
              </button>

              <a
                ref={(el) => {
                  pillRefs.current[1] = el;
                }}
                href={personalInfo.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-white/30 bg-black/85 text-xs font-mono uppercase tracking-wider hover:bg-white hover:text-black transition-colors will-change-transform"
                data-cursor-pointer
              >
                LinkedIn ↗
              </a>

              <a
                ref={(el) => {
                  pillRefs.current[2] = el;
                }}
                href={personalInfo.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-white/30 bg-black/85 text-xs font-mono uppercase tracking-wider hover:bg-white hover:text-black transition-colors will-change-transform"
                data-cursor-pointer
              >
                GitHub ↗
              </a>

              <a
                ref={(el) => {
                  pillRefs.current[3] = el;
                }}
                href={personalInfo.contact.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-white/30 bg-black/85 text-xs font-mono uppercase tracking-wider hover:bg-white hover:text-black transition-colors will-change-transform"
                data-cursor-pointer
              >
                X ↗
              </a>
            </div>
          </div>
        </div>

        {/* Right Side Dock: Minimal Transmit Brief Console */}
        <div className="lg:col-span-5 xl:col-span-4 border border-white/20 bg-neutral-950/90 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between">
          {launchPhase === "sent" ? (
            <div className="my-auto py-8 flex flex-col items-start">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/55 mb-3">
                Beacon Launched // 200 OK
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight leading-none text-white">
                Signal Received
              </h2>
              <p className="mt-4 text-sm text-white/75 leading-relaxed">
                Thanks, {formState.name}. Your brief for{" "}
                <strong className="text-white">{formState.scope}</strong> fired
                into orbit. Open your mail client below to send directly as well.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  label="Open Mail App"
                  href={`mailto:${personalInfo.contact.emailLabel}?subject=${encodeURIComponent(
                    `[${formState.scope}] Inquiry from ${formState.name}`
                  )}&body=${encodeURIComponent(formState.message)}`}
                  variant="filled"
                  icon={<i className="ri-arrow-right-up-line text-sm" />}
                />
                <Button
                  label="Reset"
                  onClick={() => {
                    setLaunchPhase("idle");
                    setFormState({
                      name: "",
                      email: "",
                      scope: "Full Stack",
                      message: "",
                    });
                  }}
                  variant="outline"
                />
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 h-full justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-5">
                  <span className="font-mono text-xs uppercase tracking-widest text-white/75">
                    Transmit Brief
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/45">
                    Available
                  </span>
                </div>

                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                      Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Your name or studio"
                      className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                      Email *
                    </span>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="you@domain.com"
                      className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors"
                    />
                  </label>

                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
                      Scope
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {scopeOptions.map((opt) => {
                        const selected = formState.scope === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              soundEngine.playTick();
                              setFormState((prev) => ({ ...prev, scope: opt }));
                            }}
                            className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider transition-colors ${
                              selected
                                ? "bg-white text-black border-white font-semibold"
                                : "border-white/20 text-white/65 hover:border-white/60 hover:text-white"
                            }`}
                            data-cursor-pointer
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                      Message
                    </span>
                    <textarea
                      rows={3}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      placeholder="What are we building together?"
                      className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors resize-none"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/15">
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                  Reply &lt; 24h
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
                  data-cursor-pointer
                >
                  <span>Launch Signal</span>
                  <i className="ri-send-plane-fill text-sm" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Telemetry Footer Strip */}
      <div className="relative z-10 pt-3 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-widest text-white/45">
        <div className="flex items-center gap-5">
          <span>{personalInfo.coordinates} • INDIA</span>
          <span ref={coordRef} className="hidden sm:inline tabular-nums">
            X:0000 Y:0000
          </span>
        </div>
        <span>IST: {time}</span>
      </div>
    </section>
  );
};

export default ContactPage;
