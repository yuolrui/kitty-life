import { useEffect, useRef } from 'react';
import { drawCatPortrait } from '../engine/pixelRenderer';
import type { CatAppearance, GrowthStage, MoodState } from '../types/game';

interface CatPortraitProps {
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  size?: number;
  animate?: boolean;
  className?: string;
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

    const logical = 44;
    if (!animate) {
      drawCatPortrait(ctx, logical, logical, appearance, stage, mood, 0.2);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      drawCatPortrait(ctx, logical, logical, appearance, stage, mood, elapsed);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [appearance, stage, mood, animate]);

  return (
    <canvas
      ref={canvasRef}
      width={44}
      height={44}
      style={{ width: size, height: size }}
      className={`pixelated block shrink-0 rounded-md border-2 border-[#4A3525] ${className}`}
      aria-label="猫咪像素头像"
    />
  );
}
