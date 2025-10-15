import { COLORS, LANE_WIDTH, CANVAS_WIDTH, CANVAS_HEIGHT, LANE_MARGIN } from './config';

export const drawLane = (ctx: CanvasRenderingContext2D) => {
  ctx.save();

  // Create gradient for lane
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, '#2a2a2a');
  gradient.addColorStop(1, '#333333');

  // Draw main lane with perspective
  const laneStartWidth = LANE_WIDTH;
  const laneEndWidth = LANE_WIDTH * 0.8; // Less narrow at top for wider lane
  const startX = LANE_MARGIN;
  const endX = (CANVAS_WIDTH - laneEndWidth) / 2;

  ctx.beginPath();
  ctx.moveTo(startX, CANVAS_HEIGHT); // Bottom left
  ctx.lineTo(startX + laneStartWidth, CANVAS_HEIGHT); // Bottom right
  ctx.lineTo(endX + laneEndWidth, 0); // Top right
  ctx.lineTo(endX, 0); // Top left
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Draw lane edges
  ctx.strokeStyle = COLORS.laneEdge;
  ctx.lineWidth = 6;
  
  // Draw left edge with glow
  ctx.shadowColor = COLORS.laneEdge;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(startX, CANVAS_HEIGHT);
  ctx.lineTo(endX, 0);
  ctx.stroke();

  // Draw right edge with glow
  ctx.beginPath();
  ctx.moveTo(startX + laneStartWidth, CANVAS_HEIGHT);
  ctx.lineTo(endX + laneEndWidth, 0);
  ctx.stroke();
  
  ctx.shadowBlur = 0;

  // Draw lane markers (stripes)
  const markerCount = 20;
  const markerSpacing = CANVAS_HEIGHT / markerCount;
  
  for (let i = 1; i < markerCount; i++) {
    const y = i * markerSpacing;
    const progress = y / CANVAS_HEIGHT;
    const width = laneStartWidth + (laneEndWidth - laneStartWidth) * (1 - progress);
    const x = startX + (endX - startX) * (1 - progress);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
};