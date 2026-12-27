import { useRef, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMenu, useAppState } from "../../../context/hooks";
import { smoothScrollTo } from "../../../hooks/useLenis";
import { portfolioData } from "../../../data/portfolioData";
import useTime from "../../../hooks/useTime";
import { prefersReducedMotion } from "../../../utils/animations";
import { soundEngine } from "../../../utils/sound";
import {
  STAIR_INDICES,
  STAIR_COLUMN_CLASS,
  STAIR_COVER_TWEEN,
  STAIR_UNVEIL_TWEEN,
} from "../../../utils/stairTransition";
import RollLink from "../../ui/RollLink";
import Icon from "../../ui/Icon";

gsap.registerPlugin(ScrollTrigger);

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
  const { soundEnabled, toggleSound, openPalette } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const openPaletteAfterCloseRef = useRef(false);
  const tlRef = useRef(null);
  const hasMountedOpenRef = useRef(false);
  const pendingHrefRef = useRef(null);
  const pathnameRef = useRef(location.pathname);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (isMenuOpen) {
      lastFocusedRef.current = document.activeElement;
      const focusId = requestAnimationFrame(() => closeBtnRef.current?.focus());

      const handleTrap = (e) => {
        if (e.key !== "Tab") return;
        const focusables = root.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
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

      root.addEventListener("keydown", handleTrap);
      return () => {
        cancelAnimationFrame(focusId);
        root.removeEventListener("keydown", handleTrap);
      };
    } else if (lastFocusedRef.current) {
      const prev = lastFocusedRef.current;
      lastFocusedRef.current = null;
      if (typeof prev.focus === "function" && !openPaletteAfterCloseRef.current) {
        prev.focus();
      }
    }
  }, [isMenuOpen]);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const stairs = root.querySelectorAll(".menu-stair");
    const navWrap = root.querySelector(".menu-nav");
    const rows = root.querySelectorAll(".menu-row-inner");
    const chrome = root.querySelectorAll(".menu-chrome");

    if (prefersReducedMotion()) {
      gsap.set(root, { display: isMenuOpen ? "flex" : "none" });
      gsap.set(stairs, { yPercent: 0 });
      gsap.set(navWrap, { opacity: 1 });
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

        // Shared 8-column stair cover (0.66s) + 3D perspective menu reveal (>= 1.15s)
        tl.set(root, { display: "flex", pointerEvents: "auto" })
          .set(stairs, { yPercent: -100 })
          .set(navWrap, { opacity: 1 })
          .add(() => soundEngine.playSweep())
          .set(rows, {
            rotateX: -75,
            y: 28,
            opacity: 0,
            transformOrigin: "50% 0%",
          })
          .set(chrome, { opacity: 0, y: 12 })
          .to(stairs, STAIR_COVER_TWEEN)
          .to(
            rows,
            {
              rotateX: 0,
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.055,
              ease: "power3.out",
            },
            0.52
          )
          .to(
            chrome,
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power3.out",
            },
            0.66
          );
      } else if (hasMountedOpenRef.current) {
        const targetHref = pendingHrefRef.current;
        pendingHrefRef.current = null;

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(root, { display: "none", pointerEvents: "none" });
            ScrollTrigger.refresh();
            if (openPaletteAfterCloseRef.current) {
              openPaletteAfterCloseRef.current = false;
              openPalette();
            }
          },
        });
        tlRef.current = tl;

        // Shared 8-column stair unveil (>= 1.05s total, exact same exit as page transitions)
        tl.to(chrome, {
          opacity: 0,
          y: -10,
          duration: 0.25,
          ease: "power2.in",
        })
          .to(
            navWrap,
            {
              opacity: 0,
              duration: 0.28,
              ease: "power2.in",
            },
            0
          )
          .to(
            rows,
            {
              opacity: 0,
              y: -16,
              duration: 0.25,
              stagger: 0.02,
              ease: "power2.in",
            },
            0
          )
          .add(() => {
            if (targetHref) {
              if (targetHref.startsWith("/")) {
                if (pathnameRef.current !== targetHref) {
                  navigate(targetHref);
                }
                window.scrollTo(0, 0);
                requestAnimationFrame(() => {
                  smoothScrollTo(0, { immediate: true });
                  ScrollTrigger.refresh();
                });
              } else {
                if (pathnameRef.current !== "/") {
                  navigate("/");
                  window.scrollTo(0, 0);
                }
                requestAnimationFrame(() => {
                  smoothScrollTo(targetHref, { immediate: true });
                  ScrollTrigger.refresh();
                });
              }
            }
            soundEngine.playSweep();
          }, 0.34)
          .to(stairs, STAIR_UNVEIL_TWEEN, 0.38);
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isMenuOpen, navigate, openPalette]);

  const handleNavClick = (href) => {
    pendingHrefRef.current = href;
    closeMenu();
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
      {/* Shared 8-Column Stair Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex h-full w-full pointer-events-none"
      >
        {STAIR_INDICES.map((col) => (
          <div key={col} className={`menu-stair ${STAIR_COLUMN_CLASS}`} />
        ))}
      </div>

      {/* Top Bar inside Overlay */}
      <div className="menu-chrome relative z-10 flex items-center justify-between px-6 py-5 md:px-10 md:py-7">
        <button
          type="button"
          onClick={() => handleNavClick("/")}
          className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight leading-none hover:opacity-75 transition-opacity"
          data-cursor-pointer
        >
          {personalInfo.name}
        </button>

        {/* Larger, Darker Minimalist Close Button (X) */}
        <button
          ref={closeBtnRef}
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

      {/* Center Menu Rows: 4 Items */}
      <nav
        aria-label="Full screen navigation"
        className="menu-nav relative z-10 flex flex-col justify-center w-full my-auto"
      >
        {navLinks.map((link) => (
          <div
            key={link.label}
            onMouseEnter={() => soundEngine.playTick()}
            className="menu-row relative border-t border-white/20 last:border-b overflow-hidden"
          >
            <button
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="menu-row-inner w-full py-5 sm:py-6 md:py-7 px-6 md:px-10 flex items-center justify-center relative group text-center focus:outline-none"
              data-cursor-pointer
            >
              <span className="font-display text-[clamp(2.5rem,7.8vh,6.25rem)] font-bold uppercase leading-[0.88] tracking-tight text-white">
                {link.label}
              </span>

              <span className="hidden sm:inline-block absolute left-6 md:left-10 font-mono text-xs text-white/40">
                {link.badge}
              </span>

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
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-widest text-white/60">
          <span className="inline-flex items-center gap-2">
            <Icon name="ri-global-line" className="text-sm" />
            {isMenuOpen && <MenuClock />}
          </span>
          <button
            type="button"
            onClick={toggleSound}
            className="px-2.5 py-1 border border-white/20 text-[10px] hover:border-white hover:text-white transition-colors"
            data-cursor-pointer
          >
            SOUND: {soundEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => {
              openPaletteAfterCloseRef.current = true;
              closeMenu();
            }}
            className="px-2.5 py-1 border border-white/25 text-[11px] hover:border-white hover:text-white transition-colors"
            data-cursor-pointer
          >
            ⌘K SEARCH
          </button>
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
