import type { GameSession, Rect } from "../core/gameState";
export const WIDTH = 800, HEIGHT = 450, HUD_HEIGHT = 56;
function ship(ctx: CanvasRenderingContext2D, r: Rect, color: string): void {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(r.x + r.w, r.y + r.h / 2); ctx.lineTo(r.x, r.y); ctx.lineTo(r.x + r.w * .2, r.y + r.h / 2); ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill();
}
export function render(ctx: CanvasRenderingContext2D, game: GameSession): void {
  ctx.fillStyle = "#071321"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#14283e"; ctx.fillRect(0, 0, WIDTH, HUD_HEIGHT);
  ctx.fillStyle = "#f3f6fc"; ctx.font = "20px sans-serif"; ctx.textAlign = "left"; ctx.fillText(`SCORE ${game.score}`, 24, 36); ctx.textAlign = "right"; ctx.fillText(`LIVES ${game.lives}`, 776, 36);
  if (game.state !== "TITLE") {
    if (!game.invincible || Math.floor(game.invincible * 8) % 2 === 0) ship(ctx, game.player, "#76e7ff");
    for (const b of game.bullets) { ctx.fillStyle = "#fff2a3"; ctx.fillRect(b.x, b.y, b.w, b.h); }
    for (const e of game.enemies) ship(ctx, e, "#ff8a8a");
  }
  ctx.textAlign = "center"; ctx.fillStyle = "#fff";
  if (game.state === "TITLE") { ctx.font = "bold 40px sans-serif"; ctx.fillText("SHOOTING GAME", 400, 204); ctx.font = "20px sans-serif"; ctx.fillText("Press Enter or tap START", 400, 254); }
  if (game.state === "GAME_OVER") { ctx.font = "bold 40px sans-serif"; ctx.fillText("GAME OVER", 400, 200); ctx.font = "22px sans-serif"; ctx.fillText(`FINAL SCORE ${game.score}`, 400, 245); }
}
