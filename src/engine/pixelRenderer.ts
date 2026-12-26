import {
  getEyeColors,
  getFurPalette,
  type CatAppearance,
  type GrowthStage,
  type MoodState,
  type RoomId,
} from '../types/game';

export const ROOM_W = 192;
export const ROOM_H = 120;
export const FLOOR_Y = 82;
export const BOWL_X = 36;
export const BOWL_Y = 98;
export const BED_X = 152;
export const BED_Y = 95;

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
  time: number; // seconds
  appearance: CatAppearance;
  stage: GrowthStage;
  mood: MoodState;
  isNapping: boolean;
  bowlLevel: number; // 0..1
  catX: number;
  catY: number;
  catDir: 1 | -1; // 1 = right, -1 = left
  catPose: CatPose;
  catHopY: number;
  catSquish: number; // 0..1 for pet bounce
  petGlow: number; // 0..1
  toyMode: 'none' | 'wand' | 'yarn' | 'laser';
  pointerX: number;
  pointerY: number;
  pointerInCanvas: boolean;
  yarn: YarnBall;
  particles: Particle[];
}

const OUTLINE = '#3B281E';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function getRoomPalette(roomId: RoomId) {
  if (roomId === 'sakura') {
    return {
      wall: '#F6DFE2',
      wallStripe: '#EED0D5',
      trim: '#A87C68',
      floorA: '#DFC7AA',
      floorB: '#D2B595',
      floorLine: '#B39374',
      sky: '#BFE4F8',
      skyNight: '#2B3054',
      windowFrame: '#8E6251',
      rugOuter: '#D97F91',
      rugInner: '#F9E6EA',
      rugPattern: '#B85C72',
      bedOuter: '#CF7E90',
      bedInner: '#FFF4F6',
      plantPot: '#C97B6A',
      lampShade: '#FADADD',
      lampGlow: 'rgba(255, 224, 210, 0.24)',
      accent: '#E3849A',
    };
  }
  if (roomId === 'starlight') {
    return {
      wall: '#343C5B',
      wallStripe: '#2D3451',
      trim: '#54465F',
      floorA: '#6B5242',
      floorB: '#5B4436',
      floorLine: '#443127',
      sky: '#1E2440',
      skyNight: '#151930',
      windowFrame: '#6C5970',
      rugOuter: '#735B96',
      rugInner: '#C9B7DF',
      rugPattern: '#F0C76E',
      bedOuter: '#5E6B99',
      bedInner: '#DCE2F2',
      plantPot: '#A66F5A',
      lampShade: '#F5D68E',
      lampGlow: 'rgba(255, 214, 130, 0.25)',
      accent: '#F0C76E',
    };
  }
  return {
    wall: '#F6E8CC',
    wallStripe: '#EEDCB8',
    trim: '#9C714E',
    floorA: '#D5A978',
    floorB: '#C79663',
    floorLine: '#9E7043',
    sky: '#9ED2EE',
    skyNight: '#263150',
    windowFrame: '#8B6240',
    rugOuter: '#6D9878',
    rugInner: '#EEF4E6',
    rugPattern: '#E07A5F',
    bedOuter: '#E07A5F',
    bedInner: '#FFF4E0',
    plantPot: '#C46D53',
    lampShade: '#F8DDA0',
    lampGlow: 'rgba(255, 232, 165, 0.28)',
    accent: '#E6A23C',
  };
}

export function drawPixelRoom(ctx: CanvasRenderingContext2D, s: RoomRenderState) {
  const pal = getRoomPalette(s.appearance.roomId);
  const nightMode = s.isNapping || s.appearance.roomId === 'starlight';

  // 1. Wall background with subtle wallpaper stripes
  px(ctx, 0, 0, ROOM_W, FLOOR_Y, pal.wall);
  for (let x = 0; x < ROOM_W; x += 8) {
    px(ctx, x, 0, 2, FLOOR_Y, pal.wallStripe);
  }

  // Baseboard trim
  px(ctx, 0, FLOOR_Y - 6, ROOM_W, 2, pal.trim);
  px(ctx, 0, FLOOR_Y - 4, ROOM_W, 4, OUTLINE);
  px(ctx, 0, FLOOR_Y - 3, ROOM_W, 2, '#B38964');

  // Starlight fairy lights across top wall
  if (s.appearance.roomId === 'starlight') {
    for (let x = 4; x < ROOM_W; x += 14) {
      const sag = Math.round(Math.sin((x / ROOM_W) * Math.PI * 3) * 2 + 8);
      px(ctx, x - 5, sag - 1, 10, 1, '#585F80');
      const twinkle = Math.sin(s.time * 3 + x) > -0.2;
      px(ctx, x, sag, 2, 2, twinkle ? '#FFE28A' : '#B89B54');
      if (twinkle) {
        ctx.fillStyle = 'rgba(255, 226, 138, 0.22)';
        ctx.fillRect(x - 1, sag - 1, 4, 4);
      }
    }
  }

  // 2. Cozy window
  const wx = 72;
  const wy = 16;
  const ww = 48;
  const wh = 42;
  px(ctx, wx - 2, wy - 2, ww + 4, wh + 6, OUTLINE);
  px(ctx, wx - 1, wy - 1, ww + 2, wh + 2, pal.windowFrame);
  px(ctx, wx, wy, ww, wh, nightMode ? pal.skyNight : pal.sky);

  if (nightMode) {
    // Twinkling stars
    const stars = [
      [wx + 6, wy + 7], [wx + 18, wy + 12], [wx + 31, wy + 6],
      [wx + 40, wy + 15], [wx + 12, wy + 25], [wx + 35, wy + 29],
    ];
    stars.forEach(([sx, sy], i) => {
      const bright = Math.sin(s.time * 2.5 + i * 1.4) > 0;
      px(ctx, sx, sy, 1, 1, bright ? '#FFF9D6' : '#8D98C4');
    });
    // Crescent moon
    px(ctx, wx + 28, wy + 8, 7, 7, '#FCE49A');
    px(ctx, wx + 31, wy + 7, 5, 6, pal.skyNight);
  } else {
    // Sun & drifting clouds
    px(ctx, wx + 33, wy + 6, 8, 8, '#FFF0A5');
    px(ctx, wx + 34, wy + 7, 6, 6, '#FFD166');
    const c1 = wx + Math.floor(((s.time * 4) % (ww + 16)) - 10);
    const c2 = wx + Math.floor(((s.time * 2.6 + 24) % (ww + 16)) - 10);
    drawCloud(ctx, c1, wy + 12, wx, wx + ww);
    drawCloud(ctx, c2, wy + 24, wx, wx + ww);
    if (s.appearance.roomId === 'sakura') {
      // Cherry blossom branch in window corner
      px(ctx, wx, wy + 30, 12, 3, '#7C4F47');
      px(ctx, wx + 1, wy + 24, 14, 7, '#F5B5C6');
      px(ctx, wx + 4, wy + 20, 8, 6, '#FCD7E1');
      px(ctx, wx + 10, wy + 28, 7, 5, '#EE9EB4');
    }
  }

  // Window mullions & sill
  px(ctx, wx + ww / 2 - 1, wy, 2, wh, pal.windowFrame);
  px(ctx, wx, wy + wh / 2, ww, 2, pal.windowFrame);
  px(ctx, wx - 4, wy + wh + 1, ww + 8, 4, OUTLINE);
  px(ctx, wx - 3, wy + wh + 2, ww + 6, 2, '#D7BA9A');

  // Curtains
  drawCurtain(ctx, wx - 8, wy - 2, pal.rugOuter, pal.rugInner, true);
  drawCurtain(ctx, wx + ww + 2, wy - 2, pal.rugOuter, pal.rugInner, false);

  // Wall clock (left side)
  const cx = 36;
  const cy = 28;
  px(ctx, cx - 7, cy - 7, 14, 14, OUTLINE);
  px(ctx, cx - 6, cy - 6, 12, 12, '#FFFDF7');
  px(ctx, cx, cy - 5, 1, 2, '#786051');
  px(ctx, cx, cy + 4, 1, 1, '#786051');
  px(ctx, cx - 5, cy, 1, 1, '#786051');
  px(ctx, cx + 4, cy, 1, 1, '#786051');
  const tick = Math.floor(s.time) % 4;
  px(ctx, cx, cy - 3, 1, 4, OUTLINE);
  if (tick === 0 || tick === 2) px(ctx, cx, cy, 3, 1, '#CC4A4E');
  else px(ctx, cx - 2, cy, 3, 1, '#CC4A4E');

  // Framed mini picture (left lower)
  px(ctx, 20, 46, 24, 18, OUTLINE);
  px(ctx, 21, 47, 22, 16, '#FFFDF7');
  px(ctx, 23, 49, 18, 12, s.appearance.roomId === 'starlight' ? '#58628E' : '#B9DEC4');
  // Little pixel paw print in picture
  px(ctx, 30, 55, 4, 3, pal.accent);
  px(ctx, 29, 53, 1, 1, pal.accent);
  px(ctx, 31, 52, 1, 1, pal.accent);
  px(ctx, 33, 52, 1, 1, pal.accent);
  px(ctx, 34, 53, 1, 1, pal.accent);

  // Tiny wall bookshelf (right side)
  px(ctx, 134, 36, 40, 3, OUTLINE);
  px(ctx, 135, 37, 38, 1, '#C9A27C');
  // Books
  px(ctx, 137, 26, 4, 10, '#6E95B8');
  px(ctx, 141, 28, 3, 8, '#E07A5F');
  px(ctx, 144, 25, 4, 11, '#76A67D');
  px(ctx, 148, 27, 4, 9, '#E6B450');
  // Cute mini cactus on shelf
  px(ctx, 160, 31, 6, 5, '#C46D53');
  px(ctx, 162, 26, 2, 5, '#5C8F6A');
  px(ctx, 160, 28, 2, 2, '#5C8F6A');
  px(ctx, 164, 27, 2, 2, '#5C8F6A');

  // 3. Wooden floorboards
  for (let y = FLOOR_Y; y < ROOM_H; y += 8) {
    const band = Math.floor((y - FLOOR_Y) / 8) % 2;
    px(ctx, 0, y, ROOM_W, 8, band === 0 ? pal.floorA : pal.floorB);
    px(ctx, 0, y, ROOM_W, 1, pal.floorLine);
    const offset = band * 16;
    for (let x = offset; x < ROOM_W; x += 32) {
      px(ctx, x, y, 1, 8, pal.floorLine);
    }
  }

  // Diagonal warm sunbeam during day
  if (!nightMode) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 248, 210, 0.22)';
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.lineTo(wx + ww + 28, ROOM_H);
    ctx.lineTo(wx - 14, ROOM_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 4. Woven center rug
  const rx = 56;
  const ry = 90;
  const rw = 80;
  const rh = 20;
  px(ctx, rx, ry, rw, rh, OUTLINE);
  px(ctx, rx + 1, ry + 1, rw - 2, rh - 2, pal.rugOuter);
  px(ctx, rx + 4, ry + 3, rw - 8, rh - 6, pal.rugInner);
  for (let x = rx + 8; x < rx + rw - 10; x += 10) {
    px(ctx, x, ry + 8, 4, 4, pal.rugPattern);
    px(ctx, x + 1, ry + 9, 2, 2, pal.rugInner);
  }
  // Tassels
  for (let y = ry + 3; y < ry + rh - 2; y += 4) {
    px(ctx, rx - 3, y, 3, 2, pal.rugInner);
    px(ctx, rx + rw, y, 3, 2, pal.rugInner);
  }

  // 5. Room furniture props (back row)
  // Potted plant (left corner)
  const plantSway = Math.round(Math.sin(s.time * 1.4) * 1);
  px(ctx, 8, 70, 14, 14, OUTLINE);
  px(ctx, 9, 71, 12, 12, pal.plantPot);
  px(ctx, 7, 68, 16, 4, OUTLINE);
  px(ctx, 8, 69, 14, 2, '#D78469');
  // Leaves
  px(ctx, 13 + plantSway, 54, 4, 14, '#4C7A58');
  px(ctx, 6 + plantSway, 56, 8, 6, '#5C8F6A');
  px(ctx, 16 + plantSway, 53, 8, 6, '#6DA37B');
  px(ctx, 9 + plantSway, 47, 8, 8, '#5C8F6A');
  px(ctx, 14 + plantSway, 44, 6, 6, '#7CB289');

  // Floor lamp (right corner)
  px(ctx, 174, 42, 2, 42, OUTLINE);
  px(ctx, 170, 82, 10, 3, OUTLINE);
  px(ctx, 166, 30, 18, 12, OUTLINE);
  px(ctx, 167, 31, 16, 10, pal.lampShade);
  px(ctx, 172, 41, 6, 2, '#FFF2C6');
  // Warm lamp glow when napping or starlight
  if (nightMode) {
    ctx.fillStyle = pal.lampGlow;
    ctx.beginPath();
    ctx.arc(175, 42, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scratching post (right mid)
  px(ctx, 138, 64, 6, 22, OUTLINE);
  px(ctx, 139, 65, 4, 20, '#D4B07A');
  for (let y = 67; y < 83; y += 3) {
    px(ctx, 139, y, 4, 1, '#AE8B58');
  }
  px(ctx, 132, 84, 18, 4, OUTLINE);
  px(ctx, 133, 85, 16, 2, '#B07B56');

  // Cozy cat bed (right foreground)
  px(ctx, BED_X - 15, BED_Y - 6, 30, 14, OUTLINE);
  px(ctx, BED_X - 14, BED_Y - 5, 28, 12, pal.bedOuter);
  px(ctx, BED_X - 11, BED_Y - 4, 22, 9, pal.bedInner);
  px(ctx, BED_X - 12, BED_Y - 3, 24, 2, '#FFFDF7');

  // Food & water bowls (left foreground)
  drawBowl(ctx, BOWL_X - 12, BOWL_Y, '#5A8AB5', 0.85, '#9BD1F2'); // water
  drawBowl(ctx, BOWL_X + 6, BOWL_Y, '#D96B52', s.bowlLevel, '#D49A5B'); // food

  // Floating dust motes / sakura petals in air
  if (s.appearance.roomId === 'sakura') {
    for (let i = 0; i < 6; i++) {
      const pxX = (i * 37 + s.time * 10 + Math.sin(s.time + i) * 6) % ROOM_W;
      const pxY = (i * 21 + s.time * 8) % (FLOOR_Y + 26);
      px(ctx, pxX, pxY, 2, 2, i % 2 === 0 ? '#F9C3D1' : '#FFE4EC');
    }
  } else if (!nightMode) {
    for (let i = 0; i < 6; i++) {
      const mx = 68 + ((i * 19 + Math.sin(s.time * 0.6 + i) * 12) % 72);
      const my = 32 + ((i * 13 + s.time * 4) % 58);
      px(ctx, mx, my, 1, 1, 'rgba(255, 252, 224, 0.7)');
    }
  }

  // 6. Shadow under cat
  const shadowScale = s.stage === 'kitten' ? 0.8 : s.stage === 'junior' ? 0.92 : s.stage === 'adult' ? 1.05 : 1.15;
  const sw = Math.round(22 * shadowScale - s.catHopY * 0.4);
  px(ctx, s.catX - sw / 2, s.catY + 1, sw, 4, 'rgba(59, 40, 30, 0.24)');

  // 7. Draw the adorable pixel cat!
  drawCatSprite(ctx, {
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

  // 8. Draw active interactive toy!
  if (s.toyMode === 'yarn' && s.yarn.active) {
    drawYarnBall(ctx, s.yarn.x, s.yarn.y, s.yarn.angle);
  }
  if (s.toyMode === 'wand' && s.pointerInCanvas) {
    drawFeatherWand(ctx, s.pointerX, s.pointerY, s.time);
  }
  if (s.toyMode === 'laser' && s.pointerInCanvas) {
    drawLaserDot(ctx, s.pointerX, s.pointerY, s.time);
  }

  // 9. Petting soft highlight ring
  if (s.petGlow > 0.05) {
    ctx.strokeStyle = `rgba(224, 109, 83, ${s.petGlow * 0.55})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(s.catX - 15), Math.round(s.catY - 26), 30, 28);
  }

  // 10. Dynamic pixel particles & floating callouts
  for (const p of s.particles) {
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'heart') {
      drawPixelHeart(ctx, p.x, p.y, p.color);
    } else if (p.kind === 'sparkle') {
      px(ctx, p.x, p.y - 2, 1, 5, p.color);
      px(ctx, p.x - 2, p.y, 5, 1, p.color);
    } else if (p.kind === 'crumb' || p.kind === 'confetti') {
      px(ctx, p.x, p.y, 2, 2, p.color);
    } else if (p.kind === 'note') {
      px(ctx, p.x, p.y + 3, 2, 2, p.color);
      px(ctx, p.x + 1, p.y - 1, 1, 4, p.color);
      px(ctx, p.x + 1, p.y - 1, 3, 1, p.color);
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = p.color;
      ctx.font = 'bold 7px monospace';
      ctx.fillText('z', Math.round(p.x), Math.round(p.y));
    } else if (p.kind === 'text' && p.text) {
      ctx.font = 'bold 7px "DotGothic16", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = OUTLINE;
      ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    }
    ctx.restore();
  }

  // 11. Night/nap cozy warm dimming tint
  if (s.isNapping) {
    ctx.fillStyle = 'rgba(28, 30, 56, 0.34)';
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, minX: number, maxX: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(minX, 16, maxX - minX, 42);
  ctx.clip();
  px(ctx, x, y, 12, 4, '#FFFFFF');
  px(ctx, x + 2, y - 2, 7, 3, '#FFFFFF');
  ctx.restore();
}

function drawCurtain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  light: string,
  isLeft: boolean
) {
  px(ctx, x, y, 6, 42, OUTLINE);
  px(ctx, x + 1, y + 1, 4, 40, color);
  px(ctx, isLeft ? x + 2 : x + 3, y + 2, 1, 36, light);
  px(ctx, x, y + 24, 6, 2, light);
}

function drawBowl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bowlColor: string,
  fill: number,
  fillColor: string
) {
  px(ctx, x - 6, y, 12, 5, OUTLINE);
  px(ctx, x - 5, y + 1, 10, 3, bowlColor);
  px(ctx, x - 4, y + 2, 8, 1, 'rgba(255,255,255,0.28)');
  if (fill > 0.08) {
    const h = fill > 0.55 ? 2 : 1;
    px(ctx, x - 4, y - h + 1, 8, h, fillColor);
    if (fill > 0.6) {
      px(ctx, x - 2, y - 2, 4, 1, fillColor);
    }
  }
}

function drawPixelHeart(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  px(ctx, rx - 3, ry - 2, 2, 2, color);
  px(ctx, rx + 1, ry - 2, 2, 2, color);
  px(ctx, rx - 3, ry - 1, 6, 2, color);
  px(ctx, rx - 2, ry + 1, 4, 1, color);
  px(ctx, rx - 1, ry + 2, 2, 1, color);
}

function drawYarnBall(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  px(ctx, rx - 4, ry - 4, 8, 8, OUTLINE);
  px(ctx, rx - 3, ry - 3, 6, 6, '#D95B4A');
  const shift = Math.round(Math.sin(angle) * 1);
  px(ctx, rx - 2, ry - 2 + shift, 4, 1, '#F5B58B');
  px(ctx, rx - 1 + shift, ry - 2, 1, 5, '#F5B58B');
  // Trailing thread
  px(ctx, rx + 4, ry + 2, 3, 1, '#D95B4A');
  px(ctx, rx + 6, ry + 3, 3, 1, '#D95B4A');
}

function drawFeatherWand(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const sway = Math.sin(time * 9) * 2;
  const rx = Math.round(x);
  const ry = Math.round(y);
  // Handle angled up-right
  for (let i = 0; i < 14; i++) {
    px(ctx, rx + 10 + i, ry - 16 - Math.round(i * 0.6), 2, 2, '#9C6D46');
  }
  // String
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rx + 10, ry - 15);
  ctx.quadraticCurveTo(rx + 3, ry - 8, rx + sway, ry);
  ctx.stroke();
  // Cute fluttering feathers
  px(ctx, rx + sway - 3, ry - 1, 6, 4, OUTLINE);
  px(ctx, rx + sway - 2, ry, 4, 2, '#E06D53');
  px(ctx, rx + sway - 1, ry + 2, 2, 3, '#F2C14E');
  px(ctx, rx + sway - 4, ry + 1, 2, 2, '#F7A8B8');
}

function drawLaserDot(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const pulse = Math.sin(time * 18) > 0;
  ctx.fillStyle = pulse ? 'rgba(235, 64, 52, 0.35)' : 'rgba(235, 64, 52, 0.2)';
  ctx.beginPath();
  ctx.arc(rx, ry, pulse ? 6 : 4, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, rx - 1, ry - 1, 3, 3, '#FF5B4F');
  px(ctx, rx, ry, 1, 1, '#FFFFFF');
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

export function drawCatSprite(ctx: CanvasRenderingContext2D, opts: CatSpriteOpts) {
  const fur = getFurPalette(opts.appearance.furId);
  const eye = getEyeColors(opts.appearance.eyeId);
  const breathe = Math.sin(opts.time * (opts.pose === 'sleep' ? 2.2 : 3.5)) > 0.35 ? 1 : 0;
  const blink =
    opts.pose === 'sleep' ||
    opts.pose === 'happy' ||
    Math.sin(opts.time * 0.9) > 0.965;

  const scale =
    opts.stage === 'kitten'
      ? 0.88
      : opts.stage === 'junior'
        ? 0.96
        : opts.stage === 'adult'
          ? 1.08
          : 1.15;

  ctx.save();
  ctx.translate(Math.round(opts.x), Math.round(opts.y));
  const sx = scale * opts.dir * (1 + opts.squish * 0.12);
  const sy = scale * (1 - opts.squish * 0.1);
  ctx.scale(sx, sy);

  // Subtle elder golden aura shimmer
  if (opts.stage === 'elder') {
    const aura = Math.sin(opts.time * 3.5) * 0.08 + 0.16;
    ctx.fillStyle = `rgba(242, 193, 78, ${aura})`;
    ctx.beginPath();
    ctx.arc(0, -12, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  if (opts.pose === 'sleep') {
    // Curled-up sleeping pixel loaf
    // Body
    px(ctx, -11, -10 + breathe, 22, 10 - breathe, OUTLINE);
    px(ctx, -10, -9 + breathe, 20, 8 - breathe, fur.base);
    // Pattern stripes
    if (opts.appearance.patternId === 'tabby') {
      px(ctx, -6, -9 + breathe, 2, 4, fur.stripe);
      px(ctx, -1, -9 + breathe, 2, 4, fur.stripe);
    } else if (opts.appearance.patternId === 'spotted') {
      px(ctx, -5, -8 + breathe, 4, 4, fur.stripe);
      px(ctx, 2, -6 + breathe, 4, 3, fur.dark);
    } else if (opts.appearance.patternId === 'bicolor') {
      px(ctx, -9, -4, 18, 3, fur.light);
    }
    // Tail wrapped in front
    px(ctx, -8, -3, 14, 3, OUTLINE);
    px(ctx, -7, -2, 12, 1, fur.dark);
    // Sleeping head tucked right
    px(ctx, 2, -14 + breathe, 11, 10, OUTLINE);
    px(ctx, 3, -13 + breathe, 9, 8, fur.base);
    // Ears
    px(ctx, 3, -16 + breathe, 3, 3, OUTLINE);
    px(ctx, 4, -15 + breathe, 1, 2, fur.ear);
    px(ctx, 9, -16 + breathe, 3, 3, OUTLINE);
    px(ctx, 10, -15 + breathe, 1, 2, fur.ear);
    // Closed peaceful eye line + blush
    px(ctx, 6, -9 + breathe, 3, 1, OUTLINE);
    px(ctx, 9, -8 + breathe, 2, 1, '#F29C9C');
    // Small accessory on sleeper
    if (opts.appearance.accessoryId === 'crown') {
      px(ctx, 5, -18 + breathe, 5, 2, '#E8B339');
      px(ctx, 5, -19 + breathe, 1, 1, '#FFE28A');
      px(ctx, 7, -19 + breathe, 1, 1, '#FFE28A');
      px(ctx, 9, -19 + breathe, 1, 1, '#FFE28A');
    }
    ctx.restore();
    return;
  }

  // Tail (animated wag)
  const wag =
    opts.pose === 'happy' || opts.pose === 'chase'
      ? Math.round(Math.sin(opts.time * 12) * 2.5)
      : Math.round(Math.sin(opts.time * 3.5) * 1.5);
  px(ctx, -13, -10 + wag, 5, 3, OUTLINE);
  px(ctx, -15, -14 + wag, 4, 6, OUTLINE);
  px(ctx, -12, -9 + wag, 4, 1, fur.base);
  px(ctx, -14, -13 + wag, 2, 5, fur.base);
  if (opts.appearance.patternId === 'tabby' || opts.appearance.patternId === 'bicolor') {
    px(ctx, -14, -13 + wag, 2, 2, fur.stripe);
  }

  // Walking leg animation
  const stride =
    opts.pose === 'walk' || opts.pose === 'chase'
      ? Math.round(Math.sin(opts.time * (opts.pose === 'chase' ? 20 : 12)) * 2)
      : 0;

  // Body
  const bodyY = -12 + (opts.pose === 'eat' ? 1 : breathe * 0.5);
  const bodyW = opts.stage === 'kitten' ? 16 : 18;
  const bodyH = 10;
  px(ctx, -bodyW / 2 - 1, bodyY, bodyW + 2, bodyH, OUTLINE);
  px(ctx, -bodyW / 2, bodyY + 1, bodyW, bodyH - 2, fur.base);

  // Belly / chest highlight
  if (opts.appearance.patternId === 'bicolor') {
    px(ctx, -2, bodyY + 3, 9, 6, fur.light);
  } else {
    px(ctx, -2, bodyY + 5, 8, 4, fur.light);
  }

  // Coat patterns on back
  if (opts.appearance.patternId === 'tabby') {
    px(ctx, -6, bodyY + 1, 2, 4, fur.stripe);
    px(ctx, -2, bodyY + 1, 2, 3, fur.stripe);
    px(ctx, 2, bodyY + 1, 2, 3, fur.stripe);
  } else if (opts.appearance.patternId === 'spotted') {
    px(ctx, -7, bodyY + 2, 4, 4, fur.stripe);
    px(ctx, -1, bodyY + 3, 4, 3, fur.dark);
  }

  // Fluffy elder mane
  if (opts.stage === 'elder') {
    px(ctx, 1, bodyY - 1, 8, 4, fur.light);
  }

  // Paws / legs
  const pawColor = opts.appearance.patternId === 'bicolor' ? fur.light : fur.base;
  // Back left
  px(ctx, -8 + stride, -3, 4, 4, OUTLINE);
  px(ctx, -7 + stride, -2, 2, 2, pawColor);
  // Front right
  px(ctx, 4 - stride, -3, 4, 4, OUTLINE);
  px(ctx, 5 - stride, -2, 2, 2, pawColor);

  // Collar / scarf / bow accessory on neck
  drawNeckAccessory(ctx, opts.appearance.accessoryId, 0, bodyY + 1);

  // Head
  const headX = opts.pose === 'eat' ? 4 : 2;
  const headY =
    opts.pose === 'eat'
      ? -14 + Math.round(Math.sin(opts.time * 10) * 1.5)
      : -23 + breathe * 0.5;
  const headW = 14;
  const headH = 12;

  // Ears (with occasional twitch)
  const twitch = Math.sin(opts.time * 2.1) > 0.94 ? 1 : 0;
  // Left ear
  px(ctx, headX - 5, headY - 3, 4, 4, OUTLINE);
  px(ctx, headX - 4, headY - 2, 2, 3, fur.base);
  px(ctx, headX - 4, headY - 1, 1, 2, fur.ear);
  // Right ear
  px(ctx, headX + 3, headY - 3 - twitch, 4, 4 + twitch, OUTLINE);
  px(ctx, headX + 4, headY - 2 - twitch, 2, 3 + twitch, fur.base);
  px(ctx, headX + 5, headY - 1 - twitch, 1, 2, fur.ear);

  // Head main outline & fill
  px(ctx, headX - headW / 2, headY, headW, headH, OUTLINE);
  px(ctx, headX - headW / 2 + 1, headY + 1, headW - 2, headH - 2, fur.base);

  // Head patterns
  if (opts.appearance.patternId === 'tabby') {
    px(ctx, headX - 2, headY + 1, 1, 3, fur.stripe);
    px(ctx, headX, headY + 1, 1, 2, fur.stripe);
    px(ctx, headX + 2, headY + 1, 1, 3, fur.stripe);
  } else if (opts.appearance.patternId === 'bicolor') {
    px(ctx, headX - 2, headY + 6, 7, 5, fur.light);
    px(ctx, headX + 1, headY + 4, 2, 2, fur.light);
  } else if (opts.appearance.patternId === 'spotted') {
    px(ctx, headX - 5, headY + 1, 5, 4, fur.stripe);
    px(ctx, headX + 2, headY + 2, 4, 3, fur.dark);
  }

  // Face features (facing right in local space)
  if (opts.pose === 'happy' || opts.mood === 'ecstatic') {
    // Joyful ^ ^ eyes
    px(ctx, headX - 2, headY + 5, 2, 1, OUTLINE);
    px(ctx, headX - 3, headY + 6, 1, 1, OUTLINE);
    px(ctx, headX + 2, headY + 5, 2, 1, OUTLINE);
    px(ctx, headX + 4, headY + 6, 1, 1, OUTLINE);
  } else if (blink) {
    px(ctx, headX - 3, headY + 6, 3, 1, OUTLINE);
    px(ctx, headX + 2, headY + 6, 3, 1, OUTLINE);
  } else {
    // Sparkling round pixel eyes
    px(ctx, headX - 3, headY + 5, 2, 3, OUTLINE);
    px(ctx, headX - 3, headY + 6, 2, 2, eye.left);
    px(ctx, headX - 3, headY + 5, 1, 1, '#FFFFFF');

    px(ctx, headX + 2, headY + 5, 2, 3, OUTLINE);
    px(ctx, headX + 2, headY + 6, 2, 2, eye.right);
    px(ctx, headX + 2, headY + 5, 1, 1, '#FFFFFF');
  }

  // Blush cheeks
  if (opts.pose === 'happy' || opts.mood === 'ecstatic' || opts.mood === 'happy') {
    px(ctx, headX - 5, headY + 8, 2, 1, '#F29C9C');
    px(ctx, headX + 4, headY + 8, 2, 1, '#F29C9C');
  }

  // Cute pink nose & tiny mouth
  px(ctx, headX, headY + 7, 2, 1, '#E58E97');
  if (opts.mood === 'hungry') {
    px(ctx, headX, headY + 9, 2, 1, OUTLINE);
  } else {
    px(ctx, headX - 1, headY + 8, 1, 1, OUTLINE);
    px(ctx, headX + 1, headY + 8, 1, 1, OUTLINE);
  }

  // Head accessories (crown, flower, wizard hat)
  drawHeadAccessory(ctx, opts.appearance.accessoryId, headX, headY);

  ctx.restore();
}

function drawNeckAccessory(
  ctx: CanvasRenderingContext2D,
  accessoryId: CatAppearance['accessoryId'],
  x: number,
  y: number
) {
  if (accessoryId === 'bell') {
    px(ctx, x - 3, y, 10, 2, '#D95B4A');
    px(ctx, x + 3, y + 1, 3, 3, OUTLINE);
    px(ctx, x + 4, y + 2, 1, 1, '#F2C14E');
  } else if (accessoryId === 'bow') {
    px(ctx, x + 1, y, 6, 3, '#CC4A4E');
    px(ctx, x + 3, y + 1, 2, 1, '#F5B5B5');
    px(ctx, x + 2, y + 3, 1, 2, '#CC4A4E');
    px(ctx, x + 5, y + 3, 1, 2, '#CC4A4E');
  } else if (accessoryId === 'scarf') {
    px(ctx, x - 4, y - 1, 12, 3, '#5A7FA3');
    px(ctx, x - 2, y - 1, 2, 3, '#E8EFF5');
    px(ctx, x + 2, y - 1, 2, 3, '#E8EFF5');
    px(ctx, x + 4, y + 2, 3, 5, '#5A7FA3');
    px(ctx, x + 4, y + 4, 3, 1, '#E8EFF5');
  }
}

function drawHeadAccessory(
  ctx: CanvasRenderingContext2D,
  accessoryId: CatAppearance['accessoryId'],
  headX: number,
  headY: number
) {
  if (accessoryId === 'crown') {
    px(ctx, headX - 4, headY - 6, 8, 5, OUTLINE);
    px(ctx, headX - 3, headY - 4, 6, 2, '#E8B339');
    px(ctx, headX - 3, headY - 5, 1, 1, '#FFE28A');
    px(ctx, headX, headY - 6, 1, 2, '#FFE28A');
    px(ctx, headX + 2, headY - 5, 1, 1, '#FFE28A');
    px(ctx, headX, headY - 3, 1, 1, '#E05353');
  } else if (accessoryId === 'flower') {
    px(ctx, headX - 6, headY - 2, 5, 5, '#FFFDF7');
    px(ctx, headX - 4, headY, 1, 1, '#F0B642');
    px(ctx, headX - 7, headY - 1, 1, 2, '#FFFDF7');
    px(ctx, headX - 5, headY - 3, 2, 1, '#FFFDF7');
  } else if (accessoryId === 'wizard') {
    px(ctx, headX - 6, headY - 2, 12, 2, OUTLINE);
    px(ctx, headX - 4, headY - 6, 8, 4, OUTLINE);
    px(ctx, headX - 2, headY - 9, 4, 3, OUTLINE);
    px(ctx, headX - 5, headY - 1, 10, 1, '#5E4B8B');
    px(ctx, headX - 3, headY - 5, 6, 3, '#5E4B8B');
    px(ctx, headX - 1, headY - 8, 2, 3, '#5E4B8B');
    px(ctx, headX - 2, headY - 3, 5, 1, '#F0C76E');
    px(ctx, headX, headY - 6, 1, 1, '#FFE28A');
  }
}

/**
 * Renders a crisp square pixel portrait of a customized cat for Customize preview,
 * Leaderboard rows, and Share cards.
 */
export function drawCatPortrait(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  appearance: CatAppearance,
  stage: GrowthStage,
  mood: MoodState,
  time = 0
) {
  ctx.clearRect(0, 0, width, height);
  const pal = getRoomPalette(appearance.roomId);

  // Cozy soft backdrop
  px(ctx, 0, 0, width, height, pal.wall);
  px(ctx, 0, Math.round(height * 0.72), width, Math.round(height * 0.28), pal.floorA);
  px(ctx, 0, Math.round(height * 0.72), width, 1, pal.floorLine);

  // Subtle decorative corner circle/sun
  ctx.fillStyle = appearance.roomId === 'starlight' ? 'rgba(240, 199, 110, 0.22)' : 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.54, width * 0.34, 0, Math.PI * 2);
  ctx.fill();

  drawCatSprite(ctx, {
    x: width / 2 - 1,
    y: height * 0.84,
    dir: 1,
    appearance,
    stage,
    mood,
    pose: mood === 'ecstatic' ? 'happy' : mood === 'sleepy' ? 'sleep' : 'idle',
    time,
    squish: 0,
  });
}
