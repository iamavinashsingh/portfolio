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

const MarqueePill = ({
  image,
  badge,
  cover = true,
  pillBg = "#ffffff",
  monoClass = "grayscale contrast-[1.22]",
  shouldLoad = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!image || imgFailed || !shouldLoad) {
    return (
      <span className="inline-flex items-center justify-center w-[clamp(5.5rem,12vw,9rem)] h-[clamp(2.5rem,8vh,5.4rem)] rounded-full bg-black text-white text-xs font-mono uppercase tracking-widest shrink-0">
        {badge}
      </span>
    );
  }

  if (!cover) {
    return (
      <span
        style={{ backgroundColor: pillBg }}
        className="inline-flex items-center justify-center w-[clamp(5.8rem,12vw,9.6rem)] h-[clamp(2.6rem,8.4vh,5.5rem)] rounded-full overflow-hidden shrink-0 border border-black/20 px-4 py-2 sm:px-5 sm:py-2.5"
      >
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-contain ${monoClass}`}
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center w-[clamp(7.2rem,16vw,12.5rem)] h-[clamp(2.6rem,8.4vh,5.5rem)] rounded-full overflow-hidden bg-black shrink-0 border border-black/20">
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        className={`w-full h-full object-cover ${monoClass}`}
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

  const [menuActivated, setMenuActivated] = useState(false);
  const [prevOpen, setPrevOpen] = useState(isMenuOpen);
  if (isMenuOpen !== prevOpen) {
    setPrevOpen(isMenuOpen);
    if (isMenuOpen && !menuActivated) setMenuActivated(true);
  }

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

  // Kill any active timeline only on unmount so open→close never reverts mid-flight state
  useEffect(() => {
    return () => {
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const stairs = root.querySelectorAll(".menu-stair");
    const navWrap = root.querySelector(".menu-nav");
    const rows = root.querySelectorAll(".menu-row");
    const chrome = root.querySelectorAll(".menu-chrome");

    if (prefersReducedMotion()) {
      gsap.set(root, { display: isMenuOpen ? "flex" : "none" });
      gsap.set(stairs, { yPercent: 0 });
      gsap.set(navWrap, { opacity: 1 });
      gsap.set(rows, { rotateX: 0, opacity: 1 });
      gsap.set(chrome, { opacity: 1, y: 0 });
      return;
    }

    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }

    if (isMenuOpen) {
      const wasHidden = getComputedStyle(root).display === "none";
      hasMountedOpenRef.current = true;
      const tl = gsap.timeline();
      tlRef.current = tl;

      // K72 choreography: pure black stairs drop straight down while each row + top hairline
      // hinges downward sequentially in 3D perspective (rotateX -90 → 0).
      tl.set(root, { display: "flex", pointerEvents: "auto" });
      if (wasHidden) {
        tl.set(stairs, { yPercent: -100 });
      }
      tl.set(navWrap, { opacity: 1 })
        .add(() => soundEngine.playSweep())
        .set(rows, {
          rotateX: -90,
          opacity: 0,
          transformOrigin: "50% 0%",
        })
        .set(chrome, { opacity: 0, y: 10 })
        .to(stairs, STAIR_COVER_TWEEN, 0)
        .to(
          rows,
          {
            rotateX: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.085,
            ease: "power3.out",
          },
          0.18
        )
        .to(
          chrome,
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            ease: "power3.out",
          },
          0.28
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

      // Crisp reverse close: keep overlay visible while text & chrome fade out swiftly,
      // then lift pure black stairs straight back UP (yPercent: -100) right-to-left.
      tl.set(root, { display: "flex", pointerEvents: "none" })
        .to(
          chrome,
          {
            opacity: 0,
            y: -8,
            duration: 0.16,
            ease: "power2.in",
          },
          0
        )
        .to(
          rows,
          {
            opacity: 0,
            duration: 0.16,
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
        }, 0.18)
        .to(stairs, STAIR_UNVEIL_TWEEN, 0.2);
    }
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

        {/* Crisp Minimalist Close Button (X) */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={closeMenu}
          aria-label="Close navigation menu"
          className="group relative w-16 h-16 md:w-20 md:h-20 -mr-2 flex items-center justify-center rounded-full bg-transparent focus:outline-none"
          data-cursor-pointer
        >
          <span className="absolute w-11 md:w-14 h-[1.5px] bg-white/75 group-hover:bg-white rotate-45 group-hover:rotate-[135deg] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
          <span className="absolute w-11 md:w-14 h-[1.5px] bg-white/75 group-hover:bg-white -rotate-45 group-hover:rotate-45 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
        </button>
      </div>

      {/* Center Menu Rows: 4 Monumental Fixed-Height Monochrome Strips */}
      <nav
        aria-label="Full screen navigation"
        style={{ perspective: "1200px" }}
        className="menu-nav relative z-10 flex flex-col justify-center w-full my-auto"
      >
        {navLinks.map((link) => {
          const items = link.marqueeItems?.length
            ? link.marqueeItems
            : [
                {
                  text: link.marqueeText,
                  image: link.previewImage,
                  cover: false,
                  pillBg: "#ffffff",
                  monoClass: "grayscale contrast-[1.22]",
                },
                {
                  text: link.secondaryText,
                  image: link.previewImage,
                  cover: false,
                  pillBg: "#ffffff",
                  monoClass: "grayscale contrast-[1.22]",
                },
              ];
          const marqueeDuration = Math.max(14, items.length * 4.5);

          return (
            <div
              key={link.label}
              onMouseEnter={() => soundEngine.playTick()}
              style={{ transformOrigin: "50% 0%" }}
              className="menu-row group relative border-t border-white/25 last:border-b overflow-hidden will-change-transform"
            >
              <button
                type="button"
                onClick={() => handleNavClick(link.href)}
                className="menu-row-inner w-full py-2.5 sm:py-3.5 md:py-4 px-6 md:px-10 flex items-center justify-center relative text-center focus:outline-none"
                data-cursor-pointer
              >
                <span className="font-display text-[clamp(3.3rem,11.6vh,7.8rem)] font-bold uppercase leading-[0.84] tracking-tight text-white">
                  {link.label}
                </span>

                <span className="hidden sm:inline-block absolute left-6 md:left-10 font-mono text-xs text-white/45">
                  {link.badge}
                </span>

                <div
                  aria-hidden="true"
                  className="menu-marquee-strip absolute inset-0 bg-[#f5f5f5] text-black flex items-center overflow-hidden pointer-events-none"
                >
                  <div
                    className="menu-marquee-track items-center"
                    style={{ animationDuration: `${marqueeDuration}s` }}
                  >
                    {[0, 1].map((dup) => (
                      <div
                        key={dup}
                        className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8"
                      >
                        {items.map((item, idx) => (
                          <div
                            key={`${dup}-${idx}`}
                            className="flex items-center gap-6 sm:gap-8"
                          >
                            <span className="font-display text-[clamp(3.3rem,11.6vh,7.8rem)] font-bold uppercase leading-[0.84] tracking-tight whitespace-nowrap">
                              {item.text}
                            </span>
                            <MarqueePill
                              image={item.image}
                              badge={link.badge}
                              cover={item.cover}
                              pillBg={item.pillBg}
                              monoClass={item.monoClass}
                              shouldLoad={menuActivated}
                            />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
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
