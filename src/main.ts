import "./style.css";
import { GameSession } from "./core/gameState";
import { Input } from "./input/input";
import { render } from "./render/canvasRenderer";
const canvas = document.querySelector<HTMLCanvasElement>("#game");
const button = document.querySelector<HTMLButtonElement>("#start-button");
if (!canvas || !button) throw new Error("Required game elements are missing");
const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas 2D is unavailable");
const game = new GameSession(); const input = new Input(canvas, game);
const portrait = window.matchMedia("(orientation: portrait) and (pointer: coarse)");
function transition(): void { if (portrait.matches) return; if (game.state === "TITLE") game.start(); else if (game.state === "GAME_OVER") game.title(); input.clear(); sync(); }
function sync(): void { button!.hidden = game.state === "PLAYING"; button!.textContent = game.state === "TITLE" ? "ゲーム開始" : "タイトルへ"; }
button.addEventListener("click", transition);
window.addEventListener("keydown", e => { if (e.key === "Enter" && !e.repeat && game.state !== "PLAYING") { e.preventDefault(); transition(); } });
portrait.addEventListener("change", () => input.clear());
let previous: number | null = null;
function frame(now: number): void {
  const dt = previous === null ? 0 : Math.min((now - previous) / 1000, .05); previous = now;
  if (!portrait.matches && !document.hidden) { const [x, y] = input.direction(); game.update(dt, x, y); }
  render(ctx!, game); sync(); requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange", () => { previous = null; input.clear(); });
requestAnimationFrame(frame);
