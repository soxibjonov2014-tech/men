import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon, ShoppingCart, Trophy, Heart, Play, RotateCcw } from 'lucide-react';
import { GameStatus } from '../types';

interface HUDProps {
  coins: number;
  isNight: boolean;
  score: number;
  health: number;
  maxHealth: number;
  level: number;
  status: GameStatus;
  onOpenShop: () => void;
  onStart: () => void;
  onRestartCurrent: () => void;
}

export const HUD: React.FC<HUDProps> = ({ 
  coins, isNight, score, health, maxHealth, level, status, onOpenShop, onStart, onRestartCurrent 
}) => {
  const hpPercent = (health / maxHealth) * 100;

  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-40 p-6 flex flex-col justify-between">
        {/* Top Bar */}
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <motion.div 
                id="score-display"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3 rounded-full shadow-[0_0_30px_rgba(34,211,238,0.1)] pointer-events-auto"
              >
                <div className="flex items-center gap-4">
                  <Trophy className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-white/40 tracking-[0.2em]">Score</p>
                    <p className="text-2xl font-black text-white tabular-nums italic">
                      {score.toLocaleString()}
                    </p>
                  </div>
                </div>
              </motion.div>

              {status === 'PLAYING' && (
                <button
                  onClick={onRestartCurrent}
                  className="p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-white pointer-events-auto transition-colors"
                  title="Restart Current Race"
                >
                  <RotateCcw className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Health Bar */}
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="w-64 h-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-full overflow-hidden pointer-events-auto"
            >
              <motion.div 
                animate={{ width: `${hpPercent}%`, backgroundColor: health < 30 ? '#ef4444' : '#22d3ee' }}
                className="h-full shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-colors"
              />
            </motion.div>
          </div>

          <div className="flex flex-col items-end gap-3 pointer-events-auto">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-2 rounded-full text-white flex items-center gap-3">
              <span className="text-[10px] font-black tracking-widest text-white/40 uppercase">Level</span>
              <span className="font-black text-xl italic">{level}/20</span>
            </div>

            <motion.div 
              id="day-night-indicator"
              animate={{ 
                backgroundColor: isNight ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.1)',
                borderColor: isNight ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.2)'
              }}
              className="p-3 rounded-2xl backdrop-blur-xl border flex items-center gap-3"
            >
              <div className={`px-4 py-1 rounded-lg text-[10px] font-black tracking-widest ${!isNight ? 'bg-white/20 text-white' : 'text-white/40'}`}>DAY</div>
              <div className={`px-4 py-1 rounded-lg text-[10px] font-black tracking-widest ${isNight ? 'bg-white/20 text-white' : 'text-white/40'}`}>NIGHT</div>
            </motion.div>

            <motion.div 
              id="coin-counter"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3 rounded-full flex items-center gap-4 shadow-xl pointer-events-auto"
            >
              <div className="w-6 h-6 bg-yellow-400 rounded-full shadow-[0_0_15px_rgba(250,204,21,0.5)] flex items-center justify-center text-black font-bold text-[10px]">$</div>
              <span className="text-xl font-bold text-white tracking-widest tabular-nums">{coins}</span>
            </motion.div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex justify-center">
          <motion.button
            id="shop-trigger"
            whileHover={{ scale: 1.05, backgroundColor: 'rgba(34, 211, 238, 1)' }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenShop}
            className="bg-cyan-500 text-black px-12 py-5 rounded-[2rem] shadow-[0_20px_50px_rgba(34,211,238,0.3)] pointer-events-auto flex flex-col items-center group transition-all"
          >
            <span className="text-3xl font-black italic tracking-tighter">GARAGE</span>
            <span className="text-[10px] font-bold tracking-[0.2em] opacity-70 uppercase">Modify Vehicle</span>
          </motion.button>
        </div>
      </div>

      {/* Start/GameOver Overlay */}
      <AnimatePresence>
        {status !== 'PLAYING' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-6"
          >
            <div className="text-center max-w-md w-full">
              <motion.h2 
                initial={{ y: -20 }} 
                animate={{ y: 0 }}
                className="text-6xl font-black italic text-white tracking-tighter uppercase mb-2"
              >
                {status === 'START' ? 'Drift Quest' : 'Game Over'}
              </motion.h2>
              <p className="text-cyan-400 font-bold tracking-[0.5em] text-xs uppercase mb-12">
                {status === 'START' ? 'Tokyo Midnight Edition' : 'Police Caught You!'}
              </p>

              {status === 'GAMEOVER' && (
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-1">Last Score</p>
                  <p className="text-4xl font-black text-white italic">{score}</p>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onStart}
                className="w-full bg-white text-black py-6 rounded-[2rem] font-black text-2xl italic tracking-tighter flex items-center justify-center gap-4 shadow-[0_0_50px_rgba(255,255,255,0.2)]"
              >
                {status === 'START' ? <Play className="w-8 h-8 fill-current" /> : <RotateCcw className="w-8 h-8" />}
                {status === 'START' ? 'START MISSION' : 'RESTART'}
              </motion.button>

              <button 
                onClick={onOpenShop}
                className="mt-6 text-white/40 font-bold text-xs uppercase tracking-widest hover:text-white transition-colors"
              >
                Enter Garage to Upgrade
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
