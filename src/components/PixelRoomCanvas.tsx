import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  ROOM_BG_URLS,
  ROOM_FLOOR_BOUNDS,
  ROOM_H,
  ROOM_W,
  drawPixelRoom,
  type CatPose,
  type Particle,
  type YarnBall,
} from '../engine/pixelRenderer';
import type { CatAppearance, GrowthStage, MoodState, RoomId, ToyId } from '../types/game';

export interface PixelRoomHandle {
  triggerFeed: (label?: string) => void;
  triggerPetBurst: (label?: string) => void;
  triggerCelebrate: (label?: string) => void;
  triggerThrowYarn: () => void;
}

interface PixelRoomCanvasProps {
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  isNapping: boolean;
  petMode: boolean;
  toyMode: 'none' | ToyId;
  onPetCat: () => void;
  onPlayHit: (toy: ToyId) => void;
}

const roomBgCache: Partial<Record<RoomId, HTMLImageElement>> = {};

function getRoomBgImage(roomId: RoomId): HTMLImageElement {
  const existing = roomBgCache[roomId];
  if (existing) return existing;
  const img = new Image();
  img.src = ROOM_BG_URLS[roomId];
  roomBgCache[roomId] = img;
  return img;
}

export const PixelRoomCanvas = forwardRef<PixelRoomHandle, PixelRoomCanvasProps>(
  function PixelRoomCanvas(
    { appearance, stage, mood, isNapping, petMode, toyMode, onPetCat, onPlayHit },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const propsRef = useRef({
      appearance,
      stage,
      mood,
      isNapping,
      petMode,
      toyMode,
      onPetCat,
      onPlayHit,
    });
    propsRef.current = {
      appearance,
      stage,
      mood,
      isNapping,
      petMode,
      toyMode,
      onPetCat,
      onPlayHit,
    };

    const simRef = useRef<{
      catX: number;
      catY: number;
      targetX: number;
      targetY: number;
      catDir: 1 | -1;
      catPose: CatPose;
      poseTimer: number;
      eatTimer: number;
      happyTimer: number;
      catHopY: number;
      catHopVy: number;
      catSquish: number;
      petGlow: number;
      bowlLevel: number;
      zzzTimer: number;
      pointerX: number;
      pointerY: number;
      pointerInCanvas: boolean;
      pointerDown: boolean;
      lastPetEmit: number;
      lastPlayEmit: number;
      yarn: YarnBall;
      particles: Particle[];
    }>({
      catX: 244,
      catY: 268,
      targetX: 244,
      targetY: 268,
      catDir: 1,
      catPose: 'idle',
      poseTimer: 2.5,
      eatTimer: 0,
      happyTimer: 0,
      catHopY: 0,
      catHopVy: 0,
      catSquish: 0,
      petGlow: 0,
      bowlLevel: 0.45,
      zzzTimer: 0,
      pointerX: 240,
      pointerY: 220,
      pointerInCanvas: false,
      pointerDown: false,
      lastPetEmit: 0,
      lastPlayEmit: 0,
      yarn: { active: false, x: 240, y: 200, vx: 0, vy: 0, angle: 0 },
      particles: [],
    });

    // Preload all 3 room backdrops smoothly on mount
    useEffect(() => {
      (['sunny', 'sakura', 'starlight'] as RoomId[]).forEach((id) => {
        getRoomBgImage(id);
      });
    }, []);

    const spawn = (p: Particle) => {
      const list = simRef.current.particles;
      list.push(p);
      if (list.length > 95) {
        list.splice(0, list.length - 95);
      }
    };

    useImperativeHandle(ref, () => ({
      triggerFeed(label = '好美味!') {
        const s = simRef.current;
        const b = ROOM_FLOOR_BOUNDS[propsRef.current.appearance.roomId];
        s.bowlLevel = 1;
        s.targetX = b.bowlX + 42;
        s.targetY = b.bowlY + 6;
        s.eatTimer = 2.8;
        s.happyTimer = 0;
        s.catDir = -1;
        for (let i = 0; i < 9; i++) {
          spawn({
            x: b.bowlX + 6 + (Math.random() - 0.5) * 18,
            y: b.bowlY - 4,
            vx: (Math.random() - 0.5) * 60,
            vy: -45 - Math.random() * 42,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.4,
            kind: 'crumb',
            color: i % 2 === 0 ? '#E6B450' : '#D97A57',
          });
        }
        spawn({
          x: b.bowlX + 14,
          y: b.bowlY - 26,
          vx: 0,
          vy: -28,
          life: 0,
          maxLife: 1.3,
          kind: 'text',
          color: '#FFF4C4',
          text: label,
        });
      },
      triggerPetBurst(label = '呼噜~') {
        const s = simRef.current;
        s.happyTimer = 1.6;
        s.catSquish = 1;
        s.catHopVy = Math.max(s.catHopVy, 95);
        s.petGlow = 1;
        for (let i = 0; i < 4; i++) {
          spawn({
            x: s.catX + (Math.random() - 0.5) * 44,
            y: s.catY - 56 - Math.random() * 14,
            vx: (Math.random() - 0.5) * 32,
            vy: -48 - Math.random() * 34,
            life: 0,
            maxLife: 1.0 + Math.random() * 0.4,
            kind: i === 0 ? 'note' : 'heart',
            color: i % 2 === 0 ? '#E06D53' : '#F48FA5',
          });
        }
        spawn({
          x: s.catX,
          y: s.catY - 76,
          vx: 0,
          vy: -30,
          life: 0,
          maxLife: 1.15,
          kind: 'text',
          color: '#FFF4F6',
          text: label,
        });
      },
      triggerCelebrate(label = '升级啦!') {
        const s = simRef.current;
        s.happyTimer = 2.8;
        s.catHopVy = 155;
        const colors = ['#F2C14E', '#E06D53', '#6DA37B', '#6E95B8', '#F29CB0'];
        for (let i = 0; i < 28; i++) {
          spawn({
            x: s.catX + (Math.random() - 0.5) * 48,
            y: s.catY - 46,
            vx: (Math.random() - 0.5) * 165,
            vy: -90 - Math.random() * 110,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.65,
            kind: i % 3 === 0 ? 'sparkle' : 'confetti',
            color: colors[i % colors.length],
          });
        }
        spawn({
          x: s.catX,
          y: s.catY - 92,
          vx: 0,
          vy: -24,
          life: 0,
          maxLife: 1.8,
          kind: 'text',
          color: '#FFE28A',
          text: label,
        });
      },
      triggerThrowYarn() {
        const s = simRef.current;
        s.yarn = {
          active: true,
          x: Math.max(70, Math.min(ROOM_W - 70, s.catX + (s.catX > 240 ? -120 : 120))),
          y: 170,
          vx: (s.catX > 240 ? -1 : 1) * (110 + Math.random() * 45),
          vy: -95,
          angle: 0,
        };
        soundEngine.playBounce();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let rafId = 0;
      let lastTime = performance.now();
      let elapsed = 0;

      const step = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;

        const p = propsRef.current;
        const s = simRef.current;
        const bounds = ROOM_FLOOR_BOUNDS[p.appearance.roomId];

        s.catSquish = Math.max(0, s.catSquish - dt * 4.2);
        s.petGlow = Math.max(0, s.petGlow - dt * 1.6);
        if (s.catHopY > 0 || s.catHopVy !== 0) {
          s.catHopY += s.catHopVy * dt;
          s.catHopVy -= 560 * dt;
          if (s.catHopY <= 0) {
            s.catHopY = 0;
            s.catHopVy = 0;
          }
        }

        // Yarn ball physics scaled to 480x320 room
        if (p.toyMode === 'yarn' && s.yarn.active) {
          s.yarn.vy += 380 * dt;
          s.yarn.x += s.yarn.vx * dt;
          s.yarn.y += s.yarn.vy * dt;
          s.yarn.angle += s.yarn.vx * dt * 0.045;
          s.yarn.vx *= 1 - dt * 0.35;

          const floorLimit = 286;
          if (s.yarn.y > floorLimit) {
            s.yarn.y = floorLimit;
            if (Math.abs(s.yarn.vy) > 40) {
              s.yarn.vy = -s.yarn.vy * 0.62;
              soundEngine.playBounce();
            } else {
              s.yarn.vy = 0;
            }
          }
          if (s.yarn.x < bounds.minX - 24) {
            s.yarn.x = bounds.minX - 24;
            s.yarn.vx = Math.abs(s.yarn.vx) * 0.8;
            soundEngine.playBounce();
          }
          if (s.yarn.x > bounds.maxX + 24) {
            s.yarn.x = bounds.maxX + 24;
            s.yarn.vx = -Math.abs(s.yarn.vx) * 0.8;
            soundEngine.playBounce();
          }
        }

        // Cat behavior state machine
        if (p.isNapping) {
          const dx = bounds.bedX - s.catX;
          const dy = bounds.bedY - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            const speed = 72;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'walk';
          } else {
            s.catPose = 'sleep';
            s.zzzTimer -= dt;
            if (s.zzzTimer <= 0) {
              s.zzzTimer = 1.25;
              spawn({
                x: s.catX + 20,
                y: s.catY - 38,
                vx: 14,
                vy: -24,
                life: 0,
                maxLife: 1.65,
                kind: 'zzz',
                color: '#EFEFF9',
              });
            }
          }
        } else if (s.eatTimer > 0) {
          s.eatTimer -= dt;
          const dx = bounds.bowlX + 44 - s.catX;
          const dy = bounds.bowlY + 6 - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 8) {
            const speed = 112;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'walk';
          } else {
            s.catDir = -1;
            s.catPose = 'eat';
            s.bowlLevel = Math.max(0.2, s.bowlLevel - dt * 0.24);
          }
        } else if (p.toyMode === 'wand' && s.pointerInCanvas) {
          const tx = Math.max(bounds.minX, Math.min(bounds.maxX, s.pointerX));
          const ty = Math.max(bounds.minY, Math.min(bounds.maxY, s.pointerY + 24));
          const dx = tx - s.catX;
          const dy = ty - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 22) {
            const speed = 148;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            s.catPose = 'happy';
            if (elapsed - s.lastPlayEmit > 0.72) {
              s.lastPlayEmit = elapsed;
              s.catHopVy = 118;
              soundEngine.playToy();
              spawn({
                x: s.catX,
                y: s.catY - 56,
                vx: (Math.random() - 0.5) * 44,
                vy: -56,
                life: 0,
                maxLife: 0.9,
                kind: 'sparkle',
                color: '#F2C14E',
              });
              p.onPlayHit('wand');
            }
          }
        } else if (p.toyMode === 'laser' && s.pointerInCanvas) {
          const tx = Math.max(bounds.minX, Math.min(bounds.maxX, s.pointerX));
          const ty = Math.max(bounds.minY, Math.min(bounds.maxY, s.pointerY));
          const dx = tx - s.catX;
          const dy = ty - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 18) {
            const speed = 192;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            s.catPose = 'chase';
            if (elapsed - s.lastPlayEmit > 0.85) {
              s.lastPlayEmit = elapsed;
              s.catHopVy = 82;
              soundEngine.playToy();
              spawn({
                x: s.catX,
                y: s.catY - 52,
                vx: (Math.random() - 0.5) * 34,
                vy: -52,
                life: 0,
                maxLife: 0.85,
                kind: 'sparkle',
                color: '#FF7B70',
              });
              p.onPlayHit('laser');
            }
          }
        } else if (p.toyMode === 'yarn' && s.yarn.active) {
          const ty = Math.max(bounds.minY, Math.min(bounds.maxY, s.yarn.y));
          const dx = s.yarn.x - s.catX;
          const dy = ty - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 24) {
            const speed = 142;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            s.yarn.vx = (s.catX > 240 ? -1 : 1) * (120 + Math.random() * 60);
            s.yarn.vy = -85 - Math.random() * 45;
            s.catHopVy = 72;
            soundEngine.playBounce();
            if (elapsed - s.lastPlayEmit > 0.6) {
              s.lastPlayEmit = elapsed;
              spawn({
                x: s.yarn.x,
                y: s.yarn.y - 16,
                vx: 0,
                vy: -48,
                life: 0,
                maxLife: 0.85,
                kind: 'sparkle',
                color: '#F2C14E',
              });
              p.onPlayHit('yarn');
            }
          }
        } else if (s.happyTimer > 0) {
          s.happyTimer -= dt;
          s.catPose = 'happy';
        } else {
          // Gentle cozy wandering across the woven rug
          s.poseTimer -= dt;
          if (s.poseTimer <= 0) {
            if (Math.random() < 0.55) {
              s.targetX = bounds.minX + 44 + Math.random() * (bounds.maxX - bounds.minX - 88);
              s.targetY = bounds.minY + 12 + Math.random() * (bounds.maxY - bounds.minY - 18);
              s.poseTimer = 3.2 + Math.random() * 2.4;
            } else {
              s.targetX = s.catX;
              s.targetY = s.catY;
              s.poseTimer = 2.6 + Math.random() * 2.2;
            }
          }
          const dx = s.targetX - s.catX;
          const dy = s.targetY - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const speed = 46;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'walk';
          } else {
            s.catPose = p.mood === 'sleepy' ? 'sleep' : 'idle';
          }
        }

        s.catX = Math.max(bounds.minX, Math.min(bounds.maxX, s.catX));
        s.catY = Math.max(bounds.minY, Math.min(bounds.maxY, s.catY));

        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i];
          pt.life += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.kind === 'crumb' || pt.kind === 'confetti') {
            pt.vy += 210 * dt;
          }
          if (pt.life >= pt.maxLife) {
            s.particles.splice(i, 1);
          }
        }

        drawPixelRoom(ctx, {
          time: elapsed,
          appearance: p.appearance,
          stage: p.stage,
          mood: p.mood,
          isNapping: p.isNapping,
          bowlLevel: s.bowlLevel,
          catX: s.catX,
          catY: s.catY,
          catDir: s.catDir,
          catPose: s.catPose,
          catHopY: s.catHopY,
          catSquish: s.catSquish,
          petGlow: s.petGlow,
          toyMode: p.toyMode,
          pointerX: s.pointerX,
          pointerY: s.pointerY,
          pointerInCanvas: s.pointerInCanvas,
          yarn: s.yarn,
          particles: s.particles,
          bgImage: getRoomBgImage(p.appearance.roomId),
        });

        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
      return () => cancelAnimationFrame(rafId);
    }, []);

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * ROOM_W,
        y: ((e.clientY - rect.top) / rect.height) * ROOM_H,
      };
    };

    const isOverCat = (x: number, y: number) => {
      const s = simRef.current;
      return Math.abs(x - s.catX) <= 44 && y >= s.catY - 76 && y <= s.catY + 18;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pt = getCanvasPoint(e);
      const s = simRef.current;
      s.pointerX = pt.x;
      s.pointerY = pt.y;
      s.pointerInCanvas = true;

      if (propsRef.current.toyMode === 'none' && isOverCat(pt.x, pt.y)) {
        s.petGlow = Math.max(s.petGlow, propsRef.current.petMode ? 0.9 : 0.45);
        if ((s.pointerDown || propsRef.current.petMode) && !propsRef.current.isNapping) {
          const now = performance.now();
          if (now - s.lastPetEmit > 420) {
            s.lastPetEmit = now;
            propsRef.current.onPetCat();
          }
        }
      }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pt = getCanvasPoint(e);
      const s = simRef.current;
      s.pointerDown = true;
      s.pointerX = pt.x;
      s.pointerY = pt.y;
      s.pointerInCanvas = true;

      if (propsRef.current.toyMode === 'yarn') {
        s.yarn = {
          active: true,
          x: Math.max(46, Math.min(ROOM_W - 46, pt.x)),
          y: Math.max(60, Math.min(265, pt.y)),
          vx: (pt.x < s.catX ? 1 : -1) * (95 + Math.random() * 65),
          vy: -95,
          angle: 0,
        };
        soundEngine.playBounce();
        return;
      }

      if (propsRef.current.toyMode === 'none' && isOverCat(pt.x, pt.y) && !propsRef.current.isNapping) {
        const now = performance.now();
        if (now - s.lastPetEmit > 220) {
          s.lastPetEmit = now;
          propsRef.current.onPetCat();
        }
      }
    };

    const handlePointerUp = () => {
      simRef.current.pointerDown = false;
    };

    const handlePointerLeave = () => {
      simRef.current.pointerDown = false;
      simRef.current.pointerInCanvas = false;
    };

    const cursorClass =
      toyMode === 'wand' || toyMode === 'laser'
        ? 'cursor-crosshair'
        : petMode
          ? 'cursor-grab active:cursor-grabbing'
          : toyMode === 'yarn'
            ? 'cursor-pointer'
            : 'cursor-default';

    return (
      <div className="relative w-full aspect-[3/2] overflow-hidden rounded-lg border-2 border-[#4A3525] bg-[#3B281E]">
        <canvas
          ref={canvasRef}
          width={ROOM_W}
          height={ROOM_H}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={`w-full h-full block touch-none ${cursorClass}`}
        />
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 bg-[#3B281E]/78 text-[#FFFDF7] text-[11px] px-2.5 py-1 rounded font-medium tracking-wide">
          {isNapping
            ? '点击「醒来」叫醒猫咪'
            : toyMode === 'wand'
              ? '移动指针晃动逗猫棒'
              : toyMode === 'yarn'
                ? '点击房间任意处抛毛线球'
                : toyMode === 'laser'
                  ? '移动红点引导猫咪奔跑'
                  : '直接点击或滑动抚摸猫咪'}
        </div>
      </div>
    );
  }
);
