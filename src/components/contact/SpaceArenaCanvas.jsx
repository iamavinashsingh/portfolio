import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/animations";
import { soundEngine } from "../../utils/sound";
import { drawAsEmblem } from "../../utils/asEmblem";

function makePolygonVertices(radius) {
  const vertices = [];
  const numPts = 8 + Math.floor(Math.random() * 4);
  for (let i = 0; i < numPts; i += 1) {
    const a = (i / numPts) * Math.PI * 2;
    const r = radius * (0.76 + Math.random() * 0.36);
    vertices.push({ a, r });
  }
  return vertices;
}

function makeAsteroid(w, h, tier = "large", origin = null, social = null) {
  let x = 0;
  let y = 0;
  if (origin) {
    x = origin.x;
    y = origin.y;
  } else {
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) {
      x = Math.random() * w;
      y = -40;
    } else if (edge === 1) {
      x = w + 40;
      y = Math.random() * h;
    } else if (edge === 2) {
      x = Math.random() * w;
      y = h + 40;
    } else {
      x = -40;
      y = Math.random() * h;
    }
  }

  const radius = social ? 38 : tier === "large" ? 28 : tier === "medium" ? 17 : 10;
  const speed = social ? 0.65 : tier === "large" ? 0.85 : tier === "medium" ? 1.35 : 1.85;
  const angleToCenter =
    Math.atan2(h * 0.5 - y, w * 0.5 - x) + (Math.random() - 0.5) * 1.1;

  return {
    x,
    y,
    vx: Math.cos(angleToCenter) * speed,
    vy: Math.sin(angleToCenter) * speed,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * (social ? 0.012 : 0.03),
    radius,
    tier,
    social,
    vertices: makePolygonVertices(radius),
  };
}

function makeSignalOrb(w, h) {
  const edge = Math.floor(Math.random() * 4);
  const x =
    edge === 0
      ? Math.random() * w
      : edge === 1
      ? w + 20
      : edge === 2
      ? Math.random() * w
      : -20;
  const y =
    edge === 0
      ? -20
      : edge === 1
      ? Math.random() * h
      : edge === 2
      ? h + 20
      : Math.random() * h;
  const angle = Math.atan2(h * 0.5 - y, w * 0.5 - x) + (Math.random() - 0.5) * 0.7;
  return {
    x,
    y,
    vx: Math.cos(angle) * (1.2 + Math.random() * 0.8),
    vy: Math.sin(angle) * (1.2 + Math.random() * 0.8),
    r: 5,
    inOrbit: false,
  };
}

function drawArmedSpaceship(ctx, cx, cy, angle, recoil, reduced) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(-28 - (reduced ? 0 : Math.random() * 4), 0);
  ctx.lineTo(-18, 4);
  ctx.closePath();
  ctx.fill();

  const armKick = recoil * 4;

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#0b0b0b";
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.moveTo(-4, -10);
  ctx.lineTo(-11, -23);
  ctx.lineTo(8 - armKick, -25);
  ctx.lineTo(19 - armKick, -21);
  ctx.stroke();

  ctx.fillRect(11 - armKick, -24, 10, 5);
  ctx.strokeRect(11 - armKick, -24, 10, 5);

  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-11, 23);
  ctx.lineTo(8 - armKick, 25);
  ctx.lineTo(19 - armKick, 21);
  ctx.stroke();

  ctx.fillRect(11 - armKick, 19, 10, 5);
  ctx.strokeRect(11 - armKick, 19, 10, 5);

  ctx.fillStyle = "#0a0a0a";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.lineTo(5, -12);
  ctx.lineTo(-17, -13);
  ctx.lineTo(-12, 0);
  ctx.lineTo(-17, 13);
  ctx.lineTo(5, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Razor-sharp vector AS emblem
  ctx.save();
  ctx.translate(-1, 0);
  ctx.rotate(Math.PI / 2);
  drawAsEmblem(ctx, 16, 11.2, "#f5f5f5");
  ctx.restore();

  ctx.restore();
}

/**
 * DPR-scaled Space Arena canvas supporting:
 * 1) "asteroids" — Armed Spaceship + Social-link Asteroids (popup-safe target toast)
 * 2) "slingshot" — Black-Hole Gravity Slingshot
 * Also renders a clean static interactive layout under prefers-reduced-motion.
 */
const SpaceArenaCanvas = ({
  mode,
  socials,
  onStatsChange,
  onSocialHit,
  coordRef,
  launchSignalCount,
}) => {
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);
  const socialsRef = useRef(socials);
  const statsCbRef = useRef(onStatsChange);
  const socialHitCbRef = useRef(onSocialHit);
  const beaconTriggerRef = useRef(launchSignalCount);
  const beaconsRef = useRef([]);
  const respawnTimersRef = useRef([]);

  useEffect(() => {
    modeRef.current = mode;
    // Clear pending asteroid respawn timers when switching away from asteroids
    if (mode !== "asteroids") {
      respawnTimersRef.current.forEach((id) => clearTimeout(id));
      respawnTimersRef.current = [];
    }
  }, [mode]);

  useEffect(() => {
    socialsRef.current = socials;
  }, [socials]);

  useEffect(() => {
    statsCbRef.current = onStatsChange;
  }, [onStatsChange]);

  useEffect(() => {
    socialHitCbRef.current = onSocialHit;
  }, [onSocialHit]);

  useEffect(() => {
    if (launchSignalCount > beaconTriggerRef.current) {
      beaconTriggerRef.current = launchSignalCount;
      const canvas = canvasRef.current;
      if (canvas) {
        const w = canvas.clientWidth || canvas.width;
        const h = canvas.clientHeight || canvas.height;
        beaconsRef.current.push({
          x: w * 0.92,
          y: h * 0.6,
          tx: w * 0.5,
          ty: h * 0.5,
          progress: 0,
        });
      }
    }
  }, [launchSignalCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cssW = 0;
    let cssH = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      cssW = parent.clientWidth;
      cssH = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const reduced = prefersReducedMotion();

    const pointer = {
      x: cssW * 0.5,
      y: cssH * 0.25,
      active: false,
    };

    const stars = Array.from({ length: 64 }, () => ({
      x: Math.random() * cssW,
      y: Math.random() * cssH,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.3 + 0.4,
      alpha: Math.random() * 0.45 + 0.15,
    }));

    // Static clean reduced-motion renderer (fully legible & clickable targets)
    const drawReducedScene = () => {
      const cx = cssW * 0.5;
      const cy = cssH * 0.5;
      ctx.clearRect(0, 0, cssW, cssH);

      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      [Math.min(cssW, cssH) * 0.26, Math.min(cssW, cssH) * 0.4].forEach((rad) => {
        ctx.beginPath();
        ctx.setLineDash([4, 8]);
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      stars.forEach((s) => {
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (modeRef.current === "asteroids") {
        drawArmedSpaceship(ctx, cx, cy, -Math.PI / 2, 0, true);
        const list = socialsRef.current || [];
        const orbitR = Math.min(cssW, cssH) * 0.34;
        list.forEach((social, idx) => {
          const ang = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 4;
          const ax = cx + Math.cos(ang) * orbitR;
          const ay = cy + Math.sin(ang) * orbitR;
          ctx.beginPath();
          ctx.arc(ax, ay, 34, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(20,20,20,0.92)";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "700 11px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(social.short, ax, ay);
        });
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fillStyle = "#000000";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.75;
        ctx.fill();
        ctx.stroke();

        const orbitR = Math.min(cssW, cssH) * 0.28;
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * orbitR, cy + Math.sin(ang) * orbitR, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
        }
      }
    };

    if (reduced) {
      drawReducedScene();
      const onReducedClick = (e) => {
        if (e.target !== canvas || modeRef.current !== "asteroids") return;
        const rect = canvas.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        const list = socialsRef.current || [];
        const cx = cssW * 0.5;
        const cy = cssH * 0.5;
        const orbitR = Math.min(cssW, cssH) * 0.34;
        list.forEach((social, idx) => {
          const ang = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 4;
          const ax = cx + Math.cos(ang) * orbitR;
          const ay = cy + Math.sin(ang) * orbitR;
          if (Math.hypot(lx - ax, ly - ay) <= 38) {
            socialHitCbRef.current?.(social);
          }
        });
      };
      const onReducedResize = () => {
        resize();
        drawReducedScene();
      };
      window.addEventListener("resize", onReducedResize);
      canvas.addEventListener("pointerdown", onReducedClick);
      return () => {
        window.removeEventListener("resize", onReducedResize);
        canvas.removeEventListener("pointerdown", onReducedClick);
      };
    }

    const asteroids = [
      ...(socialsRef.current || []).map((social) =>
        makeAsteroid(cssW, cssH, "large", null, social)
      ),
      ...Array.from({ length: 3 }, () => makeAsteroid(cssW, cssH, "large")),
    ];

    const lasers = [];
    const sparks = [];
    const shockwaves = [];
    const orbs = Array.from({ length: 6 }, () => makeSignalOrb(cssW, cssH));

    let shipAngle = -Math.PI / 2;
    let shipRecoil = 0;
    let score = 0;
    let cleared = 0;
    let lastEmittedScore = -1;
    let lastEmittedCleared = -1;
    let lastEmittedOrbit = -1;

    const emitStats = (orbitCountOverride = null) => {
      const orbitCount =
        orbitCountOverride !== null
          ? orbitCountOverride
          : orbs.filter((o) => o.inOrbit).length;
      if (
        score === lastEmittedScore &&
        cleared === lastEmittedCleared &&
        orbitCount === lastEmittedOrbit
      ) {
        return;
      }
      lastEmittedScore = score;
      lastEmittedCleared = cleared;
      lastEmittedOrbit = orbitCount;
      statsCbRef.current?.({ score, cleared, orbitCount });
    };

    const fireAt = (tx, ty) => {
      const sx = cssW * 0.5;
      const sy = cssH * 0.5;
      const angle = Math.atan2(ty - sy, tx - sx);
      shipAngle = angle;

      if (modeRef.current === "asteroids") {
        shipRecoil = 1;
        const perpX = -Math.sin(angle);
        const perpY = Math.cos(angle);
        const forwardX = Math.cos(angle) * 20;
        const forwardY = Math.sin(angle) * 20;

        [-18, 18].forEach((offset) => {
          lasers.push({
            x: sx + forwardX + perpX * offset,
            y: sy + forwardY + perpY * offset,
            vx: Math.cos(angle) * 10.5,
            vy: Math.sin(angle) * 10.5,
            angle,
            life: 95,
          });
        });

        soundEngine.playLaser();
      } else {
        shockwaves.push({ x: tx, y: ty, r: 8, alpha: 0.85 });
        soundEngine.playPing(620);
        orbs.forEach((o) => {
          const dx = o.x - tx;
          const dy = o.y - ty;
          const d = Math.hypot(dx, dy);
          if (d < 190 && d > 2) {
            o.vx += (dx / d) * 2.8;
            o.vy += (dy / d) * 2.8;
          }
        });
      }

      stars.forEach((s) => {
        const dx = s.x - tx;
        const dy = s.y - ty;
        const d = Math.hypot(dx, dy);
        if (d < 160 && d > 2) {
          s.vx += (dx / d) * 2.2;
          s.vy += (dy / d) * 2.2;
        }
      });
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= cssW &&
        pointer.y >= 0 &&
        pointer.y <= cssH;

      if (coordRef?.current) {
        coordRef.current.textContent = `X:${String(Math.round(e.clientX)).padStart(
          4,
          "0"
        )} Y:${String(Math.round(e.clientY)).padStart(4, "0")}`;
      }
    };

    // Only fire directly on the canvas surface so buttons/scroll gestures aren't hijacked
    let downPos = null;
    const onCanvasPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onCanvasPointerUp = (e) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      // Ignore touch-scroll drags (> 10px movement)
      if (moved > 10) return;
      const rect = canvas.getBoundingClientRect();
      fireAt(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onKeyDown = (e) => {
      if (
        e.key.toLowerCase() === "f" &&
        !e.target.closest("input, textarea, select")
      ) {
        fireAt(pointer.x, pointer.y);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointerup", onCanvasPointerUp);
    window.addEventListener("keydown", onKeyDown);

    let rafId = null;
    let ringAngle = 0;

    const render = () => {
      const w = cssW;
      const h = cssH;
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.clearRect(0, 0, w, h);
      ringAngle += 0.004;
      shipRecoil *= 0.82;

      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      [Math.min(w, h) * 0.24, Math.min(w, h) * 0.42].forEach((rad, i) => {
        ctx.beginPath();
        ctx.setLineDash(i === 0 ? [4, 8] : [2, 12]);
        ctx.arc(cx, cy, rad, ringAngle * (i === 0 ? 1 : -0.6), Math.PI * 2 + ringAngle);
        ctx.stroke();
      });
      ctx.restore();

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        if (pointer.active) {
          const dx = pointer.x - s.x;
          const dy = pointer.y - s.y;
          const d = Math.hypot(dx, dy);
          if (d < 155 && d > 6) {
            s.vx += (dx / d) * 0.038;
            s.vy += (dy / d) * 0.038;
          }
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy *= 0.985;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;

        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (pointer.active) {
          const pd = Math.hypot(pointer.x - s.x, pointer.y - s.y);
          if (pd < 110) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - pd / 110) * 0.2})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.r += 7.5;
        sw.alpha *= 0.93;
        if (sw.alpha < 0.03) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255,255,255,${sw.alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = beaconsRef.current.length - 1; i >= 0; i -= 1) {
        const b = beaconsRef.current[i];
        b.progress += 0.032;
        const t = Math.min(1, b.progress);
        const bx = b.x + (b.tx - b.x) * t;
        const by = b.y + (b.ty - b.y) * t - Math.sin(t * Math.PI) * 90;

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();

        if (t >= 1) {
          shockwaves.push({ x: b.tx, y: b.ty, r: 10, alpha: 0.95 });
          soundEngine.playPing(980);
          beaconsRef.current.splice(i, 1);
        }
      }

      if (modeRef.current === "asteroids") {
        if (pointer.active) {
          const targetAngle = Math.atan2(pointer.y - cy, pointer.x - cx);
          let diff = targetAngle - shipAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          shipAngle += diff * 0.2;

          ctx.save();
          ctx.strokeStyle = "rgba(255,255,255,0.4)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 14, 0, Math.PI * 2);
          ctx.moveTo(pointer.x - 20, pointer.y);
          ctx.lineTo(pointer.x - 9, pointer.y);
          ctx.moveTo(pointer.x + 9, pointer.y);
          ctx.lineTo(pointer.x + 20, pointer.y);
          ctx.moveTo(pointer.x, pointer.y - 20);
          ctx.lineTo(pointer.x, pointer.y - 9);
          ctx.moveTo(pointer.x, pointer.y + 9);
          ctx.lineTo(pointer.x, pointer.y + 20);
          ctx.stroke();
          ctx.restore();
        }

        drawArmedSpaceship(ctx, cx, cy, shipAngle, shipRecoil, false);

        for (let i = lasers.length - 1; i >= 0; i -= 1) {
          const l = lasers[i];
          l.x += l.vx;
          l.y += l.vy;
          l.life -= 1;

          if (l.life <= 0 || l.x < -20 || l.x > w + 20 || l.y < -20 || l.y > h + 20) {
            lasers.splice(i, 1);
            continue;
          }

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(l.x, l.y);
          ctx.lineTo(l.x - Math.cos(l.angle) * 14, l.y - Math.sin(l.angle) * 14);
          ctx.stroke();
        }

        const normalCount = asteroids.filter((a) => !a.social).length;
        if (normalCount < 3) {
          asteroids.push(makeAsteroid(w, h, "large"));
        }

        for (let i = asteroids.length - 1; i >= 0; i -= 1) {
          const a = asteroids[i];
          a.x += a.vx;
          a.y += a.vy;
          a.rot += a.vrot;

          if (a.x < -55) a.x = w + 50;
          if (a.x > w + 55) a.x = -50;
          if (a.y < -55) a.y = h + 50;
          if (a.y > h + 55) a.y = -50;

          const sd = Math.hypot(a.x - cx, a.y - cy);
          if (sd < a.radius + 44 && sd > 1) {
            a.vx = ((a.x - cx) / sd) * 2.1;
            a.vy = ((a.y - cy) / sd) * 2.1;
            shockwaves.push({ x: cx, y: cy, r: 28, alpha: 0.45 });
          }

          let hit = false;
          for (let li = lasers.length - 1; li >= 0; li -= 1) {
            const l = lasers[li];
            if (Math.hypot(l.x - a.x, l.y - a.y) < a.radius + 5) {
              lasers.splice(li, 1);
              hit = true;
              break;
            }
          }

          if (hit) {
            asteroids.splice(i, 1);
            cleared += 1;
            score += a.social ? 250 : a.tier === "large" ? 100 : a.tier === "medium" ? 150 : 250;
            soundEngine.playImpact();
            emitStats();

            shockwaves.push({ x: a.x, y: a.y, r: 8, alpha: 0.9 });

            for (let sp = 0; sp < 10; sp += 1) {
              const sa = Math.random() * Math.PI * 2;
              const spd = 1.6 + Math.random() * 3.2;
              sparks.push({
                x: a.x,
                y: a.y,
                vx: Math.cos(sa) * spd,
                vy: Math.sin(sa) * spd,
                life: 26,
              });
            }

            if (a.social) {
              soundEngine.playPing(940);
              socialHitCbRef.current?.(a.social);
              const targetSocial = a.social;
              const timerId = setTimeout(() => {
                if (modeRef.current !== "asteroids") return;
                asteroids.push(makeAsteroid(cssW, cssH, "large", null, targetSocial));
              }, 4500);
              respawnTimersRef.current.push(timerId);
            } else if (a.tier === "large") {
              asteroids.push(makeAsteroid(w, h, "medium", { x: a.x, y: a.y }));
              asteroids.push(makeAsteroid(w, h, "medium", { x: a.x, y: a.y }));
            } else if (a.tier === "medium") {
              asteroids.push(makeAsteroid(w, h, "small", { x: a.x, y: a.y }));
            }
            continue;
          }

          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(a.rot);
          ctx.strokeStyle = a.social ? "#ffffff" : "rgba(255,255,255,0.68)";
          ctx.fillStyle = a.social ? "rgba(20,20,20,0.92)" : "rgba(10,10,10,0.8)";
          ctx.lineWidth = a.social ? 1.8 : 1.25;
          ctx.beginPath();
          a.vertices.forEach((v, vi) => {
            const vx = Math.cos(v.a) * v.r;
            const vy = Math.sin(v.a) * v.r;
            if (vi === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          });
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          if (a.social) {
            ctx.save();
            ctx.fillStyle = "#ffffff";
            ctx.font = "700 11px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(a.social.short, a.x, a.y);
            ctx.restore();
          }
        }

        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 1;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(255,255,255,${sp.life / 26})`;
          ctx.fillRect(sp.x, sp.y, 2, 2);
        }
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fillStyle = "#000000";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.75;
        ctx.stroke();

        ctx.beginPath();
        ctx.setLineDash([6, 6]);
        ctx.arc(cx, cy, 52, ringAngle, ringAngle + Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        if (pointer.active) {
          ctx.save();
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.setLineDash([3, 5]);
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 48, -ringAngle * 2, -ringAngle * 2 + Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (orbs.length < 8) {
          orbs.push(makeSignalOrb(w, h));
        }

        let currentOrbitCount = 0;
        for (let i = orbs.length - 1; i >= 0; i -= 1) {
          const o = orbs[i];
          const dx = cx - o.x;
          const dy = cy - o.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 32) {
            orbs.splice(i, 1);
            continue;
          }

          if (dist < 240) {
            const pull = 18 / (dist + 30);
            o.vx += (dx / dist) * pull * 0.25;
            o.vy += (dy / dist) * pull * 0.25;
          }

          if (pointer.active) {
            const pdx = pointer.x - o.x;
            const pdy = pointer.y - o.y;
            const pd = Math.hypot(pdx, pdy);
            if (pd < 150 && pd > 10) {
              o.vx += (pdx / pd) * 0.28;
              o.vy += (pdy / pd) * 0.28;

              ctx.strokeStyle = `rgba(255,255,255,${(1 - pd / 150) * 0.35})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(o.x, o.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.stroke();
            }
          }

          o.x += o.vx;
          o.y += o.vy;
          const spd = Math.hypot(o.vx, o.vy);
          if (spd > 4.2) {
            o.vx = (o.vx / spd) * 4.2;
            o.vy = (o.vy / spd) * 4.2;
          }

          const wasInOrbit = o.inOrbit;
          o.inOrbit = dist >= 55 && dist <= 185;
          if (o.inOrbit) {
            currentOrbitCount += 1;
            if (!wasInOrbit) {
              score += 50;
              soundEngine.playPing(740);
            }
          }

          if (o.x < -60 || o.x > w + 60 || o.y < -60 || o.y > h + 60) {
            orbs.splice(i, 1);
            continue;
          }

          ctx.fillStyle = o.inOrbit ? "#ffffff" : "rgba(255,255,255,0.65)";
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.inOrbit ? 6 : 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        emitStats(currentOrbitCount);
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      respawnTimersRef.current.forEach((id) => clearTimeout(id));
      respawnTimersRef.current = [];
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      canvas.removeEventListener("pointerup", onCanvasPointerUp);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [coordRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full z-0"
      aria-hidden="true"
    />
  );
};

export default SpaceArenaCanvas;
