import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameSession } from '../src/core/gameState.ts';

const advance = (game, seconds) => { for (let i = 0; i < Math.round(seconds / .05); i++) game.update(.05, 0, 0); };
const enemyAtPlayer = game => ({ x: game.player.x, y: game.player.y, w: 40, h: 32 });

test('start, movement bounds and automatic fire', () => {
  const game = new GameSession(); game.start();
  game.move(-1000, -1000); assert.equal(game.player.x, 0); assert.equal(game.player.y, 56);
  game.move(2000, 2000); assert.equal(game.player.x, 752); assert.equal(game.player.y, 418);
  game.player.x = 76; game.player.y = 237;
  advance(game, .2); assert.equal(game.bullets.length, 1);
  assert.equal(game.enemies.length, 0);
});

test('first enemy appears after two seconds within safe vertical bounds', () => {
  const game = new GameSession(); game.start(); advance(game, 1.95); assert.equal(game.enemies.length, 0);
  advance(game, .05); assert.equal(game.enemies.length, 1);
  assert.ok(game.enemies[0].y >= 95.4 && game.enemies[0].y + 32 <= 410.6);
});

test('one bullet defeats one enemy and awards 100 points', () => {
  const game = new GameSession(); game.start();
  game.bullets = [{ x: 300, y: 200, w: 16, h: 6 }];
  game.enemies = [{ x: 300, y: 190, w: 40, h: 32 }, { x: 300, y: 190, w: 40, h: 32 }];
  game.update(0, 0, 0);
  assert.equal(game.score, 100); assert.equal(game.bullets.length, 0); assert.equal(game.enemies.length, 1);
});

test('collision resets position, grants invulnerability and ends at zero lives', () => {
  const game = new GameSession(); game.start(); game.player.x = 200; game.enemies = [enemyAtPlayer(game)]; game.update(0, 0, 0);
  assert.equal(game.lives, 2); assert.equal(game.player.x, 76); assert.equal(game.invincible, 2);
  game.enemies = [enemyAtPlayer(game)]; game.update(0, 0, 0); assert.equal(game.lives, 2);
  game.enemies = []; advance(game, 2); assert.equal(game.invincible, 0);
  for (let i = 0; i < 2; i++) { game.invincible = 0; game.bullets = []; game.enemies = [enemyAtPlayer(game)]; game.update(0, 0, 0); }
  assert.equal(game.state, 'GAME_OVER'); assert.equal(game.lives, 0);
  const score = game.score; game.update(1, 0, 0); assert.equal(game.score, score);
  game.title(); game.start(); assert.equal(game.lives, 3); assert.equal(game.score, 0); assert.equal(game.enemies.length, 0);
});

test('collision uses the inner 80 percent of player and enemy rectangles', () => {
  const game = new GameSession(); game.start();
  game.bullets = [{ x: 300, y: 200, w: 16, h: 6 }];
  game.enemies = [{ x: 316, y: 190, w: 40, h: 32 }];
  game.update(0, 0, 0); assert.equal(game.score, 0); assert.equal(game.enemies.length, 1);
  game.bullets[0].x = 305; game.update(0, 0, 0); assert.equal(game.score, 100);
  game.enemies = [{ x: game.player.x + 45, y: game.player.y, w: 40, h: 32 }];
  game.update(0, 0, 0); assert.equal(game.lives, 3);
  game.enemies[0].x -= 8; game.update(0, 0, 0); assert.equal(game.lives, 2);
});

test('spawn limits prevent more than 50 bullets and 30 enemies', () => {
  const game = new GameSession(); game.start();
  game.bullets = Array.from({ length: 50 }, () => ({ x: 0, y: 100, w: 16, h: 6 }));
  game.enemies = Array.from({ length: 30 }, () => ({ x: 700, y: 300, w: 40, h: 32 }));
  game.update(.2, 0, 0); assert.equal(game.bullets.length, 50);
  game.update(1.8, 0, 0); assert.equal(game.enemies.length, 30);
});
