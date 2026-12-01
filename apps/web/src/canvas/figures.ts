// Ghostly villager figures, drawn entirely in code (no image files).
// Each villager has a shared ghost body plus their own silhouette and prop,
// so you can tell Mara from Wren at a glance.

export interface FigureOptions {
  /** base colour of the villager (hex, #rrggbb) */
  colour: string;
  /** -1 (terrified) .. 1 (calm) */
  mood: number;
  /** animation clock in milliseconds */
  time: number;
  /** true when the player prefers reduced motion */
  reduced: boolean;
  /** true while the villager is walking */
  moving: boolean;
  /** 0 or 1: nudges every figure to a slightly different rhythm */
  phase: number;
}

const SKIN = '#efe6ff';
const INK = '#150f26';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const f = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${f(ar, br)},${f(ag, bg)},${f(ab, bb)})`;
}

/** Colour of the gown: drains toward grey as the villager gets more frightened. */
export function bodyColour(base: string, mood: number): string {
  const fear = Math.max(0, Math.min(1, (-mood - 0.1) / 0.7));
  return mix(base, '#6c6a80', fear * 0.7);
}

/**
 * Draws one villager. (x, y) is the middle of the body; r is the old token
 * radius, so the figure is about 3r tall: head at y - 1.3r, hem at y + 1.5r.
 */
export function drawFigure(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  r: number,
  o: FigureOptions,
): void {
  const fear = Math.max(0, Math.min(1, (-o.mood - 0.1) / 0.7));
  const t = o.reduced ? 0 : o.time;
  const ph = o.phase * 1.7;
  const sway = Math.sin(t * 0.0018 + ph) * r * 0.07 * (o.moving ? 1.8 : 1);
  const bob = Math.sin(t * 0.0026 + ph) * r * 0.06;
  const shiver = o.reduced ? 0 : fear * Math.sin(t * 0.06 + ph) * r * 0.045;
  const hunch = fear * r * 0.14;
  const body = bodyColour(o.colour, o.mood);

  ctx.save();
  ctx.translate(x + shiver, y + bob);

  // Flicker when really frightened
  if (!o.reduced && fear > 0.55 && Math.sin(t * 0.03 + ph * 3) > 0.82) ctx.globalAlpha = 0.55;

  // Ground shadow
  ctx.save();
  ctx.globalAlpha *= 0.35;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(0, 1.6 * r - bob, 1.0 * r, 0.26 * r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Back props (drawn behind the body)
  if (id === 'wren') prop(ctx, 'shovel', r, sway);
  if (id === 'alder') prop(ctx, 'halberd', r, sway);

  // ── Gown ──
  const top = -0.45 * r + hunch;
  const hem = 1.5 * r;
  const wave = (i: number) => Math.sin(t * 0.004 + i * 1.3 + ph) * r * 0.1;
  const gown = ctx.createLinearGradient(0, top, 0, hem);
  gown.addColorStop(0, body);
  gown.addColorStop(0.7, body);
  gown.addColorStop(1, 'rgba(255,255,255,0.35)');
  ctx.fillStyle = gown;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, r * 0.14);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.62 * r + sway, top);
  ctx.quadraticCurveTo(-1.0 * r, 0.6 * r, -1.05 * r, hem - 0.1 * r + wave(0));
  // scalloped, wafting hem
  const bumps = 4;
  for (let i = 0; i < bumps; i++) {
    const x0 = -1.05 * r + (2.1 * r * i) / bumps;
    const x1 = -1.05 * r + (2.1 * r * (i + 1)) / bumps;
    ctx.quadraticCurveTo((x0 + x1) / 2, hem + 0.32 * r + wave(i + 1), x1, hem - 0.1 * r + wave(i + 1));
  }
  ctx.quadraticCurveTo(1.0 * r, 0.6 * r, 0.62 * r + sway, top);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Little sleeves / arms
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-0.82 * r, 0.35 * r, 0.2 * r, 0.42 * r, 0.25, 0, Math.PI * 2);
  ctx.ellipse(0.82 * r, 0.35 * r, 0.2 * r, 0.42 * r, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Costume layer on the body
  bodyCostume(ctx, id, r, top, hem);

  // ── Head ──
  const hx = sway * 1.4;
  const hy = -0.95 * r + hunch;
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(hx, hy, 0.62 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  headgear(ctx, id, hx, hy, r, body);

  // Face: glowing eyes, mouth opens wider with fear
  ctx.fillStyle = INK;
  const eyeY = hy + 0.05 * r;
  const eyeH = 0.12 * r + fear * 0.1 * r;
  ctx.beginPath();
  ctx.ellipse(hx - 0.22 * r, eyeY, 0.09 * r, eyeH, 0, 0, Math.PI * 2);
  ctx.ellipse(hx + 0.22 * r, eyeY, 0.09 * r, eyeH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  if (fear > 0.35) {
    ctx.ellipse(hx, hy + 0.34 * r, 0.1 * r, 0.06 * r + fear * 0.12 * r, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.moveTo(hx - 0.15 * r, hy + 0.32 * r);
    ctx.quadraticCurveTo(hx, hy + 0.32 * r + (o.mood > 0.2 ? 0.1 : 0.02) * r, hx + 0.15 * r, hy + 0.32 * r);
    ctx.stroke();
  }

  // Front props (held in the hand)
  if (id === 'mara') prop(ctx, 'lantern', r, sway, t);

  ctx.restore();
}

function bodyCostume(
  ctx: CanvasRenderingContext2D,
  id: string,
  r: number,
  top: number,
  hem: number,
): void {
  switch (id) {
    case 'mara': {
      // white apron
      ctx.fillStyle = 'rgba(250,246,235,0.92)';
      ctx.beginPath();
      ctx.moveTo(-0.45 * r, top + 0.25 * r);
      ctx.lineTo(0.45 * r, top + 0.25 * r);
      ctx.lineTo(0.62 * r, hem - 0.15 * r);
      ctx.lineTo(-0.62 * r, hem - 0.15 * r);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'father_edwin': {
      // dark cassock with gold cross
      ctx.fillStyle = 'rgba(20,16,36,0.78)';
      ctx.beginPath();
      ctx.moveTo(-0.62 * r, top);
      ctx.lineTo(0.62 * r, top);
      ctx.lineTo(1.0 * r, hem - 0.1 * r);
      ctx.lineTo(-1.0 * r, hem - 0.1 * r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2c46d';
      ctx.fillRect(-0.06 * r, top + 0.25 * r, 0.12 * r, 0.62 * r);
      ctx.fillRect(-0.22 * r, top + 0.4 * r, 0.44 * r, 0.12 * r);
      break;
    }
    case 'tobias': {
      // flour dust and a rope belt
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (const [dx, dy] of [[-0.4, 0.2], [0.35, 0.5], [-0.15, 0.9], [0.5, 1.0], [-0.55, 0.75]]) {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, 0.09 * r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#8a6a3c';
      ctx.lineWidth = Math.max(1.5, r * 0.16);
      ctx.beginPath();
      ctx.moveTo(-0.78 * r, 0.42 * r);
      ctx.lineTo(0.78 * r, 0.42 * r);
      ctx.stroke();
      break;
    }
    case 'odalys': {
      // a draped shawl
      ctx.fillStyle = '#8a3a5e';
      ctx.beginPath();
      ctx.moveTo(-0.85 * r, top - 0.05 * r);
      ctx.lineTo(0.85 * r, top - 0.05 * r);
      ctx.lineTo(0.2 * r, top + 1.05 * r);
      ctx.lineTo(-0.2 * r, top + 1.05 * r);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f2c46d';
      ctx.lineWidth = Math.max(1, r * 0.08);
      ctx.stroke();
      break;
    }
    case 'alder': {
      // armoured chest and belt
      ctx.fillStyle = 'rgba(120,128,150,0.85)';
      ctx.beginPath();
      ctx.moveTo(-0.6 * r, top);
      ctx.lineTo(0.6 * r, top);
      ctx.lineTo(0.5 * r, top + 0.8 * r);
      ctx.lineTo(-0.5 * r, top + 0.8 * r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a3040';
      ctx.fillRect(-0.7 * r, top + 0.8 * r, 1.4 * r, 0.14 * r);
      break;
    }
    case 'wren': {
      // dark mourning cloak edges
      ctx.fillStyle = 'rgba(15,12,30,0.65)';
      ctx.beginPath();
      ctx.moveTo(-0.62 * r, top);
      ctx.lineTo(-0.15 * r, top + 0.2 * r);
      ctx.lineTo(-0.5 * r, hem - 0.1 * r);
      ctx.lineTo(-1.0 * r, hem - 0.1 * r);
      ctx.closePath();
      ctx.moveTo(0.62 * r, top);
      ctx.lineTo(0.15 * r, top + 0.2 * r);
      ctx.lineTo(0.5 * r, hem - 0.1 * r);
      ctx.lineTo(1.0 * r, hem - 0.1 * r);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
}

function headgear(
  ctx: CanvasRenderingContext2D,
  id: string,
  hx: number,
  hy: number,
  r: number,
  body: string,
): void {
  ctx.lineWidth = Math.max(1, r * 0.14);
  ctx.strokeStyle = INK;
  switch (id) {
    case 'mara': {
      // headscarf knotted at the side
      ctx.fillStyle = '#d9772b';
      ctx.beginPath();
      ctx.arc(hx, hy - 0.05 * r, 0.66 * r, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineTo(hx + 0.62 * r, hy - 0.1 * r);
      ctx.quadraticCurveTo(hx, hy - 0.42 * r, hx - 0.62 * r, hy - 0.1 * r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 0.66 * r, hy - 0.05 * r, 0.14 * r, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'father_edwin': {
      // thin hair, white collar
      ctx.fillStyle = '#f4f0ff';
      ctx.fillRect(hx - 0.34 * r, hy + 0.55 * r, 0.68 * r, 0.16 * r);
      ctx.fillStyle = '#cfc6e6';
      ctx.beginPath();
      ctx.arc(hx, hy - 0.08 * r, 0.64 * r, Math.PI * 1.12, Math.PI * 1.88);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tobias': {
      // floppy miller's cap
      ctx.fillStyle = '#8a6a3c';
      ctx.beginPath();
      ctx.ellipse(hx, hy - 0.42 * r, 0.72 * r, 0.26 * r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 0.1 * r, hy - 0.56 * r, 0.4 * r, Math.PI, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wren': {
      // deep hood: the face sits far inside
      ctx.fillStyle = '#1d1730';
      ctx.beginPath();
      ctx.moveTo(hx - 0.78 * r, hy + 0.45 * r);
      ctx.quadraticCurveTo(hx - 0.85 * r, hy - 0.9 * r, hx, hy - 0.98 * r);
      ctx.quadraticCurveTo(hx + 0.85 * r, hy - 0.9 * r, hx + 0.78 * r, hy + 0.45 * r);
      ctx.quadraticCurveTo(hx + 0.55 * r, hy - 0.25 * r, hx, hy - 0.28 * r);
      ctx.quadraticCurveTo(hx - 0.55 * r, hy - 0.25 * r, hx - 0.78 * r, hy + 0.45 * r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'odalys': {
      // hair in a bun
      ctx.fillStyle = '#5a2b3f';
      ctx.beginPath();
      ctx.arc(hx, hy - 0.1 * r, 0.64 * r, Math.PI * 1.05, Math.PI * 1.95);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, hy - 0.78 * r, 0.26 * r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'alder': {
      // iron helmet with a nose guard
      ctx.fillStyle = '#9aa2b8';
      ctx.beginPath();
      ctx.arc(hx, hy - 0.05 * r, 0.68 * r, Math.PI, Math.PI * 2);
      ctx.lineTo(hx + 0.68 * r, hy + 0.08 * r);
      ctx.lineTo(hx - 0.68 * r, hy + 0.08 * r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(hx - 0.06 * r, hy, 0.12 * r, 0.42 * r);
      break;
    }
    default:
      ctx.fillStyle = body;
  }
}

function prop(
  ctx: CanvasRenderingContext2D,
  kind: 'lantern' | 'shovel' | 'halberd',
  r: number,
  sway: number,
  t = 0,
): void {
  ctx.lineCap = 'round';
  if (kind === 'lantern') {
    const lx = 1.0 * r + sway;
    const ly = 0.55 * r;
    ctx.strokeStyle = '#6b5030';
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(lx, ly - 0.55 * r);
    ctx.lineTo(lx, ly - 0.2 * r);
    ctx.stroke();
    const flick = 0.85 + Math.sin(t * 0.02) * 0.12;
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r * 1.1 * flick);
    g.addColorStop(0, 'rgba(255,214,120,0.75)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, r * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd36e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, r * 0.1);
    ctx.beginPath();
    ctx.rect(lx - 0.18 * r, ly - 0.2 * r, 0.36 * r, 0.42 * r);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'shovel') {
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(-1.25 * r, -0.9 * r);
    ctx.lineTo(-1.15 * r, 1.4 * r);
    ctx.stroke();
    ctx.fillStyle = '#9aa2b8';
    ctx.beginPath();
    ctx.moveTo(-1.4 * r, 1.25 * r);
    ctx.lineTo(-0.9 * r, 1.25 * r);
    ctx.lineTo(-1.15 * r, 1.65 * r);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(1.3 * r, -1.9 * r);
    ctx.lineTo(1.3 * r, 1.5 * r);
    ctx.stroke();
    ctx.fillStyle = '#c3c9d8';
    ctx.beginPath();
    ctx.moveTo(1.3 * r, -2.3 * r);
    ctx.lineTo(1.55 * r, -1.7 * r);
    ctx.lineTo(1.05 * r, -1.7 * r);
    ctx.closePath();
    ctx.fill();
  }
}
