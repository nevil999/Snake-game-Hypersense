import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trophy, RotateCcw, Zap, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 25;
const INITIAL_SPEED = 100;
const SPEED_INCREMENT = 1;

type Point = { x: number; y: number };

interface SnakeGameProps {
  onScoreChange?: (score: number) => void;
  onGameStart?: () => void;
}

export default function SnakeGame({ onScoreChange, onGameStart }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState(() => {
    const player = [{ x: 5, y: 20 }] as Point[];
    const enemy = [{ x: 19, y: 4 }] as Point[];
    let food: Point;
    while (true) {
      food = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!((food.x === 5 && food.y === 20) || (food.x === 19 && food.y === 4))) break;
    }
    return {
      player,
      enemy,
      food,
      direction: { x: 0, y: -1 } as Point,
      enemyDirection: { x: 0, y: 1 } as Point,
      score: 0,
      gameOver: false,
      isPaused: true,
      speed: INITIAL_SPEED,
      pendingGrowth: 0,
    };
  });

  const [nextDirection, setNextDirection] = useState<Point>({ x: 0, y: -1 });
  const [highScore, setHighScore] = useState(0);
  const [explosions, setExplosions] = useState<{ x: number, y: number, id: number, color: string, life: number }[]>([]);

  const generateFood = useCallback((player: Point[], enemy: Point[]) => {
    let newFood: Point;
    const allSegments = [...player, ...enemy];
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = allSegments.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    const player = [{ x: 5, y: 20 }];
    const enemy = [{ x: 19, y: 4 }];
    const food = generateFood(player, enemy);
    setGameState({
      player,
      enemy,
      food,
      direction: { x: 0, y: -1 },
      enemyDirection: { x: 0, y: 1 },
      score: 0,
      gameOver: false,
      isPaused: false,
      speed: INITIAL_SPEED,
      pendingGrowth: 0,
    });
    setNextDirection({ x: 0, y: -1 });
    setExplosions([]);
    onScoreChange?.(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (gameState.direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (gameState.direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (gameState.direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (gameState.direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameState.gameOver) resetGame();
          else {
            setGameState(prev => {
              const newPaused = !prev.isPaused;
              if (prev.isPaused) onGameStart?.();
              return { ...prev, isPaused: newPaused };
            });
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.direction, gameState.gameOver, gameState.isPaused]);

  useEffect(() => {
    if (gameState.gameOver || gameState.isPaused) return;

    const moveCycles = () => {
      setGameState((prev) => {
        // 1. Calculate Player Next Position
        const playerHead = prev.player[0];
        const newPlayerHead = {
          x: (playerHead.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
          y: (playerHead.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
        };

        // 2. Calculate Enemy Next Position (AI)
        const enemyHead = prev.enemy[0];
        const possibleDirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
        const validDirs = possibleDirs.filter(d => !(d.x === -prev.enemyDirection.x && d.y === -prev.enemyDirection.y));
        
        validDirs.sort((a, b) => {
          const distA = Math.abs(enemyHead.x + a.x - prev.food.x) + Math.abs(enemyHead.y + a.y - prev.food.y);
          const distB = Math.abs(enemyHead.x + b.x - prev.food.x) + Math.abs(enemyHead.y + b.y - prev.food.y);
          return distA - distB;
        });

        let chosenEnemyDir = validDirs[0];
        for (const dir of validDirs) {
          const nextPos = {
            x: (enemyHead.x + dir.x + GRID_SIZE) % GRID_SIZE,
            y: (enemyHead.y + dir.y + GRID_SIZE) % GRID_SIZE
          };
          const hitsEnemySelf = prev.enemy.some(s => s.x === nextPos.x && s.y === nextPos.y);
          const hitsPlayer = prev.player.some(s => s.x === nextPos.x && s.y === nextPos.y);
          if (!hitsEnemySelf && !hitsPlayer) {
            chosenEnemyDir = dir;
            break;
          }
        }

        const newEnemyHead = {
          x: (enemyHead.x + chosenEnemyDir.x + GRID_SIZE) % GRID_SIZE,
          y: (enemyHead.y + chosenEnemyDir.y + GRID_SIZE) % GRID_SIZE,
        };

        // 3. Check Collisions
        let playerDerezzed = false;
        let enemyDerezzed = false;
        let newPendingGrowth = prev.pendingGrowth;
        let newScore = prev.score;
        let newFood = prev.food;
        let newSpeed = prev.speed;

        // Player collisions
        const playerHitsSelf = prev.player.some(s => s.x === newPlayerHead.x && s.y === newPlayerHead.y);
        const playerHitsEnemy = prev.enemy.some(s => s.x === newPlayerHead.x && s.y === newPlayerHead.y);
        if (playerHitsSelf || playerHitsEnemy) {
          playerDerezzed = true;
        }

        // Enemy collisions
        const enemyHitsSelf = prev.enemy.some(s => s.x === newEnemyHead.x && s.y === newEnemyHead.y);
        const enemyHitsPlayer = prev.player.some(s => s.x === newEnemyHead.x && s.y === newEnemyHead.y);
        if (enemyHitsSelf || enemyHitsPlayer) {
          enemyDerezzed = true;
          if (enemyHitsPlayer) {
            newPendingGrowth += 2;
            setExplosions(exps => [...exps, { x: newEnemyHead.x, y: newEnemyHead.y, id: Date.now(), color: '#ff2d2d', life: 10 }]);
          }
        }

        // Head-on collision
        if (newPlayerHead.x === newEnemyHead.x && newPlayerHead.y === newEnemyHead.y) {
          playerDerezzed = true;
          enemyDerezzed = true;
        }

        if (playerDerezzed) {
          if (newScore > highScore) setHighScore(newScore);
          return { ...prev, gameOver: true };
        }

        // 4. Update Snakes
        let nextPlayer = [newPlayerHead, ...prev.player];
        let nextEnemy = enemyDerezzed ? [{ x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) }] : [newEnemyHead, ...prev.enemy];

        // Food logic
        if (newPlayerHead.x === prev.food.x && newPlayerHead.y === prev.food.y) {
          newScore += 100;
          onScoreChange?.(newScore);
          newFood = generateFood(nextPlayer, nextEnemy);
          newSpeed = Math.max(prev.speed - SPEED_INCREMENT, 40);
        } else if (newPendingGrowth > 0) {
          newPendingGrowth--;
        } else {
          nextPlayer.pop();
        }

        if (!enemyDerezzed) {
          if (newEnemyHead.x === prev.food.x && newEnemyHead.y === prev.food.y) {
            newFood = generateFood(nextPlayer, nextEnemy);
          } else {
            nextEnemy.pop();
          }
        }

        return {
          ...prev,
          player: nextPlayer,
          enemy: nextEnemy,
          food: newFood,
          score: newScore,
          speed: newSpeed,
          direction: nextDirection,
          enemyDirection: chosenEnemyDir,
          pendingGrowth: newPendingGrowth,
        };
      });

      setExplosions(prev => prev.map(e => ({ ...e, life: e.life - 1 })).filter(e => e.life > 0));
    };

    const gameLoop = setInterval(moveCycles, gameState.speed);
    return () => clearInterval(gameLoop);
  }, [nextDirection, gameState.speed, gameState.gameOver, gameState.isPaused, highScore, generateFood, onScoreChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#000810';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Tron Grid
    ctx.strokeStyle = '#002b36';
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

    const drawMotorcycle = (ctx: CanvasRenderingContext2D, pos: Point, dir: Point, color: string, cellSize: number) => {
      const x = pos.x * cellSize + cellSize / 2;
      const y = pos.y * cellSize + cellSize / 2;
      
      ctx.save();
      ctx.translate(x, y);
      const angle = Math.atan2(dir.y, dir.x);
      ctx.rotate(angle);
      
      ctx.shadowBlur = 25;
      ctx.shadowColor = color;
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-cellSize * 0.45, -cellSize * 0.25, cellSize * 0.9, cellSize * 0.5, cellSize * 0.2);
      ctx.fill();
      
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(0, -cellSize * 0.15, cellSize * 0.35, cellSize * 0.3, cellSize * 0.1);
      ctx.fill();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cellSize * 0.3, 0, cellSize * 0.15, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cellSize * 0.3, -cellSize * 0.2);
      ctx.lineTo(cellSize * 0.1, -cellSize * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-cellSize * 0.3, cellSize * 0.2);
      ctx.lineTo(cellSize * 0.1, cellSize * 0.2);
      ctx.stroke();
      
      ctx.restore();
    };

    const drawTrail = (ctx: CanvasRenderingContext2D, segments: Point[], color: string, cellSize: number) => {
      if (segments.length <= 1) return;
      
      const renderPath = (width: number, alpha: number, strokeColor: string, blur: number = 0) => {
        ctx.save();
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = strokeColor;
        if (blur > 0) {
          ctx.shadowBlur = blur;
          ctx.shadowColor = strokeColor;
        }
        ctx.moveTo(
          segments[0].x * cellSize + cellSize / 2,
          segments[0].y * cellSize + cellSize / 2
        );
        
        for (let i = 1; i < segments.length; i++) {
          const dx = Math.abs(segments[i].x - segments[i-1].x);
          const dy = Math.abs(segments[i].y - segments[i-1].y);
          
          if (dx > 1 || dy > 1) {
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(
              segments[i].x * cellSize + cellSize / 2,
              segments[i].y * cellSize + cellSize / 2
            );
          } else {
            ctx.lineTo(
              segments[i].x * cellSize + cellSize / 2,
              segments[i].y * cellSize + cellSize / 2
            );
          }
        }
        ctx.stroke();
        ctx.restore();
      };

      // 1. Draw the "Outline" (Opaque edges with glow)
      renderPath(cellSize * 0.5, 1.0, color, 10);
      
      // 2. Hollow it out with the background color (leaving just the edges)
      renderPath(cellSize * 0.5 - 2, 1.0, '#000810');
      
      // 3. Draw the "Fill" (Semi-transparent center)
      renderPath(cellSize * 0.5 - 2, 0.3, color);
    };

    // Draw Player Trail
    drawTrail(ctx, gameState.player, '#00e5ff', cellSize);
    
    // Draw Enemy Trail
    drawTrail(ctx, gameState.enemy, '#ff2d2d', cellSize);

    // Draw Player Head
    drawMotorcycle(ctx, gameState.player[0], gameState.direction, '#00e5ff', cellSize);
    
    // Draw Enemy Head
    drawMotorcycle(ctx, gameState.enemy[0], gameState.enemyDirection, '#ff2d2d', cellSize);

    // Draw Explosions
    explosions.forEach(exp => {
      ctx.save();
      ctx.shadowBlur = 20;
      ctx.shadowColor = exp.color;
      ctx.fillStyle = exp.color;
      ctx.globalAlpha = exp.life / 10;
      
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const dist = (10 - exp.life) * 4;
        const px = exp.x * cellSize + cellSize / 2 + Math.cos(angle) * dist;
        const py = exp.y * cellSize + cellSize / 2 + Math.sin(angle) * dist;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Draw Data Disk (Food)
    ctx.fillStyle = '#ff8c00';
    ctx.shadowBlur = 25;
    ctx.shadowColor = '#ff8c00';
    const foodX = gameState.food.x * cellSize + cellSize / 2;
    const foodY = gameState.food.y * cellSize + cellSize / 2;
    
    ctx.beginPath();
    ctx.arc(foodX, foodY, cellSize * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(foodX, foodY, cellSize * 0.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
  }, [gameState, explosions]);

  return (
    <div className="relative flex flex-col items-center gap-8 p-10 bg-black/80 border border-tron-blue/30 backdrop-blur-md">
      <div className="flex justify-between w-full px-4">
        <div className="flex flex-col p-4 border border-tron-blue/50 bg-tron-blue/5 min-w-[160px]">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-tron-blue/60 mb-2">USER_SCORE</span>
          <span className="text-3xl font-mono font-bold text-tron-blue tracking-tighter">{gameState.score.toString().padStart(6, '0')}</span>
        </div>
        <div className="flex flex-col items-end p-4 border border-tron-orange/50 bg-tron-orange/5 min-w-[160px]">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-tron-orange/60 mb-2">PEAK_DATA</span>
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-tron-orange" />
            <span className="text-3xl font-mono font-bold text-tron-orange tracking-tighter">{highScore.toString().padStart(6, '0')}</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="absolute -inset-1 bg-tron-blue/20 blur-sm pointer-events-none" />
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="border border-tron-blue/50 bg-[#000810] shadow-[0_0_50px_rgba(0,229,255,0.1)]"
        />
        
        <AnimatePresence>
          {(gameState.gameOver || gameState.isPaused) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-[#000810]/90 z-10 p-10 text-center"
            >
              {gameState.gameOver ? (
                <>
                  <ShieldAlert className="w-16 h-16 text-tron-red mb-6 animate-pulse" />
                  <h2 className="text-4xl font-bold text-tron-red mb-4 tracking-[0.3em]">DEREZZED</h2>
                  <p className="text-tron-blue/60 font-mono mb-10 text-sm uppercase tracking-widest">CONNECTION_TERMINATED // SCORE: {gameState.score}</p>
                  <button
                    onClick={() => {
                      resetGame();
                      onGameStart?.();
                    }}
                    className="group relative px-12 py-4 bg-transparent border border-tron-blue text-tron-blue font-bold text-sm tracking-[0.2em] hover:bg-tron-blue hover:text-black transition-all overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      <RotateCcw className="w-4 h-4" />
                      RE_INITIALIZE
                    </span>
                    <div className="absolute inset-0 bg-tron-blue/20 translate-y-full group-hover:translate-y-0 transition-transform" />
                  </button>
                </>
              ) : (
                <>
                  <Zap className="w-16 h-16 text-tron-blue mb-6 animate-pulse" />
                  <h2 className="text-4xl font-bold text-tron-blue mb-4 tracking-[0.3em]">STANDBY</h2>
                  <p className="text-tron-blue/40 font-mono mb-10 text-sm uppercase tracking-widest">WAITING_FOR_USER_INPUT...</p>
                  <button
                    onClick={() => {
                      setGameState(prev => ({ ...prev, isPaused: false }));
                      onGameStart?.();
                    }}
                    className="group relative px-12 py-4 bg-tron-blue text-black font-bold text-sm tracking-[0.2em] hover:bg-white transition-all shadow-[0_0_30px_rgba(0,229,255,0.3)]"
                  >
                    <span className="relative z-10">ENGAGE_CYCLE</span>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-12 text-[10px] font-mono text-tron-blue/40 uppercase tracking-[0.3em]">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-tron-blue shadow-[0_0_5px_#00e5ff]" />
          INPUT: ARROW_KEYS
        </div>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-tron-orange shadow-[0_0_5px_#ff8c00]" />
          ACTION: SPACE_BAR
        </div>
      </div>
    </div>
  );
}
