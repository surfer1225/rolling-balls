// Game dimensions
export const CANVAS_WIDTH = 500; // Increased from 400 to 500
export const CANVAS_HEIGHT = 800;
export const BALL_SIZE = 50;
export const LANE_WIDTH = CANVAS_WIDTH * 0.9; // Increased from 0.8 to 0.9
export const LANE_MARGIN = (CANVAS_WIDTH - LANE_WIDTH) / 2; // Space on each side of lane
export const OBSTACLE_WIDTH = LANE_WIDTH * 0.4; // Reduced to ensure space
export const OBSTACLE_HEIGHT = 25;
export const OBSTACLE_SPEED = 3;

// Obstacle scaling limits
export const MIN_OBSTACLE_SCALE = 0.7;
export const MAX_OBSTACLE_SCALE = 0.9; // Limited max scale to ensure passable gaps

// Game visual settings
export const BALL_ROTATION_SPEED = 5; // degrees per frame
export const PERSPECTIVE = 1000; // for 3D effect

// Game colors
export const COLORS = {
  background: '#1a1a1a',
  lane: 'linear-gradient(#2a2a2a, #333333)',
  laneEdge: '#4a4a4a',
  ball: {
    main: '#4a90e2',
    shadow: 'rgba(0, 0, 0, 0.3)',
    highlight: '#ffffff',
    stripes: '#2a78d4'
  },
  obstacles: '#ff4444'
};