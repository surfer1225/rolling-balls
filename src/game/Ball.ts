import { COLORS } from './config';
import type { GameObjectProps } from './types';

export const drawBall = ({ ctx, object: ball }: GameObjectProps) => {
  // Ball shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 5;

  // Main ball
  ctx.fillStyle = COLORS.ball;
  ctx.beginPath();
  ctx.arc(
    ball.x + ball.width / 2,
    ball.y + ball.height / 2,
    ball.width / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Ball highlight
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = COLORS.ballShine;
  ctx.beginPath();
  ctx.arc(
    ball.x + ball.width / 2 - 8,
    ball.y + ball.height / 2 - 8,
    8,
    0,
    Math.PI * 2
  );
  ctx.fill();
  
  ctx.restore();
};