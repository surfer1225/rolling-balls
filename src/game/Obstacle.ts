import { COLORS } from './config';
import type { GameObject, GameObjectProps } from './types';

export const drawObstacle = ({ ctx, object: obstacle }: GameObjectProps) => {
  ctx.fillStyle = COLORS.obstacles;
  ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
};

export const checkCollision = (obj1: GameObject, obj2: GameObject) => {
  return (
    obj1.x < obj2.x + obj2.width &&
    obj1.x + obj1.width > obj2.x &&
    obj1.y < obj2.y + obj2.height &&
    obj1.y + obj1.height > obj2.y
  );
};