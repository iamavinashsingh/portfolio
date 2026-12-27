import { useEffect, useRef } from "react";
import { portfolioData } from "../../data/portfolioData";
import { prefersReducedMotion } from "../../utils/animations";
import { isSlowConnection, isTouchPointer } from "../../utils/network";

const BASE_W = 640;
const BASE_H = 400;
const monochromeCache = new Map();
let preloadedAll = false;

function buildMonochromeSurface(img) {
  const off = document.createElement("canvas");
  off.width = BASE_W;
  off.height = BASE_H;
  const octx = off.getContext("2d");
  if (!octx) return img;

  octx.fillStyle = "#0a0a0a";
  octx.fillRect(0, 0, BASE_W, BASE_H);

  const srcW = img.naturalWidth || img.width || BASE_W;
  const srcH = img.naturalHeight || img.height || BASE_H;
  const targetRatio = BASE_W / BASE_H;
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

  octx.drawImage(img, sx, sy, sw, sh, 0, 0, BASE_W, BASE_H);

  try {
    const imgData = octx.getImageData(0, 0, BASE_W, BASE_H);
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
    // Fallback if cross-origin prevents pixel access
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

function preloadFeaturedMonochromeCache() {
  if (
    preloadedAll ||
    typeof window === "undefined" ||
    isTouchPointer() ||
    isSlowConnection()
  ) {
    return;
  }
  preloadedAll = true;
  const runPreload = () => {
    portfolioData.projects.forEach((p) => {
      if (p.featured && p.image) loadMonochromeImage(p.image);
    });
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(runPreload, { timeout: 2500 });
  } else {
    setTimeout(runPreload, 1200);
  }
}

function createPosterFallback(project) {
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = BASE_W;
  fallbackCanvas.height = BASE_H;
  const fctx = fallbackCanvas.getContext("2d");

  if (fctx) {
    const grad = fctx.createLinearGradient(0, 0, BASE_W, BASE_H);
    grad.addColorStop(0, "#191919");
    grad.addColorStop(0.55, "#050505");
    grad.addColorStop(1, "#121212");
    fctx.fillStyle = grad;
    fctx.fillRect(0, 0, BASE_W, BASE_H);

    fctx.strokeStyle = "rgba(255,255,255,0.12)";
    fctx.lineWidth = 2;
    fctx.strokeRect(24, 24, BASE_W - 48, BASE_H - 48);

    fctx.fillStyle = "rgba(255,255,255,0.6)";
    fctx.font = "600 20px monospace";
    fctx.fillText(project.category.toUpperCase(), 44, 64);
    fctx.fillText(project.year, BASE_W - 100, 64);

    fctx.fillStyle = "#ffffff";
    const upperTitle = project.title.toUpperCase();
    const fontSize =
      upperTitle.length > 16 ? 50 : upperTitle.length > 11 ? 64 : 84;
    fctx.font = `700 ${fontSize}px Oswald, sans-serif`;
    fctx.fillText(upperTitle, 44, 206, BASE_W - 88);

    fctx.fillStyle = "rgba(255,255,255,0.7)";
    fctx.font = "400 22px sans-serif";
    fctx.fillText(project.tagline, 44, 256);

    fctx.fillStyle = "rgba(255,255,255,0.55)";
    fctx.font = "500 20px monospace";
    fctx.fillText(project.techStack.join("  •  ").toUpperCase(), 44, 348);
  }

  return fallbackCanvas;
}

/**
 * DPR-scaled monochrome 2D canvas preview with velocity-driven liquid displacement.
 * Automatically sleeps (stops rAF) once pointer velocity settles to zero.
 */
const RipplePreviewCanvas = ({ project, velocityRef, isActive }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    preloadFeaturedMonochromeCache();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(BASE_W * dpr);
    canvas.height = Math.floor(BASE_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let source =
      (project.image && monochromeCache.get(project.image)) ||
      createPosterFallback(project);

    let rafId = null;
    let currentWave = 0;
    let phase = 0;
    const reduced = prefersReducedMotion();

    const drawCurrent = () => {
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      if (Math.abs(currentWave) < 0.25 || reduced) {
        ctx.drawImage(source, 0, 0, BASE_W, BASE_H);
      } else {
        const slices = 36;
        const srcH = source.height || BASE_H;
        const sliceSrcH = srcH / slices;
        const dh = BASE_H / slices;
        const amp = Math.min(36, Math.abs(currentWave) * 1.1);

        for (let i = 0; i < slices; i += 1) {
          const offset = Math.sin(phase + i * 0.26) * amp;
          ctx.drawImage(
            source,
            0,
            i * sliceSrcH,
            source.width || BASE_W,
            sliceSrcH,
            offset,
            i * dh,
            BASE_W,
            dh + 1
          );
        }
      }
    };

    const renderFrame = () => {
      rafId = null;
      const targetVel = isActive && !reduced ? velocityRef.current || 0 : 0;
      currentWave += (targetVel - currentWave) * 0.14;
      if (velocityRef.current) {
        velocityRef.current *= 0.9;
      }
      phase += 0.12;

      drawCurrent();

      if (
        !reduced &&
        (Math.abs(velocityRef.current || 0) >= 0.25 || Math.abs(currentWave) >= 0.25)
      ) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const wakeLoop = () => {
      if (!rafId && !reduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const cancelImageLoad =
      project.image && (isActive || monochromeCache.has(project.image))
        ? loadMonochromeImage(project.image, (monoSurface) => {
            source = monoSurface;
            drawCurrent();
          })
        : () => {};

    drawCurrent();
    if (isActive && !reduced) {
      wakeLoop();
      window.addEventListener("mousemove", wakeLoop, { passive: true });
    }

    return () => {
      cancelImageLoad();
      window.removeEventListener("mousemove", wakeLoop);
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
