import { useEffect, useRef, useState } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  BALL_SIZE, 
  LANE_WIDTH, 
  OBSTACLE_WIDTH, 
  OBSTACLE_HEIGHT,
  OBSTACLE_SPEED,
  COLORS 
} from './config';
import { drawLanes } from './Lane';
import { drawBall } from './Ball';
import { drawObstacle, checkCollision } from './Obstacle';
import type { GameObject } from './types';

const GameEngine = () => {
  const [gameOver, setGameOver] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const ballRef = useRef<GameObject>({
    x: LANE_WIDTH + (LANE_WIDTH - BALL_SIZE) / 2,
    y: CANVAS_HEIGHT - BALL_SIZE - 20, // Position from bottom
    width: BALL_SIZE,
    height: BALL_SIZE,
    lane: 1 // Start in middle lane
  });
  const obstaclesRef = useRef<GameObject[]>([]);
  const gameActiveRef = useRef(true);
  const requestRef = useRef<number | undefined>(undefined);
  const lastObstacleTimeRef = useRef(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Set up canvas with correct dimensions
    contextRef.current = context;
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;
    context.imageSmoothingEnabled = true;

    // Initial render
    const ball = ballRef.current;
    context.fillStyle = COLORS.background;
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawLanes(context);
    drawBall({ ctx: context, object: ball });

    const handleKeyDown = (event: KeyboardEvent) => {
      console.log('Key pressed:', event.key); // Debug log
      
      if (!gameActiveRef.current) {
        console.log('Game not active, ignoring key press');
        return;
      }

      // Prevent arrow keys from scrolling the page
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
      }
      
      const ball = ballRef.current;
      console.log('Current ball position - lane:', ball.lane, 'x:', ball.x); // Debug log
      
      switch (event.key) {
        case 'ArrowLeft':
          if (ball.lane > 0) {
            ball.lane--;
            const newX = ball.lane * LANE_WIDTH + (LANE_WIDTH - ball.width) / 2;
            console.log('Moving left to lane:', ball.lane, 'target X:', newX);
          }
          break;
        case 'ArrowRight':
          if (ball.lane < 2) {
            ball.lane++;
            const newX = ball.lane * LANE_WIDTH + (LANE_WIDTH - ball.width) / 2;
            console.log('Moving right to lane:', ball.lane, 'target X:', newX);
          }
          break;
      }
    };

    // Game loop helper functions are now imported from separate files

    const spawnObstacle = () => {
      const lane = Math.floor(Math.random() * 3);
      obstaclesRef.current.push({
        x: LANE_WIDTH * lane + (LANE_WIDTH - OBSTACLE_WIDTH) / 2,
        y: -OBSTACLE_HEIGHT,
        width: OBSTACLE_WIDTH,
        height: OBSTACLE_HEIGHT,
        lane
      });
    };

    const checkCollision = (ball: GameObject, obstacle: GameObject) => {
      return (
        ball.x < obstacle.x + obstacle.width &&
        ball.x + ball.width > obstacle.x &&
        ball.y < obstacle.y + obstacle.height &&
        ball.y + ball.height > obstacle.y
      );
    };

    const gameLoop = (timestamp: number) => {
      if (!contextRef.current || !gameActiveRef.current) {
        console.log('Game loop stopped - context or game not active');
        return;
      }

      const ctx = contextRef.current;
      const ball = ballRef.current;

      // Clear canvas and draw background
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw lanes
      drawLanes(ctx);

      // Calculate target position based on current lane
      const targetX = ball.lane * LANE_WIDTH + (LANE_WIDTH - ball.width) / 2;
      const dx = targetX - ball.x;
      
      // Move ball if not at target position
      if (Math.abs(dx) > 0.1) {
        const speed = Math.min(Math.abs(dx) * 0.2, 10); // Smooth movement
        ball.x += Math.sign(dx) * speed;
        console.log('Moving ball - current X:', ball.x, 'target X:', targetX);
      }

      // Draw current state
      ctx.save();
      drawBall({ ctx, object: ball });
      ctx.restore();

      // Spawn and update obstacles
      if (timestamp - lastObstacleTimeRef.current > 2000) {
        spawnObstacle();
        lastObstacleTimeRef.current = timestamp;
      }

      // Update and draw obstacles
      obstaclesRef.current = obstaclesRef.current.filter(obstacle => {
        obstacle.y += OBSTACLE_SPEED;
        drawObstacle({ ctx, object: obstacle });

        if (checkCollision(ball, obstacle)) {
          gameActiveRef.current = false;
          setGameOver(true);
          return false;
        }

        return obstacle.y < CANVAS_HEIGHT;
      });

      // Continue game loop
      requestRef.current = requestAnimationFrame(gameLoop);
    };

    // Set up event listeners and start the game loop
    document.addEventListener('keydown', handleKeyDown);
    console.log('Added keydown event listener');
    
    // Start game loop
    gameActiveRef.current = true;
    requestRef.current = requestAnimationFrame(gameLoop);
    console.log('Started game loop');

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      gameActiveRef.current = false;
      console.log('Cleaned up game resources');
    };
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      backgroundColor: '#000000',
      minHeight: '100vh',
      minWidth: '100vw',
      overflow: 'hidden'
    }}>
      <canvas 
        ref={canvasRef}
        tabIndex={0}
        onKeyDown={(e) => e.preventDefault()}
        style={{
          width: `${CANVAS_WIDTH}px`,
          height: `${CANVAS_HEIGHT}px`,
          border: '4px solid #333',
          borderRadius: '8px',
          boxShadow: '0 0 20px rgba(0,0,0,0.5)',
          outline: 'none'
        }}
      />
      {gameOver && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.8)',
          padding: '20px 40px',
          borderRadius: '8px',
          color: '#fff',
          textAlign: 'center'
        }}>
          <h2>Game Over!</h2>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              cursor: 'pointer',
              background: '#4CAF50',
              border: 'none',
              color: 'white',
              borderRadius: '5px',
              marginTop: '10px'
            }}
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};

export default GameEngine;