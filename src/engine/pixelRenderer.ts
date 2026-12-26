import {
  getEyeColors,
  getFurPalette,
  type CatAppearance,
  type GrowthStage,
  type MoodState,
  type RoomId,
} from '../types/game';

export const ROOM_W = 480;
export const ROOM_H = 320;
export const BOWL_X = 96;
export const BOWL_Y = 266;
export const BED_X = 382;
export const BED_Y = 240;

export const ROOM_BG_URLS: Record<RoomId, string> = {
  sunny: '/src/assets/images/sunny_room_bg_1798291078424.jpg',
  sakura: '/src/assets/images/sakura_room_bg_1798291079036.jpg',
  starlight: '/src/assets/images/starlight_room_bg_1798291079310.jpg',
};

export const ROOM_FLOOR_BOUNDS: Record<
  RoomId,
  { minX: number; maxX: number; minY: number; maxY: number; bedX: number; bedY: number; bowlX: number; bowlY: number }
> = {
  sunny: { minX: 86, maxX: 400, minY: 236, maxY: 294, bedX: 392, bedY: 238, bowlX: 112, bowlY: 266 },
  sakura: { minX: 98, maxX: 396, minY: 230, maxY: 294, bedX: 378, bedY: 234, bowlX: 114, bowlY: 268 },
  starlight: { minX: 108, maxX: 376, minY: 228, maxY: 292, bedX: 364, bedY: 242, bowlX: 122, bowlY: 266 },
};

export type CatPose = 'idle' | 'walk' | 'sit' | 'eat' | 'happy' | 'sleep' | 'chase';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'heart' | 'sparkle' | 'crumb' | 'zzz' | 'note' | 'confetti' | 'text' | 'petal';
  color: string;
  text?: string;
}

export interface YarnBall {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
}

export interface RoomRenderState {
  time: number;
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  isNapping: boolean;
  bowlLevel: number;
  catX: number;
  catY: number;
  catDir: 1 | -1;
  catPose: CatPose;
  catHopY: number;
  catSquish: number;
  petGlow: number;
  toyMode: 'none' | 'wand' | 'yarn' | 'laser';
  pointerX: number;
  pointerY: number;
  pointerInCanvas: boolean;
  yarn: YarnBall;
  particles: Particle[];
  bgImage: HTMLImageElement | null;
}

const OUTLINE = '#38221A';

function drawEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawRoundedTri(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 2, x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function fallbackRoomPaint(ctx: CanvasRenderingContext2D, roomId: RoomId) {
  const grad = ctx.createLinearGradient(0, 0, 0, ROOM_H);
  if (roomId === 'starlight') {
    grad.addColorStop(0, '#2A3354');
    grad.addColorStop(0.68, '#3B446A');
    grad.addColorStop(0.69, '#5E4638');
    grad.addColorStop(1, '#463328');
  } else if (roomId === 'sakura') {
    grad.addColorStop(0, '#FBE6E8');
    grad.addColorStop(0.68, '#F4D4DA');
    grad.addColorStop(0.69, '#DFC4A6');
    grad.addColorStop(1, '#CCA987');
  } else {
    grad.addColorStop(0, '#F7EAD2');
    grad.addColorStop(0.68, '#ECD4AF');
    grad.addColorStop(0.69, '#D8AB76');
    grad.addColorStop(1, '#B88450');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);
}

export function drawPixelRoom(ctx: CanvasRenderingContext2D, s: RoomRenderState) {
  ctx.clearRect(0, 0, ROOM_W, ROOM_H);

  // 1. High-detail illustrated pixel-art room background
  if (s.bgImage && s.bgImage.complete && s.bgImage.naturalWidth > 0) {
    ctx.drawImage(s.bgImage, 0, 0, ROOM_W, ROOM_H);
  } else {
    fallbackRoomPaint(ctx, s.appearance.roomId);
  }

  // 2. Subtle live ambient lighting & particles layered seamlessly into room
  const bounds = ROOM_FLOOR_BOUNDS[s.appearance.roomId];
  if (s.appearance.roomId === 'sunny' && !s.isNapping) {
    // Soft animated floating dust motes in the sunbeam
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const mx = 150 + ((i * 23 + Math.sin(s.time * 0.55 + i * 1.3) * 28) % 210);
      const my = 72 + ((i * 19 + s.time * 6) % 190);
      const a = 0.25 + 0.35 * Math.sin(s.time * 1.8 + i);
      ctx.fillStyle = `rgba(255, 250, 214, ${a})`;
      ctx.beginPath();
      ctx.arc(mx, my, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (s.appearance.roomId === 'sakura') {
    // Delicate drifting cherry blossom petals
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const px = (i * 44 + s.time * (14 + (i % 3) * 4) + Math.sin(s.time * 1.2 + i) * 14) % ROOM_W;
      const py = (i * 31 + s.time * (12 + (i % 4) * 3)) % (ROOM_H - 12);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.time * 1.5 + i);
      drawEllipse(ctx, 0, 0, 3.2, 1.8, i % 2 === 0 ? '#F9C4D3' : '#FFE3EC');
      ctx.restore();
    }
    ctx.restore();
  } else if (s.appearance.roomId === 'starlight') {
    // Soft twinkling window stars & lamp shimmer
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const sx = 175 + ((i * 27) % 140);
      const sy = 44 + ((i * 19) % 72);
      const tw = Math.max(0, Math.sin(s.time * 2.4 + i * 1.9));
      if (tw > 0.3) {
        ctx.fillStyle = `rgba(255, 245, 198, ${tw * 0.7})`;
        ctx.fillRect(sx - 0.5, sy - 2.5, 1, 5);
        ctx.fillRect(sx - 2.5, sy - 0.5, 5, 1);
      }
    }
    ctx.restore();
  }

  // 3. Detailed ceramic food & water bowls sitting naturally on the floor
  drawCeramicBowl(ctx, bounds.bowlX - 24, bounds.bowlY + 2, '#6A97BA', '#4B7292', 0.85, 'water', s.time);
  drawCeramicBowl(ctx, bounds.bowlX + 6, bounds.bowlY + 6, '#DC7659', '#AC5039', s.bowlLevel, 'food', s.time);

  // 4. Soft grounded contact shadow beneath cat
  const scaleFactor =
    s.stage === 'kitten' ? 0.82 : s.stage === 'junior' ? 0.94 : s.stage === 'adult' ? 1.06 : 1.16;
  const shadowRx = Math.max(18, 28 * scaleFactor - s.catHopY * 0.25);
  const shadowRy = Math.max(5, 8.5 * scaleFactor - s.catHopY * 0.08);
  drawEllipse(
    ctx,
    s.catX,
    s.catY + 3,
    shadowRx,
    shadowRy,
    'rgba(48, 28, 18, 0.28)'
  );

  // 5. Render the adorable high-detail animated cat!
  drawDetailedCat(ctx, {
    x: s.catX,
    y: s.catY - s.catHopY,
    dir: s.catDir,
    appearance: s.appearance,
    stage: s.stage,
    mood: s.mood,
    pose: s.catPose,
    time: s.time,
    squish: s.catSquish,
  });

  // 6. Soft petting glow halo around cat
  if (s.petGlow > 0.04) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      s.catX,
      s.catY - 30,
      10,
      s.catX,
      s.catY - 30,
      48
    );
    grad.addColorStop(0, `rgba(255, 168, 148, ${s.petGlow * 0.35})`);
    grad.addColorStop(1, 'rgba(255, 168, 148, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(s.catX, s.catY - 30, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Interactive Toys
  if (s.toyMode === 'yarn' && s.yarn.active) {
    drawEllipse(ctx, s.yarn.x, Math.min(292, Math.max(s.yarn.y + 10, s.yarn.y + 8)), 10, 3.5, 'rgba(48,28,18,0.22)');
    drawDetailedYarn(ctx, s.yarn.x, s.yarn.y, s.yarn.angle);
  }
  if (s.toyMode === 'wand' && s.pointerInCanvas) {
    drawDetailedWand(ctx, s.pointerX, s.pointerY, s.time);
  }
  if (s.toyMode === 'laser' && s.pointerInCanvas) {
    drawDetailedLaser(ctx, s.pointerX, s.pointerY, s.time);
  }

  // 8. Dynamic Effects & Floating Feedback
  for (const p of s.particles) {
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'heart') {
      drawCuteHeart(ctx, p.x, p.y, 5.5, p.color);
    } else if (p.kind === 'sparkle') {
      drawSparkle(ctx, p.x, p.y, 6, p.color);
    } else if (p.kind === 'crumb') {
      drawEllipse(ctx, p.x, p.y, 2.5, 2.2, p.color, OUTLINE, 0.8);
    } else if (p.kind === 'confetti') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 7);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5, -2, 7, 4);
    } else if (p.kind === 'note') {
      drawMusicNote(ctx, p.x, p.y, p.color);
    } else if (p.kind === 'zzz') {
      ctx.font = 'bold 14px "DotGothic16", monospace';
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText('z', p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText('z', p.x, p.y);
    } else if (p.kind === 'text' && p.text) {
      ctx.font = 'bold 14px "DotGothic16", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }

  // 9. Cozy nap dimming tint with warm floor-lamp glow
  if (s.isNapping) {
    ctx.save();
    ctx.fillStyle = 'rgba(26, 28, 54, 0.36)';
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);

    // Warm golden ambient glow near the right lamp/bed area
    const lampX = s.appearance.roomId === 'sakura' ? 110 : s.appearance.roomId === 'starlight' ? 326 : 426;
    const lampY = s.appearance.roomId === 'starlight' ? 116 : 120;
    const glow = ctx.createRadialGradient(lampX, lampY, 12, lampX, lampY, 150);
    glow.addColorStop(0, 'rgba(255, 224, 150, 0.25)');
    glow.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCeramicBowl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  darkColor: string,
  fill: number,
  kind: 'water' | 'food',
  time: number
) {
  // Contact shadow
  drawEllipse(ctx, x, y + 6, 15, 5, 'rgba(48, 28, 18, 0.26)');
  // Bowl base
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 3);
  ctx.lineTo(x - 15, y + 4);
  ctx.quadraticCurveTo(x, y + 10, x + 15, y + 4);
  ctx.lineTo(x + 13, y - 3);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Subtle rim shade
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 13, 3.2, 0, 0.2, Math.PI - 0.2);
  ctx.strokeStyle = darkColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Highlight stripe on bowl front
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.ellipse(x - 6, y + 2.5, 4, 1.4, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Inside rim
  drawEllipse(ctx, x, y - 3, 13, 4.5, '#F9F3E9', OUTLINE, 1.8);

  // Content inside bowl
  if (fill > 0.08) {
    if (kind === 'water') {
      drawEllipse(ctx, x, y - 2.6, 10.5, 3, '#7CC4EC');
      const wave = Math.sin(time * 3) * 1.5;
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fillRect(x - 4 + wave, y - 3.8, 5, 1.2);
    } else {
      const h = fill > 0.55 ? 2.8 : 1.2;
      drawEllipse(ctx, x, y - 2.5 - h * 0.35, 10.5 * Math.min(1, 0.65 + fill * 0.35), 3.1, '#B8723B', '#7C451C', 1);
      // Crisp little kibble dots
      const dots = fill > 0.55 ? 7 : 3;
      for (let i = 0; i < dots; i++) {
        const dx = Math.cos(i * 1.1) * 5.5;
        const dy = Math.sin(i * 1.7) * 1.6 - h * 0.55;
        drawEllipse(ctx, x + dx, y - 2.5 + dy, 2, 1.3, i % 2 === 0 ? '#E3A466' : '#8F5023');
      }
    }
  }
}

function drawCuteHeart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.5, r * 0.1, -r * 1.3, -r * 1.2, 0, -r * 0.4);
  ctx.bezierCurveTo(r * 1.3, -r * 1.2, r * 1.5, r * 0.1, 0, r * 0.9);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(-r * 0.38, -r * 0.3, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const na = a + Math.PI / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(na) * r * 0.28, Math.sin(na) * r * 0.28);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function drawMusicNote(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(2, -9);
  ctx.lineTo(9, -7);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  drawEllipse(ctx, -1, 3, 3.2, 2.4, color, OUTLINE, 1.2);
  ctx.restore();
}

function drawDetailedYarn(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  // Trailing wavy yarn string
  ctx.beginPath();
  ctx.moveTo(7, 6);
  ctx.bezierCurveTo(16, 12, 22, 2, 28, 9);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#DC5F4D';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.rotate(angle);
  drawEllipse(ctx, 0, 0, 10, 10, '#DC5F4D', OUTLINE, 2);
  // Wrapped thread arcs
  ctx.strokeStyle = '#F6B49B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, -0.8, 1.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 2.4, 4.6);
  ctx.stroke();
  ctx.strokeStyle = '#9E382B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.quadraticCurveTo(0, 4, 8, -3);
  ctx.stroke();
  // Soft top highlight
  drawEllipse(ctx, -3.5, -4, 2.5, 1.6, 'rgba(255,255,255,0.45)');
  ctx.restore();
}

function drawDetailedWand(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const sway = Math.sin(time * 9) * 5;
  ctx.save();
  // Wooden handle angled from upper-right
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 34);
  ctx.lineTo(x + 64, y - 70);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#B88450';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Delicate curved string
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 34);
  ctx.quadraticCurveTo(x + 8, y - 16, x + sway, y);
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Fluffy layered feather cluster
  ctx.save();
  ctx.translate(x + sway, y + 2);
  ctx.rotate(Math.sin(time * 9) * 0.28);
  drawEllipse(ctx, -5, 5, 4.5, 9, '#F7A8B8', OUTLINE, 1.5);
  drawEllipse(ctx, 5, 4, 4.2, 8.5, '#F2C14E', OUTLINE, 1.5);
  drawEllipse(ctx, 0, 2, 5.2, 10, '#E06D53', OUTLINE, 1.6);
  // Little golden bell at base
  drawEllipse(ctx, 0, -4, 3.6, 3.6, '#F5CB5C', OUTLINE, 1.4);
  drawEllipse(ctx, -1, -5, 1, 1, '#FFFDF7');
  ctx.restore();
  ctx.restore();
}

function drawDetailedLaser(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const pulse = 1 + Math.sin(time * 18) * 0.22;
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 1, x, y, 13 * pulse);
  grad.addColorStop(0, 'rgba(255, 70, 58, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 65, 52, 0.45)');
  grad.addColorStop(1, 'rgba(255, 65, 52, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, 13 * pulse, 0, Math.PI * 2);
  ctx.fill();
  drawEllipse(ctx, x, y, 2.8, 2.8, '#FFFFFF');
  ctx.restore();
}

interface CatSpriteOpts {
  x: number;
  y: number;
  dir: 1 | -1;
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  pose: CatPose;
  time: number;
  squish: number;
}

/**
 * Exquisite, sculpted, multi-tone illustrated cozy cat renderer with rounded anatomy,
 * fur shading, glossy anime-chibi eyes, whiskers, animated tail, and crafted accessories.
 */
export function drawDetailedCat(ctx: CanvasRenderingContext2D, opts: CatSpriteOpts) {
  const fur = getFurPalette(opts.appearance.furId);
  const eye = getEyeColors(opts.appearance.eyeId);
  const breath = Math.sin(opts.time * (opts.pose === 'sleep' ? 2.1 : 3.2)) * 1.4;
  const blink =
    opts.pose === 'sleep' ||
    opts.pose === 'happy' ||
    Math.sin(opts.time * 0.85) > 0.968;

  const scale =
    opts.stage === 'kitten'
      ? 0.82
      : opts.stage === 'junior'
        ? 0.94
        : opts.stage === 'adult'
          ? 1.06
          : 1.15;

  ctx.save();
  ctx.translate(opts.x, opts.y);
  const sx = scale * opts.dir * (1 + opts.squish * 0.12);
  const sy = scale * (1 - opts.squish * 0.09);
  ctx.scale(sx, sy);

  // Regal golden aura for Elder Crown stage
  if (opts.stage === 'elder') {
    const auraAlpha = 0.22 + Math.sin(opts.time * 3.2) * 0.08;
    const aura = ctx.createRadialGradient(0, -26, 8, 0, -26, 40);
    aura.addColorStop(0, `rgba(255, 218, 110, ${auraAlpha})`);
    aura.addColorStop(1, 'rgba(255, 218, 110, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -26, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- SLEEPING CURLED-UP LOAF POSE ----
  if (opts.pose === 'sleep') {
    // Plush curled body
    drawEllipse(ctx, -2, -13 + breath * 0.5, 24, 14 - breath * 0.2, fur.base, OUTLINE, 2.2);
    // Soft underside shadow
    ctx.beginPath();
    ctx.ellipse(-2, -6, 19, 6, 0, 0.2, Math.PI - 0.2);
    ctx.fillStyle = fur.dark;
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Fur pattern on sleeping back
    if (opts.appearance.patternId === 'tabby') {
      ctx.strokeStyle = fur.stripe;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      [-12, -5, 2].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, -24 + breath * 0.5);
        ctx.quadraticCurveTo(tx - 2, -19, tx + 1, -14);
        ctx.stroke();
      });
    } else if (opts.appearance.patternId === 'spotted') {
      drawEllipse(ctx, -10, -18 + breath * 0.4, 7.5, 5.5, fur.stripe);
      drawEllipse(ctx, 2, -15 + breath * 0.4, 6.5, 4.5, fur.dark);
    } else if (opts.appearance.patternId === 'bicolor') {
      drawEllipse(ctx, 0, -9, 16, 7, fur.light);
    }

    // Fluffy wrapped tail across front
    ctx.beginPath();
    ctx.moveTo(-21, -9);
    ctx.quadraticCurveTo(-8, 4, 12, -2);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = fur.base;
    ctx.lineWidth = 7.2;
    ctx.stroke();
    if (opts.appearance.patternId === 'bicolor' || opts.appearance.patternId === 'tabby') {
      ctx.strokeStyle = fur.light;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(6, -3);
      ctx.lineTo(12, -2);
      ctx.stroke();
    }

    // Sleeping head tucked right
    const hx = 10;
    const hy = -18 + breath * 0.6;
    drawRoundedTri(ctx, hx - 12, hy - 7, hx - 10, hy - 22, hx - 2, hy - 12, fur.base, OUTLINE, 2.1);
    drawRoundedTri(ctx, hx - 10, hy - 9, hx - 9, hy - 18, hx - 4, hy - 12, fur.ear);
    drawRoundedTri(ctx, hx + 4, hy - 12, hx + 13, hy - 21, hx + 14, hy - 6, fur.base, OUTLINE, 2.1);
    drawRoundedTri(ctx, hx + 6, hy - 11, hx + 11, hy - 17, hx + 12, hy - 8, fur.ear);

    drawEllipse(ctx, hx, hy, 16.5, 13.5, fur.base, OUTLINE, 2.2);
    if (opts.appearance.patternId === 'bicolor') {
      drawEllipse(ctx, hx + 2, hy + 5, 10, 7, fur.light);
    }
    // Peaceful curved closed eyes
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(hx - 4, hy + 1, 3.8, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + 7, hy + 1, 3.8, 0.25, Math.PI - 0.25);
    ctx.stroke();
    // Rosy cheeks & tiny nose
    drawEllipse(ctx, hx - 8, hy + 5, 3, 1.8, 'rgba(242, 134, 146, 0.55)');
    drawEllipse(ctx, hx + 11, hy + 5, 3, 1.8, 'rgba(242, 134, 146, 0.55)');
    drawEllipse(ctx, hx + 1.5, hy + 4.5, 1.8, 1.3, '#E07F8D');

    drawHeadAccessory(ctx, opts.appearance.accessoryId, hx, hy - 12);
    ctx.restore();
    return;
  }

  // ---- ACTIVE STANDING / WALKING / PLAYING / EATING POSE ----
  const isMoving = opts.pose === 'walk' || opts.pose === 'chase';
  const speedFreq = opts.pose === 'chase' ? 18 : 11;
  const stride = isMoving ? Math.sin(opts.time * speedFreq) * 5.5 : 0;

  // Expressive S-curved fluffy tail behind body
  const wagSpeed = opts.pose === 'happy' || opts.pose === 'chase' ? 10 : 3.2;
  const wagAmp = opts.pose === 'happy' || opts.pose === 'chase' ? 8 : 4;
  const wag = Math.sin(opts.time * wagSpeed) * wagAmp;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -15 + breath * 0.4);
  ctx.bezierCurveTo(-30, -16 + wag * 0.5, -34, -34 + wag, -22 + wag * 0.4, -38 + wag * 0.5);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11.5;
  ctx.stroke();
  ctx.strokeStyle = fur.base;
  ctx.lineWidth = 7.4;
  ctx.stroke();

  if (opts.appearance.patternId === 'tabby') {
    ctx.strokeStyle = fur.stripe;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-29, -24 + wag * 0.65);
    ctx.lineTo(-27, -27 + wag * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-25, -33 + wag * 0.7);
    ctx.lineTo(-23, -36 + wag * 0.6);
    ctx.stroke();
  } else if (opts.appearance.patternId === 'bicolor') {
    ctx.strokeStyle = fur.light;
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(-26 + wag * 0.25, -35 + wag * 0.65);
    ctx.lineTo(-22 + wag * 0.4, -38 + wag * 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Back legs (slightly darker for 2.5D depth)
  const pawColor = opts.appearance.patternId === 'bicolor' ? fur.light : fur.base;
  drawPaw(ctx, -11 - stride * 0.7, -3, 5.5, 6.5, fur.dark, pawColor);
  drawPaw(ctx, 8 + stride * 0.7, -3, 5.5, 6.5, fur.dark, pawColor);

  // Plump rounded torso with soft belly shading
  const bodyY = -17 + (opts.pose === 'eat' ? 2.5 : breath * 0.5);
  drawEllipse(ctx, -2, bodyY, 19.5, 13.5, fur.base, OUTLINE, 2.2);

  // Top warm rim highlight on back
  ctx.beginPath();
  ctx.ellipse(-4, bodyY - 8.5, 10, 2.8, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();

  // Chest / belly patch
  if (opts.appearance.patternId === 'bicolor') {
    drawEllipse(ctx, 8, bodyY + 2, 10, 9.5, fur.light);
    drawEllipse(ctx, 0, bodyY + 6, 12, 6, fur.light);
  } else {
    drawEllipse(ctx, 3, bodyY + 5.5, 12, 6.8, fur.light);
  }

  // Coat markings on torso
  if (opts.appearance.patternId === 'tabby') {
    ctx.strokeStyle = fur.stripe;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    [-11, -5, 1].forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(tx, bodyY - 11.5);
      ctx.quadraticCurveTo(tx - 1.5, bodyY - 6, tx + 1, bodyY - 2);
      ctx.stroke();
    });
  } else if (opts.appearance.patternId === 'spotted') {
    drawEllipse(ctx, -9, bodyY - 4, 7, 5.5, fur.stripe);
    drawEllipse(ctx, -1, bodyY + 1, 5.5, 4.5, fur.dark);
  }

  // Fluffy elder collar ruff
  if (opts.stage === 'elder') {
    drawEllipse(ctx, 8, bodyY - 5, 11, 8.5, fur.light, OUTLINE, 1.5);
  }

  // Front legs (closer to viewer)
  drawPaw(ctx, -5 + stride, -2.5, 5.8, 7, fur.base, pawColor);
  drawPaw(ctx, 13 - stride, -2.5, 5.8, 7, fur.base, pawColor);

  // Sculpted neck accessory
  drawNeckAccessory(ctx, opts.appearance.accessoryId, 6, bodyY - 6);

  // ---- EXPRESSIVE HEAD ----
  const headX = opts.pose === 'eat' ? 11 : 6;
  const eatBob = opts.pose === 'eat' ? Math.sin(opts.time * 12) * 3 : 0;
  const headY = opts.pose === 'eat' ? -24 + eatBob : -38 + breath * 0.7;

  // Ears with subtle twitch & fluffy tufts
  const twitch = Math.sin(opts.time * 2.1) > 0.94 ? 3 : 0;
  // Back/left ear
  drawRoundedTri(ctx, headX - 16, headY - 6, headX - 13, headY - 27, headX - 2, headY - 14, fur.base, OUTLINE, 2.2);
  drawRoundedTri(ctx, headX - 13, headY - 9, headX - 12, headY - 21, headX - 5, headY - 13, fur.ear);
  // Front/right ear
  drawRoundedTri(ctx, headX + 4, headY - 14, headX + 15, headY - 27 - twitch, headX + 18, headY - 6, fur.base, OUTLINE, 2.2);
  drawRoundedTri(ctx, headX + 6, headY - 13, headX + 14, headY - 21 - twitch * 0.7, headX + 15, headY - 8, fur.ear);

  // Slightly pear-shaped chubby cheeks head silhouette
  ctx.beginPath();
  ctx.moveTo(headX - 19, headY + 1);
  ctx.bezierCurveTo(headX - 20, headY - 15, headX + 21, headY - 15, headX + 20, headY + 1);
  ctx.bezierCurveTo(headX + 22, headY + 13, headX + 10, headY + 16, headX + 1, headY + 16);
  ctx.bezierCurveTo(headX - 10, headY + 16, headX - 21, headY + 13, headX - 19, headY + 1);
  ctx.closePath();
  ctx.fillStyle = fur.base;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Head subtle top highlight
  drawEllipse(ctx, headX + 1, headY - 9, 10, 3.2, 'rgba(255,255,255,0.28)');

  // Head fur markings
  if (opts.appearance.patternId === 'tabby') {
    ctx.strokeStyle = fur.stripe;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(headX - 3, headY - 12);
    ctx.lineTo(headX - 2, headY - 6.5);
    ctx.moveTo(headX + 1.5, headY - 13);
    ctx.lineTo(headX + 1.5, headY - 7.5);
    ctx.moveTo(headX + 6, headY - 12);
    ctx.lineTo(headX + 5, headY - 6.5);
    ctx.stroke();
    // Cheek stripes
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(headX - 17, headY + 2);
    ctx.lineTo(headX - 13, headY + 3);
    ctx.moveTo(headX - 16, headY + 6);
    ctx.lineTo(headX - 12.5, headY + 6);
    ctx.stroke();
  } else if (opts.appearance.patternId === 'bicolor') {
    ctx.beginPath();
    ctx.moveTo(headX + 1, headY - 5);
    ctx.quadraticCurveTo(headX - 9, headY + 5, headX - 7, headY + 14.5);
    ctx.quadraticCurveTo(headX + 5, headY + 16, headX + 13, headY + 12);
    ctx.quadraticCurveTo(headX + 16, headY + 4, headX + 1, headY - 5);
    ctx.closePath();
    ctx.fillStyle = fur.light;
    ctx.fill();
  } else if (opts.appearance.patternId === 'spotted') {
    drawEllipse(ctx, headX - 9, headY - 6, 8, 6.5, fur.stripe);
    drawEllipse(ctx, headX + 10, headY - 4, 6.5, 5.5, fur.dark);
  }

  // ---- GLOSSY ANIME-CHIBI EYES ----
  const lx = headX - 4.5;
  const rx = headX + 9;
  const ey = headY + 2.5;

  if (opts.pose === 'happy' || opts.mood === 'ecstatic') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(lx, ey + 2, 4.2, Math.PI + 0.35, Math.PI * 2 - 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ey + 2, 4.2, Math.PI + 0.35, Math.PI * 2 - 0.35);
    ctx.stroke();
  } else if (blink) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(lx, ey, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ey, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    drawGlossyEye(ctx, lx, ey, eye.left, opts.pose === 'chase');
    drawGlossyEye(ctx, rx, ey, eye.right, opts.pose === 'chase');
  }

  // Rosy blush cheeks
  if (opts.pose === 'happy' || opts.mood === 'ecstatic' || opts.mood === 'happy' || opts.pose === 'chase') {
    drawEllipse(ctx, headX - 10.5, headY + 7.5, 4, 2.2, 'rgba(242, 132, 146, 0.55)');
    drawEllipse(ctx, headX + 14.5, headY + 7.5, 4, 2.2, 'rgba(242, 132, 146, 0.55)');
  }

  // Cute pink triangular nose
  ctx.beginPath();
  ctx.moveTo(headX + 0.5, headY + 5.8);
  ctx.lineTo(headX + 4.3, headY + 5.8);
  ctx.lineTo(headX + 2.4, headY + 8.3);
  ctx.closePath();
  ctx.fillStyle = '#E67D8C';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Expressive tiny ω cat mouth
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  if (opts.pose === 'eat' || opts.mood === 'hungry') {
    drawEllipse(ctx, headX + 2.4, headY + 10.5, 2.6, 2.2, '#D97C86', OUTLINE, 1.2);
  } else {
    ctx.beginPath();
    ctx.moveTo(headX - 1.4, headY + 9.8);
    ctx.quadraticCurveTo(headX + 0.5, headY + 12.2, headX + 2.4, headY + 9.4);
    ctx.quadraticCurveTo(headX + 4.3, headY + 12.2, headX + 6.2, headY + 9.8);
    ctx.stroke();
  }

  // Delicate whiskers
  ctx.strokeStyle = 'rgba(56, 34, 26, 0.65)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(headX - 13, headY + 6.5);
  ctx.lineTo(headX - 23, headY + 5);
  ctx.moveTo(headX - 13, headY + 9.5);
  ctx.lineTo(headX - 22, headY + 10.8);
  ctx.moveTo(headX + 16, headY + 6.5);
  ctx.lineTo(headX + 25, headY + 5.2);
  ctx.moveTo(headX + 16, headY + 9.5);
  ctx.lineTo(headX + 24, headY + 10.8);
  ctx.stroke();

  // Crafted head accessories
  drawHeadAccessory(ctx, opts.appearance.accessoryId, headX + 1, headY - 13);

  ctx.restore();
}

function drawGlossyEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  irisColor: string,
  dilated: boolean
) {
  const rx = dilated ? 4.4 : 4.0;
  const ry = dilated ? 5.2 : 4.8;
  // Dark outer iris rim
  drawEllipse(ctx, x, y, rx, ry, OUTLINE);
  // Rich iris color fill
  drawEllipse(ctx, x, y + 0.3, rx - 0.8, ry - 0.9, irisColor);
  // Bottom glossy lighter crescent inside iris
  ctx.beginPath();
  ctx.ellipse(x, y + 2, rx - 1.4, 1.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.fill();
  // Deep pupil
  drawEllipse(ctx, x, y + 0.1, dilated ? 2.5 : 1.9, dilated ? 3.2 : 2.9, '#241510');
  // Dual anime sparkle catchlights
  drawEllipse(ctx, x - 1.2, y - 1.8, 1.4, 1.4, '#FFFFFF');
  drawEllipse(ctx, x + 1.3, y + 1.8, 0.75, 0.75, '#FFFFFF');
}

function drawPaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  legColor: string,
  tipColor: string
) {
  drawEllipse(ctx, x, y - 2, rx, ry, legColor, OUTLINE, 2);
  drawEllipse(ctx, x + 0.6, y + 1.6, rx * 0.95, ry * 0.52, tipColor, OUTLINE, 1.8);
  // Subtle toe lines
  ctx.strokeStyle = 'rgba(56,34,26,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 1, y + 2);
  ctx.lineTo(x - 1, y + 4.4);
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + 2, y + 4.4);
  ctx.stroke();
}

function drawNeckAccessory(
  ctx: CanvasRenderingContext2D,
  accessoryId: CatAppearance['accessoryId'],
  x: number,
  y: number
) {
  if (accessoryId === 'bell') {
    ctx.beginPath();
    ctx.ellipse(x + 1, y, 12, 4.5, 0, 0.1, Math.PI - 0.1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#D94F41';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // Shining golden bell
    drawEllipse(ctx, x + 5, y + 5, 4.8, 4.8, '#F4C542', OUTLINE, 1.8);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 3.5, y + 6, 3, 1.3);
    drawEllipse(ctx, x + 3.4, y + 3.4, 1.3, 1.1, '#FFF8D6');
  } else if (accessoryId === 'bow') {
    // Ribbon band
    ctx.strokeStyle = '#C94449';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.quadraticCurveTo(x + 3, y + 4, x + 12, y - 1);
    ctx.stroke();
    // Tail ribbons
    drawRoundedTri(ctx, x + 4, y + 3, x + 1, y + 12, x + 6, y + 10, '#C94449', OUTLINE, 1.4);
    drawRoundedTri(ctx, x + 6, y + 3, x + 11, y + 12, x + 7, y + 10, '#E35D62', OUTLINE, 1.4);
    // Bow wings
    drawEllipse(ctx, x + 1, y + 2, 5.5, 4, '#E05458', OUTLINE, 1.6);
    drawEllipse(ctx, x + 10, y + 2, 5.5, 4, '#E05458', OUTLINE, 1.6);
    drawEllipse(ctx, x + 5.5, y + 2, 2.8, 2.8, '#F6B1B3', OUTLINE, 1.4);
  } else if (accessoryId === 'scarf') {
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 1, 13.5, 5.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#567FA8';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cozy cream knit stripes
    ctx.strokeStyle = '#EDF3F8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 3);
    ctx.lineTo(x - 4, y + 5);
    ctx.moveTo(x + 3, y - 3);
    ctx.lineTo(x + 4, y + 5);
    ctx.stroke();
    // Hanging scarf tail
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 3, 7, 13, 2.5);
    ctx.fillStyle = '#567FA8';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#EDF3F8';
    ctx.fillRect(x + 7, y + 11, 5, 2.5);
  }
}

function drawHeadAccessory(
  ctx: CanvasRenderingContext2D,
  accessoryId: CatAppearance['accessoryId'],
  headX: number,
  topY: number
) {
  if (accessoryId === 'crown') {
    ctx.beginPath();
    ctx.moveTo(headX - 10, topY + 2);
    ctx.lineTo(headX - 11, topY - 10);
    ctx.lineTo(headX - 5, topY - 4);
    ctx.lineTo(headX, topY - 14);
    ctx.lineTo(headX + 5, topY - 4);
    ctx.lineTo(headX + 11, topY - 10);
    ctx.lineTo(headX + 10, topY + 2);
    ctx.closePath();
    ctx.fillStyle = '#F2C14E';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Ruby jewel & pearl tips
    drawEllipse(ctx, headX, topY - 2, 2.2, 2.2, '#E04D4D', OUTLINE, 1);
    drawEllipse(ctx, headX - 11, topY - 10, 1.8, 1.8, '#FFF5CC', OUTLINE, 1);
    drawEllipse(ctx, headX, topY - 14, 2, 2, '#FFF5CC', OUTLINE, 1);
    drawEllipse(ctx, headX + 11, topY - 10, 1.8, 1.8, '#FFF5CC', OUTLINE, 1);
  } else if (accessoryId === 'flower') {
    const fx = headX - 10;
    const fy = topY + 1;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      drawEllipse(ctx, fx + Math.cos(a) * 4.8, fy + Math.sin(a) * 4.8, 3.2, 2.6, '#FFFDF7', OUTLINE, 1.1);
    }
    drawEllipse(ctx, fx, fy, 3.4, 3.4, '#F5B841', OUTLINE, 1.3);
    drawEllipse(ctx, fx - 1, fy - 1, 1, 1, '#FFFDF7');
  } else if (accessoryId === 'wizard') {
    // Wide brim
    drawEllipse(ctx, headX, topY + 1, 17, 5, '#594688', OUTLINE, 2);
    // Pointed curved hat cone
    ctx.beginPath();
    ctx.moveTo(headX - 11, topY + 1);
    ctx.quadraticCurveTo(headX - 6, topY - 18, headX + 6, topY - 25);
    ctx.quadraticCurveTo(headX + 6, topY - 11, headX + 11, topY + 1);
    ctx.closePath();
    ctx.fillStyle = '#594688';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Gold ribbon band & tiny star
    ctx.strokeStyle = '#F2C14E';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(headX - 10, topY - 2);
    ctx.quadraticCurveTo(headX, topY + 1, headX + 10, topY - 2);
    ctx.stroke();
    drawSparkle(ctx, headX + 1, topY - 10, 4.2, '#FFE28A');
  }
}

/**
 * High-detail portrait renderer for Customize preview, Leaderboard rows, and Share Card.
 */
export function drawCatPortrait(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  appearance: CatAppearance,
  stage: GrowthStage,
  mood: MoodState,
  time = 0,
  bgImage?: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, width, height);

  if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
    // Crop cozy center slice of the generated room art behind the portrait!
    const sw = bgImage.naturalHeight * 0.9;
    const sh = bgImage.naturalHeight * 0.9;
    const sx = (bgImage.naturalWidth - sw) / 2;
    const sy = bgImage.naturalHeight * 0.08;
    ctx.drawImage(bgImage, sx, sy, sw, sh, 0, 0, width, height);
    // Subtle soft warm vignette so cat pops sharply
    const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.72);
    vig.addColorStop(0, 'rgba(255,250,240,0.08)');
    vig.addColorStop(1, 'rgba(56,34,26,0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  } else {
    fallbackRoomPaint(ctx, appearance.roomId);
  }

  ctx.save();
  const s = (width / 128) * 1.52;
  ctx.translate(width / 2 - 4 * (width / 128), height * 0.88);
  ctx.scale(s, s);
  drawDetailedCat(ctx, {
    x: 0,
    y: 0,
    dir: 1,
    appearance,
    stage,
    mood,
    pose: mood === 'ecstatic' ? 'happy' : mood === 'sleepy' ? 'sleep' : 'idle',
    time,
    squish: 0,
  });
  ctx.restore();
}
