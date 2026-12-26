import { useEffect, useRef, useState } from "react";
import { useTransitionContext } from "../../context/hooks";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

/**
 * Draws the detailed spacecraft carrying the user's AS tab icon emblem on the hull.
 */
function drawRocket(ctx, x, y, angle, scale, flicker, asLogoImg) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Thruster flame cone
  const flameLen = 30 + flicker * 18;
  const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen, 0);
  flameGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
  flameGrad.addColorStop(0.35, "rgba(255, 200, 120, 0.88)");
  flameGrad.addColorStop(0.75, "rgba(255, 120, 50, 0.45)");
  flameGrad.addColorStop(1, "rgba(255, 90, 30, 0)");

  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -5.5);
  ctx.quadraticCurveTo(
    -22 - flameLen * 0.5,
    -9.5 * (0.8 + flicker * 0.35),
    -18 - flameLen,
    0
  );
  ctx.quadraticCurveTo(
    -22 - flameLen * 0.5,
    9.5 * (0.8 + flicker * 0.35),
    -18,
    5.5
  );
  ctx.closePath();
  ctx.fill();

  // Rear stabilizer fins
  ctx.fillStyle = "#d4d4d4";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.4;

  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-22, -21);
  ctx.lineTo(-16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(-22, 21);
  ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Engine nozzle bell
  ctx.fillStyle = "#404040";
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-21, -8);
  ctx.lineTo(-21, 8);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main aerospace fuselage
  const bodyGrad = ctx.createLinearGradient(0, -11, 0, 11);
  bodyGrad.addColorStop(0, "#ffffff");
  bodyGrad.addColorStop(0.5, "#e5e5e5");
  bodyGrad.addColorStop(1, "#a3a3a3");

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.quadraticCurveTo(16, -11.5, -14, -10);
  ctx.lineTo(-15, 10);
  ctx.quadraticCurveTo(16, 11.5, 30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stamp AS logo emblem cleanly onto the spacecraft hull (pointing nose-forward)
  if (asLogoImg && asLogoImg.complete && asLogoImg.naturalWidth > 0) {
    ctx.save();
    ctx.translate(-1, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(asLogoImg, -8.5, -7.5, 17, 15);
    ctx.restore();
  }

  // Cockpit viewport ahead of the AS insignia
  ctx.fillStyle = "#0a0a0a";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(14, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(15.2, -1.1, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const Preloader = () => {
  const { markPreloaderDone } = useTransitionContext();
  const rootRef = useRef(null);
  const veilRef = useRef(null);
  const canvasRef = useRef(null);
  const counterRef = useRef(null);
  const statusRef = useRef(null);
  const markDoneRef = useRef(markPreloaderDone);

  const [visible, setVisible] = useState(() => !prefersReducedMotion());
  const [audioLockedPrompt, setAudioLockedPrompt] = useState(
    () => typeof window !== "undefined" && !soundEngine.isRunning()
  );

  useEffect(() => {
    markDoneRef.current = markPreloaderDone;
  }, [markPreloaderDone]);

  useEffect(() => {
    if (prefersReducedMotion()) {
      markDoneRef.current?.();
      return;
    }

    const canvas = canvasRef.current;
    const veil = veilRef.current;
    if (!canvas || !veil) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // Load black AS tab icon emblem for the light metallic rocket hull
    const asLogoImg = new Image();
    asLogoImg.src = "/avi-icon-light.webp";

    const durationMs = 2500;
    const startTime = performance.now();
    let heroTriggered = false;
    let soundStarted = false;
    let stopRocketAudio = null;

    const particles = [];
    const stars = Array.from({ length: 52 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.4,
      a: Math.random() * 0.45 + 0.15,
    }));

    const tryStartSoundSync = () => {
      if (soundStarted) return;
      const elapsedSec = (performance.now() - startTime) / 1000;
      const rawProgress = elapsedSec / (durationMs / 1000);
      // Avoid late delayed sound if the rocket is already exiting
      if (rawProgress > 0.78) return;

      const remaining = Math.max(0.6, durationMs / 1000 - elapsedSec);
      const stopper = soundEngine.playRocketLaunch(remaining);
      if (stopper) {
        soundStarted = true;
        stopRocketAudio = stopper;
        setAudioLockedPrompt(false);
      }
    };

    tryStartSoundSync();

    const unsubscribeUnlock = soundEngine.onUnlock(() => {
      setAudioLockedPrompt(false);
      tryStartSoundSync();
    });

    const onGesture = () => {
      tryStartSoundSync();
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });
    window.addEventListener("touchstart", onGesture, { passive: true });

    let rafId = null;

    const animate = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / durationMs);
      const easedT = easeInOutCubic(rawT);

      if (!heroTriggered && rawT >= 0.56) {
        heroTriggered = true;
        markDoneRef.current?.();
      }

      if (counterRef.current) {
        const count = Math.max(1, Math.min(99, Math.round(1 + easedT * 98)));
        counterRef.current.textContent = `${String(count).padStart(2, "0")}%`;
        if (rawT > 0.84) {
          const fadeOut = Math.max(0, 1 - (rawT - 0.84) / 0.16);
          counterRef.current.style.opacity = String(fadeOut);
          if (statusRef.current) statusRef.current.style.opacity = String(fadeOut);
        }
      }

      const revealStop = Math.min(148, easedT * 150);
      const edgeSoft = Math.max(0, revealStop - 28);
      const midSoft = Math.max(0, revealStop - 12);
      veil.style.background = `linear-gradient(45deg, rgba(5,5,5,0) ${edgeSoft}%, rgba(5,5,5,0.72) ${midSoft}%, #050505 ${revealStop}%)`;
      if (rawT > 0.86) {
        veil.style.opacity = String(Math.max(0, 1 - (rawT - 0.86) / 0.14));
      }

      const p0x = -45;
      const p0y = height + 45;
      const p1x = width * 0.25;
      const p1y = height * 0.78;
      const p2x = width * 0.62;
      const p2y = height * 0.18;
      const p3x = width + 65;
      const p3y = -65;

      const rx = cubicBezier(p0x, p1x, p2x, p3x, easedT);
      const ry = cubicBezier(p0y, p1y, p2y, p3y, easedT);

      const nextT = Math.min(1, easedT + 0.015);
      const nx = cubicBezier(p0x, p1x, p2x, p3x, nextT);
      const ny = cubicBezier(p0y, p1y, p2y, p3y, nextT);
      const angle = Math.atan2(ny - ry, nx - rx);

      ctx.clearRect(0, 0, width, height);

      const starGlobalAlpha = Math.max(0, 1 - easedT * 1.15);
      if (starGlobalAlpha > 0.02) {
        stars.forEach((s) => {
          ctx.fillStyle = `rgba(255,255,255,${s.a * starGlobalAlpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (rawT < 0.96) {
        const backX = rx - Math.cos(angle) * 26;
        const backY = ry - Math.sin(angle) * 26;

        for (let i = 0; i < 7; i += 1) {
          const isSmoke = i >= 5;
          const spread = (Math.random() - 0.5) * (isSmoke ? 0.65 : 0.35);
          const ejectSpeed = (isSmoke ? 1.4 : 3.2) + Math.random() * 2.5;
          const pAngle = angle + Math.PI + spread;

          particles.push({
            x: backX + (Math.random() - 0.5) * 6,
            y: backY + (Math.random() - 0.5) * 6,
            vx: Math.cos(pAngle) * ejectSpeed,
            vy: Math.sin(pAngle) * ejectSpeed,
            size: isSmoke ? 6 + Math.random() * 9 : 2.2 + Math.random() * 3.5,
            growth: isSmoke ? 0.32 : -0.05,
            life: isSmoke ? 42 + Math.random() * 18 : 20 + Math.random() * 12,
            maxLife: isSmoke ? 60 : 32,
            kind: isSmoke ? "smoke" : Math.random() > 0.45 ? "core" : "ember",
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.size = Math.max(0.5, p.size + p.growth);
        p.life -= 1;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const ratio = p.life / p.maxLife;
        if (p.kind === "core") {
          ctx.fillStyle = `rgba(255, 250, 235, ${ratio * 0.92})`;
        } else if (p.kind === "ember") {
          ctx.fillStyle = `rgba(255, 165, 70, ${ratio * 0.85})`;
        } else {
          ctx.fillStyle = `rgba(170, 170, 170, ${ratio * 0.22})`;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (rawT < 0.99) {
        const flicker = Math.sin(now * 0.06) * 0.5 + 0.5;
        const shipScale = width < 640 ? 1.0 : 1.3;
        drawRocket(ctx, rx, ry, angle, shipScale, flicker, asLogoImg);
      }

      if (rawT < 1 || particles.length > 0) {
        rafId = requestAnimationFrame(animate);
      } else {
        if (!heroTriggered) markDoneRef.current?.();
        setVisible(false);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribeUnlock();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("touchstart", onGesture);
      if (stopRocketAudio) stopRocketAudio();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      id="preloader"
      aria-hidden="true"
      className="!bg-transparent pointer-events-auto"
    >
      <div ref={veilRef} className="absolute inset-0 bg-[#050505]" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-10 pointer-events-none"
      />

      <div
        ref={statusRef}
        className="absolute top-6 left-6 md:top-10 md:left-10 z-20 flex flex-col gap-2 select-none"
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/50">
          Avinash Singh // Launching
        </span>
        {audioLockedPrompt && (
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/75 animate-pulse">
            [ Tap or Press Any Key for Audio ]
          </span>
        )}
      </div>

      <span
        ref={counterRef}
        className="absolute bottom-6 right-6 md:bottom-10 md:right-10 z-20 font-display text-6xl sm:text-8xl md:text-9xl font-bold tracking-tighter leading-none text-white tabular-nums select-none"
      >
        01%
      </span>
    </div>
  );
};

export default Preloader;
