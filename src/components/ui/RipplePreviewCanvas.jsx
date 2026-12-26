import { useEffect, useRef } from "react";
import { portfolioData } from "../../data/portfolioData";
import { prefersReducedMotion } from "../../utils/animations";

const CANVAS_W = 640;
const CANVAS_H = 400;
const monochromeCache = new Map();
let preloadedAll = false;

function buildMonochromeSurface(img) {
  const off = document.createElement("canvas");
  off.width = CANVAS_W;
  off.height = CANVAS_H;
  const octx = off.getContext("2d");
  if (!octx) return img;

  octx.fillStyle = "#0a0a0a";
  octx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const srcW = img.naturalWidth || img.width || CANVAS_W;
  const srcH = img.naturalHeight || img.height || CANVAS_H;
  const targetRatio = CANVAS_W / CANVAS_H;
  const srcRatio = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > targetRatio) {
    sw = srcH * targetRatio;
    sx = (srcW - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = srcW / targetRatio;
    sy = (srcH - sh) / 2;
  }

  octx.drawImage(img, sx, sy, sw, sh, 0, 0, CANVAS_W, CANVAS_H);

  // Convert pixels strictly to high-contrast editorial black & white (BT.709 luminance)
  try {
    const imgData = octx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      const contrasted = Math.max(0, Math.min(255, (lum - 128) * 1.18 + 128));
      data[i] = contrasted;
      data[i + 1] = contrasted;
      data[i + 2] = contrasted;
    }
    octx.putImageData(imgData, 0, 0);
  } catch {
    // Fallback if canvas pixel read is blocked by cross-origin headers
  }

  return off;
}

function loadMonochromeImage(url, onReady) {
  if (!url) return () => {};
  const cached = monochromeCache.get(url);
  if (cached) {
    onReady?.(cached);
    return () => {};
  }

  let cancelled = false;
  const img = new Image();
  img.onload = () => {
    const mono = buildMonochromeSurface(img);
    monochromeCache.set(url, mono);
    if (!cancelled) onReady?.(mono);
  };
  img.src = url;

  return () => {
    cancelled = true;
  };
}

function preloadProjectMonochromeCache() {
  if (preloadedAll || typeof window === "undefined") return;
  preloadedAll = true;
  portfolioData.projects.forEach((p) => {
    if (p.image) loadMonochromeImage(p.image);
  });
}

function createPosterFallback(project) {
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = CANVAS_W;
  fallbackCanvas.height = CANVAS_H;
  const fctx = fallbackCanvas.getContext("2d");

  if (fctx) {
    const grad = fctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
    grad.addColorStop(0, "#191919");
    grad.addColorStop(0.55, "#050505");
    grad.addColorStop(1, "#121212");
    fctx.fillStyle = grad;
    fctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    fctx.strokeStyle = "rgba(255,255,255,0.12)";
    fctx.lineWidth = 2;
    fctx.strokeRect(24, 24, CANVAS_W - 48, CANVAS_H - 48);

    fctx.fillStyle = "rgba(255,255,255,0.5)";
    fctx.font = "600 20px monospace";
    fctx.fillText(project.category.toUpperCase(), 44, 64);
    fctx.fillText(project.year, CANVAS_W - 100, 64);

    fctx.fillStyle = "#ffffff";
    fctx.font = "700 84px Oswald, sans-serif";
    fctx.fillText(project.title.toUpperCase(), 44, 212);

    fctx.fillStyle = "rgba(255,255,255,0.65)";
    fctx.font = "400 22px sans-serif";
    fctx.fillText(project.tagline, 44, 256);

    fctx.fillStyle = "rgba(255,255,255,0.45)";
    fctx.font = "500 20px monospace";
    fctx.fillText(project.techStack.join("  •  ").toUpperCase(), 44, 348);
  }

  return fallbackCanvas;
}

/**
 * Renders a monochrome 2D canvas preview with velocity-driven liquid slice displacement.
 */
const RipplePreviewCanvas = ({ project, velocityRef, isActive }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    preloadProjectMonochromeCache();

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    let source =
      (project.image && monochromeCache.get(project.image)) ||
      createPosterFallback(project);

    let rafId = null;
    let currentWave = 0;
    let phase = 0;
    const reduced = prefersReducedMotion();

    const drawCurrent = () => {
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      if (Math.abs(currentWave) < 0.25 || reduced) {
        ctx.drawImage(source, 0, 0, CANVAS_W, CANVAS_H);
      } else {
        const slices = 36;
        const srcH = source.height || CANVAS_H;
        const sliceSrcH = srcH / slices;
        const dh = CANVAS_H / slices;
        const amp = Math.min(36, Math.abs(currentWave) * 1.1);

        for (let i = 0; i < slices; i += 1) {
          const offset = Math.sin(phase + i * 0.26) * amp;
          ctx.drawImage(
            source,
            0,
            i * sliceSrcH,
            source.width || CANVAS_W,
            sliceSrcH,
            offset,
            i * dh,
            CANVAS_W,
            dh + 1
          );
        }
      }
    };

    const cancelImageLoad = project.image
      ? loadMonochromeImage(project.image, (monoSurface) => {
          source = monoSurface;
          drawCurrent();
        })
      : () => {};

    const renderFrame = () => {
      const targetVel = isActive && !reduced ? velocityRef.current || 0 : 0;
      currentWave += (targetVel - currentWave) * 0.14;
      if (velocityRef.current) {
        velocityRef.current *= 0.9;
      }
      phase += 0.12;

      drawCurrent();

      if (isActive || Math.abs(currentWave) >= 0.25) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelImageLoad();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [project, velocityRef, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block object-cover grayscale contrast-125"
      aria-hidden="true"
    />
  );
};

export default RipplePreviewCanvas;
