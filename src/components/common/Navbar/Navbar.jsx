import { useRef, useEffect } from "react";
import gsap from "gsap";
import { portfolioData } from "../../../data/portfolioData";
import { useMenu, useTransitionContext } from "../../../context/hooks";
import { prefersReducedMotion } from "../../../utils/animations";

const { personalInfo } = portfolioData;

const Navbar = () => {
  const navRef = useRef(null);
  const { openMenu, isMenuOpen } = useMenu();
  const { isPreloaderDone, navigateWithTransition } = useTransitionContext();

  useEffect(() => {
    if (!isPreloaderDone || !navRef.current) return;

    if (prefersReducedMotion()) {
      gsap.set(navRef.current, { y: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        navRef.current,
        { y: -14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.15,
          ease: "power4.out",
          clearProps: "transform",
        }
      );
    }, navRef);

    return () => ctx.revert();
  }, [isPreloaderDone]);

  return (
    <header
      ref={navRef}
      style={{ opacity: isPreloaderDone ? 1 : 0 }}
      className={`fixed top-0 left-0 w-full px-6 py-5 md:px-10 md:py-7 flex justify-between items-center z-40 mix-blend-difference text-white transition-opacity duration-300 ${isMenuOpen ? "pointer-events-none opacity-0" : ""
        }`}
    >
      {/* Brand (Oswald Display Font Matching FULL STACK DEVELOPER) */}
      <button
        type="button"
        onClick={() => navigateWithTransition("/")}
        className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight leading-none text-left hover:opacity-75 transition-opacity"
        data-cursor-pointer
      >
        {personalInfo.name}
      </button>

      {/* Borderless Minimal Two-Line Menu Trigger */}
      <button
        type="button"
        onClick={openMenu}
        aria-label="Open navigation menu"
        aria-expanded={isMenuOpen}
        className="group py-2.5 pl-4 pr-0 flex flex-col justify-center gap-[8px] focus:outline-none"
        data-cursor-pointer
      >
        <span className="block w-11 sm:w-14 h-[2.5px] sm:h-[3px] bg-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5" />
        <span className="block w-9 sm:w-11 ml-auto h-[2.5px] sm:h-[3px] bg-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-11 sm:group-hover:w-14 group-hover:-translate-x-1" />
      </button>
    </header>
  );
};

export default Navbar;
