import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, FillGradient } from 'pixi.js';
import { ShieldCheck, Share2, X, Check } from 'lucide-react';
import type { GamePhase, WinToast } from '../types/game';
import { formatMoney, formatMultiplier } from '../utils/format';
import { PlayerAvatar } from './PlayerAvatar';

export interface FlightVisualRef {
  phase: GamePhase;
  multiplier: number;
  elapsedSeconds: number;
  waitingProgress: number; // 1 -> 0
  crashTime: number; // seconds since crash
  crashMultiplier: number;
  animationsEnabled: boolean;
}

interface AviatorStageProps {
  visualRef: React.MutableRefObject<FlightVisualRef>;
  phase: GamePhase;
  crashMultiplier: number;
  waitingRemainingSec: number;
  onlineCount: number;
  totalBettersCount: number;
  winToasts: WinToast[];
  onDismissToast: (id: string) => void;
  onShareWin: (toast: WinToast) => void;
}

/**
 * Draws the sleek crimson Aviator stencil monoplane using smooth continuous vector contours.
 * Anchor offset (-44, 14) sits exactly on top of the red multiplier curve tip.
 */
function drawAviatorPlane(
  g: Graphics,
  propPhase: number,
  isFlying: boolean
) {
  const red = 0xe6053a;
  const brightRed = 0xff174f;
  const darkCut = 0x0b0003;

  g.clear();

  // Subtle glow hugging fuselage during flight
  if (isFlying) {
    g.ellipse(0, -1, 46, 17).fill({ color: red, alpha: 0.08 });
  }

  // 1) Crisp dark interior base strictly matching plane outer outline so sunburst rays don't clutter cutouts
  g.moveTo(-44, 12)
    .lineTo(-47, 1)
    .lineTo(-50, -7)
    .lineTo(-39, -9)
    .lineTo(-34, 1)
    .lineTo(-14, -4)
    .lineTo(-4, -14)
    .lineTo(8, -14)
    .lineTo(15, -7)
    .lineTo(35, -9)
    .lineTo(39, -1)
    .lineTo(35, 7)
    .lineTo(-44, 13)
    .closePath()
    .fill({ color: darkCut, alpha: 0.88 });

  // 2) Swept upper rear wing edge (slender red blade behind cockpit)
  g.poly([
    -11, -13,
    10, -16,
    14, -13,
    -6, -10,
  ]).fill({ color: brightRed });

  // 3) Main fuselage top-and-rear continuous outline (smooth tail fin + cockpit flow)
  g.moveTo(-46, 12)
    .lineTo(-38, 1)
    .lineTo(-45, -7)
    .lineTo(-39, -8)
    .lineTo(-31, 0)
    .lineTo(29, -8)
    .lineTo(37, -6)
    .lineTo(35, 5)
    .stroke({ width: 2.6, color: red, join: 'round', cap: 'round' });

  // Tail fin leading brace creating the signature twin hollow cutout windows
  g.moveTo(-42, -7)
    .lineTo(-36, 2)
    .stroke({ width: 2.2, color: red, cap: 'round' });
  g.moveTo(-47, -7)
    .lineTo(-49, -6)
    .lineTo(-44, 7)
    .stroke({ width: 2.4, color: red, join: 'round', cap: 'round' });
  // Small horizontal stabilizer bar
  g.moveTo(-48, -8)
    .lineTo(-38, -10)
    .stroke({ width: 2.5, color: brightRed, cap: 'round' });

  // 4) Smooth curved cockpit canopy hump with dark glass slit
  g.moveTo(-6, -4)
    .quadraticCurveTo(0, -15, 11, -11)
    .lineTo(15, -6)
    .closePath()
    .fill({ color: red });
  g.moveTo(-2, -6)
    .quadraticCurveTo(3, -12, 9, -10)
    .lineTo(11, -6.5)
    .closePath()
    .fill({ color: darkCut });

  // 5) Bold swept main wing sitting cleanly across mid-fuselage
  g.moveTo(-25, 6)
    .lineTo(-17, -6)
    .lineTo(5, -4)
    .lineTo(1, 3)
    .closePath()
    .fill({ color: brightRed });

  // Thin crisp dark separation line under wing leading edge
  g.moveTo(-24, 6.2)
    .lineTo(2, 3.2)
    .stroke({ width: 1.6, color: darkCut, alpha: 0.9 });

  // 6) Sleek tapered solid crimson forward nose block
  g.moveTo(8, -7)
    .lineTo(34, -9.5)
    .quadraticCurveTo(38.5, -9, 39, -2)
    .quadraticCurveTo(38.5, 4.5, 34, 5.5)
    .lineTo(8, 7.8)
    .closePath()
    .fill({ color: red });

  // Subtle top bevel highlight along nose
  g.moveTo(10, -6.5)
    .lineTo(34, -8.8)
    .stroke({ width: 1.5, color: 0xff4b78, alpha: 0.85, cap: 'round' });

  // 7) Razor-sharp dark "X" emblem centered cleanly on the forward fuselage
  const cx = 23.5;
  const cy = -1.2;
  g.moveTo(cx - 4.8, cy - 4.6)
    .lineTo(cx + 4.4, cy + 4.8)
    .stroke({ width: 2.7, color: darkCut, cap: 'round' });
  g.moveTo(cx + 4.6, cy - 4.8)
    .lineTo(cx - 4.6, cy + 4.6)
    .stroke({ width: 2.7, color: darkCut, cap: 'round' });

  // 8) Continuous smooth curved bottom ski / belly runner (attaches right to red curve!)
  g.moveTo(-45, 13.5)
    .bezierCurveTo(-18, 12.2, 12, 9.2, 36, 4.8)
    .stroke({ width: 3.1, color: brightRed, cap: 'round' });

  // Secondary lower rail accent giving iconic double-curveAviator base
  g.moveTo(-44, 15.2)
    .bezierCurveTo(-18, 14.3, 8, 11.8, 28, 8)
    .stroke({ width: 1.8, color: red, alpha: 0.9, cap: 'round' });

  // 9) Tapered spinner nose cone
  g.poly([
    38, -6.5,
    43.5, -2.5,
    43.5, 0,
    38, 3.2,
  ]).fill({ color: brightRed });

  // 10) Sleek dual swept curved propeller blades
  const sway = Math.sin(propPhase);
  const topH = 19 + Math.abs(sway) * 6.5;
  const botH = 18 + Math.abs(Math.cos(propPhase)) * 6.5;

  // Ultra-subtle thin motion streak ellipse (keeps silhouette super crisp!)
  g.ellipse(42.5, -1.5, 2.2, Math.max(topH, botH) * 0.92).fill({
    color: brightRed,
    alpha: isFlying ? 0.16 : 0.1,
  });

  // Top sweeping curved blade
  g.moveTo(41.5, -3)
    .quadraticCurveTo(38 + sway * 1.8, -topH * 0.58, 39.5 - sway * 1.5, -topH)
    .quadraticCurveTo(43.2, -topH * 0.58, 43.2, -3)
    .closePath()
    .fill({ color: brightRed });

  // Bottom sweeping curved blade
  g.moveTo(42, 0)
    .quadraticCurveTo(45.6 - sway * 1.8, botH * 0.58, 44.5 + sway * 1.5, botH)
    .quadraticCurveTo(40.8, botH * 0.58, 40.8, 0)
    .closePath()
    .fill({ color: brightRed });

  // Spinner center rivet
  g.circle(42.2, -1.4, 1.8).fill({ color: darkCut });
}

export function AviatorStage({
  visualRef,
  phase,
  crashMultiplier,
  waitingRemainingSec,
  totalBettersCount,
  winToasts,
  onDismissToast,
  onShareWin,
}: AviatorStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const multTextRef = useRef<HTMLDivElement>(null);
  const waitBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    let destroyed = false;
    let resizeObserver: ResizeObserver | null = null;
    const app = new Application();

    const initPixi = async () => {
      const rect = host.getBoundingClientRect();
      const initW = Math.max(300, rect.width);
      const initH = Math.max(240, rect.height);

      await app.init({
        width: initW,
        height: initH,
        backgroundColor: 0x000000,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        powerPreference: 'high-performance',
      });

      if (destroyed) {
        app.destroy(true, { children: true });
        return;
      }

      const canvasEl = app.canvas;
      canvasEl.style.width = '100%';
      canvasEl.style.height = '100%';
      canvasEl.style.display = 'block';
      host.appendChild(canvasEl);

      // Layers
      const raysLayer = new Container();
      const glowGraphics = new Graphics();
      const trailFillGraphics = new Graphics();
      const trailLineGraphics = new Graphics();
      const planeGraphics = new Graphics();

      app.stage.addChild(
        raysLayer,
        glowGraphics,
        trailFillGraphics,
        trailLineGraphics,
        planeGraphics
      );

      const raysGraphics = new Graphics();
      raysLayer.addChild(raysGraphics);

      let width = initW;
      let height = initH;
      let originX = 0;
      let originY = height;

      const rebuildRays = () => {
        raysGraphics.clear();
        const maxRadius = Math.hypot(width, height) * 1.6;
        const rayCount = 34;
        const step = (Math.PI * 2) / rayCount;
        for (let i = 0; i < rayCount; i++) {
          if (i % 2 === 0) {
            const a0 = i * step;
            const a1 = a0 + step * 0.56;
            raysGraphics
              .moveTo(0, 0)
              .lineTo(Math.cos(a0) * maxRadius, Math.sin(a0) * maxRadius)
              .lineTo(Math.cos(a1) * maxRadius, Math.sin(a1) * maxRadius)
              .closePath()
              .fill({ color: 0x121316, alpha: 0.96 });
          }
        }
        raysLayer.position.set(originX, originY);
      };

      const updateLayout = (w: number, h: number) => {
        width = Math.max(260, w);
        height = Math.max(220, h);
        originX = 0;
        originY = height;
        rebuildRays();
      };

      updateLayout(initW, initH);

      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || destroyed) return;
        const nw = Math.max(260, Math.floor(entry.contentRect.width));
        const nh = Math.max(220, Math.floor(entry.contentRect.height));
        if (nw !== width || nh !== height) {
          app.renderer.resize(nw, nh);
          updateLayout(nw, nh);
        }
      });
      resizeObserver.observe(host);

      // Animation state
      let rayAngle = 0;
      let propPhase = 0;
      let hoverPhase = 0;
      let lastTailX = 48;
      let lastTailY = height - 18;
      let lastPlaneRot = -0.1;
      let flyAwayStartX = lastTailX;
      let flyAwayStartY = lastTailY;
      let prevPhase: GamePhase = visualRef.current.phase;

      const makeCurveGradient = (topY: number, bottomY: number) => {
        return new FillGradient({
          type: 'linear',
          start: { x: 0, y: topY },
          end: { x: 0, y: bottomY },
          colorStops: [
            { offset: 0, color: 'rgba(229, 5, 57, 0.56)' },
            { offset: 0.55, color: 'rgba(186, 6, 42, 0.44)' },
            { offset: 1, color: 'rgba(110, 0, 22, 0.34)' },
          ],
          textureSpace: 'global',
        });
      };

      let cachedGlowKey = '';
      const drawGlow = (mult: number, curPhase: GamePhase) => {
        const tier =
          curPhase === 'CRASHED'
            ? 'crash'
            : curPhase === 'WAITING'
            ? 'wait'
            : mult < 2
            ? 'low'
            : mult < 10
            ? 'mid'
            : 'high';
        const key = `${tier}-${width}-${height}`;
        if (key === cachedGlowKey) return;
        cachedGlowKey = key;
        glowGraphics.clear();

        if (tier === 'wait') return;

        const cx = width * 0.5;
        const cy = height * 0.47;
        const rx = Math.min(width * 0.38, 320);
        const ry = Math.min(height * 0.38, 195);

        let colorHex = 0x34b4ff;
        let maxAlpha = 0.36;

        if (tier === 'low') {
          colorHex = 0x2692e8;
          maxAlpha = 0.34;
        } else if (tier === 'mid') {
          colorHex = 0x7b2fe8;
          maxAlpha = 0.42;
        } else if (tier === 'high') {
          colorHex = 0xc017b4;
          maxAlpha = 0.44;
        } else if (tier === 'crash') {
          colorHex = 0xe50539;
          maxAlpha = 0.2;
        }

        glowGraphics.ellipse(cx, cy, rx * 1.25, ry * 1.25).fill({ color: colorHex, alpha: maxAlpha * 0.16 });
        glowGraphics.ellipse(cx, cy, rx * 0.92, ry * 0.92).fill({ color: colorHex, alpha: maxAlpha * 0.32 });
        glowGraphics.ellipse(cx, cy, rx * 0.62, ry * 0.62).fill({ color: colorHex, alpha: maxAlpha * 0.5 });
      };

      const tailOffsetX = -45;
      const tailOffsetY = 14;

      app.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaMS / 1000, 0.05);
        const state = visualRef.current;

        if (state.phase !== prevPhase) {
          if (state.phase === 'CRASHED') {
            flyAwayStartX = lastTailX;
            flyAwayStartY = lastTailY;
            cachedGlowKey = '';
          } else {
            cachedGlowKey = '';
          }
          prevPhase = state.phase;
        }

        const animScale = state.animationsEnabled ? 1 : 0.2;
        propPhase += dt * (state.phase === 'FLYING' ? 40 : 16) * animScale;
        hoverPhase += dt * 1.85 * animScale;

        if (state.animationsEnabled) {
          const raySpeed =
            state.phase === 'FLYING' ? 0.13 : state.phase === 'WAITING' ? 0.032 : 0.015;
          rayAngle += dt * raySpeed;
          raysLayer.rotation = rayAngle;
        }

        drawGlow(state.multiplier, state.phase);
        trailFillGraphics.clear();
        trailLineGraphics.clear();

        if (multTextRef.current && state.phase === 'FLYING') {
          multTextRef.current.textContent = formatMultiplier(state.multiplier);
        }
        if (waitBarRef.current && state.phase === 'WAITING') {
          waitBarRef.current.style.transform = `scaleX(${Math.max(
            0,
            Math.min(1, state.waitingProgress)
          )})`;
        }

        const planeScale = width < 520 ? 0.85 : 1.08;

        if (state.phase === 'WAITING') {
          planeGraphics.visible = true;
          const bob = state.animationsEnabled ? Math.sin(hoverPhase * 1.25) * 2.0 : 0;
          const tailX = 12;
          const tailY = height - 8 + bob;
          lastTailX = tailX;
          lastTailY = tailY;
          lastPlaneRot = -0.1;
          planeGraphics.scale.set(planeScale);
          planeGraphics.rotation = lastPlaneRot;

          const cos = Math.cos(lastPlaneRot);
          const sin = Math.sin(lastPlaneRot);
          const px = tailX - (tailOffsetX * cos - tailOffsetY * sin) * planeScale;
          const py = tailY - (tailOffsetX * sin + tailOffsetY * cos) * planeScale;
          planeGraphics.position.set(px, py);
          drawAviatorPlane(planeGraphics, propPhase, false);
        } else if (state.phase === 'FLYING') {
          planeGraphics.visible = true;
          const t = state.elapsedSeconds;

          const progress = 1 - Math.exp(-t / 2.35);
          const cruiseX = width * (width < 520 ? 0.72 : 0.79);
          const cruiseY = height * (width < 520 ? 0.34 : 0.31);

          const bobX = state.animationsEnabled
            ? Math.sin(hoverPhase * 0.7) * 14 * Math.min(1, t / 3.2)
            : 0;
          const bobY = state.animationsEnabled
            ? Math.cos(hoverPhase * 1.08) * 22 * Math.min(1, t / 3.2)
            : 0;

          const startX = 10;
          const startY = height - 4;

          const tailX = startX + (cruiseX - startX) * progress + bobX;
          const tailY = startY + (cruiseY - startY) * Math.pow(progress, 1.3) + bobY;

          const cpX = originX + (tailX - originX) * 0.52;
          const cpY = originY - Math.max(0, (originY - tailY) * 0.16);

          const segments = 44;
          const pts: Array<{ x: number; y: number }> = [];
          for (let i = 0; i <= segments; i++) {
            const u = i / segments;
            const inv = 1 - u;
            const x = inv * inv * originX + 2 * inv * u * cpX + u * u * tailX;
            const y = inv * inv * originY + 2 * inv * u * cpY + u * u * tailY;
            pts.push({ x, y });
          }

          const grad = makeCurveGradient(Math.min(tailY, originY - 20), originY);
          trailFillGraphics.moveTo(originX, originY);
          for (const p of pts) {
            trailFillGraphics.lineTo(p.x, p.y);
          }
          trailFillGraphics.lineTo(tailX, originY).closePath().fill(grad);

          trailLineGraphics.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            trailLineGraphics.lineTo(pts[i].x, pts[i].y);
          }
          trailLineGraphics.stroke({
            width: 3.6,
            color: 0xff0d47,
            alpha: 1,
            cap: 'round',
            join: 'round',
          });

          const targetRot = Math.max(-0.18, Math.min(-0.04, -0.1 + Math.sin(hoverPhase * 1.08) * 0.03));
          lastPlaneRot += (targetRot - lastPlaneRot) * Math.min(1, dt * 5);
          lastTailX = tailX;
          lastTailY = tailY;

          planeGraphics.scale.set(planeScale);
          planeGraphics.rotation = lastPlaneRot;
          const cos = Math.cos(lastPlaneRot);
          const sin = Math.sin(lastPlaneRot);
          const px = tailX - (tailOffsetX * cos - tailOffsetY * sin) * planeScale;
          const py = tailY - (tailOffsetX * sin + tailOffsetY * cos) * planeScale;
          planeGraphics.position.set(px, py);
          drawAviatorPlane(planeGraphics, propPhase, true);
        } else if (state.phase === 'CRASHED') {
          const ct = state.crashTime;
          if (ct < 1.1) {
            planeGraphics.visible = true;
            const speed = Math.pow(ct, 1.35) * (width * 1.7);
            const fx = flyAwayStartX + speed * 0.94;
            const fy = flyAwayStartY - speed * 0.36;
            const rot = -0.2;
            planeGraphics.scale.set(planeScale);
            planeGraphics.rotation = rot;
            const cos = Math.cos(rot);
            const sin = Math.sin(rot);
            const px = fx - (tailOffsetX * cos - tailOffsetY * sin) * planeScale;
            const py = fy - (tailOffsetX * sin + tailOffsetY * cos) * planeScale;
            planeGraphics.position.set(px, py);
            drawAviatorPlane(planeGraphics, propPhase, true);
          } else {
            planeGraphics.visible = false;
          }
        }
      });
    };

    initPixi().catch(() => {
      // Ignore WebGL unavailable
    });

    return () => {
      destroyed = true;
      resizeObserver?.disconnect();
      try {
        app.destroy(true, { children: true });
      } catch {
        // Ignore teardown errors
      }
    };
  }, [visualRef]);

  return (
    <div className="relative w-full h-full min-h-[260px] rounded-[18px] overflow-hidden bg-black border border-[#222326] select-none">
      {/* PixiJS WebGL Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Win Cashout Toast Banners */}
      <div className="pointer-events-none absolute top-3 left-0 right-0 z-20 flex flex-col items-center gap-2 px-4">
        {winToasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto animate-toast-in flex items-center gap-3 rounded-full bg-[#123405]/95 border border-[#427f00] pl-4 pr-2 py-1.5 shadow-lg shadow-black/50 backdrop-blur-xs"
          >
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] text-[#b8f09c]">You have cashed out!</span>
              <span className="font-display text-sm font-bold text-white tabular-nums">
                {formatMultiplier(toast.multiplier)}
              </span>
            </div>
            <div className="rounded-full bg-[#28a909] px-3 py-1 flex flex-col items-center leading-tight">
              <span className="text-[9px] font-medium text-[#e9ffe1]">Win INR</span>
              <span className="font-display text-xs font-bold text-white tabular-nums">
                {formatMoney(toast.winAmount)}
              </span>
            </div>
            {!toast.shared && (
              <button
                type="button"
                onClick={() => onShareWin(toast)}
                title="Share win in live chat"
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Center Stage Typography Overlays */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
        {phase === 'WAITING' && (
          <div className="flex flex-col items-center">
            {/* Iconic Balanced Starting Screen Lockup matching reference layout */}
            <div className="flex items-center justify-center gap-4 sm:gap-5 mb-2">
              <span className="font-display italic font-extrabold text-3xl sm:text-5xl tracking-tight text-[#e50539] leading-none">
                PRO
              </span>
              <span className="h-10 sm:h-12 w-[1.5px] bg-white/75" aria-hidden="true" />
              <div className="flex flex-col items-center leading-none">
                <svg
                  viewBox="0 0 110 38"
                  className="w-16 sm:w-20 h-auto -mb-1"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 29 L14 14 L22 14 L28 21 L52 17 L60 7 L72 7 L78 14 L96 12 L100 18 L96 24 L10 30 Z"
                    fill="#140004"
                    stroke="#e50539"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <path d="M26 22 L38 11 L60 12 L54 20 Z" fill="#ff174f" />
                  <path d="M70 14 L96 12 L99 18 L95 23 L70 25 Z" fill="#e50539" />
                  <path d="M80 15.5 L87 21.5 M87 15.5 L80 21.5" stroke="#110003" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M9 32 Q46 31 95 24" stroke="#ff174f" strokeWidth="2.8" strokeLinecap="round" />
                  <ellipse cx="101" cy="18" rx="2.4" ry="13" fill="#ff174f" opacity="0.88" />
                </svg>
                <span className="font-display italic font-bold text-2xl sm:text-[32px] tracking-tight text-[#e50539] leading-none">
                  Aviator
                </span>
              </div>
            </div>

            <div className="font-display text-sm sm:text-xl font-extrabold tracking-[0.06em] text-white uppercase mb-2.5">
              Official Fair Game
            </div>

            {/* Horizontal Shrinking Red Progress Bar */}
            <div className="w-44 sm:w-52 h-[5px] rounded-full bg-[#2c2d30] overflow-hidden mb-3.5">
              <div
                ref={waitBarRef}
                className="h-full w-full bg-[#e50539] origin-left rounded-full"
              />
            </div>

            {/* Sleek Official Game Shield Card matching reference starting badge */}
            <div className="rounded-xl bg-[#161a10]/95 border border-[#425c1c] px-4 py-2.5 flex flex-col items-center gap-1.5 shadow-lg shadow-black/50">
              <div className="flex items-center gap-1.5 text-zinc-200 font-display text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="w-4 h-4 text-[#74b828]" />
                <span>Aviator</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#5f8d24] bg-[#1e2612] px-2.5 py-0.5 text-[10px] font-medium text-[#b5e07d]">
                <span>Official Game</span>
                <span className="w-3.5 h-3.5 rounded-full bg-[#28a909] inline-flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                </span>
              </div>
              <div className="text-[9px] text-zinc-400 tabular-nums">
                Next round in {waitingRemainingSec.toFixed(1)}s
              </div>
            </div>
          </div>
        )}

        {phase === 'FLYING' && (
          <div
            ref={multTextRef}
            className="font-display text-6xl sm:text-7xl lg:text-[86px] font-bold tracking-[-0.02em] text-white tabular-nums leading-none"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.45)' }}
          >
            1.00x
          </div>
        )}

        {phase === 'CRASHED' && (
          <div className="flex flex-col items-center">
            <div
              className="font-display text-xl sm:text-2xl lg:text-[28px] font-bold tracking-wide text-white uppercase mb-1.5"
              style={{ textShadow: '0 2px 16px rgba(0,0,0,0.85)' }}
            >
              Flew Away!
            </div>
            <div
              className="font-display text-6xl sm:text-7xl lg:text-[86px] font-bold tracking-[-0.02em] text-[#e50539] tabular-nums leading-none"
              style={{ textShadow: '0 4px 28px rgba(229,5,57,0.35)' }}
            >
              {formatMultiplier(crashMultiplier)}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-right active players capsule */}
      <div className="pointer-events-none absolute bottom-2.5 right-3 z-10 flex items-center gap-2 rounded-full bg-black/75 border border-white/15 pl-1 pr-2.5 py-0.5 backdrop-blur-xs">
        <div className="flex -space-x-2">
          <PlayerAvatar index={9} size="sm" ringClassName="border border-black" />
          <PlayerAvatar index={11} size="sm" ringClassName="border border-black" />
          <PlayerAvatar index={4} size="sm" ringClassName="border border-black" />
        </div>
        <span className="font-display text-xs font-semibold text-white tabular-nums">
          {totalBettersCount.toLocaleString('en-US')}
        </span>
      </div>
    </div>
  );
}
