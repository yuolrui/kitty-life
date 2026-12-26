import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  BED_X,
  BED_Y,
  BOWL_X,
  BOWL_Y,
  ROOM_H,
  ROOM_W,
  drawPixelRoom,
  type CatPose,
  type Particle,
  type YarnBall,
} from '../engine/pixelRenderer';
import type { CatAppearance, GrowthStage, MoodState, ToyId } from '../types/game';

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
      catX: 96,
      catY: 102,
      targetX: 96,
      targetY: 102,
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
      pointerX: 96,
      pointerY: 90,
      pointerInCanvas: false,
      pointerDown: false,
      lastPetEmit: 0,
      lastPlayEmit: 0,
      yarn: { active: false, x: 96, y: 80, vx: 0, vy: 0, angle: 0 },
      particles: [],
    });

    const spawn = (p: Particle) => {
      const list = simRef.current.particles;
      list.push(p);
      if (list.length > 90) {
        list.splice(0, list.length - 90);
      }
    };

    useImperativeHandle(ref, () => ({
      triggerFeed(label = '美味!') {
        const s = simRef.current;
        s.bowlLevel = 1;
        s.targetX = BOWL_X + 18;
        s.targetY = BOWL_Y + 4;
        s.eatTimer = 2.6;
        s.happyTimer = 0;
        s.catDir = -1;
        for (let i = 0; i < 8; i++) {
          spawn({
            x: BOWL_X + 6 + (Math.random() - 0.5) * 8,
            y: BOWL_Y - 2,
            vx: (Math.random() - 0.5) * 24,
            vy: -18 - Math.random() * 18,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.4,
            kind: 'crumb',
            color: i % 2 === 0 ? '#E6B450' : '#D97A57',
          });
        }
        spawn({
          x: BOWL_X + 12,
          y: BOWL_Y - 12,
          vx: 0,
          vy: -14,
          life: 0,
          maxLife: 1.2,
          kind: 'text',
          color: '#FFF4C4',
          text: label,
        });
      },
      triggerPetBurst(label = '呼噜~') {
        const s = simRef.current;
        s.happyTimer = 1.6;
        s.catSquish = 1;
        s.catHopVy = Math.max(s.catHopVy, 36);
        s.petGlow = 1;
        for (let i = 0; i < 4; i++) {
          spawn({
            x: s.catX + (Math.random() - 0.5) * 18,
            y: s.catY - 24 - Math.random() * 6,
            vx: (Math.random() - 0.5) * 14,
            vy: -22 - Math.random() * 14,
            life: 0,
            maxLife: 1.0 + Math.random() * 0.4,
            kind: i === 0 ? 'note' : 'heart',
            color: i % 2 === 0 ? '#E06D53' : '#F29CB0',
          });
        }
        spawn({
          x: s.catX,
          y: s.catY - 32,
          vx: 0,
          vy: -15,
          life: 0,
          maxLife: 1.1,
          kind: 'text',
          color: '#FFF4F6',
          text: label,
        });
      },
      triggerCelebrate(label = '升级啦!') {
        const s = simRef.current;
        s.happyTimer = 2.8;
        s.catHopVy = 62;
        const colors = ['#F2C14E', '#E06D53', '#6DA37B', '#6E95B8', '#F29CB0'];
        for (let i = 0; i < 24; i++) {
          spawn({
            x: s.catX + (Math.random() - 0.5) * 20,
            y: s.catY - 18,
            vx: (Math.random() - 0.5) * 65,
            vy: -35 - Math.random() * 45,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.6,
            kind: i % 3 === 0 ? 'sparkle' : 'confetti',
            color: colors[i % colors.length],
          });
        }
        spawn({
          x: s.catX,
          y: s.catY - 38,
          vx: 0,
          vy: -12,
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
          x: Math.max(24, Math.min(ROOM_W - 24, s.catX + (s.catX > 96 ? -48 : 48))),
          y: 66,
          vx: (s.catX > 96 ? -1 : 1) * (42 + Math.random() * 18),
          vy: -42,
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

        // Smooth decay of transient visual feedback
        s.catSquish = Math.max(0, s.catSquish - dt * 4.2);
        s.petGlow = Math.max(0, s.petGlow - dt * 1.8);
        if (s.catHopY > 0 || s.catHopVy !== 0) {
          s.catHopY += s.catHopVy * dt;
          s.catHopVy -= 220 * dt;
          if (s.catHopY <= 0) {
            s.catHopY = 0;
            s.catHopVy = 0;
          }
        }

        // Yarn ball physics
        if (p.toyMode === 'yarn' && s.yarn.active) {
          s.yarn.vy += 155 * dt;
          s.yarn.x += s.yarn.vx * dt;
          s.yarn.y += s.yarn.vy * dt;
          s.yarn.angle += s.yarn.vx * dt * 0.14;
          s.yarn.vx *= 1 - dt * 0.35;

          const floorLimit = 108;
          if (s.yarn.y > floorLimit) {
            s.yarn.y = floorLimit;
            if (Math.abs(s.yarn.vy) > 16) {
              s.yarn.vy = -s.yarn.vy * 0.62;
              soundEngine.playBounce();
            } else {
              s.yarn.vy = 0;
            }
          }
          if (s.yarn.x < 16) {
            s.yarn.x = 16;
            s.yarn.vx = Math.abs(s.yarn.vx) * 0.8;
            soundEngine.playBounce();
          }
          if (s.yarn.x > ROOM_W - 16) {
            s.yarn.x = ROOM_W - 16;
            s.yarn.vx = -Math.abs(s.yarn.vx) * 0.8;
            soundEngine.playBounce();
          }
        }

        // Determine cat behavior & pose
        if (p.isNapping) {
          const dx = BED_X - s.catX;
          const dy = BED_Y + 4 - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 3) {
            const speed = 28;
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
                x: s.catX + 8,
                y: s.catY - 18,
                vx: 6,
                vy: -11,
                life: 0,
                maxLife: 1.6,
                kind: 'zzz',
                color: '#DCE2F2',
              });
            }
          }
        } else if (s.eatTimer > 0) {
          s.eatTimer -= dt;
          const dx = BOWL_X + 18 - s.catX;
          const dy = BOWL_Y + 3 - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const speed = 44;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'walk';
          } else {
            s.catDir = -1;
            s.catPose = 'eat';
            s.bowlLevel = Math.max(0.18, s.bowlLevel - dt * 0.25);
          }
        } else if (p.toyMode === 'wand' && s.pointerInCanvas) {
          const dx = Math.max(20, Math.min(ROOM_W - 20, s.pointerX)) - s.catX;
          const dy = Math.max(88, Math.min(112, s.pointerY + 8)) - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 10) {
            const speed = 58;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            s.catPose = 'happy';
            if (elapsed - s.lastPlayEmit > 0.72) {
              s.lastPlayEmit = elapsed;
              s.catHopVy = 46;
              soundEngine.playToy();
              spawn({
                x: s.catX,
                y: s.catY - 22,
                vx: (Math.random() - 0.5) * 18,
                vy: -24,
                life: 0,
                maxLife: 0.9,
                kind: 'sparkle',
                color: '#F2C14E',
              });
              p.onPlayHit('wand');
            }
          }
        } else if (p.toyMode === 'laser' && s.pointerInCanvas) {
          const dx = Math.max(18, Math.min(ROOM_W - 18, s.pointerX)) - s.catX;
          const dy = Math.max(88, Math.min(112, s.pointerY)) - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 8) {
            const speed = 78;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            s.catPose = 'chase';
            if (elapsed - s.lastPlayEmit > 0.85) {
              s.lastPlayEmit = elapsed;
              s.catHopVy = 32;
              soundEngine.playToy();
              spawn({
                x: s.catX,
                y: s.catY - 20,
                vx: (Math.random() - 0.5) * 14,
                vy: -22,
                life: 0,
                maxLife: 0.8,
                kind: 'sparkle',
                color: '#FF7B70',
              });
              p.onPlayHit('laser');
            }
          }
        } else if (p.toyMode === 'yarn' && s.yarn.active) {
          const dx = s.yarn.x - s.catX;
          const dy = Math.max(88, Math.min(112, s.yarn.y)) - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 10) {
            const speed = 56;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'chase';
          } else {
            // Bat the yarn ball across the room!
            s.yarn.vx = (s.catX > 96 ? -1 : 1) * (46 + Math.random() * 24);
            s.yarn.vy = -34 - Math.random() * 18;
            s.catHopVy = 28;
            soundEngine.playBounce();
            if (elapsed - s.lastPlayEmit > 0.6) {
              s.lastPlayEmit = elapsed;
              spawn({
                x: s.yarn.x,
                y: s.yarn.y - 6,
                vx: 0,
                vy: -20,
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
          // Gentle autonomous cozy wandering around the rug
          s.poseTimer -= dt;
          if (s.poseTimer <= 0) {
            if (Math.random() < 0.55) {
              s.targetX = 52 + Math.random() * 86;
              s.targetY = 95 + Math.random() * 15;
              s.poseTimer = 3.2 + Math.random() * 2.5;
            } else {
              s.targetX = s.catX;
              s.targetY = s.catY;
              s.poseTimer = 2.6 + Math.random() * 2.2;
            }
          }
          const dx = s.targetX - s.catX;
          const dy = s.targetY - s.catY;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            const speed = 18;
            s.catX += (dx / dist) * speed * dt;
            s.catY += (dy / dist) * speed * dt;
            s.catDir = dx >= 0 ? 1 : -1;
            s.catPose = 'walk';
          } else {
            s.catPose = p.mood === 'sleepy' ? 'sleep' : 'idle';
          }
        }

        // Clamp cat cleanly inside floor bounds
        s.catX = Math.max(24, Math.min(ROOM_W - 24, s.catX));
        s.catY = Math.max(90, Math.min(113, s.catY));

        // Update particles
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i];
          pt.life += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.kind === 'crumb' || pt.kind === 'confetti') {
            pt.vy += 90 * dt;
          }
          if (pt.life >= pt.maxLife) {
            s.particles.splice(i, 1);
          }
        }

        // Render pixel frame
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
      return Math.abs(x - s.catX) <= 18 && y >= s.catY - 30 && y <= s.catY + 8;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pt = getCanvasPoint(e);
      const s = simRef.current;
      s.pointerX = pt.x;
      s.pointerY = pt.y;
      s.pointerInCanvas = true;

      if (propsRef.current.toyMode === 'none' && isOverCat(pt.x, pt.y)) {
        s.petGlow = Math.max(s.petGlow, propsRef.current.petMode ? 0.9 : 0.45);
        // Dragging or stroking directly on cat pets it!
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
          x: Math.max(18, Math.min(ROOM_W - 18, pt.x)),
          y: Math.max(24, Math.min(104, pt.y)),
          vx: (pt.x < s.catX ? 1 : -1) * (35 + Math.random() * 25),
          vy: -38,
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
      <div className="relative w-full aspect-[16/10] overflow-hidden rounded-md border-2 border-[#4A3525] bg-[#3B281E]">
        <canvas
          ref={canvasRef}
          width={ROOM_W}
          height={ROOM_H}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={`w-full h-full block pixelated touch-none ${cursorClass}`}
        />
        {/* Crisp non-obstructive hint anchored inside bottom-right corner */}
        <div className="pointer-events-none absolute bottom-2 right-2 bg-[#3B281E]/75 text-[#FFFDF7] text-[11px] px-2.5 py-1 rounded-sm font-medium tracking-wide">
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
