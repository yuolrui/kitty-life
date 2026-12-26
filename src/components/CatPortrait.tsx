import { useEffect, useRef } from 'react';
import { ROOM_BG_URLS, drawCatPortrait } from '../engine/pixelRenderer';
import type { CatAppearance, GrowthStage, MoodState, RoomId } from '../types/game';

interface CatPortraitProps {
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  size?: number;
  animate?: boolean;
  className?: string;
}

const imageCache: Partial<Record<RoomId, HTMLImageElement>> = {};

function loadRoomBg(roomId: RoomId, onLoad: () => void): HTMLImageElement {
  const cached = imageCache[roomId];
  if (cached) {
    if (!cached.complete) {
      cached.addEventListener('load', onLoad, { once: true });
    }
    return cached;
  }
  const img = new Image();
  img.src = ROOM_BG_URLS[roomId];
  img.addEventListener('load', onLoad, { once: true });
  imageCache[roomId] = img;
  return img;
}

export function CatPortrait({
  appearance,
  stage,
  mood,
  size = 64,
  animate = false,
  className = '',
}: CatPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const backing = Math.round(Math.max(128, size * dpr));
    canvas.width = backing;
    canvas.height = backing;

    const drawFrame = (t: number) => {
      const bg = imageCache[appearance.roomId] ?? null;
      drawCatPortrait(ctx, backing, backing, appearance, stage, mood, t, bg);
    };

    loadRoomBg(appearance.roomId, () => drawFrame(0.2));

    if (!animate) {
      drawFrame(0.2);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      drawFrame((now - start) / 1000);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [appearance, stage, mood, animate, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`block shrink-0 rounded-lg border-2 border-[#4A3525] ${className}`}
      aria-label="猫咪形象头像"
    />
  );
}
