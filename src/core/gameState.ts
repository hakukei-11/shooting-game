export type GameState = "TITLE" | "PLAYING" | "GAME_OVER";
export interface Rect { x: number; y: number; w: number; h: number }
const hit = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inner = (r: Rect): Rect => ({ x: r.x + r.w * .1, y: r.y + r.h * .1, w: r.w * .8, h: r.h * .8 });
export class GameSession {
  state: GameState = "TITLE";
  score = 0; lives = 3; player: Rect = { x: 76, y: 237, w: 48, h: 32 };
  bullets: Rect[] = []; enemies: Rect[] = []; invincible = 0;
  private shotTime = 0; private enemyTime = 0;
  start(): void {
    if (this.state !== "TITLE") return;
    this.score = 0; this.lives = 3; this.player.x = 76; this.player.y = 237;
    this.bullets = []; this.enemies = []; this.invincible = 0; this.shotTime = 0; this.enemyTime = 0; this.state = "PLAYING";
  }
  title(): void { if (this.state === "GAME_OVER") this.state = "TITLE"; }
  move(dx: number, dy: number): void {
    this.player.x = Math.max(0, Math.min(800 - this.player.w, this.player.x + dx));
    this.player.y = Math.max(56, Math.min(450 - this.player.h, this.player.y + dy));
  }
  update(dt: number, dx: number, dy: number): void {
    if (this.state !== "PLAYING") return;
    this.move(dx * 250 * dt, dy * 250 * dt);
    this.invincible = Math.max(0, this.invincible - dt);
    this.shotTime += dt; this.enemyTime += dt;
    while (this.shotTime >= .2) { this.shotTime -= .2; if (this.bullets.length < 50) this.bullets.push({ x: this.player.x + 48, y: this.player.y + 13, w: 16, h: 6 }); }
    while (this.enemyTime >= 2) { this.enemyTime -= 2; if (this.enemies.length < 30) this.enemies.push({ x: 800, y: 95.4 + Math.random() * (410.6 - 32 - 95.4), w: 40, h: 32 }); }
    for (const b of this.bullets) b.x += 500 * dt;
    for (const e of this.enemies) e.x -= 120 * dt;
    this.bullets = this.bullets.filter(b => b.x < 800);
    this.enemies = this.enemies.filter(e => e.x + e.w > 0);
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const j = this.enemies.findIndex(e => hit(this.bullets[i], inner(e)));
      if (j >= 0) { this.bullets.splice(i, 1); this.enemies.splice(j, 1); this.score += 100; }
    }
    if (this.invincible === 0) {
      const i = this.enemies.findIndex(e => hit(inner(this.player), inner(e)));
      if (i >= 0) { this.enemies.splice(i, 1); this.lives--; this.player.x = 76; this.player.y = 237; this.invincible = 2; if (this.lives === 0) this.state = "GAME_OVER"; }
    }
  }
}
