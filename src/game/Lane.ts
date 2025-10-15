import { COLORS, LANE_WIDTH, CANVAS_HEIGHT } from './config';

export const drawLanes = (ctx: CanvasRenderingContext2D) => {
  // Draw lane backgrounds
  [COLORS.lane1, COLORS.lane2, COLORS.lane3].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(i * LANE_WIDTH, 0, LANE_WIDTH, CANVAS_HEIGHT);
  });

  // Draw lane dividers
  ctx.fillStyle = COLORS.dividers;
  for (let i = 1; i < 3; i++) {
    ctx.fillRect(i * LANE_WIDTH - 2, 0, 4, CANVAS_HEIGHT);
  }

  // Draw lane numbers
  ctx.fillStyle = COLORS.laneNumbers;
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ['1', '2', '3'].forEach((num, i) => {
    ctx.fillText(num, i * LANE_WIDTH + LANE_WIDTH / 2, 20);
  });
};