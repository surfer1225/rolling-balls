import { 
  COLORS, 
  CANVAS_HEIGHT, 
  CANVAS_WIDTH, 
  MIN_OBSTACLE_SCALE,
  MAX_OBSTACLE_SCALE,
  LANE_WIDTH,
  LANE_MARGIN
} from './config';
import type { GameObject, GameObjectProps } from './types';

export const getObstacleRenderMetrics = (obstacle: GameObject) => {
  const progress = obstacle.y / CANVAS_HEIGHT;
  const perspectiveScale = MIN_OBSTACLE_SCALE + 
    ((MAX_OBSTACLE_SCALE - MIN_OBSTACLE_SCALE) * progress);
  
  // Calculate width with perspective
  const baseWidth = obstacle.width * perspectiveScale;

  // Calculate lane boundaries with perspective
  const laneEndWidth = LANE_WIDTH * 0.8;
  const currentLaneWidth = LANE_WIDTH - ((LANE_WIDTH - laneEndWidth) * (1 - progress));
  const leftBound = LANE_MARGIN + ((CANVAS_WIDTH - currentLaneWidth) / 2);
  
  // Calculate x position with perspective
  const laneCenter = leftBound + (currentLaneWidth / 2);
  const maxDistance = (currentLaneWidth - baseWidth) / 2;
  const distanceFromCenter = Math.max(-maxDistance, Math.min(maxDistance, obstacle.x - laneCenter));
  const perspectivePosition = distanceFromCenter * (1 - progress * 0.3);
  const renderX = laneCenter + perspectivePosition - (baseWidth / 2);
  
  return {
    x: renderX,
    width: baseWidth,
    y: obstacle.y,
    height: obstacle.height
  };
};

export const drawObstacle = ({ ctx, object: obstacle }: GameObjectProps) => {
  ctx.save();
  
  const metrics = getObstacleRenderMetrics(obstacle);
  
  const { x, width: baseWidth, y } = getObstacleRenderMetrics(obstacle);
  
  // Add subtle shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  // Draw obstacle with gradient
  const gradient = ctx.createLinearGradient(x, obstacle.y, x, obstacle.y + obstacle.height);
  gradient.addColorStop(0, COLORS.obstacles);
  gradient.addColorStop(1, '#cc3333'); // Darker shade for depth

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.roundRect(x, obstacle.y, baseWidth, obstacle.height, 5); // Rounded corners
  ctx.fill();

  // Add highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.roundRect(x + 2, obstacle.y + 2, baseWidth - 4, 4, 2);
  ctx.fill();

  ctx.restore();
};

export const checkCollision = (obj1: GameObject, obj2: GameObject) => {
  // Calculate perspective scale and position for collision
  const progress = obj2.y / CANVAS_HEIGHT;
  const perspectiveScale = MIN_OBSTACLE_SCALE + 
    ((MAX_OBSTACLE_SCALE - MIN_OBSTACLE_SCALE) * progress);
  const obstacleWidth = obj2.width * perspectiveScale;
  
  // Calculate perspective-adjusted position
  const laneCenter = CANVAS_WIDTH / 2;
  const distanceFromCenter = obj2.x - laneCenter;
  const perspectivePosition = distanceFromCenter * (1 - progress * 0.3);
  const obstacleX = laneCenter + perspectivePosition - (obstacleWidth / 2);

  return (
    obj1.x < obstacleX + obstacleWidth &&
    obj1.x + obj1.width > obstacleX &&
    obj1.y < obj2.y + obj2.height &&
    obj1.y + obj1.height > obj2.y
  );
  return (
    obj1.x < obj2.x + obj2.width &&
    obj1.x + obj1.width > obj2.x &&
    obj1.y < obj2.y + obj2.height &&
    obj1.y + obj1.height > obj2.y
  );
};