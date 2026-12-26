import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../../data/portfolioData";
import useTime from "../../hooks/useTime";
import { smoothScrollTo, subscribeScrollState } from "../../hooks/useLenis";
import { prefersReducedMotion } from "../../utils/animations";
import RollLink from "../ui/RollLink";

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

const Footer = () => {
  const footerRef = useRef(null);
  const ctaWrapRef = useRef(null);
  const time = useTime({ hour12: true, showZone: true });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!footerRef.current) return;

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

    // Subtle velocity skew on huge closing display CTA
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
  }, []);

  const handleCopyEmail = async () => {
    const emailAddress = personalInfo.contact.emailLabel;
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = personalInfo.contact.email;
    }
  };

  const socialLinks = [
    { label: "LinkedIn", href: personalInfo.contact.linkedin },
    { label: "GitHub", href: personalInfo.contact.github },
    { label: "Twitter / X", href: personalInfo.contact.twitter },
  ];

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="pt-20 md:pt-28 px-6 md:px-10 pb-8 flex flex-col justify-between min-h-[82vh] md:min-h-[88vh] relative overflow-hidden"
    >
      {/* Unified Section Header (05) */}
      <div className="flex items-center gap-4 opacity-60">
        <span className="text-xs font-mono">05</span>
        <h3 className="text-xs font-bold uppercase tracking-widest">
          Get in touch
        </h3>
      </div>

      {/* Centered Monumental CTA */}
      <div
        ref={ctaWrapRef}
        className="my-auto py-16 md:py-20 flex flex-col items-center text-center will-change-transform"
      >
        <div className="bounding">
          <h2 className="boundingElem font-display text-huge font-bold uppercase leading-[0.84] tracking-tighter text-white">
            Let&apos;s Work
          </h2>
        </div>
        <div className="bounding">
          <h2 className="boundingElem font-display text-huge font-bold uppercase leading-[0.84] tracking-tighter text-white">
            Together
          </h2>
        </div>

        {/* Centered Social & Click-to-Copy Email Row */}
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

      {/* Bottom Hairline Bar */}
      <div className="border-t border-white/20 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono uppercase tracking-wider text-white/55">
        <div className="flex items-center gap-3">
          <span>
            © {new Date().getFullYear()} {personalInfo.name}
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-white/45">
            <span className="w-1.5 h-1.5 rounded-full bg-white/80 inline-block" />
            <span>{getIstStatus()}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <span>LOCAL TIME: {time}</span>
          <RollLink
            label="Back to Top"
            onClick={() => smoothScrollTo(0)}
            arrowUp
            className="text-white/75 hover:text-white transition-colors uppercase"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
