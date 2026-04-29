import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Point, CarSkin } from '../types';

interface CarCanvasProps {
  skin: CarSkin;
  isNight: boolean;
  onCoinCollect: () => void;
  onDamage: (amount: number) => void;
  onGameOver: () => void;
  isPaused: boolean;
  level: number;
  engineLevel: number;
}

interface GameObject {
  x: number;
  y: number;
  id: string;
  type?: 'hazard1' | 'hazard2';
}

export const CarCanvas: React.FC<CarCanvasProps> = ({ 
  skin, isNight, onCoinCollect, onDamage, onGameOver, isPaused, level, engineLevel 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Car physics state
  const carPos = useRef<Point>({ x: 0, y: 0 }); // Initialized in useEffect
  const carVel = useRef<Point>({ x: 0, y: 0 });
  const carAngle = useRef<number>(0);
  
  // Police state
  const policePos = useRef<Point>({ x: -200, y: -200 });
  const policeAngle = useRef<number>(0);

  // Game objects
  const coins = useRef<GameObject[]>([]);
  const hazards = useRef<GameObject[]>([]);
  const trails = useRef<{ x: number, y: number, alpha: number, isDrift: boolean }[]>([]);
  const mousePos = useRef<Point>({ x: 400, y: 300 });

  // Controls state
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    // Center car on start
    if (canvasRef.current) {
      carPos.current = { 
        x: canvasRef.current.width / 2 || 400, 
        y: canvasRef.current.height / 2 || 300 
      };
    }
  }, []);

  const spawnCoin = useCallback(() => {
    if (coins.current.length >= 15) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    coins.current.push({
      id: Math.random().toString(36),
      x: Math.random() * (canvas.width - 40) + 20,
      y: Math.random() * (canvas.height - 40) + 20,
    });
  }, []);

  const spawnHazard = useCallback(() => {
    if (hazards.current.length > 5 + level) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    hazards.current.push({
      id: Math.random().toString(36),
      x: Math.random() * (canvas.width - 40) + 20,
      y: Math.random() * (canvas.height - 40) + 20,
      type: Math.random() > 0.5 ? 'hazard1' : 'hazard2'
    });
  }, [level]);

  const update = useCallback((time: number) => {
    if (isPaused) {
      requestRef.current = requestAnimationFrame(update);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Inputs
    const isUp = keys.current['w'] || keys.current['arrowup'];
    const isDown = keys.current['s'] || keys.current['arrowdown'];
    const isLeft = keys.current['a'] || keys.current['arrowleft'];
    const isRight = keys.current['d'] || keys.current['arrowright'];
    const isDrifting = keys.current['v'] || keys.current[' '];

    // 2. Rotation / Steering
    const speed = Math.sqrt(carVel.current.x**2 + carVel.current.y**2);
    const rotationPower = (isDrifting ? 0.08 : 0.05) * (speed / 5);
    
    if (isLeft) carAngle.current -= rotationPower;
    if (isRight) carAngle.current += rotationPower;

    // 3. Acceleration / Physics
    const speedBoost = 1 + (engineLevel * 0.1);
    const accel = (isUp ? skin.speed * speedBoost * 0.08 : (isDown ? -skin.speed * 0.04 : 0));
    
    const ax = Math.cos(carAngle.current) * accel;
    const ay = Math.sin(carAngle.current) * accel;

    carVel.current.x += ax;
    carVel.current.y += ay;

    const friction = isDrifting ? 0.98 : 0.95;
    carVel.current.x *= friction;
    carVel.current.y *= friction;

    carPos.current.x += carVel.current.x;
    carPos.current.y += carVel.current.y;

    // Boundary checks + Damage
    let hitWall = false;
    if (carPos.current.x < 0) { carPos.current.x = 0; carVel.current.x *= -0.5; hitWall = true; }
    if (carPos.current.x > canvas.width) { carPos.current.x = canvas.width; carVel.current.x *= -0.5; hitWall = true; }
    if (carPos.current.y < 0) { carPos.current.y = 0; carVel.current.y *= -0.5; hitWall = true; }
    if (carPos.current.y > canvas.height) { carPos.current.y = canvas.height; carVel.current.y *= -0.5; hitWall = true; }
    if (hitWall) onDamage(10);

    // 4. Police AI
    const pdx = carPos.current.x - policePos.current.x;
    const pdy = carPos.current.y - policePos.current.y;
    const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
    
    // Police is now slightly slower than player's base speed
    const policeSpeed = (skin.speed * 0.6) + (level * 0.05);
    if (pdist > 0) {
      policeAngle.current = Math.atan2(pdy, pdx);
      policePos.current.x += Math.cos(policeAngle.current) * policeSpeed * 0.4;
      policePos.current.y += Math.sin(policeAngle.current) * policeSpeed * 0.4;
    }

    if (pdist < 40) onGameOver();

    // Drifting Trails
    if (speed > 1) {
      trails.current.push({ 
        x: carPos.current.x, 
        y: carPos.current.y, 
        alpha: isDrifting ? 0.8 : 0.2,
        isDrift: isDrifting
      });
      if (trails.current.length > (isDrifting ? 150 : 60)) trails.current.shift();
    }

    // Coin Collection
    coins.current = coins.current.filter(coin => {
      const d = Math.sqrt((coin.x - carPos.current.x)**2 + (coin.y - carPos.current.y)**2);
      if (d < 30) {
        onCoinCollect();
        return false;
      }
      return true;
    });

    // Hazard Collection
    hazards.current = hazards.current.filter(h => {
      const d = Math.sqrt((h.x - carPos.current.x)**2 + (h.y - carPos.current.y)**2);
      if (d < 30) {
        onDamage(15);
        return false;
      }
      return true;
    });

    // 5. Drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background Grid
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Draw Trails
    trails.current.forEach((t, i) => {
      t.alpha *= 0.97;
      ctx.lineWidth = t.isDrift ? 6 : 4;
      ctx.strokeStyle = isNight 
        ? `rgba(200, 200, 255, ${t.alpha})` 
        : `rgba(50, 50, 50, ${t.alpha})`;
      
      if (t.isDrift) {
        ctx.strokeStyle = isNight 
          ? `rgba(34, 211, 238, ${t.alpha})` 
          : `rgba(0, 0, 0, ${t.alpha})`;
      }

      ctx.beginPath();
      const prev = trails.current[i-1] || t;
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
    });

    // Draw Coins
    coins.current.forEach(coin => {
      ctx.fillStyle = '#fbbf24';
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'rgba(251, 191, 36, 0.5)';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Draw Hazards
    hazards.current.forEach(h => {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 24px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(h.type === 'hazard1' ? '1' : '2', h.x, h.y + 8);
    });

    // Draw Police
    ctx.save();
    ctx.translate(policePos.current.x, policePos.current.y);
    ctx.rotate(policeAngle.current);
    
    ctx.fillStyle = '#1e3a8a'; // Deep blue
    ctx.fillRect(-18, -12, 36, 24);
    
    // Flashing lights
    const flash = Math.sin(time / 50) > 0;
    ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
    ctx.fillRect(8, -10, 6, 20);

    ctx.restore();

    // Draw Player Car
    ctx.save();
    ctx.translate(carPos.current.x, carPos.current.y);
    ctx.rotate(carAngle.current);
    
    if (isDrifting) {
      ctx.transform(1, 0, 0.2, 1, 0, 0);
    }

    ctx.shadowBlur = 20;
    ctx.shadowColor = skin.color;
    ctx.fillStyle = skin.color;
    ctx.fillRect(-15, -10, 30, 20);
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(5, -8, 8, 16);

    ctx.fillStyle = '#111';
    ctx.fillRect(-12, -12, 6, 4);
    ctx.fillRect(-12, 8, 6, 4);
    
    ctx.save();
    ctx.translate(11, 0);
    let turnAngle = 0;
    if (isLeft) turnAngle = -0.6;
    if (isRight) turnAngle = 0.6;
    const wheelAngle = isDrifting ? turnAngle * 1.5 : turnAngle;
    
    ctx.save();
    ctx.translate(0, -10); ctx.rotate(wheelAngle); ctx.fillRect(-3, -2, 6, 4); ctx.restore();
    ctx.save();
    ctx.translate(0, 10); ctx.rotate(wheelAngle); ctx.fillRect(-3, -2, 6, 4); ctx.restore();
    ctx.restore();

    ctx.restore();

    requestRef.current = requestAnimationFrame(update);
  }, [skin, onCoinCollect, onDamage, onGameOver, isPaused, isNight, level, engineLevel]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    const coinInt = setInterval(spawnCoin, 1500);
    const hazardInt = setInterval(spawnHazard, 3000);
    
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    const handleResize = () => {
      if (canvasRef.current && canvasRef.current.parentElement) {
        canvasRef.current.width = canvasRef.current.parentElement.clientWidth;
        canvasRef.current.height = canvasRef.current.parentElement.clientHeight;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      clearInterval(coinInt);
      clearInterval(hazardInt);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
    };
  }, [update, spawnCoin, spawnHazard]);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as React.MouseEvent).clientX - rect.left;
      y = (e as React.MouseEvent).clientY - rect.top;
    }
    
    mousePos.current = { x, y };
  };

  return (
    <canvas
      id="game-canvas"
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      className="w-full h-full cursor-crosshair touch-none"
    />
  );
};
