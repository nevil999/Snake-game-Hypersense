import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trophy, RotateCcw, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

type Point = { x: number; y: number };

interface SnakeGameProps {
  onScoreChange?: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 0, y: -1 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection({ x: 0, y: -1 });
    setNextDirection({ x: 0, y: -1 });
    setGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setIsPaused(false);
    onScoreChange?.(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameOver) resetGame();
          else setIsPaused((prev) => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          if (score > highScore) setHighScore(score);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];
        setDirection(nextDirection);

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange?.(newScore);
          setFood(generateFood(newSnake));
          setSpeed((prev) => Math.max(prev - SPEED_INCREMENT, 50));
          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [nextDirection, food, gameOver, isPaused, speed, score, highScore, generateFood, onScoreChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (harsh)
    ctx.strokeStyle = '#00ffff22';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#00ffff' : '#ff00ff';
      
      const x = segment.x * cellSize + 1;
      const y = segment.y * cellSize + 1;
      const size = cellSize - 2;
      
      ctx.fillRect(x, y, size, size);
      
      if (isHead) {
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
      }
    });

    // Draw food
    ctx.fillStyle = '#00ff00';
    const foodX = food.x * cellSize + 2;
    const foodY = food.y * cellSize + 2;
    const foodSize = cellSize - 4;
    ctx.fillRect(foodX, foodY, foodSize, foodSize);
    
    // Glitch effect on food occasionally
    if (Math.random() > 0.95) {
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(foodX - 2, foodY + 2, foodSize, foodSize);
    }

  }, [snake, food]);

  return (
    <div className="relative flex flex-col items-center gap-8 p-10 bg-black border-2 border-glitch-cyan shadow-[8px_8px_0px_rgba(0,255,255,0.2)]">
      <div className="flex justify-between w-full px-4">
        <div className="flex flex-col p-4 border-2 border-glitch-cyan bg-black shadow-[4px_4px_0px_var(--color-glitch-cyan)] min-w-[140px]">
          <span className="text-[10px] font-pixel uppercase tracking-widest text-glitch-cyan/60 mb-2">DATA_SCORE</span>
          <span className="text-2xl font-mono font-black text-glitch-cyan tracking-tighter">{score.toString().padStart(5, '0')}</span>
        </div>
        <div className="flex flex-col items-end p-4 border-2 border-glitch-magenta bg-black shadow-[4px_4px_0px_var(--color-glitch-magenta)] min-w-[140px]">
          <span className="text-[10px] font-pixel uppercase tracking-widest text-glitch-magenta/60 mb-2">PEAK_BUFFER</span>
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-glitch-magenta" />
            <span className="text-2xl font-mono font-black text-glitch-magenta tracking-tighter">{highScore.toString().padStart(5, '0')}</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="border-4 border-glitch-cyan bg-black"
        />
        
        <AnimatePresence>
          {(gameOver || isPaused) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10 p-6 text-center"
            >
              {gameOver ? (
                <>
                  <div className="flex items-center gap-4 mb-4">
                    <AlertTriangle className="w-10 h-10 text-glitch-red animate-bounce" />
                    <h2 className="text-3xl font-pixel text-glitch-red glitch-text uppercase tracking-tighter" data-text="CRITICAL_FAILURE">CRITICAL_FAILURE</h2>
                  </div>
                  <p className="text-glitch-cyan font-mono mb-8 text-sm uppercase tracking-widest">MEMORY_CORRUPTION_DETECTED // SCORE: {score}</p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-3 px-10 py-4 bg-glitch-red text-black font-pixel text-xs hover:bg-white transition-colors border-4 border-black shadow-[6px_6px_0px_var(--color-glitch-cyan)]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    REBOOT_SYSTEM
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-pixel text-glitch-cyan mb-4 glitch-text uppercase tracking-tighter" data-text="SYSTEM_HALTED">SYSTEM_HALTED</h2>
                  <p className="text-glitch-magenta font-mono mb-8 text-sm uppercase tracking-widest">WAITING_FOR_INPUT_SIGNAL...</p>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-12 py-4 bg-glitch-cyan text-black font-pixel text-xs hover:bg-white transition-colors border-4 border-black shadow-[6px_6px_0px_var(--color-glitch-magenta)]"
                  >
                    RESUME_PROCESS
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-6 w-full text-[10px] font-mono text-glitch-cyan/40 uppercase tracking-widest">
        <div className="flex items-center gap-3 border border-glitch-cyan/20 p-2">
          <div className="w-2 h-2 bg-glitch-cyan animate-pulse" />
          NAV: ARROW_KEYS
        </div>
        <div className="flex items-center gap-3 border border-glitch-cyan/20 p-2">
          <div className="w-2 h-2 bg-glitch-magenta animate-pulse" />
          CMD: SPACE_BAR
        </div>
      </div>
    </div>
  );
}
