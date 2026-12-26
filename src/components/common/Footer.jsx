import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import { useAppState, useTransitionContext } from "../../context/hooks";
import useTime from "../../hooks/useTime";
import { smoothScrollTo, subscribeScrollState } from "../../hooks/useLenis";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";
import RollLink from "../ui/RollLink";
import KineticHeadline from "../ui/KineticHeadline";

gsap.registerPlugin(ScrollTrigger);

const { personalInfo } = portfolioData;

function getIstStatus() {
  const istHour = Number(
    new Date().toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    })
  );
  if (istHour >= 8 && istHour <= 23) return "Active Now";
  return "Late Night Build";
}

const FooterControlsBar = ({
  time,
  soundEnabled,
  toggleSound,
  isXray,
  toggleXray,
  openPalette,
  navigateWithTransition,
}) => (
  <div className="relative z-10 border-t border-white/20 pt-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-wider text-white/65">
    <div className="flex flex-wrap items-center gap-4">
      <span>
        © {new Date().getFullYear()} {personalInfo.name}
      </span>
      <span className="hidden sm:inline-flex items-center gap-1.5 text-white/65">
        <span className="w-1.5 h-1.5 rounded-full bg-white/80 inline-block" />
        <span>{getIstStatus()}</span>
      </span>
    </div>

    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
      <button
        type="button"
        onClick={() => navigateWithTransition("/lab")}
        className="hover:text-white transition-colors uppercase"
        data-cursor-pointer
      >
        [ Orbit Lab ↗ ]
      </button>
      <button
        type="button"
        onClick={toggleSound}
        className="hover:text-white transition-colors uppercase"
        data-cursor-pointer
      >
        [ Sound: {soundEnabled ? "ON" : "OFF"} ]
      </button>
      <button
        type="button"
        onClick={toggleXray}
        className="hidden sm:inline hover:text-white transition-colors uppercase"
        data-cursor-pointer
      >
        [ X-Ray: {isXray ? "ON" : "OFF"} ]
      </button>
      <button
        type="button"
        onClick={openPalette}
        className="hover:text-white transition-colors uppercase"
        data-cursor-pointer
      >
        [ ⌘K Search ]
      </button>
      <span>LOCAL TIME: {time}</span>
      <RollLink
        label="Back to Top"
        onClick={() => smoothScrollTo(0)}
        arrowUp
        className="text-white/80 hover:text-white transition-colors uppercase"
      />
    </div>
  </div>
);

const Footer = ({ showIndex = true, compact = false }) => {
  const footerRef = useRef(null);
  const ctaWrapRef = useRef(null);

  const { soundEnabled, toggleSound, isXray, toggleXray, openPalette } =
    useAppState();
  const { navigateWithTransition } = useTransitionContext();
  const time = useTime({ hour12: true, showZone: true });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (compact || !footerRef.current) return;

    const elems = footerRef.current.querySelectorAll(".boundingElem");
    if (prefersReducedMotion()) {
      gsap.set(elems, { y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(elems, {
        y: 0,
        duration: 1.1,
        stagger: 0.14,
        ease: "power4.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });
    }, footerRef);

    let unsubscribe = () => {};
    let skewReset = null;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (ctaWrapRef.current && !isTouch) {
      const skewTo = gsap.quickTo(ctaWrapRef.current, "skewY", {
        duration: 0.35,
        ease: "power3.out",
      });
      unsubscribe = subscribeScrollState(({ velocity }) => {
        const clamped = gsap.utils.clamp(-1.2, 1.2, velocity * 0.04);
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
  }, [compact]);

  const handleAmbientMove = (e) => {
    if (!footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    footerRef.current.style.setProperty("--fx", `${e.clientX - rect.left}px`);
    footerRef.current.style.setProperty("--fy", `${e.clientY - rect.top}px`);
  };

  const handleCopyEmail = async () => {
    const emailAddress = personalInfo.contact.emailLabel;
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      soundEngine.playPing(820);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.assign(personalInfo.contact.email);
    }
  };

  const socialLinks = [
    { label: "LinkedIn", href: personalInfo.contact.linkedin },
    { label: "GitHub", href: personalInfo.contact.github },
    { label: "Twitter / X", href: personalInfo.contact.twitter },
  ];

  const controlsProps = {
    time,
    soundEnabled,
    toggleSound,
    isXray,
    toggleXray,
    openPalette,
    navigateWithTransition,
  };

  if (compact) {
    return (
      <footer
        data-blueprint="FooterCompact"
        className="px-6 md:px-10 pb-8 pt-6 bg-black relative z-10"
      >
        <FooterControlsBar {...controlsProps} />
      </footer>
    );
  }

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-blueprint="Footer"
      onMouseMove={handleAmbientMove}
      className="pt-20 md:pt-28 px-6 md:px-10 pb-8 flex flex-col justify-between min-h-[84vh] md:min-h-[88vh] bg-black relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-70"
        style={{
          background:
            "radial-gradient(520px circle at var(--fx, 50%) var(--fy, 50%), rgba(255,255,255,0.035), transparent 65%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-4 opacity-75">
          {showIndex && <span className="text-xs font-mono">05</span>}
          <h3 className="text-xs font-bold uppercase tracking-widest">
            Get in touch
          </h3>
        </div>

        <RollLink
          label="Contact Sheet"
          onClick={() => navigateWithTransition("/contact")}
          arrow
          className="text-xs font-mono uppercase tracking-widest text-white/70 hover:text-white transition-colors"
        />
      </div>

      <div
        ref={ctaWrapRef}
        className="relative z-10 my-auto py-16 md:py-20 flex flex-col items-center text-center will-change-transform"
      >
        <div className="bounding">
          <h2 className="boundingElem font-display text-huge font-bold uppercase leading-[0.84] tracking-tighter text-white">
            <KineticHeadline text="Let's Work" baseColor="#ffffff" />
          </h2>
        </div>
        <div className="bounding">
          <h2 className="boundingElem font-display text-huge font-bold uppercase leading-[0.84] tracking-tighter text-white">
            <KineticHeadline text="Together" baseColor="#ffffff" />
          </h2>
        </div>

        <ul className="mt-10 md:mt-14 flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-12">
          {socialLinks.map((item) => (
            <li key={item.label}>
              <RollLink
                label={item.label}
                href={item.href}
                external
                arrow
                className="text-base sm:text-xl md:text-2xl font-light tracking-tight text-white/85 hover:text-white transition-colors"
              />
            </li>
          ))}
          <li>
            <RollLink
              label={copied ? "Copied ✓" : "Email"}
              onClick={handleCopyEmail}
              arrow={!copied}
              cursorLabel={copied ? "COPIED ✓" : "COPY"}
              className="text-base sm:text-xl md:text-2xl font-light tracking-tight text-white/85 hover:text-white transition-colors"
            />
          </li>
        </ul>
      </div>

      <FooterControlsBar {...controlsProps} />
    </footer>
  );
};

export default Footer;
