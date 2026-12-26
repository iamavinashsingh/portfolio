import { useState, useRef, useCallback } from "react";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import { soundEngine } from "../utils/sound";
import Button from "../components/common/Button";
import SpaceArenaCanvas from "../components/contact/SpaceArenaCanvas";
import Icon from "../components/ui/Icon";

const { personalInfo } = portfolioData;

const SOCIAL_TARGETS = [
  { id: "twitter", short: "TWITTER", label: "Twitter / X", url: personalInfo.contact.twitter, type: "link" },
  { id: "github", short: "GITHUB", label: "GitHub", url: personalInfo.contact.github, type: "link" },
  { id: "email", short: "EMAIL", label: "Email", url: personalInfo.contact.email, emailText: personalInfo.contact.emailLabel, type: "email" },
  { id: "linkedin", short: "LINKEDIN", label: "LinkedIn", url: personalInfo.contact.linkedin, type: "link" },
];

const LabPage = () => {
  const { navigateWithTransition } = useTransitionContext();
  const coordRef = useRef(null);

  const [mode, setMode] = useState("asteroids");
  const [stats, setStats] = useState({ score: 0, cleared: 0, orbitCount: 0 });
  const [hitNotice, setHitNotice] = useState(null);

  const handleSocialHit = useCallback((social) => {
    if (!social) return;
    if (social.type === "email") {
      navigator.clipboard?.writeText(social.emailText).catch(() => {});
      setHitNotice({ label: social.label, url: social.url, message: "EMAIL COPIED — OPEN MAIL ↗" });
      return;
    }
    setHitNotice({ label: social.label, url: social.url, message: `TARGET LOCKED: OPEN ${social.label.toUpperCase()} ↗` });
  }, []);

  const switchMode = (next) => {
    soundEngine.playTick();
    setMode(next);
    setHitNotice(null);
  };

  return (
    <section
      data-blueprint="OrbitLab"
      className="bg-black text-[#f5f5f5] min-h-screen px-6 md:px-10 pt-24 pb-10 flex flex-col gap-6 border-b border-white/15"
    >
      <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/15">
        <div className="flex items-center gap-4">
          <Button
            label="Contact"
            variant="outline"
            onClick={() => navigateWithTransition("/contact")}
            icon={<Icon name="ri-arrow-left-line" className="text-sm" />}
            className="!px-5 !py-2.5"
          />
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/60 block">
              Interactive Playground
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight leading-none text-white">
              Orbit Lab
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {["asteroids", "slingshot"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`px-4 py-1.5 rounded-full border font-mono text-[11px] uppercase tracking-wider transition-colors ${
                mode === m
                  ? "bg-white text-black border-white font-semibold"
                  : "border-white/25 text-white/75 hover:border-white"
              }`}
              data-cursor-pointer
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto flex-1 min-h-[64vh] relative border border-white/15 bg-black overflow-hidden p-5 sm:p-6 flex flex-col justify-between">
        <SpaceArenaCanvas
          mode={mode}
          socials={SOCIAL_TARGETS}
          onStatsChange={setStats}
          onSocialHit={handleSocialHit}
          coordRef={coordRef}
          launchSignalCount={0}
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 pointer-events-none select-none">
          <div className="font-mono text-[11px] uppercase tracking-wider text-white/70">
            {mode === "asteroids"
              ? "Tap canvas or press F to fire · Hit TWITTER, GITHUB, EMAIL, LINKEDIN to reveal links"
              : "Sweep cursor near white orbs to pull into black-hole orbit · Tap for pulse"}
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-white text-right tabular-nums">
            <div>SCORE: {String(stats.score).padStart(4, "0")}</div>
            <div className="text-[11px] text-white/65">
              {mode === "asteroids" ? `CLEARED: ${stats.cleared}` : `ORBITING: ${stats.orbitCount}`}
            </div>
          </div>
        </div>

        {hitNotice && (
          <div className="relative z-20 self-start">
            <a
              href={hitNotice.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-mono text-[11px] font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
              data-cursor-pointer
            >
              <span>{hitNotice.message}</span>
              <Icon name="ri-arrow-right-up-line" className="text-sm" />
            </a>
          </div>
        )}
      </div>

      <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between font-mono text-[11px] uppercase tracking-widest text-white/60">
        <span>{personalInfo.coordinates}</span>
        <span ref={coordRef} className="tabular-nums">X:0000 Y:0000</span>
      </div>
    </section>
  );
};

export default LabPage;
