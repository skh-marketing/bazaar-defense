import { soundEngine } from './audio';
import {
  createTileGrid,
  GOAL_TILE,
  INITIAL_COINS,
  INITIAL_LIVES,
  SHOP_SPECS,
  TILE_SIZE,
  WAYPOINTS,
} from './levels';
import { buildStaticBazaarBackground, renderGameFrame } from './renderer';
import {
  Enemy,
  EnemyType,
  FloatingText,
  GameStatus,
  HudSnapshot,
  Particle,
  PlacedShop,
  Projectile,
  RedXMarker,
  ShopType,
  TileType,
} from './types';
import { TOTAL_WAVES, WAVES } from './waves';

interface PendingSpawn {
  type: EnemyType;
  hp: number;
  speed: number;
  reward: number;
  delay: number;
}

export class BazaarGameEngine {
  public grid: TileType[][];
  private staticBg: HTMLCanvasElement;

  public coins = INITIAL_COINS;
  public lives = INITIAL_LIVES;
  public currentWave = 0; // 0 = before Wave 1 starts; 1..15 = active or last completed wave
  public status: GameStatus = 'ready';
  public speedMultiplier: 1 | 2 = 1;
  public waveActive = false;
  public nextWaveCountdown: number | null = null;
  public isInitialCountdown = false;

  public shops: PlacedShop[] = [];
  public enemies: Enemy[] = [];
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public redXMarkers: RedXMarker[] = [];

  public selectedShopToBuild: ShopType | null = null;
  public selectedPlacedShopId: string | null = null;
  public inspectedShopId: string | null = null;
  public hasFiredManually = false;
  public thievesStopped = 0;
  public coinsEarned = 0;
  public hoverTile: { col: number; row: number } | null = null;

  private spawnQueue: PendingSpawn[] = [];
  private spawnTimer = 0;
  private animTime = 0;
  private goalFlash = 0;
  private nextId = 1;
  private statusBeforePause: 'ready' | 'playing' = 'playing';

  private onHudChange: (snapshot: HudSnapshot) => void;
  private lastHudSignature = '';

  constructor(onHudChange: (snapshot: HudSnapshot) => void) {
    this.onHudChange = onHudChange;
    this.grid = createTileGrid();
    this.staticBg = buildStaticBazaarBackground(this.grid);
    this.emitHud(true);
  }

  public reset() {
    this.coins = INITIAL_COINS;
    this.lives = INITIAL_LIVES;
    this.currentWave = 0;
    this.status = 'ready';
    this.speedMultiplier = 1;
    this.waveActive = false;
    this.nextWaveCountdown = null;
    this.isInitialCountdown = false;
    this.shops = [];
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.redXMarkers = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.goalFlash = 0;
    this.selectedShopToBuild = null;
    this.selectedPlacedShopId = null;
    this.inspectedShopId = null;
    this.hasFiredManually = false;
    this.thievesStopped = 0;
    this.coinsEarned = 0;
    this.hoverTile = null;
    this.statusBeforePause = 'playing';
    this.emitHud(true);
  }

  public getHudSnapshot(): HudSnapshot {
    return {
      coins: this.coins,
      lives: this.lives,
      wave: this.currentWave,
      totalWaves: TOTAL_WAVES,
      enemiesRemaining: this.spawnQueue.length + this.enemies.length,
      waveActive: this.waveActive,
      nextWaveCountdown: this.nextWaveCountdown,
      isInitialCountdown: this.isInitialCountdown,
      status: this.status,
      speedMultiplier: this.speedMultiplier,
      selectedShopToBuild: this.selectedShopToBuild,
      selectedPlacedShopId: this.selectedPlacedShopId,
      inspectedShopId: this.inspectedShopId,
      hasFiredManually: this.hasFiredManually,
      thievesStopped: this.thievesStopped,
      coinsEarned: this.coinsEarned,
      shopCount: this.shops.length,
      hasUpgradableShop: this.shops.some((s) => s.level < 3),
    };
  }

  private emitHud(force = false) {
    const snap = this.getHudSnapshot();
    const countdownDisplay = snap.nextWaveCountdown !== null ? Math.ceil(snap.nextWaveCountdown) : -1;
    const sig = `${snap.coins}|${snap.lives}|${snap.wave}|${snap.enemiesRemaining}|${snap.waveActive}|${countdownDisplay}|${snap.isInitialCountdown}|${snap.status}|${snap.speedMultiplier}|${snap.selectedShopToBuild}|${snap.selectedPlacedShopId}|${snap.inspectedShopId}|${snap.hasFiredManually}|${snap.thievesStopped}|${snap.coinsEarned}|${snap.shopCount}|${snap.hasUpgradableShop}`;
    if (force || sig !== this.lastHudSignature) {
      this.lastHudSignature = sig;
      this.onHudChange(snap);
    }
  }

  public setHoverTile(tile: { col: number; row: number } | null) {
    this.hoverTile = tile;
  }

  public selectShopToBuild(type: ShopType | null) {
    soundEngine.unlock();
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return;
    if (type && this.coins < SHOP_SPECS[type].cost) return;
    this.selectedShopToBuild = this.selectedShopToBuild === type ? null : type;
    if (this.selectedShopToBuild) {
      this.selectedPlacedShopId = null;
      this.inspectedShopId = null;
    }
    this.emitHud();
  }

  public selectPlacedShop(id: string | null) {
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return;
    this.selectedPlacedShopId = id;
    this.inspectedShopId = id;
    if (id) {
      this.selectedShopToBuild = null;
    }
    this.emitHud();
  }

  public closeShopInspector() {
    this.inspectedShopId = null;
    this.emitHud();
  }

  public fireBestAtNearestEnemy() {
    soundEngine.unlock();
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return;
    if (this.enemies.length === 0 || this.shops.length === 0) return;

    // Pick enemy furthest along the path that at least one ready shop can reach
    let targetEnemy: Enemy | null = null;
    let bestProgress = -1;

    for (const enemy of this.enemies) {
      const canHit = this.shops.some((shop) => {
        if (shop.cooldown > 0) return false;
        const range = SHOP_SPECS[shop.type].levels[shop.level - 1].range;
        return Math.hypot(enemy.x - shop.x, enemy.y - shop.y) <= range;
      });
      if (canHit && enemy.distanceTraveled > bestProgress) {
        bestProgress = enemy.distanceTraveled;
        targetEnemy = enemy;
      }
    }

    if (targetEnemy) {
      this.fireOneTapAt(targetEnemy.x, targetEnemy.y);
    }
  }

  public pauseGame(onlyIfPlaying = false) {
    if (this.status === 'won' || this.status === 'lost' || this.status === 'paused') return;
    if (onlyIfPlaying && this.status !== 'playing') return;
    this.statusBeforePause = this.status === 'ready' ? 'ready' : 'playing';
    this.status = 'paused';
    this.emitHud();
  }

  public resumeGame() {
    soundEngine.unlock();
    if (this.status !== 'paused') return;
    this.status = this.statusBeforePause;
    this.emitHud();
  }

  public togglePause() {
    soundEngine.unlock();
    if (this.status === 'paused') {
      this.resumeGame();
    } else if (this.status === 'playing' || this.status === 'ready') {
      this.pauseGame(false);
    }
  }

  public toggleSpeed() {
    soundEngine.unlock();
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.emitHud();
  }

  public startNextWave() {
    soundEngine.unlock();
    if (this.waveActive) return;
    if (this.status === 'won' || this.status === 'lost') return;
    if (this.currentWave >= TOTAL_WAVES) return;

    this.status = 'playing';
    this.currentWave += 1;
    const waveDef = WAVES[this.currentWave - 1];

    this.spawnQueue = [];
    for (const group of waveDef.groups) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          type: group.type,
          hp: group.hp,
          speed: group.speed,
          reward: group.reward,
          delay: i === 0 ? group.delayBefore ?? 0 : group.interval,
        });
      }
    }

    this.spawnTimer = 0.1;
    this.waveActive = true;
    this.nextWaveCountdown = null;
    this.isInitialCountdown = false;
    soundEngine.playWaveStart();
    this.emitHud();
  }

  public callWaveEarly() {
    soundEngine.unlock();
    if (this.waveActive || this.nextWaveCountdown === null || this.isInitialCountdown) return;
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return;
    if (this.currentWave < 1 || this.currentWave >= TOTAL_WAVES) return;

    const secondsSaved = Math.max(1, Math.ceil(this.nextWaveCountdown));
    const bonus = secondsSaved * 2;
    this.coins += bonus;
    this.coinsEarned += bonus;
    this.addFloatingText(640, 120, `Early Wave +${bonus}`, '#FDE047');
    this.startNextWave();
  }

  public canPlaceAt(col: number, row: number): boolean {
    if (row < 0 || row >= this.grid.length || col < 0 || col >= this.grid[0].length) return false;
    if (this.grid[row][col] !== 'ground') return false;
    return !this.shops.some((s) => s.col === col && s.row === row);
  }

  public handleWorldClick(worldX: number, worldY: number): boolean {
    soundEngine.unlock();
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return false;

    const col = Math.floor(worldX / TILE_SIZE);
    const row = Math.floor(worldY / TILE_SIZE);
    const existing = this.shops.find((s) => s.col === col && s.row === row);

    if (this.selectedShopToBuild) {
      const spec = SHOP_SPECS[this.selectedShopToBuild];
      if (this.canPlaceAt(col, row) && this.coins >= spec.cost) {
        this.coins -= spec.cost;
        const shop: PlacedShop = {
          id: `shop_${this.nextId++}`,
          type: this.selectedShopToBuild,
          col,
          row,
          x: col * TILE_SIZE + TILE_SIZE / 2,
          y: row * TILE_SIZE + TILE_SIZE / 2,
          level: 1,
          totalSpent: spec.cost,
          cooldown: 0,
          recoil: 0,
          aimAngle: 0,
          kills: 0,
        };
        this.shops.push(shop);
        this.spawnBurst(shop.x, shop.y, '#FDE68A', 10, 'circle');
        soundEngine.playBuildOrUpgrade(false);
        this.selectedShopToBuild = null;
        this.selectedPlacedShopId = null;
        this.inspectedShopId = null;
        if (this.status === 'ready') {
          this.status = 'playing';
        }
        // Start 3-second countdown when the very first shop is placed
        if (this.currentWave === 0 && !this.waveActive && this.nextWaveCountdown === null) {
          this.nextWaveCountdown = 3;
          this.isInitialCountdown = true;
        }
        this.emitHud();
        return true;
      }
      if (existing) {
        this.selectedShopToBuild = null;
        this.inspectedShopId = existing.id;
        this.emitHud();
      }
      return false;
    }

    // Tapped on a placed shop -> open/toggle Upgrade & Sell box (separate from firing)
    if (existing) {
      this.inspectedShopId = this.inspectedShopId === existing.id ? null : existing.id;
      this.emitHud();
      return true;
    }

    // Close Upgrade & Sell box if open and fire in one tap!
    if (this.inspectedShopId) {
      this.inspectedShopId = null;
    }

    this.fireOneTapAt(worldX, worldY);
    this.emitHud();
    return true;
  }

  private fireOneTapAt(tapX: number, tapY: number) {
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return;

    // 1. Aim assist: snap onto an enemy if tapped within a forgiving radius
    let assistedEnemy: Enemy | null = null;
    let bestEnemyDist = Infinity;
    for (const enemy of this.enemies) {
      const assistRadius = enemy.radius + 36;
      const d = Math.hypot(enemy.x - tapX, enemy.y - tapY);
      if (d <= assistRadius && d < bestEnemyDist) {
        bestEnemyDist = d;
        assistedEnemy = enemy;
      }
    }

    const aimX = assistedEnemy ? assistedEnemy.x : tapX;
    const aimY = assistedEnemy ? assistedEnemy.y : tapY;

    // 2. Find all placed shops that have this point inside their range
    const inRange: Array<{ shop: PlacedShop; dist: number; reloadTime: number }> = [];
    for (const shop of this.shops) {
      const stats = SHOP_SPECS[shop.type].levels[shop.level - 1];
      const dist = assistedEnemy
        ? Math.min(Math.hypot(aimX - shop.x, aimY - shop.y), Math.hypot(tapX - shop.x, tapY - shop.y))
        : Math.hypot(tapX - shop.x, tapY - shop.y);
      if (dist <= stats.range) {
        inRange.push({ shop, dist, reloadTime: stats.fireInterval });
      }
    }

    // 3. No shop in range -> red X + "No shop in range"
    if (inRange.length === 0) {
      this.redXMarkers.push({
        x: tapX,
        y: tapY,
        life: 0.55,
        maxLife: 0.55,
      });
      this.addFloatingText(tapX, tapY - 20, 'No shop in range', '#FCA5A5');
      return;
    }

    // 4. Filter to shops that have finished reloading; if none ready, reload bars show why
    const ready = inRange.filter((entry) => entry.shop.cooldown <= 0);
    if (ready.length === 0) {
      return;
    }

    // 5. Shortest reload fires first; tie-break by nearest placed shop
    ready.sort((a, b) => {
      if (a.reloadTime !== b.reloadTime) return a.reloadTime - b.reloadTime;
      return a.dist - b.dist;
    });

    const chosen = ready[0].shop;
    const stats = SHOP_SPECS[chosen.type].levels[chosen.level - 1];

    chosen.cooldown = stats.fireInterval;
    chosen.recoil = 1;
    chosen.aimAngle = Math.atan2(aimY - chosen.y, aimX - chosen.x);
    this.hasFiredManually = true;

    const speed = chosen.type === 'chai' || chosen.type === 'lohar' ? 580 : 500;

    this.projectiles.push({
      id: `proj_${this.nextId++}`,
      shopType: chosen.type,
      x: chosen.x,
      y: chosen.y - 12,
      startX: chosen.x,
      startY: chosen.y - 12,
      targetId: assistedEnemy ? assistedEnemy.id : '',
      targetX: aimX,
      targetY: aimY,
      speed,
      damage: stats.damage,
      splashRadius: stats.splashRadius,
      slowFactor: stats.slowFactor,
      slowDuration: stats.slowDuration,
      progress: 0,
      arcHeight: chosen.type === 'mithaas' ? 28 : chosen.type === 'mirchi' ? 20 : 8,
      rotation: 0,
    });
    soundEngine.playShoot(chosen.type);
  }

  public upgradeSelectedShop(): boolean {
    soundEngine.unlock();
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return false;
    const id = this.inspectedShopId || this.selectedPlacedShopId;
    if (!id) return false;
    const shop = this.shops.find((s) => s.id === id);
    if (!shop || shop.level >= 3) return false;

    const spec = SHOP_SPECS[shop.type];
    const cost = spec.upgradeCosts[shop.level - 1];
    if (this.coins < cost) return false;

    this.coins -= cost;
    shop.totalSpent += cost;
    shop.level = (shop.level + 1) as 2 | 3;
    this.spawnBurst(shop.x, shop.y - 8, '#FBBF24', 14, 'circle');
    this.addFloatingText(shop.x, shop.y - 34, `Level ${shop.level}!`, '#FDE047');
    soundEngine.playBuildOrUpgrade(true);
    this.emitHud();
    return true;
  }

  public sellSelectedShop(): boolean {
    soundEngine.unlock();
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') return false;
    const id = this.inspectedShopId || this.selectedPlacedShopId;
    if (!id) return false;
    const idx = this.shops.findIndex((s) => s.id === id);
    if (idx === -1) return false;

    const shop = this.shops[idx];
    const refund = Math.floor(shop.totalSpent / 2);
    this.coins += refund;
    this.shops.splice(idx, 1);
    this.selectedPlacedShopId = null;
    this.inspectedShopId = null;
    this.spawnBurst(shop.x, shop.y, '#FDE68A', 10, 'circle');
    this.addFloatingText(shop.x, shop.y - 24, `+${refund}`, '#FBBF24');
    soundEngine.playSell();
    this.emitHud();
    return true;
  }

  public update(rawDt: number) {
    if (this.status === 'paused' || this.status === 'won' || this.status === 'lost') {
      return;
    }

    const clampedRaw = Math.min(rawDt, 0.05);
    this.animTime += clampedRaw;

    if (this.goalFlash > 0) {
      this.goalFlash = Math.max(0, this.goalFlash - clampedRaw * 3);
    }

    const dt = clampedRaw * this.speedMultiplier;

    // 0. Automatic wave countdown (affected by pause & 2x speed)
    if (!this.waveActive && this.nextWaveCountdown !== null) {
      this.nextWaveCountdown -= dt;
      if (this.nextWaveCountdown <= 0) {
        this.nextWaveCountdown = null;
        this.isInitialCountdown = false;
        this.startNextWave();
      }
    }

    // 1. Spawn enemies from queue
    if (this.waveActive && this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      while (this.spawnQueue.length > 0 && this.spawnTimer <= 0) {
        const next = this.spawnQueue.shift()!;
        this.spawnEnemy(next);
        if (this.spawnQueue.length > 0) {
          this.spawnTimer += this.spawnQueue[0].delay;
        }
      }
    }

    // 2. Move enemies along waypoints
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
      if (e.slowTimer > 0) {
        e.slowTimer -= dt;
        if (e.slowTimer <= 0) {
          e.slowFactor = 1;
        }
      }

      const currentSpeed = e.baseSpeed * e.slowFactor;
      const targetWp = WAYPOINTS[e.waypointIndex];
      if (!targetWp) continue;

      const dx = targetWp.x - e.x;
      const dy = targetWp.y - e.y;
      const dist = Math.hypot(dx, dy);
      const step = currentSpeed * dt;

      if (Math.abs(dx) > 1) {
        e.facing = dx >= 0 ? 1 : -1;
      }

      e.walkPhase += (currentSpeed / 14) * dt;

      if (dist <= step) {
        e.x = targetWp.x;
        e.y = targetWp.y;
        e.distanceTraveled += dist;
        e.waypointIndex += 1;

        if (e.waypointIndex >= WAYPOINTS.length) {
          // Reached Main Shop!
          this.lives = Math.max(0, this.lives - e.livesDamage);
          this.goalFlash = 1;
          this.addFloatingText(
            GOAL_TILE.col * TILE_SIZE + 71,
            GOAL_TILE.row * TILE_SIZE - 62,
            `-${e.livesDamage}`,
            '#FF3B30',
            24,
            1.25
          );
          this.enemies.splice(i, 1);
          soundEngine.playLifeLost();

          if (this.lives <= 0) {
            this.status = 'lost';
            this.waveActive = false;
            this.spawnQueue = [];
            soundEngine.playLose();
            this.emitHud();
            return;
          }
        }
      } else {
        e.x += (dx / dist) * step;
        e.y += (dy / dist) * step;
        e.distanceTraveled += step;
      }
    }

    // 3. Shop reload & recoil update ONLY (no auto fire!)
    for (const shop of this.shops) {
      if (shop.recoil > 0) {
        shop.recoil = Math.max(0, shop.recoil - dt * 5);
      }
      if (shop.cooldown > 0) {
        shop.cooldown = Math.max(0, shop.cooldown - dt);
      }
    }

    // 4. Projectile movement (tracks aim-assisted enemy if locked, else flies to exact tap)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.targetId) {
        const tracked = this.enemies.find((e) => e.id === p.targetId);
        if (tracked) {
          p.targetX = tracked.x;
          p.targetY = tracked.y;
        }
      }
      const totalDist = Math.max(12, Math.hypot(p.targetX - p.startX, p.targetY - p.startY));
      p.progress += (p.speed * dt) / totalDist;
      p.rotation += dt * 10;

      if (p.progress >= 1) {
        p.x = p.targetX;
        p.y = p.targetY;
        this.resolveProjectileImpact(p);
        this.projectiles.splice(i, 1);
      } else {
        p.x = p.startX + (p.targetX - p.startX) * p.progress;
        p.y = p.startY + (p.targetY - p.startY) * p.progress;

        // Hot tea steam trail for Chai Stall shots
        if (p.shopType === 'chai' && Math.random() < 0.7 && this.particles.length < 160) {
          const arcOffset = Math.sin(p.progress * Math.PI) * p.arcHeight;
          this.particles.push({
            x: p.x + (Math.random() - 0.5) * 4,
            y: p.y - arcOffset + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 14,
            vy: -22 - Math.random() * 14,
            life: 0.28,
            maxLife: 0.28,
            size: 2.5 + Math.random() * 2,
            color: 'rgba(255, 250, 240, 0.9)',
            alpha: 0.75,
            kind: 'smoke',
          });
        }
      }
    }

    // 5. Update particles, floating texts, and red X markers
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      } else {
        ft.y += ft.vy * dt;
      }
    }

    for (let i = this.redXMarkers.length - 1; i >= 0; i--) {
      const rx = this.redXMarkers[i];
      rx.life -= clampedRaw;
      if (rx.life <= 0) {
        this.redXMarkers.splice(i, 1);
      }
    }

    // 6. Check wave completion & win condition
    if (this.waveActive && this.spawnQueue.length === 0 && this.enemies.length === 0) {
      this.waveActive = false;
      const waveDef = WAVES[this.currentWave - 1];
      if (waveDef) {
        this.coins += waveDef.clearBonus;
        this.coinsEarned += waveDef.clearBonus;
        this.addFloatingText(640, 140, `Wave ${this.currentWave} Cleared! +${waveDef.clearBonus}`, '#FDE047');
      }

      if (this.currentWave >= TOTAL_WAVES && this.lives > 0) {
        this.status = 'won';
        this.nextWaveCountdown = null;
        soundEngine.playWin();
      } else if (this.currentWave < TOTAL_WAVES) {
        this.nextWaveCountdown = 5;
        this.isInitialCountdown = false;
      }
    }

    this.emitHud();
  }

  private spawnEnemy(spec: PendingSpawn) {
    const start = WAYPOINTS[0];
    const livesDamage =
      spec.type === 'big_robber' || spec.type === 'boss_robber'
        ? 5
        : spec.type === 'cart_thief'
          ? 2
          : 1;
    this.enemies.push({
      id: `en_${this.nextId++}`,
      type: spec.type,
      x: start.x,
      y: start.y,
      hp: spec.hp,
      maxHp: spec.hp,
      baseSpeed: spec.speed,
      reward: spec.reward,
      livesDamage,
      waypointIndex: 1,
      distanceTraveled: 0,
      slowTimer: 0,
      slowFactor: 1,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      facing: 1,
      angle: 0,
      radius: spec.type === 'boss_robber' ? 32 : spec.type === 'big_robber' ? 26 : 19,
    });
  }

  private resolveProjectileImpact(p: Projectile) {
    if (p.splashRadius) {
      // Splash / Area impact (Mirchi & Mithaas)
      soundEngine.playHit(p.shopType);
      const ringColor = p.shopType === 'mirchi' ? '#EF4444' : '#78350F';
      this.addRingParticle(p.x, p.y, ringColor, p.splashRadius);

      if (p.shopType === 'mirchi') {
        this.spawnBurst(p.x, p.y, '#EF4444', 10, 'smoke');
        this.spawnBurst(p.x, p.y, '#FCA5A5', 6, 'circle');
      } else {
        this.spawnBurst(p.x, p.y, '#5C2D16', 9, 'circle');
        this.spawnBurst(p.x, p.y, '#F59E0B', 6, 'circle');
      }

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];
        const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
        if (dist <= p.splashRadius + enemy.radius) {
          if (p.slowFactor && p.slowDuration) {
            enemy.slowFactor = Math.min(enemy.slowFactor, p.slowFactor);
            enemy.slowTimer = Math.max(enemy.slowTimer, p.slowDuration);
          }
          this.damageEnemy(enemy, i, p.damage);
        }
      }
    } else {
      // Single target at landing spot (Chai & Lohar) with small splash visual
      const splashColor = p.shopType === 'chai' ? '#D97706' : '#52525B';
      this.addRingParticle(p.x, p.y, splashColor, 26);

      if (p.shopType === 'chai') {
        this.spawnBurst(p.x, p.y, '#C86416', 7, 'circle');
        this.spawnBurst(p.x, p.y, 'rgba(255, 248, 235, 0.9)', 4, 'smoke');
      } else {
        this.spawnBurst(p.x, p.y, '#3F3F46', 6, 'spark');
        this.spawnBurst(p.x, p.y, '#F97316', 5, 'spark');
      }

      let target: Enemy | null = p.targetId
        ? this.enemies.find((e) => e.id === p.targetId) ?? null
        : null;
      let targetIdx = target ? this.enemies.indexOf(target) : -1;

      if (targetIdx === -1) {
        let bestD = 36;
        this.enemies.forEach((e, idx) => {
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d <= e.radius + 22 && d < bestD) {
            bestD = d;
            target = e;
            targetIdx = idx;
          }
        });
      }

      if (target && targetIdx !== -1) {
        if (p.shopType === 'chai' && p.slowFactor && p.slowDuration) {
          target.slowFactor = Math.min(target.slowFactor, p.slowFactor);
          target.slowTimer = Math.max(target.slowTimer, p.slowDuration);
        }
        this.damageEnemy(target, targetIdx, p.damage);
      }
    }
  }

  private damageEnemy(enemy: Enemy, index: number, dmg: number) {
    enemy.hp -= dmg;
    enemy.hitFlash = 1;
    if (enemy.hp <= 0) {
      this.coins += enemy.reward;
      this.coinsEarned += enemy.reward;
      this.thievesStopped += 1;
      this.addFloatingText(enemy.x, enemy.y - 24, `+${enemy.reward}`, '#FDE047', 16, 0.95);
      this.spawnBurst(enemy.x, enemy.y, '#FBBF24', 8, 'circle');
      this.enemies.splice(index, 1);
      soundEngine.playEnemyDefeated();
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: 'circle' | 'spark' | 'smoke'
  ) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 160) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = kind === 'smoke' ? 24 + Math.random() * 48 : 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: kind === 'smoke' ? 0.45 : 0.32,
        maxLife: kind === 'smoke' ? 0.45 : 0.32,
        size: kind === 'smoke' ? 6 + Math.random() * 5 : 2.5 + Math.random() * 2.5,
        color,
        alpha: kind === 'smoke' ? 0.55 : 0.9,
        kind,
      });
    }
  }

  private addRingParticle(x: number, y: number, color: string, maxRadius: number) {
    if (this.particles.length >= 160) this.particles.shift();
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.28,
      maxLife: 0.28,
      size: 1,
      color,
      alpha: 0.75,
      kind: 'ring',
      ringMaxRadius: maxRadius,
    });
  }

  private addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize = 15,
    life = 0.85
  ) {
    if (this.floatingTexts.length >= 30) this.floatingTexts.shift();
    this.floatingTexts.push({
      x,
      y,
      vy: -30,
      text,
      color,
      life,
      maxLife: life,
      fontSize,
    });
  }

  public render(ctx: CanvasRenderingContext2D) {
    renderGameFrame({
      ctx,
      staticBg: this.staticBg,
      grid: this.grid,
      shops: this.shops,
      enemies: this.enemies,
      projectiles: this.projectiles,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      redXMarkers: this.redXMarkers,
      time: this.animTime,
      selectedShopToBuild: this.selectedShopToBuild,
      hoverTile: this.hoverTile,
      selectedPlacedShopId: this.inspectedShopId,
      goalFlash: this.goalFlash,
    });
  }
}
