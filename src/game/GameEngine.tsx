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
import { drawLane } from './Lane';
import { drawBall } from './Ball';
import { drawObstacle, getObstacleRenderMetrics } from './Obstacle';
import type { GameObject } from './types';

const GameEngine = () => {
  const [gameOver, setGameOver] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const ballRef = useRef<GameObject>({
    x: (CANVAS_WIDTH - BALL_SIZE) / 2,
    y: CANVAS_HEIGHT - BALL_SIZE - 20,
    width: BALL_SIZE,
    height: BALL_SIZE,
    lane: 0,
    velocityX: 0 // Add horizontal velocity for smooth movement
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
    drawLane(context);
    drawBall({ ctx: context, object: ball });

    const MOVEMENT_SPEED = 8;
    const MAX_VELOCITY = 12;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!gameActiveRef.current) return;
      
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        
        const ball = ballRef.current;
        
        switch (event.key) {
          case 'ArrowLeft':
            // Only move left if within lane boundaries
            if (ball.x > (CANVAS_WIDTH - LANE_WIDTH) / 2) {
              ball.velocityX = -MOVEMENT_SPEED;
            }
            break;
          case 'ArrowRight':
            // Only move right if within lane boundaries
            if (ball.x < CANVAS_WIDTH - ball.width - (CANVAS_WIDTH - LANE_WIDTH) / 2) {
              ball.velocityX = MOVEMENT_SPEED;
            }
            break;
        }
      }
    };
    
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const ball = ballRef.current;
        ball.velocityX = 0; // Stop movement when key is released
      }
    };

    // Game loop helper functions are now imported from separate files

    const spawnObstacle = () => {
      // Calculate spawn boundaries within lane
      const safeMargin = BALL_SIZE + 20; // Minimum space for ball to pass
      const spawnWidth = LANE_WIDTH - safeMargin;
      const centerX = CANVAS_WIDTH / 2;
      
      // Random position within lane boundaries
      const maxOffset = (spawnWidth - OBSTACLE_WIDTH) / 2;
      const randomOffset = (Math.random() * maxOffset * 2) - maxOffset; // Centered around lane
      // Center obstacle in lane and add offset
      const x = centerX + randomOffset;

      // Occasionally spawn wider or narrower obstacles
      const widthVariation = 0.8 + Math.random() * 0.3; // 80% to 110% of base width
      const adjustedWidth = OBSTACLE_WIDTH * widthVariation;
      
      obstaclesRef.current.push({
        x,
        y: -OBSTACLE_HEIGHT,
        width: adjustedWidth,
        height: OBSTACLE_HEIGHT,
        lane: 0,
        velocityX: 0
      });
    };

    const checkCollision = (ball: GameObject, obstacle: GameObject) => {
      // Get actual rendered position and size of obstacle accounting for perspective
      const { x: obstacleX, width: obstacleWidth, y: obstacleY, height: obstacleHeight } = 
        getObstacleRenderMetrics(obstacle);

      // Add minimal padding for collision detection
      const horizontalPadding = ball.width * 0.1; // 10% of ball width
      const verticalPadding = ball.height * 0.05; // 5% of ball height

      const ballLeft = ball.x + horizontalPadding;
      const ballRight = ball.x + ball.width - horizontalPadding;
      const ballTop = ball.y + verticalPadding;
      const ballBottom = ball.y + ball.height - verticalPadding;

      const obstacleLeft = obstacleX;
      const obstacleRight = obstacleX + obstacleWidth;
      const obstacleTop = obstacleY;
      const obstacleBottom = obstacleY + obstacleHeight;

      return (
        ballLeft < obstacleRight &&
        ballRight > obstacleLeft &&
        ballTop < obstacleBottom &&
        ballBottom > obstacleTop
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

      // Draw lane with 3D perspective
      drawLane(ctx);

      // Update ball position based on velocity
      if (ball.velocityX !== 0) {
        const newX = ball.x + ball.velocityX;
        const minX = (CANVAS_WIDTH - LANE_WIDTH) / 2;
        const maxX = CANVAS_WIDTH - ball.width - (CANVAS_WIDTH - LANE_WIDTH) / 2;
        
        // Keep ball within lane boundaries
        if (newX >= minX && newX <= maxX) {
          ball.x = newX;
        } else {
          ball.velocityX = 0; // Stop movement at boundaries
        }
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

      // Update and draw obstacles with perspective
      obstaclesRef.current = obstaclesRef.current.filter(obstacle => {
        // Increase speed as obstacle moves down for perspective effect
        const progress = obstacle.y / CANVAS_HEIGHT;
        const currentSpeed = OBSTACLE_SPEED * (1 + progress * 0.5);
        obstacle.y += currentSpeed;

        // Draw obstacle
        drawObstacle({ ctx, object: obstacle });

        // Check collision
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
    document.addEventListener('keyup', handleKeyUp);
    console.log('Added keyboard event listeners');
    
    // Start game loop
    gameActiveRef.current = true;
    requestRef.current = requestAnimationFrame(gameLoop);
    console.log('Started game loop');

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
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