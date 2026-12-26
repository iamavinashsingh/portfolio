import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAppState } from "../../context/hooks";

/**
 * Architectural Blueprint / X-Ray Wireframe Overlay.
 * Activated by holding Space or toggling [ X-RAY ].
 */
const BlueprintOverlay = () => {
  const { isXray, toggleXray } = useAppState();
  const location = useLocation();
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 0,
    h: typeof window !== "undefined" ? window.innerHeight : 0,
  }));
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    document.documentElement.classList.toggle("xray-active", isXray);
    return () => {
      document.documentElement.classList.remove("xray-active");
    };
  }, [isXray]);

  useEffect(() => {
    if (!isXray) return;

    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const onMove = (e) => {
      setPointer({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, [isXray]);

  if (!isXray) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9400] pointer-events-none select-none"
    >
      {/* Fine Architectural Blueprint Crosshair Grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top HUD Readout */}
      <div className="fixed top-20 left-6 md:left-10 px-3 py-1.5 bg-black/90 border border-white/40 font-mono text-[10px] uppercase tracking-widest text-white flex flex-wrap items-center gap-4 pointer-events-auto">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>X-RAY BLUEPRINT</span>
        </span>
        <span className="text-white/60">
          {viewport.w} × {viewport.h}PX
        </span>
        <span className="text-white/60">
          PTR {String(pointer.x).padStart(4, "0")},{String(pointer.y).padStart(4, "0")}
        </span>
        <span className="text-white/60">ROUTE {location.pathname}</span>
        <button
          type="button"
          onClick={toggleXray}
          className="underline hover:text-white/70"
        >
          [EXIT]
        </button>
      </div>
    </div>
  );
};

export default BlueprintOverlay;
