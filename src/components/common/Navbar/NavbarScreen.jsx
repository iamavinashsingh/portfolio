import { useRef, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useMenu } from "../../../context/hooks";
import { smoothScrollTo } from "../../../hooks/useLenis";
import { portfolioData } from "../../../data/portfolioData";
import useTime from "../../../hooks/useTime";
import { prefersReducedMotion } from "../../../utils/animations";
import RollLink from "../../ui/RollLink";

const { navLinks = [], personalInfo } = portfolioData;

const MarqueePill = ({ link }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!link.previewImage || imgFailed) {
    return (
      <span className="inline-flex items-center justify-center w-24 sm:w-32 h-9 sm:h-11 rounded-full bg-black text-white text-xs font-mono uppercase tracking-widest shrink-0">
        {link.badge}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center w-24 sm:w-32 h-9 sm:h-11 rounded-full overflow-hidden bg-black shrink-0 border border-black/20">
      <img
        src={link.previewImage}
        alt=""
        className="w-full h-full object-cover grayscale contrast-125"
        onError={() => setImgFailed(true)}
      />
    </span>
  );
};

const MenuClock = () => {
  const time = useTime({ hour12: false });
  return <span>INDIA_{time}</span>;
};

const NavbarScreen = () => {
  const { isMenuOpen, closeMenu } = useMenu();
  const location = useLocation();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const tlRef = useRef(null);
  const hasMountedOpenRef = useRef(false);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const stairs = root.querySelectorAll(".menu-stair");
    const rows = root.querySelectorAll(".menu-row-inner");
    const chrome = root.querySelectorAll(".menu-chrome");

    if (prefersReducedMotion()) {
      gsap.set(root, { display: isMenuOpen ? "flex" : "none" });
      gsap.set(stairs, { yPercent: 0 });
      gsap.set(rows, { rotateX: 0, opacity: 1, y: 0 });
      gsap.set(chrome, { opacity: 1, y: 0 });
      return;
    }

    if (tlRef.current) {
      tlRef.current.kill();
    }

    const ctx = gsap.context(() => {
      if (isMenuOpen) {
        hasMountedOpenRef.current = true;
        const tl = gsap.timeline();
        tlRef.current = tl;

        tl.set(root, { display: "flex" })
          .set(stairs, { yPercent: -100 })
          .set(rows, {
            rotateX: -75,
            y: 28,
            opacity: 0,
            transformOrigin: "50% 0%",
          })
          .set(chrome, { opacity: 0, y: 12 })
          .to(stairs, {
            yPercent: 0,
            duration: 0.42,
            stagger: { amount: 0.16, from: "start" },
            ease: "power4.inOut",
          })
          .to(
            rows,
            {
              rotateX: 0,
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.065,
              ease: "power3.out",
            },
            "-=0.12"
          )
          .to(
            chrome,
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power3.out",
            },
            "-=0.35"
          );
      } else if (hasMountedOpenRef.current) {
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(root, { display: "none" });
          },
        });
        tlRef.current = tl;

        tl.to(chrome, {
          opacity: 0,
          y: -10,
          duration: 0.2,
          ease: "power2.in",
        })
          .to(
            rows,
            {
              opacity: 0,
              y: -20,
              duration: 0.24,
              stagger: 0.03,
              ease: "power2.in",
            },
            0
          )
          .to(
            stairs,
            {
              yPercent: 100,
              duration: 0.42,
              stagger: { amount: 0.14, from: "end" },
              ease: "power4.inOut",
            },
            "-=0.12"
          );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isMenuOpen]);

  const handleNavClick = (href) => {
    if (href.startsWith("/")) {
      if (location.pathname !== href) {
        navigate(href);
        window.scrollTo(0, 0);
      } else {
        smoothScrollTo(0);
      }
      closeMenu();
      return;
    }

    if (location.pathname !== "/") {
      navigate("/");
      window.scrollTo(0, 0);
      closeMenu();
      setTimeout(() => smoothScrollTo(href), 520);
      return;
    }

    closeMenu();
    setTimeout(() => smoothScrollTo(href), 420);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isMenuOpen}
      aria-label="Site navigation menu"
      className="fixed inset-0 z-50 hidden flex-col justify-between text-white overflow-hidden"
      style={{ perspective: "1000px" }}
    >
      {/* 5-Column Stair Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex h-full w-full pointer-events-none"
      >
        {[0, 1, 2, 3, 4].map((col) => (
          <div
            key={col}
            className="menu-stair h-full w-1/5 bg-[#050505] border-r border-white/[0.05] last:border-r-0"
          />
        ))}
      </div>

      {/* Top Bar inside Overlay */}
      <div className="menu-chrome relative z-10 flex items-center justify-between px-6 py-5 md:px-10 md:py-7">
        <button
          type="button"
          onClick={() => handleNavClick("/")}
          className="font-bold text-base md:text-lg tracking-tight hover:opacity-75 transition-opacity"
          data-cursor-pointer
        >
          {personalInfo.name}
        </button>

        {/* Larger, Darker Minimalist Close Button (X) */}
        <button
          type="button"
          onClick={closeMenu}
          aria-label="Close navigation menu"
          className="group relative w-16 h-16 md:w-20 md:h-20 -mr-2 flex items-center justify-center rounded-full bg-neutral-950/80 hover:bg-neutral-900 transition-colors duration-300 focus:outline-none"
          data-cursor-pointer
        >
          <span className="absolute w-9 md:w-12 h-[2px] md:h-[2.5px] bg-white/35 group-hover:bg-white/85 rotate-45 group-hover:rotate-[135deg] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
          <span className="absolute w-9 md:w-12 h-[2px] md:h-[2.5px] bg-white/35 group-hover:bg-white/85 -rotate-45 group-hover:rotate-45 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
        </button>
      </div>

      {/* Center Menu Rows: Strictly 4 Items (Projects, Skills, About Me, Contact) */}
      <nav
        aria-label="Full screen navigation"
        className="relative z-10 flex flex-col justify-center w-full my-auto"
      >
        {navLinks.map((link) => (
          <div
            key={link.label}
            className="menu-row relative border-t border-white/20 last:border-b overflow-hidden"
          >
            <button
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="menu-row-inner w-full py-5 sm:py-6 md:py-7 px-6 md:px-10 flex items-center justify-center relative group text-center focus:outline-none"
              data-cursor-pointer
            >
              {/* Default Centered Display Title */}
              <span className="font-display text-[clamp(2.5rem,7.8vh,6.25rem)] font-bold uppercase leading-[0.88] tracking-tight text-white">
                {link.label}
              </span>

              {/* Small Index Badge on Left (Desktop) */}
              <span className="hidden sm:inline-block absolute left-6 md:left-10 font-mono text-xs text-white/40">
                {link.badge}
              </span>

              {/* K72-Inspired Hover Marquee Strip */}
              <div
                aria-hidden="true"
                className="menu-marquee-strip absolute inset-0 bg-[#f5f5f5] text-black flex items-center overflow-hidden pointer-events-none"
              >
                <div className="menu-marquee-track items-center">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex items-center gap-6 pr-6">
                      <span className="font-display text-[clamp(2.5rem,7.8vh,6.25rem)] font-bold uppercase leading-[0.88] tracking-tight whitespace-nowrap">
                        {link.marqueeText}
                      </span>
                      <MarqueePill link={link} />
                      <span className="font-display text-[clamp(2.5rem,7.8vh,6.25rem)] font-bold uppercase leading-[0.88] tracking-tight whitespace-nowrap">
                        {link.secondaryText}
                      </span>
                      <MarqueePill link={link} />
                    </div>
                  ))}
                </div>
              </div>
            </button>
          </div>
        ))}
      </nav>

      {/* Bottom Metadata & Social Strip */}
      <div className="menu-chrome relative z-10 px-6 py-5 md:px-10 md:py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/60">
          <i className="ri-global-line text-sm" aria-hidden="true" />
          {isMenuOpen && <MenuClock />}
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-semibold uppercase tracking-widest">
          <RollLink
            label="LinkedIn"
            href={personalInfo.contact.linkedin}
            external
            arrow
            className="text-white/70 hover:text-white transition-colors"
          />
          <RollLink
            label="GitHub"
            href={personalInfo.contact.github}
            external
            arrow
            className="text-white/70 hover:text-white transition-colors"
          />
          <RollLink
            label="Twitter / X"
            href={personalInfo.contact.twitter}
            external
            arrow
            className="text-white/70 hover:text-white transition-colors"
          />
        </div>
      </div>
    </div>
  );
};

export default NavbarScreen;
