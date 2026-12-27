import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/animations";

/**
 * DPR-scaled monochrome atmospheric canvas synchronized to master scroll progress via ref.
 * Zero React re-renders per frame; switches subtly between:
 * fog/wind (0-0.19), dust (0.19-0.33), steam/embers (0.33-0.49), orb sparks (0.49-0.61),
 * slanting rain (0.61-0.74), subtle paper graphite ticks (0.74-0.86), vortex ash (0.86-1.0).
 */
const SceneAtmosphereCanvas = ({ progressRef }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 0.4 + Math.random() * 1.4,
      size: 1 + Math.random() * 2.4,
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * Math.min(w, h) * 0.45,
      alpha: 0.14 + Math.random() * 0.36,
      seed: i,
    }));

    const rainDrops = Array.from({ length: 85 }, () => ({
      x: Math.random() * (w + 180),
      y: Math.random() * h,
      len: 16 + Math.random() * 26,
      spd: 9 + Math.random() * 9,
      alpha: 0.12 + Math.random() * 0.28,
    }));

    let rafId = null;
    let tick = 0;

    const draw = () => {
      tick += 1;
      const p = progressRef.current ?? 0;
      ctx.clearRect(0, 0, w, h);

      // Act 0-1: Storm fog drift & wind streaks
      if (p < 0.19) {
        const fade = p < 0.04 ? p / 0.04 : p > 0.16 ? (0.19 - p) / 0.03 : 1;
        particles.forEach((pt, idx) => {
          if (idx % 2 === 0) {
            pt.x += pt.speed * 1.15;
            pt.y += Math.sin(tick * 0.015 + pt.seed) * 0.25;
            if (pt.x > w + 120) pt.x = -120;
            const rad = 28 + (idx % 5) * 14;
            const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, rad);
            grad.addColorStop(0, `rgba(245,245,245,${0.065 * fade})`);
            grad.addColorStop(1, "rgba(245,245,245,0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
            ctx.fill();
          } else {
            pt.x += pt.speed * 3.8;
            if (pt.x > w + 40) {
              pt.x = -60;
              pt.y = Math.random() * h;
            }
            ctx.strokeStyle = `rgba(255,255,255,${pt.alpha * 0.45 * fade})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x - 28, pt.y + 3);
            ctx.stroke();
          }
        });
      }
      // Act 2: Architectural floating dust motes
      else if (p < 0.33) {
        const fade = Math.min(1, (p - 0.19) / 0.04, (0.33 - p) / 0.04);
        particles.forEach((pt) => {
          pt.y -= pt.speed * 0.35;
          pt.x += Math.sin(tick * 0.01 + pt.seed) * 0.3;
          if (pt.y < -10) {
            pt.y = h + 10;
            pt.x = Math.random() * w;
          }
          ctx.fillStyle = `rgba(245,245,245,${pt.alpha * 0.55 * fade})`;
          ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        });
      }
      // Act 3: Core 2 Duo heat-vapor wisps + subtle screen flicker glow
      else if (p < 0.49) {
        const fade = Math.min(1, (p - 0.33) / 0.04, (0.49 - p) / 0.04);
        const flicker = 0.04 + Math.abs(Math.sin(tick * 0.11) * Math.sin(tick * 0.04)) * 0.06;
        const glow = ctx.createRadialGradient(w * 0.62, h * 0.56, 10, w * 0.62, h * 0.56, w * 0.42);
        glow.addColorStop(0, `rgba(255,255,255,${flicker * fade})`);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        particles.forEach((pt, idx) => {
          if (idx > 42) return;
          pt.y -= pt.speed * 1.45;
          pt.x += Math.sin(tick * 0.05 + pt.seed) * 0.9;
          if (pt.y < h * 0.05) {
            pt.y = h * 0.72 + Math.random() * h * 0.2;
            pt.x = w * 0.55 + Math.random() * w * 0.32;
          }
          ctx.fillStyle = `rgba(245,245,245,${pt.alpha * 0.72 * fade})`;
          ctx.fillRect(Math.round(pt.x / 3) * 3, Math.round(pt.y / 3) * 3, 3, 3);
        });
      }
      // Act 4: Magnetic sparks converging around the white hand orb
      else if (p < 0.61) {
        const fade = Math.min(1, (p - 0.49) / 0.03, (0.61 - p) / 0.03);
        const ox = w >= 768 ? w * 0.55 : w * 0.5;
        const oy = w >= 768 ? h * 0.39 : h * 0.44;
        const pulse = 1 + Math.sin(tick * 0.09) * 0.14;
        const aura = ctx.createRadialGradient(ox, oy, 2, ox, oy, 110 * pulse);
        aura.addColorStop(0, `rgba(255,255,255,${0.26 * fade})`);
        aura.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(ox, oy, 110 * pulse, 0, Math.PI * 2);
        ctx.fill();

        particles.forEach((pt) => {
          pt.angle += 0.012 + pt.speed * 0.006;
          pt.radius -= pt.speed * 0.65;
          if (pt.radius < 14) {
            pt.radius = 85 + Math.random() * 140;
            pt.angle = Math.random() * Math.PI * 2;
          }
          const px = ox + Math.cos(pt.angle) * pt.radius;
          const py = oy + Math.sin(pt.angle) * pt.radius * 0.85;
          ctx.fillStyle = `rgba(255,255,255,${pt.alpha * 0.85 * fade})`;
          ctx.fillRect(px, py, 2, 2);
        });
      }
      // Act 5: Diagonal falling monochrome rain across the colonnade
      else if (p < 0.74) {
        const fade = Math.min(1, (p - 0.61) / 0.03, (0.74 - p) / 0.03);
        ctx.strokeStyle = `rgba(255,255,255,${0.26 * fade})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        rainDrops.forEach((r) => {
          r.y += r.spd;
          r.x -= r.spd * 0.22;
          if (r.y > h + 30 || r.x < -30) {
            r.y = -20 - Math.random() * 40;
            r.x = Math.random() * (w + 180);
          }
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
        });
        ctx.stroke();
      }
      // Act 6: Subtle dark drafting ticks on inverted #f5f5f5 paper act
      else if (p < 0.86) {
        const fade = Math.min(1, (p - 0.74) / 0.03, (0.86 - p) / 0.03);
        ctx.fillStyle = `rgba(10,10,10,${0.22 * fade})`;
        particles.forEach((pt, idx) => {
          if (idx > 32) return;
          pt.x += pt.speed * 0.25;
          if (pt.x > w + 10) pt.x = -10;
          ctx.fillRect(pt.x, pt.y, 1.5, 6);
        });
      }
      // Act 7: Swirling storm ash pulled into the vortex
      else {
        const fade = Math.min(1, (p - 0.86) / 0.03, (1 - p) / 0.06);
        const vx = w * 0.5;
        const vy = h * 0.34;
        particles.forEach((pt) => {
          pt.angle += 0.02 + pt.speed * 0.01;
          const r = 30 + ((pt.radius + tick * 0.4) % (Math.max(w, h) * 0.52));
          const px = vx + Math.cos(pt.angle) * r;
          const py = vy + Math.sin(pt.angle) * r * 0.6;
          ctx.fillStyle = `rgba(245,245,245,${pt.alpha * 0.7 * fade})`;
          ctx.fillRect(px, py, pt.size, pt.size);
        });
      }

      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[35]"
    />
  );
};

export default SceneAtmosphereCanvas;
