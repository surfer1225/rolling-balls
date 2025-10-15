import { COLORS, BALL_ROTATION_SPEED } from './config';
import type { GameObjectProps } from './types';

let rotation = 0;

export const drawBall = ({ ctx, object: ball }: GameObjectProps) => {
  ctx.save();
  
  // Ball shadow on the ground
  ctx.beginPath();
  ctx.ellipse(
    ball.x + ball.width / 2,
    ball.y + ball.height - 5,
    ball.width / 3,
    ball.width / 6,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = COLORS.ball.shadow;
  ctx.fill();

  // Main ball with 3D effect
  ctx.translate(ball.x + ball.width / 2, ball.y + ball.height / 2);
  ctx.rotate(rotation);
  
  // Main circle
  ctx.beginPath();
  ctx.arc(0, 0, ball.width / 2, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ball.main;
  ctx.fill();

  // Stripes for rotation visibility
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, ball.width / 2, i * (Math.PI / 1.5), (i * (Math.PI / 1.5)) + Math.PI / 6);
    ctx.strokeStyle = COLORS.ball.stripes;
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  // Ball highlight
  const highlightRadius = ball.width / 4;
  ctx.beginPath();
  ctx.arc(-highlightRadius/2, -highlightRadius/2, highlightRadius, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ball.highlight;
  ctx.globalAlpha = 0.4;
  ctx.fill();
  
  ctx.restore();

  // Update rotation for next frame
  rotation += BALL_ROTATION_SPEED * (Math.PI / 180);
};