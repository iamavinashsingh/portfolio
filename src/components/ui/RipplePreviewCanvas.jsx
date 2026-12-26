import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/animations";

/**
 * Renders a 2D canvas preview with velocity-driven liquid slice displacement.
 * Uses project.image when loaded, or generates a crisp monochrome architectural poster fallback.
 */
const RipplePreviewCanvas = ({ project, velocityRef, isActive }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 320;
    const height = 200;
    canvas.width = width;
    canvas.height = height;

    // Build offscreen fallback poster texture
    const fallbackCanvas = document.createElement("canvas");
    fallbackCanvas.width = width;
    fallbackCanvas.height = height;
    const fctx = fallbackCanvas.getContext("2d");

    if (fctx) {
      const grad = fctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#191919");
      grad.addColorStop(0.55, "#050505");
      grad.addColorStop(1, "#121212");
      fctx.fillStyle = grad;
      fctx.fillRect(0, 0, width, height);

      fctx.strokeStyle = "rgba(255,255,255,0.12)";
      fctx.lineWidth = 1;
      fctx.strokeRect(12, 12, width - 24, height - 24);

      fctx.fillStyle = "rgba(255,255,255,0.5)";
      fctx.font = "600 10px monospace";
      fctx.fillText(project.category.toUpperCase(), 22, 32);
      fctx.fillText(project.year, width - 50, 32);

      fctx.fillStyle = "#ffffff";
      fctx.font = "700 42px Oswald, sans-serif";
      fctx.fillText(project.title.toUpperCase(), 22, 106);

      fctx.fillStyle = "rgba(255,255,255,0.65)";
      fctx.font = "400 11px sans-serif";
      fctx.fillText(project.tagline, 22, 128);

      fctx.fillStyle = "rgba(255,255,255,0.45)";
      fctx.font = "500 10px monospace";
      fctx.fillText(project.techStack.join("  •  ").toUpperCase(), 22, 174);
    }

    let source = fallbackCanvas;
    let disposed = false;

    if (project.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!disposed) {
          source = img;
        }
      };
      img.src = project.image;
    }

    let rafId = null;
    let currentWave = 0;
    let phase = 0;
    const reduced = prefersReducedMotion();

    const renderFrame = () => {
      const targetVel = isActive && !reduced ? velocityRef.current || 0 : 0;
      currentWave += (targetVel - currentWave) * 0.14;
      if (velocityRef.current) {
        velocityRef.current *= 0.9;
      }
      phase += 0.12;

      ctx.clearRect(0, 0, width, height);

      if (Math.abs(currentWave) < 0.25 || reduced) {
        ctx.drawImage(source, 0, 0, width, height);
      } else {
        const slices = 36;
        const srcHeight = source.height || height;
        const srcWidth = source.width || width;
        const sh = srcHeight / slices;
        const dh = height / slices;
        const amp = Math.min(18, Math.abs(currentWave) * 0.55);

        for (let i = 0; i < slices; i += 1) {
          const offset = Math.sin(phase + i * 0.26) * amp;
          ctx.drawImage(
            source,
            0,
            i * sh,
            srcWidth,
            sh,
            offset,
            i * dh,
            width,
            dh + 0.6
          );
        }
      }

      if (isActive || Math.abs(currentWave) >= 0.25) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [project, velocityRef, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block object-cover"
      aria-hidden="true"
    />
  );
};

export default RipplePreviewCanvas;
