import { useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../../utils/animations";

const CustomCursor = () => {
  const cursorRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const labelEl = labelRef.current;
    if (!cursor || !labelEl) return;

    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (isTouch || !hasFinePointer || prefersReducedMotion()) return;

    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      width: 10,
      height: 10,
      scaleX: 1,
      scaleY: 1,
      opacity: 0,
    });

    const xTo = gsap.quickTo(cursor, "x", {
      duration: 0.16,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(cursor, "y", {
      duration: 0.16,
      ease: "power3.out",
    });
    const scaleXTo = gsap.quickTo(cursor, "scaleX", {
      duration: 0.22,
      ease: "power3.out",
    });
    const scaleYTo = gsap.quickTo(cursor, "scaleY", {
      duration: 0.22,
      ease: "power3.out",
    });

    let prevX = 0;
    let prevY = 0;
    let settleTimer = null;
    let activeMode = "dot";
    let activeText = "";

    const setCursorMode = (mode, text = "") => {
      if (activeMode === mode && activeText === text) return;
      activeMode = mode;
      activeText = text;

      if (mode === "label") {
        labelEl.textContent = text;
        cursor.style.mixBlendMode = "normal";
        gsap.to(cursor, {
          width: "auto",
          height: 28,
          paddingLeft: 12,
          paddingRight: 12,
          scaleX: 1,
          scaleY: 1,
          duration: 0.22,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(labelEl, { opacity: 1, duration: 0.16 });
      } else if (mode === "pointer") {
        labelEl.textContent = "";
        cursor.style.mixBlendMode = "difference";
        gsap.to(labelEl, { opacity: 0, duration: 0.12 });
        gsap.to(cursor, {
          width: 10,
          height: 10,
          paddingLeft: 0,
          paddingRight: 0,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
        scaleXTo(2.2);
        scaleYTo(2.2);
      } else {
        labelEl.textContent = "";
        cursor.style.mixBlendMode = "difference";
        gsap.to(labelEl, { opacity: 0, duration: 0.12 });
        gsap.to(cursor, {
          width: 10,
          height: 10,
          paddingLeft: 0,
          paddingRight: 0,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const handleMouseMove = (e) => {
      clearTimeout(settleTimer);

      const dx = Math.abs(e.clientX - prevX);
      const dy = Math.abs(e.clientY - prevY);
      prevX = e.clientX;
      prevY = e.clientY;

      xTo(e.clientX);
      yTo(e.clientY);

      gsap.to(cursor, { opacity: 1, duration: 0.18, overwrite: "auto" });

      const labelTarget = e.target.closest("[data-cursor-label]");
      const pointerTarget = e.target.closest("[data-cursor-pointer]");

      if (labelTarget) {
        const text = labelTarget.getAttribute("data-cursor-label") || "";
        setCursorMode("label", text);
        return;
      }

      if (pointerTarget) {
        setCursorMode("pointer");
        return;
      }

      setCursorMode("dot");

      const stretchX = gsap.utils.clamp(0.82, 1.32, 1 + (dx - dy) * 0.012);
      const stretchY = gsap.utils.clamp(0.82, 1.32, 1 + (dy - dx) * 0.012);
      scaleXTo(stretchX);
      scaleYTo(stretchY);

      settleTimer = setTimeout(() => {
        if (activeMode === "dot") {
          scaleXTo(1);
          scaleYTo(1);
        }
      }, 90);
    };

    const handleMouseLeave = () => {
      gsap.to(cursor, { opacity: 0, duration: 0.2, overwrite: "auto" });
    };

    const handleClick = (e) => {
      requestAnimationFrame(() => {
        const labelTarget = e.target.closest("[data-cursor-label]");
        if (labelTarget) {
          const text = labelTarget.getAttribute("data-cursor-label") || "";
          setCursorMode("label", text);
        }
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(settleTimer);
    };
  }, []);

  return (
    <div ref={cursorRef} id="minicircle" aria-hidden="true">
      <span
        ref={labelRef}
        className="text-[10px] font-mono font-bold uppercase tracking-widest text-black whitespace-nowrap opacity-0 select-none"
      />
    </div>
  );
};

export default CustomCursor;
