import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  Coins,
  FastForward,
  Heart,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from './game/audio';
import { BazaarGameEngine } from './game/engine';
import {
  GRID_COLS,
  GRID_ROWS,
  INITIAL_COINS,
  INITIAL_LIVES,
  SHOP_ORDER,
  SHOP_SPECS,
  TILE_SIZE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './game/levels';
import { HudSnapshot, PlacedShop, ShopType } from './game/types';
import { TOTAL_WAVES } from './game/waves';

function ShopMiniAwning({ type }: { type: ShopType }) {
  const spec = SHOP_SPECS[type];
  return (
    <svg viewBox="0 0 44 36" className="w-7 h-5 sm:w-9 sm:h-7 shrink-0 drop-shadow-sm" aria-hidden="true">
      {/* Stall base */}
      <rect x="6" y="18" width="32" height="14" rx="2" fill="#8C4D23" stroke="#4A240D" strokeWidth="1.5" />
      <rect x="4" y="16" width="36" height="4" rx="1.5" fill="#D99B58" stroke="#5C3116" strokeWidth="1.2" />
      {/* Counter goods hint */}
      {type === 'chai' && (
        <>
          <circle cx="15" cy="14" r="3.5" fill="#D97706" stroke="#78350F" strokeWidth="1" />
          <rect x="23" y="12" width="3" height="3.5" fill="#FDE68A" />
          <rect x="28" y="12" width="3" height="3.5" fill="#FDE68A" />
        </>
      )}
      {type === 'mirchi' && (
        <>
          <ellipse cx="16" cy="14" rx="5" ry="2.5" fill="#EF4444" />
          <ellipse cx="28" cy="14" rx="5" ry="2.5" fill="#DC2626" />
        </>
      )}
      {type === 'lohar' && (
        <>
          <circle cx="14" cy="13.5" r="3.5" fill="#F97316" />
          <rect x="23" y="11" width="9" height="4.5" rx="1" fill="#1E293B" />
        </>
      )}
      {type === 'mithaas' && (
        <>
          <circle cx="15" cy="14" r="2.5" fill="#FBBF24" />
          <circle cx="22" cy="14" r="2.5" fill="#F472B6" />
          <circle cx="29" cy="14" r="2.5" fill="#34D399" />
        </>
      )}
      {/* Striped awning */}
      <rect x="3" y="3" width="38" height="10" rx="2" fill={spec.awningPrimary} stroke="#3F1D0B" strokeWidth="1.4" />
      <rect x="11" y="3.7" width="7" height="8.6" fill={spec.awningSecondary} />
      <rect x="26" y="3.7" width="7" height="8.6" fill={spec.awningSecondary} />
    </svg>
  );
}

export default function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BazaarGameEngine | null>(null);
  const touchDraggingRef = useRef(false);
  const upgradePopoverRef = useRef<HTMLDivElement | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    coins: INITIAL_COINS,
    lives: INITIAL_LIVES,
    wave: 0,
    totalWaves: TOTAL_WAVES,
    enemiesRemaining: 0,
    waveActive: false,
    nextWaveCountdown: null,
    isInitialCountdown: false,
    status: 'ready',
    speedMultiplier: 1,
    selectedShopToBuild: null,
    selectedPlacedShopId: null,
    inspectedShopId: null,
    hasFiredManually: false,
    thievesStopped: 0,
    coinsEarned: 0,
    shopCount: 0,
    hasUpgradableShop: false,
  });

  const [showStartScreen, setShowStartScreen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [canvasSize, setCanvasSize] = useState({ width: 960, height: 540 });
  const [isPortraitWarning, setIsPortraitWarning] = useState(false);

  // Initialize game engine once
  useEffect(() => {
    const engine = new BazaarGameEngine((snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      engine.update(dt);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          ctx.setTransform(
            (canvas.width / WORLD_WIDTH),
            0,
            0,
            (canvas.height / WORLD_HEIGHT),
            0,
            0
          );
          void dpr;
          engine.render(ctx);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Auto-pause when player switches tab, app, or receives a call
  useEffect(() => {
    const handleAutoPause = () => {
      engineRef.current?.pauseGame(true);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleAutoPause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleAutoPause);
    window.addEventListener('pagehide', handleAutoPause);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleAutoPause);
      window.removeEventListener('pagehide', handleAutoPause);
    };
  }, []);

  // Desktop Spacebar shortcut fires best ready shop at nearest enemy in range
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.fireBestAtNearestEnemy();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Responsive 16:9 canvas fitting inside available landscape stage
  useEffect(() => {
    const updateSize = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const availW = Math.max(320, rect.width - 8);
      const availH = Math.max(180, rect.height - 8);
      const targetRatio = WORLD_WIDTH / WORLD_HEIGHT;

      let w = availW;
      let h = w / targetRatio;
      if (h > availH) {
        h = availH;
        w = h * targetRatio;
      }

      setCanvasSize({ width: Math.floor(w), height: Math.floor(h) });
      setIsPortraitWarning(window.innerHeight > window.innerWidth * 1.15);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Sync canvas backing resolution cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvasSize.width * dpr);
    canvas.height = Math.round(canvasSize.height * dpr);
  }, [canvasSize]);

  const getWorldFromPointer = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    const worldX = normX * WORLD_WIDTH;
    const worldY = normY * WORLD_HEIGHT;
    const col = Math.floor(worldX / TILE_SIZE);
    const row = Math.floor(worldY / TILE_SIZE);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { worldX, worldY, col, row };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      soundEngine.unlock();
      const engine = engineRef.current;
      if (!engine || engine.status === 'paused') return;
      const pt = getWorldFromPointer(e);
      if (!pt) return;

      if (e.pointerType === 'touch') {
        if (engine.selectedShopToBuild) {
          touchDraggingRef.current = true;
          engine.setHoverTile({ col: pt.col, row: pt.row });
        } else {
          engine.handleWorldClick(pt.worldX, pt.worldY);
        }
      } else {
        engine.setHoverTile({ col: pt.col, row: pt.row });
        engine.handleWorldClick(pt.worldX, pt.worldY);
      }
    },
    [getWorldFromPointer]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const engine = engineRef.current;
      if (!engine || engine.status === 'paused') return;
      const pt = getWorldFromPointer(e);
      engine.setHoverTile(pt ? { col: pt.col, row: pt.row } : null);
    },
    [getWorldFromPointer]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const engine = engineRef.current;
      if (!engine || engine.status === 'paused') return;
      if (e.pointerType === 'touch' && touchDraggingRef.current) {
        touchDraggingRef.current = false;
        const pt = getWorldFromPointer(e);
        if (pt) {
          engine.handleWorldClick(pt.worldX, pt.worldY);
        }
        engine.setHoverTile(null);
      }
    },
    [getWorldFromPointer]
  );

  const handlePointerLeave = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!touchDraggingRef.current) {
      engine.setHoverTile(null);
    }
  }, []);

  const handleSelectShop = (type: ShopType) => {
    if (showStartScreen) return;
    setShowHelp(false);
    engineRef.current?.selectShopToBuild(type);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handlePlayAgain = () => {
    engineRef.current?.reset();
    setShowStartScreen(false);
    setShowHelp(false);
  };

  const inspectedShop: PlacedShop | null = useMemo(() => {
    if (!hud.inspectedShopId || !engineRef.current) return null;
    return engineRef.current.shops.find((s) => s.id === hud.inspectedShopId) ?? null;
  }, [hud.inspectedShopId, hud.coins, hud.wave]);

  // Close upgrade box when player taps anywhere outside it (game keeps running)
  useEffect(() => {
    if (!hud.inspectedShopId) return;
    const onOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (upgradePopoverRef.current && target && upgradePopoverRef.current.contains(target)) {
        return;
      }
      // Canvas clicks already handle toggling/closing/firing inside engine.handleWorldClick
      if (canvasRef.current && target === canvasRef.current) {
        return;
      }
      engineRef.current?.closeShopInspector();
    };
    document.addEventListener('pointerdown', onOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', onOutsidePointerDown);
  }, [hud.inspectedShopId]);

  // Compute safe popover position relative to canvasSize
  const popoverStyle = useMemo(() => {
    if (!inspectedShop) return null;
    const px = (inspectedShop.x / WORLD_WIDTH) * canvasSize.width;
    const py = (inspectedShop.y / WORLD_HEIGHT) * canvasSize.height;
    const boxW = Math.min(276, canvasSize.width - 16);
    const boxH = 188;
    const left = Math.max(8, Math.min(canvasSize.width - boxW - 8, px + 36 > canvasSize.width - boxW ? px - boxW - 36 : px + 36));
    const top = Math.max(8, Math.min(canvasSize.height - boxH - 8, py - boxH / 2));
    return { left, top, width: boxW };
  }, [inspectedShop, canvasSize]);

  return (
    <div className="w-screen h-dvh flex flex-col bg-[#24150C] text-amber-50 select-none overflow-hidden">
      {/* TOP BAR */}
      <header className="shrink-0 h-12 px-3 sm:px-4 bg-[#2F1B0F] border-b border-amber-700/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-amber-200 whitespace-nowrap shrink-0">
            Bazaar Defense
          </h1>

          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-semibold tabular-nums">
            <div className="flex items-center gap-1.5 text-amber-300 whitespace-nowrap" title="Coins">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{hud.coins}</span>
            </div>

            <div className="flex items-center gap-1.5 text-rose-300 whitespace-nowrap" title="Lives">
              <Heart className="w-4 h-4 text-rose-400 fill-rose-400/30 shrink-0" />
              <span>{hud.lives}</span>
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.togglePause()}
              disabled={showStartScreen || hud.status === 'won' || hud.status === 'lost'}
              aria-label={hud.status === 'paused' ? 'Resume game' : 'Pause game'}
              title={hud.status === 'paused' ? 'Resume' : 'Pause'}
              className={`h-8 px-2.5 rounded-lg border flex items-center justify-center text-xs font-black tracking-widest leading-none transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 ${
                hud.status === 'paused'
                  ? 'bg-amber-400 border-amber-200 text-amber-950'
                  : 'bg-[#422717] border-amber-500/50 text-amber-100 hover:bg-[#52311E]'
              }`}
            >
              II
            </button>

            <div className="flex items-center gap-1.5 text-teal-200 whitespace-nowrap" title="Wave">
              <Shield className="w-4 h-4 text-teal-400 shrink-0" />
              <span>
                Wave {hud.wave}/{hud.totalWaves}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-orange-200 whitespace-nowrap" title="Enemies Left">
              <Swords className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Left: {hud.enemiesRemaining}</span>
            </div>
            <div className="flex sm:hidden items-center gap-1 text-orange-200 whitespace-nowrap" title="Enemies Left">
              <Swords className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span>{hud.enemiesRemaining}</span>
            </div>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => engineRef.current?.toggleSpeed()}
            disabled={hud.status === 'paused'}
            aria-label="Toggle 2x speed"
            title="Toggle 2x speed"
            className={`h-9 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
              hud.speedMultiplier === 2
                ? 'bg-orange-500 border-orange-300 text-amber-950'
                : 'bg-[#422717] border-amber-800/50 text-amber-100 hover:bg-[#52311E]'
            }`}
          >
            <FastForward className="w-3.5 h-3.5 shrink-0" />
            <span>{hud.speedMultiplier}x</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute' : 'Mute'}
            className={`h-9 w-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
              muted
                ? 'bg-rose-950/70 border-rose-700/60 text-rose-200'
                : 'bg-[#422717] border-amber-800/50 text-amber-100 hover:bg-[#52311E]'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* MAIN GAME STAGE */}
      <main
        ref={stageRef}
        className="flex-1 min-h-0 relative flex items-center justify-center bg-[#1D1109] p-1"
      >
        <div
          className="relative rounded-lg overflow-hidden shadow-2xl border border-amber-800/40"
          style={{ width: canvasSize.width, height: canvasSize.height }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            onPointerCancel={handlePointerLeave}
            className="w-full h-full block touch-none cursor-crosshair"
          />

          {/* START SCREEN */}
          {showStartScreen && (
            <div className="absolute inset-0 z-40 bg-[#1B0E06]/72 backdrop-blur-[3px] flex items-center justify-center p-1.5 sm:p-4">
              <div className="bg-[#2C180D]/96 border-2 border-amber-400/75 rounded-2xl p-2.5 sm:p-6 max-w-lg w-full shadow-2xl text-amber-50">
                <h2 className="text-lg sm:text-3xl font-extrabold text-amber-300 text-center tracking-tight leading-tight">
                  Bazaar Defense
                </h2>
                <p className="text-[10px] sm:text-sm text-amber-100/85 text-center mt-0.5 mb-1.5 sm:mb-4">
                  Defend the Main Shop across 15 waves. Tap a thief to fire!
                </p>

                <div className="space-y-1 sm:space-y-1.5 mb-2 sm:mb-5">
                  {(
                    [
                      ['chai', 'Fast hot tea shots that slow thieves slightly'],
                      ['mirchi', 'Throws chili powder to slow groups in an area'],
                      ['lohar', 'Slow, heavy iron hits with huge damage'],
                      ['mithaas', 'Throws sweets that splash damage onto groups'],
                    ] as Array<[ShopType, string]>
                  ).map(([type, desc]) => {
                    const spec = SHOP_SPECS[type];
                    return (
                      <div
                        key={type}
                        className="flex items-center gap-1.5 sm:gap-2 bg-[#1D0F07]/75 border border-amber-800/45 rounded-lg px-2 py-0.5 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs"
                      >
                        <ShopMiniAwning type={type} />
                        <span className="font-bold text-amber-200 whitespace-nowrap shrink-0">
                          {spec.name}:
                        </span>
                        <span className="text-amber-100/85 truncate">{desc}</span>
                        <span className="ml-auto font-bold text-amber-300 tabular-nums shrink-0 pl-1">
                          {spec.cost}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    setShowStartScreen(false);
                  }}
                  className="w-full py-1.5 sm:py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-amber-950 font-extrabold text-sm sm:text-lg flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  <span>Play</span>
                </button>
              </div>
            </div>
          )}

          {/* First-time 3-line Help Card */}
          {!showStartScreen && showHelp && hud.status === 'ready' && (
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-20 max-w-[225px] sm:max-w-xs bg-[#2C180D]/92 backdrop-blur-xs border border-amber-400/50 rounded-xl p-2.5 sm:p-3.5 shadow-xl text-amber-50">
              <div className="space-y-0.5 sm:space-y-1 text-[11px] sm:text-sm font-medium leading-snug">
                <p>1. Place shops beside the road</p>
                <p>2. Tap a thief to fire</p>
                <p>3. Place a shop, waves will come on their own</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  setShowHelp(false);
                }}
                className="mt-2 px-3 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold cursor-pointer transition"
              >
                Got it
              </button>
            </div>
          )}

          {/* Start prompt before first shop is placed */}
          {!showStartScreen && hud.status === 'ready' && hud.nextWaveCountdown === null && !hud.waveActive && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-10 flex justify-center px-4">
              <div className="bg-[#2C180D]/85 border border-amber-400/60 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl shadow-xl text-center">
                <span className="text-sm sm:text-lg font-extrabold text-amber-200 tracking-tight">
                  Place your first shop to start
                </span>
              </div>
            </div>
          )}

          {/* Automatic Countdown & Between-Wave Break Overlay */}
          {hud.nextWaveCountdown !== null &&
            !hud.waveActive &&
            hud.status !== 'paused' &&
            hud.status !== 'won' &&
            hud.status !== 'lost' && (() => {
              const secsLeft = Math.max(1, Math.ceil(hud.nextWaveCountdown));
              const earlyBonus = secsLeft * 2;
              return (
                <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-15 flex flex-col items-center justify-center gap-2 px-4">
                  {!hud.isInitialCountdown && (
                    <div className="bg-[#2C180D]/85 border border-amber-400/50 px-4 py-1 rounded-lg shadow-md text-sm sm:text-base font-bold text-amber-200">
                      Wave {hud.wave + 1} coming...
                    </div>
                  )}

                  <div
                    className="text-6xl sm:text-7xl font-black text-amber-300 tabular-nums leading-none"
                    style={{
                      textShadow: '0 4px 12px rgba(24, 10, 2, 0.85), 0 0 2px rgba(24, 10, 2, 0.95)',
                    }}
                  >
                    {secsLeft}
                  </div>

                  {!hud.isInitialCountdown && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.callWaveEarly()}
                      className="pointer-events-auto mt-1 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-amber-950 font-bold text-xs sm:text-sm shadow-lg border border-amber-200/60 cursor-pointer transition whitespace-nowrap"
                    >
                      Call Wave Early (+{earlyBonus} coins)
                    </button>
                  )}
                </div>
              );
            })()}

          {/* Top contextual hints (placement / manual fire / unspent coins) */}
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 px-2 max-w-[92%]">
            {hud.selectedShopToBuild ? (
              <div className="pointer-events-auto flex items-center gap-2 bg-[#2C180D]/92 border border-amber-400/60 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-100 shadow-lg">
                <span>
                  Placing {SHOP_SPECS[hud.selectedShopToBuild].name} — tap green tile
                </span>
                <button
                  type="button"
                  onClick={() => engineRef.current?.selectShopToBuild(null)}
                  className="p-0.5 rounded hover:bg-amber-800/60 text-amber-300 cursor-pointer"
                  aria-label="Cancel placement"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : !hud.hasFiredManually && hud.status === 'playing' ? (
              <div className="bg-[#2C180D]/90 border border-amber-400/50 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-100 shadow-lg whitespace-nowrap">
                Tap a thief to fire
              </div>
            ) : hud.status === 'playing' && hud.shopCount < 3 && hud.coins >= 150 ? (
              <div className="bg-[#3B1F0E]/94 border border-amber-300/80 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-amber-200 shadow-lg flex items-center gap-1.5 text-center">
                <Coins className="w-4 h-4 text-amber-300 shrink-0" />
                <span>You have coins! Place another shop near a bend.</span>
              </div>
            ) : hud.status === 'playing' && hud.coins > 200 && hud.hasUpgradableShop ? (
              <div className="bg-[#1D3222]/94 border border-emerald-400/80 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-emerald-200 shadow-lg flex items-center gap-1.5 text-center">
                <ArrowUpCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>You have coins! Tap a shop to Upgrade it.</span>
              </div>
            ) : null}
          </div>

          {/* Contextual Upgrade / Sell Popover */}
          {inspectedShop && popoverStyle && hud.status !== 'paused' && hud.status !== 'won' && hud.status !== 'lost' && (() => {
            const spec = SHOP_SPECS[inspectedShop.type];
            const lvl = inspectedShop.level;
            const currStats = spec.levels[lvl - 1];
            const isMax = lvl >= 3;
            const nextStats = lvl === 1 ? spec.levels[1] : lvl === 2 ? spec.levels[2] : null;
            const upgradeCost = lvl === 1 ? spec.upgradeCosts[0] : lvl === 2 ? spec.upgradeCosts[1] : 0;
            const canAffordUpgrade = !isMax && hud.coins >= upgradeCost;
            const sellValue = Math.floor(inspectedShop.totalSpent / 2);
            const dmgPct = nextStats
              ? Math.round(((nextStats.damage - currStats.damage) / currStats.damage) * 100)
              : 0;
            const rngPct = nextStats
              ? Math.round(((nextStats.range - currStats.range) / currStats.range) * 100)
              : 0;
            const splashPct =
              nextStats?.splashRadius && currStats.splashRadius
                ? Math.round(((nextStats.splashRadius - currStats.splashRadius) / currStats.splashRadius) * 100)
                : 0;

            const fasterFire = nextStats ? nextStats.fireInterval < currStats.fireInterval : false;

            return (
              <div
                ref={upgradePopoverRef}
                style={{ left: popoverStyle.left, top: popoverStyle.top, width: popoverStyle.width }}
                className="absolute z-30 bg-[#2A170C]/96 border border-amber-500/60 rounded-xl p-3 shadow-2xl text-amber-50"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="text-sm font-bold text-amber-200 leading-tight">{spec.name}</div>
                    <div className="text-[11px] text-amber-300/80 font-medium">
                      Level {inspectedShop.level} / 3
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.closeShopInspector()}
                    aria-label="Close shop details"
                    className="p-1 rounded-md hover:bg-amber-900/60 text-amber-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-amber-100/90 mb-2.5 tabular-nums bg-[#1C0E06]/60 rounded-lg px-2 py-1.5">
                  <div>
                    <span className="text-amber-400/80">Dmg:</span> {currStats.damage}
                    {nextStats && <span className="text-emerald-400"> → {nextStats.damage}</span>}
                  </div>
                  <div>
                    <span className="text-amber-400/80">Rng:</span> {currStats.range}
                    {nextStats && <span className="text-emerald-400"> → {nextStats.range}</span>}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {!isMax && nextStats ? (
                    <button
                      type="button"
                      disabled={!canAffordUpgrade}
                      onClick={() => engineRef.current?.upgradeSelectedShop()}
                      className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition ${
                        canAffordUpgrade
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 cursor-pointer'
                          : 'bg-stone-700/60 text-stone-300/75 opacity-70 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4 shrink-0" />
                      <div className="text-left leading-tight">
                        <div>
                          {canAffordUpgrade
                            ? `Upgrade (${upgradeCost} coins)`
                            : `Not enough coins`}
                        </div>
                        <div className="text-[10px] font-semibold opacity-85">
                          {canAffordUpgrade
                            ? `Lv${lvl + 1}: Dmg +${dmgPct}%, Rng +${rngPct}%${fasterFire ? ', Faster' : ''}${splashPct > 0 ? `, Splash +${splashPct}%` : ''}`
                            : `Need ${upgradeCost} coins · Dmg +${dmgPct}%`}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="w-full h-9 px-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-center">
                      Max Level
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => engineRef.current?.sellSelectedShop()}
                    className="w-full h-8 px-2.5 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer transition whitespace-nowrap"
                  >
                    Sell +{sellValue} coins
                  </button>
                </div>
              </div>
            );
          })()}

          {/* PAUSE OVERLAY */}
          {hud.status === 'paused' && (
            <div className="absolute inset-0 z-40 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div className="bg-[#2C180D] border-2 border-amber-400/70 rounded-2xl px-7 py-5 w-full max-w-[260px] text-center shadow-2xl">
                <h2 className="text-2xl font-extrabold text-amber-200 mb-4 tracking-tight">
                  Paused
                </h2>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resumeGame()}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-amber-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayAgain}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#422717] hover:bg-[#56331F] border border-amber-500/50 text-amber-100 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* WIN / GAME OVER OVERLAY */}
          {(hud.status === 'won' || hud.status === 'lost') && (
            <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
              <div className="bg-[#2C180D] border-2 border-amber-400/75 rounded-2xl px-4 py-3.5 sm:px-7 sm:py-6 max-w-sm w-full text-center shadow-2xl">
                <h2
                  className={`text-xl sm:text-2xl font-extrabold mb-1 ${
                    hud.status === 'won' ? 'text-amber-300' : 'text-rose-300'
                  }`}
                >
                  {hud.status === 'won' ? 'Bazaar Saved!' : 'Game Over'}
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/90 mb-3 sm:mb-4">
                  {hud.status === 'won'
                    ? `All ${hud.totalWaves} waves stopped with ${hud.lives} ${
                        hud.lives === 1 ? 'life' : 'lives'
                      } left.`
                    : `The thieves overran the Main Shop on Wave ${hud.wave}.`}
                </p>

                <div className="grid grid-cols-3 gap-2 mb-3 sm:mb-5 bg-[#1C0E06]/75 border border-amber-800/40 rounded-xl p-2 sm:p-3 tabular-nums">
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-amber-300/75 font-semibold">
                      Wave Reached
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-amber-200">
                      {hud.wave}/{hud.totalWaves}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-amber-300/75 font-semibold">
                      Thieves Stopped
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-teal-300">
                      {hud.thievesStopped}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-amber-300/75 font-semibold">
                      Coins Earned
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-amber-300">
                      {hud.coinsEarned}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-amber-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Gentle non-blocking portrait hint */}
        {isPortraitWarning && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 bg-[#2C180D]/95 border border-amber-500/50 rounded-lg px-3 py-1.5 text-[11px] text-amber-200 flex items-center gap-2 shadow-lg whitespace-nowrap">
            <span>Rotate to landscape for best view</span>
            <button
              type="button"
              onClick={() => setIsPortraitWarning(false)}
              className="text-amber-400 hover:text-amber-200 cursor-pointer"
              aria-label="Dismiss rotate hint"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </main>

      {/* BOTTOM SHOP BAR */}
      <footer className="shrink-0 h-14 sm:h-[68px] px-1.5 sm:px-4 bg-[#2F1B0F] border-t border-amber-700/40 flex items-center justify-center gap-1.5 sm:gap-3">
        {SHOP_ORDER.map((type) => {
          const spec = SHOP_SPECS[type];
          const affordable = hud.coins >= spec.cost;
          const isSelected = hud.selectedShopToBuild === type;
          const isDisabled =
            !affordable ||
            hud.status === 'paused' ||
            hud.status === 'won' ||
            hud.status === 'lost';

          return (
            <button
              key={type}
              type="button"
              disabled={isDisabled}
              onClick={() => handleSelectShop(type)}
              className={`flex-1 max-w-[240px] h-11 sm:h-[52px] px-1.5 sm:px-3.5 rounded-xl border flex items-center gap-1.5 sm:gap-2.5 transition cursor-pointer min-w-0 ${
                isSelected && hud.status !== 'paused'
                  ? 'bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/60 scale-[1.02]'
                  : affordable && hud.status !== 'paused' && hud.status !== 'won' && hud.status !== 'lost'
                  ? 'bg-[#422717] hover:bg-[#52311E] border-amber-400/60 shop-affordable-pulse'
                  : 'bg-[#29180E] border-stone-800 opacity-45 grayscale cursor-not-allowed'
              }`}
            >
              <ShopMiniAwning type={type} />
              <div className="text-left min-w-0">
                <div className="text-xs sm:text-sm font-bold text-amber-100 leading-tight truncate">
                  {spec.name}
                </div>
                <div className="flex items-center gap-2 text-[11px] tabular-nums leading-tight mt-0.5">
                  <span className={affordable ? 'text-amber-300 font-bold' : 'text-stone-400 font-bold'}>
                    {spec.cost} coins
                  </span>
                  <span className="hidden md:inline text-amber-200/70">· {spec.shortHint}</span>
                </div>
              </div>
            </button>
          );
        })}
      </footer>
    </div>
  );
}
