'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type Position = {
  x: number;
  y: number;
};

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);

  // Generate new food position
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // Make sure food doesn't appear on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // Initialize food
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent arrow keys from scrolling the page
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        if (directionRef.current !== 'DOWN') {
          setDirection('UP');
          directionRef.current = 'UP';
        }
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        if (directionRef.current !== 'UP') {
          setDirection('DOWN');
          directionRef.current = 'DOWN';
        }
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        if (directionRef.current !== 'RIGHT') {
          setDirection('LEFT');
          directionRef.current = 'LEFT';
        }
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        if (directionRef.current !== 'LEFT') {
          setDirection('RIGHT');
          directionRef.current = 'RIGHT';
        }
      } else if (e.key === ' ') {
        // Space bar to pause/resume
        setIsPaused(prev => !prev);
        isPausedRef.current = !isPausedRef.current;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Game loop
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // Move the head based on direction
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check for collisions with walls
        if (
          head.x < 0 ||
          head.x >= GRID_SIZE ||
          head.y < 0 ||
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        // Check for collisions with self
        if (prevSnake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
          setFood(generateFood());
          setScore(prev => prev + 10);
          // Increase speed slightly with each food eaten (up to a limit)
          if (speed > 50) {
            setSpeed(prev => prev - 2);
          }
        } else {
          // Remove tail if no food was eaten
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, generateFood, speed]);

  // Update refs when values change
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
    isPausedRef.current = isPaused;
  }, [direction, gameOver, isPaused]);

  // Reset game function
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setScore(0);
    setIsPaused(false);
    isPausedRef.current = false;
    setSpeed(INITIAL_SPEED);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-4">
      <h1 className="text-4xl md:text-5xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
        Snake Game
      </h1>
      
      <div className="mb-4 flex items-center justify-between w-full max-w-md">
        <div className="text-xl font-semibold">
          Score: <span className="text-green-400">{score}</span>
        </div>
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <div 
        className="relative grid border-4 border-gray-700 rounded-lg overflow-hidden shadow-lg"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
          backgroundColor: '#1f2937',
        }}
      >
        {/* Render grid cells */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
          const x = index % GRID_SIZE;
          const y = Math.floor(index / GRID_SIZE);
          
          const isSnakeHead = snake[0].x === x && snake[0].y === y;
          const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y);
          const isFood = food.x === x && food.y === y;
          
          let cellClass = 'flex items-center justify-center';
          
          if (isSnakeHead) {
            cellClass += ' bg-green-500';
          } else if (isSnakeBody) {
            cellClass += ' bg-green-400';
          } else if (isFood) {
            cellClass += ' bg-red-500 rounded-full animate-pulse';
          } else {
            // Alternate grid colors for better visual
            cellClass += (x + y) % 2 === 0 ? ' bg-gray-800' : ' bg-gray-700';
          }
          
          return (
            <div 
              key={index} 
              className={cellClass}
              style={{ width: CELL_SIZE, height: CELL_SIZE }}
            />
          );
        })}
        
        {/* Game over overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-red-500 mb-4">Game Over!</div>
            <div className="text-xl mb-6">Final Score: <span className="text-green-400">{score}</span></div>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-lg font-semibold transition-colors"
            >
              Play Again
            </button>
          </div>
        )}
        
        {/* Pause overlay */}
        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <div className="text-3xl font-bold text-yellow-400">PAUSED</div>
          </div>
        )}
      </div>

      {/* Controls info */}
      <div className="mt-6 text-center text-gray-300">
        <p className="mb-2">Controls: Arrow Keys or WASD to move, Space to pause/resume</p>
        <p>Use touch controls on mobile</p>
      </div>

      {/* Touch Controls for Mobile */}
      <div className="mt-6 grid grid-cols-3 gap-2 md:hidden">
        <div></div>
        <button
          className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
          onClick={() => {
            if (directionRef.current !== 'DOWN') {
              setDirection('UP');
              directionRef.current = 'UP';
            }
          }}
          aria-label="Move Up"
        >
          ↑
        </button>
        <div></div>
        
        <button
          className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
          onClick={() => {
            if (directionRef.current !== 'RIGHT') {
              setDirection('LEFT');
              directionRef.current = 'LEFT';
            }
          }}
          aria-label="Move Left"
        >
          ←
        </button>
        <button
          className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
          onClick={() => {
            if (directionRef.current !== 'UP') {
              setDirection('DOWN');
              directionRef.current = 'DOWN';
            }
          }}
          aria-label="Move Down"
        >
          ↓
        </button>
        <button
          className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
          onClick={() => {
            if (directionRef.current !== 'LEFT') {
              setDirection('RIGHT');
              directionRef.current = 'RIGHT';
            }
          }}
          aria-label="Move Right"
        >
          →
        </button>
      </div>
      
      {gameOver && (
        <button
          onClick={resetGame}
          className="mt-6 px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-lg font-semibold transition-colors"
        >
          Play Again
        </button>
      )}
    </div>
  );
}