import { useEffect, useRef } from "react";
import gsap from "gsap";
import { animateSvgStroke } from "../../utils/animations";

/**
 * Hand-drawn SVG oval accent inspired by K72 hero stroke animation.
 * Draws around its children when scrolled into view.
 */
const DrawAccent = ({
  children,
  className = "",
  strokeClassName = "text-white/60",
  delay = 0.2,
}) => {
  const containerRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !pathRef.current) return;

    const ctx = gsap.context(() => {
      animateSvgStroke(pathRef.current, {
        trigger: containerRef.current,
        start: "top 82%",
        duration: 1.25,
        delay,
      });
    }, containerRef);

    return () => ctx.revert();
  }, [delay]);

  return (
    <span ref={containerRef} className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 260 88"
        fill="none"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute -inset-x-3 -inset-y-1.5 w-[calc(100%+1.5rem)] h-[calc(100%+0.75rem)] ${strokeClassName}`}
      >
        <path
          ref={pathRef}
          d="M14 48C14 21 72 8 135 9C198 10 248 25 247 47C246 69 190 80 128 79C66 78 21 66 26 42"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: 0 }}
        />
      </svg>
    </span>
  );
};

export default DrawAccent;
