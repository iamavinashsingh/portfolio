import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../../utils/animations";

gsap.registerPlugin(ScrollTrigger);

/**
 * Masked line-rise reveal (.bounding / .boundingElem).
 * When scrollTrigger is true, animates automatically when entering the viewport.
 */
const RevealText = ({
  children,
  className = "",
  elemClassName = "",
  delay = 0,
  duration = 1,
  scrollTrigger = true,
}) => {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!scrollTrigger || !wrapRef.current) return;
    const elem = wrapRef.current.querySelector(".boundingElem");
    if (!elem) return;

    if (prefersReducedMotion()) {
      gsap.set(elem, { y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(elem, {
        y: 0,
        duration,
        delay,
        ease: "power4.out",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [delay, duration, scrollTrigger]);

  return (
    <div ref={wrapRef} className={`bounding ${className}`}>
      <span className={`boundingElem ${elemClassName}`}>{children}</span>
    </div>
  );
};

export default RevealText;
