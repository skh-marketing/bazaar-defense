import {
  DECOR_PROPS,
  GOAL_TILE,
  GRID_COLS,
  GRID_ROWS,
  SHOP_SPECS,
  TILE_SIZE,
  WAYPOINTS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './levels';
import {
  Enemy,
  FloatingText,
  Particle,
  PlacedShop,
  Projectile,
  RedXMarker,
  ShopType,
  TileType,
} from './types';

// Deterministic pseudo-random helper for pebble/tile textures
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function buildStaticBazaarBackground(grid: TileType[][]): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  // 1. Warm sunny sandstone ground gradient
  const groundGrad = ctx.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  groundGrad.addColorStop(0, '#F7DFAB');
  groundGrad.addColorStop(0.5, '#F0CF8E');
  groundGrad.addColorStop(1, '#E3B971');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Sandstone courtyard tile pattern & warm carved inlays
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const tx = c * TILE_SIZE;
      const ty = r * TILE_SIZE;
      const tone = (r + c) % 2 === 0 ? 'rgba(255, 248, 225, 0.16)' : 'rgba(180, 118, 48, 0.08)';
      ctx.fillStyle = tone;
      ctx.fillRect(tx + 1, ty + 1, TILE_SIZE - 2, TILE_SIZE - 2);

      // Subtle bevel highlight & mortar shadow
      ctx.strokeStyle = 'rgba(255, 245, 215, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx + 2, ty + TILE_SIZE - 2);
      ctx.lineTo(tx + 2, ty + 2);
      ctx.lineTo(tx + TILE_SIZE - 2, ty + 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(155, 98, 42, 0.18)';
      ctx.beginPath();
      ctx.moveTo(tx + TILE_SIZE - 1, ty + 2);
      ctx.lineTo(tx + TILE_SIZE - 1, ty + TILE_SIZE - 1);
      ctx.lineTo(tx + 2, ty + TILE_SIZE - 1);
      ctx.stroke();

      // Subtle geometric medallion in alternating ground tiles
      if (grid[r][c] === 'ground') {
        const cx = tx + TILE_SIZE / 2;
        const cy = ty + TILE_SIZE / 2;
        ctx.strokeStyle = 'rgba(176, 112, 46, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 16);
        ctx.lineTo(cx + 16, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx - 16, cy);
        ctx.closePath();
        ctx.stroke();

        // Tiny sandstone speckles
        for (let i = 0; i < 3; i++) {
          const sx = tx + 10 + seededRandom(c * 31 + r * 17 + i) * (TILE_SIZE - 20);
          const sy = ty + 10 + seededRandom(c * 19 + r * 43 + i) * (TILE_SIZE - 20);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(145, 88, 35, 0.12)' : 'rgba(255, 250, 232, 0.25)';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Top shaded bazaar terrace strip (row 0) for overhead awning/lanterns
  const topTerraceGrad = ctx.createLinearGradient(0, 0, 0, TILE_SIZE);
  topTerraceGrad.addColorStop(0, '#8A4F24');
  topTerraceGrad.addColorStop(0.6, '#B8763E');
  topTerraceGrad.addColorStop(1, 'rgba(184, 118, 62, 0)');
  ctx.fillStyle = topTerraceGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, TILE_SIZE);

  // Subtle wooden eaves beam at top
  ctx.fillStyle = '#5C3116';
  ctx.fillRect(0, 0, WORLD_WIDTH, 10);
  ctx.fillStyle = '#7C4521';
  ctx.fillRect(0, 10, WORLD_WIDTH, 4);

  // 3. Winding Dirt Road
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const traceRoad = () => {
    ctx.beginPath();
    ctx.moveTo(WAYPOINTS[0].x, WAYPOINTS[0].y);
    for (let i = 1; i < WAYPOINTS.length; i++) {
      ctx.lineTo(WAYPOINTS[i].x, WAYPOINTS[i].y);
    }
  };

  // Road ambient shadow
  traceRoad();
  ctx.strokeStyle = 'rgba(84, 44, 15, 0.24)';
  ctx.lineWidth = 68;
  ctx.stroke();

  // Raised stone road curb
  traceRoad();
  ctx.strokeStyle = '#C69057';
  ctx.lineWidth = 62;
  ctx.stroke();

  // Main packed earth road
  traceRoad();
  ctx.strokeStyle = '#A86B38';
  ctx.lineWidth = 52;
  ctx.stroke();

  // Worn lighter center dirt path
  traceRoad();
  ctx.strokeStyle = '#BC7D47';
  ctx.lineWidth = 36;
  ctx.stroke();

  // Subtle wheel/foot traffic ruts
  traceRoad();
  ctx.strokeStyle = 'rgba(130, 74, 30, 0.25)';
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.restore();

  // Decorative flagstones & pebbles along the road
  for (let i = 0; i < WAYPOINTS.length - 1; i++) {
    const a = WAYPOINTS[i];
    const b = WAYPOINTS[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.floor(dist / 22);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      const ox = (seededRandom(i * 100 + s * 7) - 0.5) * 42;
      const oy = (seededRandom(i * 100 + s * 13 + 5) - 0.5) * 42;
      const rad = 2 + seededRandom(i * 53 + s) * 3;
      ctx.fillStyle = s % 2 === 0 ? 'rgba(92, 50, 20, 0.22)' : 'rgba(232, 185, 128, 0.35)';
      ctx.beginPath();
      ctx.ellipse(px + ox, py + oy, rad * 1.2, rad * 0.85, seededRandom(s) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Left Bazaar Entry Gate (at col 0, row 2)
  drawEntryArch(ctx, 18, 2 * TILE_SIZE + TILE_SIZE / 2);

  // 5. Decorative Corner Props (crates, burlap sacks, clay pots, rugs)
  for (const prop of DECOR_PROPS) {
    const px = prop.col * TILE_SIZE + TILE_SIZE / 2;
    const py = prop.row * TILE_SIZE + TILE_SIZE / 2;
    drawCornerProp(ctx, px, py, prop.kind);
  }

  return canvas;
}

function drawEntryArch(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  // Soft shadow
  ctx.fillStyle = 'rgba(75, 42, 15, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 32, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sandstone pillars flanking road
  const pillarPositions = [y - 36, y + 22];
  for (const py of pillarPositions) {
    ctx.fillStyle = '#B87B44';
    drawRoundedRect(ctx, x - 12, py, 20, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#E5B272';
    drawRoundedRect(ctx, x - 14, py - 3, 24, 6, 2);
    ctx.fill();
  }

  // Subtle carved arrow pointing right into bazaar
  ctx.fillStyle = 'rgba(255, 236, 179, 0.65)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + 2, y - 8);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x + 2, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'crates' | 'sacks' | 'pots' | 'rugs' | 'tree' | 'pump'
) {
  ctx.save();
  // Soft muted shadow
  ctx.fillStyle = 'rgba(75, 48, 22, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 18, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dull muted palette so colorful shops & enemies stand out clearly
  if (kind === 'crates') {
    ctx.fillStyle = '#8F6D4A';
    drawRoundedRect(ctx, x - 20, y - 4, 24, 22, 3);
    ctx.fill();
    ctx.strokeStyle = '#6A4E32';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 2);
    ctx.lineTo(x + 2, y + 16);
    ctx.stroke();

    ctx.fillStyle = '#9E7B56';
    drawRoundedRect(ctx, x + 2, y + 2, 18, 17, 3);
    ctx.fill();
    ctx.strokeStyle = '#6A4E32';
    ctx.stroke();

    ctx.fillStyle = '#AC8963';
    drawRoundedRect(ctx, x - 14, y - 20, 20, 17, 3);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'sacks') {
    const drawSack = (sx: number, sy: number, spiceColor: string) => {
      ctx.fillStyle = '#A9916B';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 4, 13, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7C6849';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = spiceColor;
      ctx.beginPath();
      ctx.ellipse(sx, sy - 7, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6B563A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy - 4);
      ctx.lineTo(sx + 8, sy - 4);
      ctx.stroke();
    };
    drawSack(x - 9, y + 2, '#B78C4A'); // Muted ochre grain
    drawSack(x + 11, y + 5, '#9F6452'); // Muted earthy spice
  } else if (kind === 'pots') {
    const drawPot = (px: number, py: number, r: number, bandColor: string) => {
      ctx.fillStyle = '#A46D53';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#754C39';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = bandColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, py, r * 0.72, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.fillStyle = '#573627';
      ctx.beginPath();
      ctx.ellipse(px, py - r * 0.65, r * 0.45, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPot(x - 10, y + 5, 11, '#CBB37A');
    drawPot(x + 11, y + 7, 9, '#799990');
    drawPot(x + 1, y - 6, 8, '#CFC8BA');
  } else if (kind === 'tree') {
    // Small dull olive-sage bazaar tree in a weathered sandstone planter
    ctx.fillStyle = '#B89B74';
    drawRoundedRect(ctx, x - 14, y + 6, 28, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#806849';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Trunk
    ctx.fillStyle = '#6F543D';
    ctx.fillRect(x - 4, y - 10, 8, 20);

    // Muted dusty sage leaf clusters
    const blobs: Array<[number, number, number, string]> = [
      [-12, -12, 13, '#687953'],
      [12, -11, 12, '#62724D'],
      [0, -22, 15, '#72845C'],
      [-6, -16, 11, '#7B8D64'],
      [7, -17, 11, '#6D7E57'],
    ];
    for (const [bx, by, br, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + bx, y + by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'pump') {
    // Classic dull cast-iron hand pump with sandstone water basin
    ctx.fillStyle = '#A8947A';
    drawRoundedRect(ctx, x - 18, y + 4, 36, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#73624D';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Muted water puddle inside basin
    ctx.fillStyle = '#6B888D';
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 11, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iron pump column
    ctx.fillStyle = '#575553';
    drawRoundedRect(ctx, x - 11, y - 18, 9, 26, 2);
    ctx.fill();
    ctx.strokeStyle = '#3B3937';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Spout
    ctx.strokeStyle = '#4A4846';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 4);
    ctx.lineTo(x + 6, y - 2);
    ctx.lineTo(x + 6, y + 3);
    ctx.stroke();

    // Pump handle
    ctx.strokeStyle = '#5C5855';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 15);
    ctx.lineTo(x - 19, y - 22);
    ctx.stroke();
    ctx.fillStyle = '#4A4643';
    ctx.beginPath();
    ctx.arc(x - 19, y - 22, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Rolled dull woven bazaar rugs
    const colors = ['#8F595E', '#5E7C76', '#9D7B52'];
    colors.forEach((col, idx) => {
      const rx = x - 14 + idx * 11;
      const ry = y + 4 - idx * 3;
      ctx.fillStyle = col;
      drawRoundedRect(ctx, rx, ry - 14, 10, 28, 4);
      ctx.fill();
      ctx.strokeStyle = '#CBB994';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 2, ry - 8, 6, 16);
      ctx.fillStyle = '#CBB994';
      ctx.beginPath();
      ctx.arc(rx + 5, ry - 13, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  staticBg: HTMLCanvasElement;
  grid: TileType[][];
  shops: PlacedShop[];
  enemies: Enemy[];
  projectiles: Projectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  redXMarkers: RedXMarker[];
  time: number;
  selectedShopToBuild: ShopType | null;
  hoverTile: { col: number; row: number } | null;
  selectedPlacedShopId: string | null;
  goalFlash: number;
}

export function renderGameFrame(params: RenderParams) {
  const {
    ctx,
    staticBg,
    grid,
    shops,
    enemies,
    projectiles,
    particles,
    floatingTexts,
    redXMarkers,
    time,
    selectedShopToBuild,
    hoverTile,
    selectedPlacedShopId,
    goalFlash,
  } = params;

  // 1. Static background
  ctx.drawImage(staticBg, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Warm daytime sunlight beams from top-left
  ctx.save();
  const sunGrad = ctx.createRadialGradient(140, 60, 20, 320, 200, 760);
  sunGrad.addColorStop(0, 'rgba(255, 250, 210, 0.24)');
  sunGrad.addColorStop(0.5, 'rgba(255, 240, 180, 0.08)');
  sunGrad.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.restore();

  // 3. Selected placed shop range circle & clear glowing ring
  if (selectedPlacedShopId) {
    const selShop = shops.find((s) => s.id === selectedPlacedShopId);
    if (selShop) {
      const stats = SHOP_SPECS[selShop.type].levels[selShop.level - 1];
      const pulse = 0.65 + Math.sin(time * 6) * 0.25;
      ctx.save();
      // Range circle
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.beginPath();
      ctx.arc(selShop.x, selShop.y, stats.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Clear glowing ring around selected shop
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse * 0.45})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(selShop.x, selShop.y + 2, 36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(selShop.x, selShop.y + 2, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. Placement hover highlight & range preview
  if (selectedShopToBuild && hoverTile) {
    const { col, row } = hoverTile;
    if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      const occupied = shops.some((s) => s.col === col && s.row === row);
      const valid = grid[row][col] === 'ground' && !occupied;
      const spec = SHOP_SPECS[selectedShopToBuild];
      const range = spec.levels[0].range;
      const cx = col * TILE_SIZE + TILE_SIZE / 2;
      const cy = row * TILE_SIZE + TILE_SIZE / 2;

      ctx.save();
      // Range circle
      ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.14)';
      ctx.beginPath();
      ctx.arc(cx, cy, range, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = valid ? 'rgba(22, 163, 74, 0.85)' : 'rgba(220, 38, 38, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tile square highlight
      const tx = col * TILE_SIZE + 4;
      const ty = row * TILE_SIZE + 4;
      ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.38)';
      drawRoundedRect(ctx, tx, ty, TILE_SIZE - 8, TILE_SIZE - 8, 8);
      ctx.fill();
      ctx.strokeStyle = valid ? '#15803D' : '#B91C1C';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (valid) {
        ctx.globalAlpha = 0.72;
        drawShopEntity(
          ctx,
          {
            id: 'preview',
            type: selectedShopToBuild,
            col,
            row,
            x: cx,
            y: cy,
            level: 1,
            totalSpent: spec.cost,
            cooldown: 0,
            recoil: 0,
            aimAngle: 0,
            kills: 0,
          },
          time
        );
      } else {
        // Clear X mark on invalid tile
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy - 14);
        ctx.lineTo(cx + 14, cy + 14);
        ctx.moveTo(cx + 14, cy - 14);
        ctx.lineTo(cx - 14, cy + 14);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 5. Main Shop (Goal)
  drawMainShop(ctx, GOAL_TILE.col * TILE_SIZE, GOAL_TILE.row * TILE_SIZE, time, goalFlash);

  // 6. Y-sorted Shops and Enemies so depth layering feels natural
  type Drawable =
    | { kind: 'shop'; y: number; shop: PlacedShop }
    | { kind: 'enemy'; y: number; enemy: Enemy };

  const drawables: Drawable[] = [];
  for (const shop of shops) {
    drawables.push({ kind: 'shop', y: shop.y + 8, shop });
  }
  for (const enemy of enemies) {
    drawables.push({ kind: 'enemy', y: enemy.y, enemy });
  }
  drawables.sort((a, b) => a.y - b.y);

  for (const item of drawables) {
    if (item.kind === 'shop') {
      drawShopEntity(ctx, item.shop, time);
    } else {
      drawEnemyEntity(ctx, item.enemy, time);
    }
  }

  // 7. Health bars drawn above enemies (always crisp and readable)
  for (const enemy of enemies) {
    drawEnemyHealthBar(ctx, enemy);
  }

  // 8. Projectiles
  for (const proj of projectiles) {
    drawProjectile(ctx, proj);
  }

  // 9. Particles & Floating Coin/Damage Popups
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha * (p.life / p.maxLife));
    if (p.kind === 'ring') {
      const progress = 1 - p.life / p.maxLife;
      const r = (p.ringMaxRadius || 60) * progress;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3 * (1 - progress) + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 1.5, p.size * 0.7, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const ft of floatingTexts) {
    const progress = 1 - ft.life / ft.maxLife;
    const fontSize = ft.fontSize ?? 15;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * progress);
    ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = fontSize >= 18 ? 4 : 3.2;
    ctx.strokeStyle = 'rgba(28, 12, 4, 0.92)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // 9b. Clear reload bar above reloading shops
  for (const shop of shops) {
    if (shop.cooldown > 0) {
      const interval = SHOP_SPECS[shop.type].levels[shop.level - 1].fireInterval;
      const progress = Math.max(0, Math.min(1, 1 - shop.cooldown / interval));
      const bw = 52;
      const bh = 7;
      const bx = shop.x - bw / 2;
      const by = shop.y - (shop.level === 3 ? 62 : shop.level === 2 ? 55 : 50);

      ctx.save();
      ctx.fillStyle = 'rgba(24, 12, 4, 0.9)';
      drawRoundedRect(ctx, bx - 1.5, by - 1.5, bw + 3, bh + 3, 3.5);
      ctx.fill();

      ctx.fillStyle = '#FACC15';
      if (progress > 0) {
        drawRoundedRect(ctx, bx, by, Math.max(2, bw * progress), bh, 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255, 243, 205, 0.45)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, bx - 1.5, by - 1.5, bw + 3, bh + 3, 3.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 9c. Out-of-range red X markers
  for (const rx of redXMarkers) {
    const alpha = Math.max(0, rx.life / rx.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx.x - 10, rx.y - 10);
    ctx.lineTo(rx.x + 10, rx.y + 10);
    ctx.moveTo(rx.x + 10, rx.y - 10);
    ctx.lineTo(rx.x - 10, rx.y + 10);
    ctx.stroke();

    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx.x - 10, rx.y - 10);
    ctx.lineTo(rx.x + 10, rx.y + 10);
    ctx.moveTo(rx.x + 10, rx.y - 10);
    ctx.lineTo(rx.x - 10, rx.y + 10);
    ctx.stroke();
    ctx.restore();
  }

  // 10. Top Overhead Bunting Flags & Swaying Brass Lanterns
  drawBazaarBuntingAndLanterns(ctx, time);
}

function drawMainShop(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  time: number,
  goalFlash: number
) {
  ctx.save();
  const shakeX = goalFlash > 0 ? Math.sin(time * 65) * 4 * goalFlash : 0;
  const x = gx + shakeX;
  const y = gy;

  // Ground shadow
  ctx.fillStyle = 'rgba(65, 32, 10, 0.3)';
  drawRoundedRect(ctx, x - 2, y - 6, 152, 92, 12);
  ctx.fill();

  // Sandstone plinth
  ctx.fillStyle = '#E6B97A';
  drawRoundedRect(ctx, x - 6, y - 12, 148, 86, 10);
  ctx.fill();
  ctx.strokeStyle = '#9A5B25';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Grand wooden building body
  ctx.fillStyle = goalFlash > 0.1 ? '#FCA5A5' : '#7C3F1D';
  drawRoundedRect(ctx, x + 4, y - 22, 132, 82, 8);
  ctx.fill();

  // Arched golden doorway facing the incoming road
  ctx.fillStyle = '#431D0B';
  ctx.beginPath();
  ctx.arc(x + 26, y + 36, 16, Math.PI * 0.5, Math.PI * 1.5);
  ctx.lineTo(x + 42, y + 20);
  ctx.lineTo(x + 42, y + 52);
  ctx.closePath();
  ctx.fill();

  // Warm interior glow at threshold
  const glow = ctx.createRadialGradient(x + 28, y + 36, 2, x + 28, y + 36, 24);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 6, y + 12, 44, 48);

  // Ornate striped royal crimson & gold roof canopy
  const stripeCount = 6;
  const roofX = x - 2;
  const roofY = y - 28;
  const roofW = 142;
  const roofH = 38;
  for (let i = 0; i < stripeCount; i++) {
    const sw = roofW / stripeCount;
    ctx.fillStyle = i % 2 === 0 ? '#B91C1C' : '#F59E0B';
    ctx.beginPath();
    ctx.rect(roofX + i * sw, roofY, sw + 0.5, roofH);
    ctx.fill();
    // Scalloped edge
    ctx.beginPath();
    ctx.arc(roofX + i * sw + sw / 2, roofY + roofH, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2;
  ctx.strokeRect(roofX, roofY, roofW, roofH);

  // "MAIN SHOP" signboard
  ctx.fillStyle = '#FEF3C7';
  drawRoundedRect(ctx, x + 28, y - 38, 86, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#78350F';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MAIN SHOP', x + 71, y - 28);

  // Fluttering pennant flag on roof peak
  const wave = Math.sin(time * 4.5) * 4;
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 71, y - 38);
  ctx.lineTo(x + 71, y - 58);
  ctx.stroke();

  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(x + 71, y - 58);
  ctx.quadraticCurveTo(x + 88, y - 56 + wave, x + 102, y - 51 + wave * 0.7);
  ctx.lineTo(x + 71, y - 44);
  ctx.closePath();
  ctx.fill();

  // Stacked treasure pots & spice jars beside doorway
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(x + 64, y + 48, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14B8A6';
  ctx.beginPath();
  ctx.arc(x + 82, y + 50, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EC4899';
  ctx.beginPath();
  ctx.arc(x + 98, y + 48, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawShopEntity(ctx: CanvasRenderingContext2D, shop: PlacedShop, time: number) {
  const spec = SHOP_SPECS[shop.type];
  const lv = shop.level;
  const scale = lv === 1 ? 1.18 : lv === 2 ? 1.24 : 1.3;
  const idleSway = Math.sin(time * 2.6 + shop.col * 0.9 + shop.row * 0.5) * 1.4;
  const recoilPop = shop.recoil * 3.5;

  ctx.save();
  ctx.translate(shop.x, shop.y);
  ctx.scale(scale, scale);

  // 1. Soft angled drop shadow
  ctx.fillStyle = 'rgba(72, 38, 12, 0.27)';
  ctx.beginPath();
  ctx.ellipse(4, 22, 30, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Level 2 & 3 rich woven rug mat under stall
  if (lv >= 2) {
    ctx.fillStyle = lv === 3 ? '#9D174D' : '#B45309';
    drawRoundedRect(ctx, -31, 6, 62, 24, 4);
    ctx.fill();
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(-27, 9, 54, 18);
  }

  // 2. Stall wooden frame & counter
  // Back posts
  ctx.fillStyle = '#5C3116';
  ctx.fillRect(-26, -18, 6, 36);
  ctx.fillRect(20, -18, 6, 36);

  // Counter base
  ctx.fillStyle = '#8C4D23';
  drawRoundedRect(ctx, -28, 2, 56, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#4A240D';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Countertop surface
  ctx.fillStyle = lv === 3 ? '#FDE68A' : '#D99B58';
  drawRoundedRect(ctx, -30, -2, 60, 8, 3);
  ctx.fill();
  ctx.strokeStyle = '#6E3B16';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 3. Shop-specific counter items
  if (shop.type === 'chai') {
    // Copper/brass samovar teapot
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.arc(-12, -5, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Teapot spout & lid
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(-12, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(1, -11);
    ctx.stroke();

    // Gently rising steam wisp
    const steamY = -18 - ((time * 16 + shop.col * 7) % 10);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(1, steamY + 6);
    ctx.quadraticCurveTo(4, steamY + 2, 0, steamY - 2);
    ctx.stroke();

    // Row of 3 little chai cups on counter
    for (let i = 0; i < 3; i++) {
      const cx = 6 + i * 8;
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(cx - 2.5, -5, 5, 5);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(cx - 2.5, -6, 5, 1.5);
    }
  } else if (shop.type === 'mirchi') {
    // Two woven baskets overflowing with red chilies
    const drawChiliBasket = (bx: number) => {
      ctx.fillStyle = '#C28542';
      ctx.beginPath();
      ctx.ellipse(bx, -2, 10, 5, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#7C4A1D';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Pile of bright red chilies
      const chiliOffsets = [-5, -1, 3, -3, 1];
      chiliOffsets.forEach((ox, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#EF4444' : '#B91C1C';
        ctx.beginPath();
        ctx.ellipse(bx + ox, -5 - (idx % 2) * 2.5, 4.2, 2.1, (idx - 2) * 0.35, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    drawChiliBasket(-12);
    drawChiliBasket(12);
  } else if (shop.type === 'lohar') {
    // Glowing forge hearth on left
    const firePulse = 0.8 + Math.sin(time * 9 + shop.col) * 0.2 + recoilPop * 0.15;
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, -23, -12, 18, 12, 3);
    ctx.fill();
    ctx.fillStyle = `rgba(249, 115, 22, ${firePulse})`;
    ctx.beginPath();
    ctx.arc(-14, -5, 6 + recoilPop * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(-14, -5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Heavy iron anvil on right
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(2, -1);
    ctx.lineTo(22, -1);
    ctx.lineTo(19, -6);
    ctx.lineTo(25, -8);
    ctx.lineTo(25, -11);
    ctx.lineTo(1, -11);
    ctx.lineTo(1, -7);
    ctx.lineTo(6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Mithaas Shop: Brass trays piled with colorful Indian sweets
    const drawSweetTray = (tx: number, mainCol: string, dotCol: string) => {
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.ellipse(tx, -2, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pyramid of laddoos / barfi
      const pieces = [
        [-4, -4],
        [0, -4],
        [4, -4],
        [-2, -7.5],
        [2, -7.5],
        [0, -10.5],
      ];
      for (const [px, py] of pieces) {
        ctx.fillStyle = mainCol;
        ctx.beginPath();
        ctx.arc(tx + px, py, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dotCol;
        ctx.beginPath();
        ctx.arc(tx + px - 0.6, py - 0.6, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawSweetTray(-12, '#F59E0B', '#FEF3C7');
    drawSweetTray(12, '#F472B6', '#A7F3D0');
  }

  // 4. Big Striped Scalloped Awning (gently swaying + puffs slightly when firing)
  ctx.save();
  ctx.translate(0, -20 + idleSway * 0.5 - recoilPop * 0.6);
  const awningW = 64;
  const awningH = 19 + recoilPop * 0.4;
  const stripes = 5;
  const sw = awningW / stripes;
  const startX = -awningW / 2;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? spec.awningPrimary : spec.awningSecondary;
    ctx.beginPath();
    ctx.rect(startX + i * sw, -awningH / 2, sw + 0.5, awningH);
    ctx.fill();

    // Scalloped hanging fringe
    ctx.beginPath();
    ctx.arc(startX + i * sw + sw / 2, awningH / 2, sw / 2, 0, Math.PI);
    ctx.fill();
  }

  // Awning top ridge & gold border for upgrades
  ctx.strokeStyle = lv >= 2 ? '#FBBF24' : '#3F1D0B';
  ctx.lineWidth = lv >= 2 ? 2 : 1.4;
  ctx.strokeRect(startX, -awningH / 2, awningW, awningH);

  // Level 2 & 3 roof ornaments
  if (lv === 2) {
    drawStar(ctx, 0, -awningH / 2 - 6, 5, 5.5, 2.5, '#FBBF24');
  } else if (lv === 3) {
    // Ornate golden finial dome (kalash)
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -awningH / 2 - 4, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(0, -awningH / 2 - 16);
    ctx.lineTo(3.5, -awningH / 2 - 8);
    ctx.lineTo(-3.5, -awningH / 2 - 8);
    ctx.closePath();
    ctx.fill();
    drawStar(ctx, -18, -awningH / 2 - 5, 5, 4.5, 2, '#FDE047');
    drawStar(ctx, 18, -awningH / 2 - 5, 5, 4.5, 2, '#FDE047');
  }

  ctx.restore();

  // 5. Big readable signboard on front of counter
  ctx.fillStyle = '#FEF3C7';
  drawRoundedRect(ctx, -26, 4, 52, 16, 3.5);
  ctx.fill();
  ctx.strokeStyle = '#4A240D';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#3B1807';
  ctx.font = '900 9.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.signText, 0, 12.4);

  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  color: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function drawEnemyEntity(ctx: CanvasRenderingContext2D, enemy: Enemy, time: number) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  const isBoss = enemy.type === 'boss_robber';
  const scale = isBoss ? 2.65 : enemy.type === 'big_robber' ? 2.25 : 1.62;
  ctx.scale(scale, scale);

  const stride = Math.sin(enemy.walkPhase);
  const bob = Math.abs(Math.cos(enemy.walkPhase)) * (enemy.type === 'runner' ? 3 : 2);
  const flipX = enemy.facing < 0 ? -1 : 1;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(55, 28, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(
    enemy.type === 'cart_thief' ? 6 : 0,
    14,
    enemy.type === 'cart_thief' ? 25 : enemy.type === 'runner' ? 11 : 14,
    6.5,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Chili-slow visual ring around feet
  if (enemy.slowTimer > 0) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 15, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.scale(flipX, 1);

  if (enemy.type === 'cart_thief') {
    // Draw clearly visible wooden pushcart ahead (+x) of the thief
    const wheelAngle = enemy.distanceTraveled * 0.11;
    // Cart handles
    ctx.strokeStyle = '#5C3116';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-4, 2 - bob * 0.4);
    ctx.lineTo(10, 2 - bob * 0.4);
    ctx.stroke();

    // Cart wooden bed
    ctx.fillStyle = '#9A5B25';
    drawRoundedRect(ctx, 4, -10 - bob * 0.4, 26, 15, 2.5);
    ctx.fill();
    ctx.strokeStyle = '#4A240D';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Stolen loot sacks in cart
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(13, -11 - bob * 0.4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(23, -10 - bob * 0.4, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Big rotating spoked wheel
    ctx.save();
    ctx.translate(18, 8);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#431D0B';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E5B272';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.moveTo(0, -7);
    ctx.lineTo(0, 7);
    ctx.stroke();
    ctx.restore();

    // Thief pushing behind cart
    drawThiefBody(ctx, -9, -bob, stride, '#65A30D', '#3F6212', '#FEF08A', false, false, enemy.hitFlash > 0);
  } else if (enemy.type === 'runner') {
    // Thin and leaning sharply forward while sprinting!
    ctx.save();
    ctx.rotate(0.38);
    ctx.scale(0.76, 1.06);
    // Trailing headscarf ribbon in the wind
    const ribbonWave = Math.sin(time * 18 + enemy.walkPhase) * 3;
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -14 - bob);
    ctx.quadraticCurveTo(-14, -15 + ribbonWave, -22, -11 + ribbonWave * 1.2);
    ctx.stroke();

    drawThiefBody(ctx, 0, -bob, stride * 1.4, '#EA580C', '#0F766E', '#FDBA74', false, false, enemy.hitFlash > 0);
    ctx.restore();
  } else if (enemy.type === 'big_robber' || enemy.type === 'boss_robber') {
    // Big body, broad shoulders, turban, heavy club
    const bodyCol = isBoss ? '#991B1B' : '#581C87';
    const vestCol = isBoss ? '#F59E0B' : '#312E81';
    const turbanCol = isBoss ? '#FBBF24' : '#DC2626';

    // Legs
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-5 + stride * 4, 9 - bob * 0.3, 4.5, 0, Math.PI * 2);
    ctx.arc(5 - stride * 4, 9 - bob * 0.3, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Broad torso
    ctx.fillStyle = enemy.hitFlash > 0 ? '#FFFFFF' : bodyCol;
    drawRoundedRect(ctx, -13, -11 - bob, 26, 21, 8);
    ctx.fill();
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Gold/indigo vest sash
    ctx.fillStyle = vestCol;
    ctx.fillRect(-7, -9 - bob, 14, 15);

    // Heavy club swinging in front arm
    ctx.save();
    ctx.translate(10, -2 - bob);
    ctx.rotate(stride * 0.35);
    ctx.fillStyle = isBoss ? '#D97706' : '#78350F';
    drawRoundedRect(ctx, -2, -12, 6, 14, 2);
    ctx.fill();
    ctx.restore();

    // Head
    ctx.fillStyle = enemy.hitFlash > 0 ? '#FFFFFF' : '#C68642';
    ctx.beginPath();
    ctx.arc(0, -16 - bob, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Big moustache
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.ellipse(2, -14 - bob, 5, 2, 0, 0, Math.PI);
    ctx.fill();

    // Tall ornate turban
    ctx.fillStyle = turbanCol;
    ctx.beginPath();
    ctx.ellipse(0, -22 - bob, 10, 6.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (isBoss) {
      // Boss jewel on turban
      ctx.fillStyle = '#EC4899';
      ctx.beginPath();
      ctx.arc(3, -24 - bob, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Pickpocket
    drawThiefBody(ctx, 0, -bob, stride, '#3730A3', '#92400E', '#DC2626', true, false, enemy.hitFlash > 0);
  }

  ctx.restore();
  ctx.restore();
}

function drawThiefBody(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  stride: number,
  tunicColor: string,
  vestColor: string,
  scarfColor: string,
  hasMask: boolean,
  _unused: boolean,
  hitFlash: boolean
) {
  // Feet
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.arc(ox - 3 + stride * 5, oy + 10, 3.2, 0, Math.PI * 2);
  ctx.arc(ox + 3 - stride * 5, oy + 10, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.fillStyle = hitFlash ? '#FFFFFF' : tunicColor;
  drawRoundedRect(ctx, ox - 8, oy - 7, 16, 16, 6);
  ctx.fill();
  ctx.strokeStyle = '#1E1B4B';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Vest / sash
  ctx.fillStyle = vestColor;
  ctx.fillRect(ox - 4, oy - 5, 8, 12);

  // Head
  ctx.fillStyle = hitFlash ? '#FFFFFF' : '#D29456';
  ctx.beginPath();
  ctx.arc(ox, oy - 12, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // Bandit mask or eyes
  if (hasMask) {
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(ox - 4, oy - 14, 10, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ox + 1, oy - 13, 2, 2);
  } else {
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(ox + 3, oy - 13, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Headscarf / cap
  ctx.fillStyle = scarfColor;
  ctx.beginPath();
  ctx.arc(ox, oy - 15, 7, Math.PI, 0);
  ctx.fill();
}

function drawEnemyHealthBar(ctx: CanvasRenderingContext2D, enemy: Enemy) {
  const isBoss = enemy.type === 'boss_robber';
  const isBig = enemy.type === 'big_robber';
  const w = isBoss ? 68 : isBig ? 52 : 38;
  const h = isBoss ? 8 : 6;
  const x = enemy.x - w / 2;
  const y = enemy.y - (isBoss ? 86 : isBig ? 70 : 48);

  const ratio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));

  ctx.save();
  ctx.fillStyle = 'rgba(24, 14, 8, 0.8)';
  drawRoundedRect(ctx, x - 1, y - 1, w + 2, h + 2, 2.5);
  ctx.fill();

  ctx.fillStyle = ratio > 0.55 ? '#22C55E' : ratio > 0.25 ? '#F59E0B' : '#EF4444';
  if (ratio > 0) {
    drawRoundedRect(ctx, x, y, Math.max(2, w * ratio), h, 2);
    ctx.fill();
  }

  if (isBoss) {
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, x - 1, y - 1, w + 2, h + 2, 2.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile) {
  ctx.save();
  const arcOffset = Math.sin(p.progress * Math.PI) * p.arcHeight;
  const drawX = p.x;
  const drawY = p.y - arcOffset;

  // Ground shadow beneath arcing projectile
  if (p.arcHeight > 4) {
    ctx.fillStyle = 'rgba(55, 28, 8, 0.22)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(drawX, drawY);

  // Every shop's bullet is EXACTLY the same circle size
  const BULLET_RADIUS = 7;

  let fillColor = '#C86416';
  let strokeColor = '#431D0B';
  let highlightColor = '#FDBA74';

  if (p.shopType === 'chai') {
    // Hot tea: brown-orange ball
    fillColor = '#C86416';
    strokeColor = '#5C2909';
    highlightColor = '#FDBA74';
  } else if (p.shopType === 'mirchi') {
    // Red chili ball
    fillColor = '#DC2626';
    strokeColor = '#7F1D1D';
    highlightColor = '#FCA5A5';
  } else if (p.shopType === 'lohar') {
    // Dark iron ball
    fillColor = '#27272A';
    strokeColor = '#09090B';
    highlightColor = '#71717A';
  } else {
    // Mithaas gulab jamun: dark brown ball
    fillColor = '#4E2511';
    strokeColor = '#261107';
    highlightColor = '#9A5B32';
  }

  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.arc(0, 0, BULLET_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Subtle sheen highlight inside the same circle
  ctx.fillStyle = highlightColor;
  ctx.beginPath();
  ctx.arc(-2.2, -2.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBazaarBuntingAndLanterns(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  const flagColors = ['#EF4444', '#14B8A6', '#F59E0B', '#EC4899', '#8B5CF6', '#22C55E'];
  const swags = 4;
  const swagWidth = WORLD_WIDTH / swags;

  for (let s = 0; s < swags; s++) {
    const x0 = s * swagWidth;
    const x1 = (s + 1) * swagWidth;
    const midX = (x0 + x1) / 2;
    const sway = Math.sin(time * 2.1 + s * 1.4) * 3;
    const sagY = 34 + sway;

    // String line
    ctx.strokeStyle = '#4A2511';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x0, 10);
    ctx.quadraticCurveTo(midX, sagY, x1, 10);
    ctx.stroke();

    // Small triangular flags along curve
    const flagsPerSwag = 9;
    for (let f = 1; f < flagsPerSwag; f++) {
      const t = f / flagsPerSwag;
      const omt = 1 - t;
      const fx = omt * omt * x0 + 2 * omt * t * midX + t * t * x1;
      const fy = omt * omt * 10 + 2 * omt * t * sagY + t * t * 10;
      const flutter = Math.sin(time * 4 + s * 2 + f * 0.7) * 2.2;

      ctx.fillStyle = flagColors[(s * 3 + f) % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy);
      ctx.lineTo(fx + 7, fy);
      ctx.lineTo(fx + flutter, fy + 15);
      ctx.closePath();
      ctx.fill();
    }

    // Hanging brass lantern at each swag junction
    if (s > 0) {
      const lx = x0;
      const lSway = Math.sin(time * 2.3 + s) * 0.08;
      ctx.save();
      ctx.translate(lx, 10);
      ctx.rotate(lSway);

      // Chain
      ctx.strokeStyle = '#3F1D0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.stroke();

      // Soft warm glow halo
      const lanternGlow = ctx.createRadialGradient(0, 29, 2, 0, 29, 24);
      lanternGlow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      lanternGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = lanternGlow;
      ctx.beginPath();
      ctx.arc(0, 29, 24, 0, Math.PI * 2);
      ctx.fill();

      // Brass lantern body
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.moveTo(-6, 18);
      ctx.lineTo(6, 18);
      ctx.lineTo(9, 27);
      ctx.lineTo(5, 39);
      ctx.lineTo(-5, 39);
      ctx.lineTo(-9, 27);
      ctx.closePath();
      ctx.fill();

      // Glowing glass core
      ctx.fillStyle = '#FEF08A';
      drawRoundedRect(ctx, -4, 22, 8, 12, 2);
      ctx.fill();

      ctx.restore();
    }
  }
  ctx.restore();
}
