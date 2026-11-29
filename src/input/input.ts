import type { GameSession } from "../core/gameState";
export class Input {
  private keys = new Set<string>(); private pointer: number | null = null; private x = 0; private y = 0;
  constructor(private canvas: HTMLCanvasElement, private game: GameSession) {
    window.addEventListener("keydown", e => { if (e.key.startsWith("Arrow")) { e.preventDefault(); this.keys.add(e.key); } });
    window.addEventListener("keyup", e => this.keys.delete(e.key));
    window.addEventListener("blur", () => this.clear());
    canvas.addEventListener("pointerdown", e => { if (game.state !== "PLAYING" || e.pointerType === "mouse" || this.pointer !== null) return; this.pointer = e.pointerId; this.x = e.clientX; this.y = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (this.pointer !== e.pointerId || game.state !== "PLAYING") return; const rect = canvas.getBoundingClientRect(); game.move((e.clientX - this.x) * 800 / rect.width, (e.clientY - this.y) * 450 / rect.height); this.x = e.clientX; this.y = e.clientY; });
    const end = (e: PointerEvent): void => { if (this.pointer === e.pointerId) this.pointer = null; };
    canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end); canvas.addEventListener("lostpointercapture", end);
  }
  clear(): void { this.keys.clear(); this.pointer = null; }
  direction(): [number, number] { let x = Number(this.keys.has("ArrowRight")) - Number(this.keys.has("ArrowLeft")); let y = Number(this.keys.has("ArrowDown")) - Number(this.keys.has("ArrowUp")); const length = Math.hypot(x, y); if (length) { x /= length; y /= length; } return [x, y]; }
}
