import React, { useState, useEffect, useCallback } from 'react';
import { GameState, CarSkin, UpgradeState } from './types';
import { SKINS, GAME_CONFIG, LEVEL_REQUIREMENTS } from './constants';
import { HUD } from './components/HUD';
import { Shop } from './components/Shop';
import { CarCanvas } from './components/CarCanvas';
import { motion, AnimatePresence } from 'motion/react';

const STORAGE_KEY = 'drift_quest_state_v1';

export default function App() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const defaults: GameState = {
      coins: 0,
      unlockedSkins: ['classic-red'],
      currentSkinId: 'classic-red',
      isNight: false,
      highScore: 0,
      health: 100,
      level: 1,
      status: 'START',
      upgrades: { engine: 0, battery: 0 }
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...defaults,
          ...parsed,
          upgrades: {
            ...defaults.upgrades,
            ...(parsed.upgrades || {})
          }
        };
      } catch (e) {
        return defaults;
      }
    }
    return defaults;
  });

  const [isShopOpen, setIsShopOpen] = useState(false);
  const [score, setScore] = useState(0);
  const [survivalTimer, setSurvivalTimer] = useState(0);

  // Survival Reward Logic (20s)
  useEffect(() => {
    if (state.status !== 'PLAYING' || isShopOpen) {
      setSurvivalTimer(0);
      return;
    }

    const interval = setInterval(() => {
      setSurvivalTimer(prev => {
        if (prev >= 200) { // 20 seconds (100ms * 200)
          const reward = 100 * Math.pow(2, state.level - 1);
          setState(s => ({ ...s, coins: s.coins + reward }));
          return 0; // Reset timer after reward
        }
        return prev + 1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [state.status, state.level, isShopOpen]);

  // Restart logic
  const handleRestart = () => {
    setState(prev => ({
      ...prev,
      health: 100 + (prev.upgrades.battery * 20),
      status: 'PLAYING',
    }));
    setScore(0);
    setSurvivalTimer(0);
  };

  const handleResetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const handleGameOver = () => {
    setState(prev => ({
      ...prev,
      status: 'GAMEOVER',
      highScore: Math.max(prev.highScore, score)
    }));
  };

  const handleDamage = (amount: number) => {
    setState(prev => {
      const newHealth = Math.max(0, prev.health - amount);
      if (newHealth <= 0 && prev.status === 'PLAYING') {
        setTimeout(handleGameOver, 0);
      }
      return { ...prev, health: newHealth };
    });
  };

  // Level Progression
  useEffect(() => {
    const req = LEVEL_REQUIREMENTS[state.level - 1] || Infinity;
    if (score >= req && state.level < 20) {
      setState(prev => ({ ...prev, level: prev.level + 1 }));
    }
  }, [score, state.level]);

  // Persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Day/Night Cycle
  useEffect(() => {
    if (state.status !== 'PLAYING') return;
    const interval = setInterval(() => {
      setState(prev => ({ ...prev, isNight: !prev.isNight }));
    }, GAME_CONFIG.DAY_NIGHT_DURATION);
    return () => clearInterval(interval);
  }, [state.status]);

  // Score growth while moving
  useEffect(() => {
    if (isShopOpen || state.status !== 'PLAYING') return;
    const interval = setInterval(() => {
      setScore(prev => prev + 1);
    }, 100);
    return () => clearInterval(interval);
  }, [isShopOpen, state.status]);

  const handleCoinCollect = useCallback(() => {
    setState(prev => ({ ...prev, coins: prev.coins + 1 }));
    setScore(prev => prev + 100);
  }, []);

  const handleBuySkin = (skin: CarSkin) => {
    if (state.coins >= skin.price) {
      setState(prev => ({
        ...prev,
        coins: prev.coins - skin.price,
        unlockedSkins: [...prev.unlockedSkins, skin.id],
        currentSkinId: skin.id
      }));
    }
  };

  const handleUpgrade = (type: keyof UpgradeState) => {
    const currentLevel = state.upgrades[type];
    const cost = (currentLevel + 1) * GAME_CONFIG.UPGRADE_BASE_COST;
    if (state.coins >= cost) {
      setState(prev => ({
        ...prev,
        coins: prev.coins - cost,
        upgrades: {
          ...prev.upgrades,
          [type]: currentLevel + 1
        }
      }));
    }
  };

  const handleSelectSkin = (skinId: string) => {
    setState(prev => ({ ...prev, currentSkinId: skinId }));
  };

  const currentSkin = SKINS.find(s => s.id === state.currentSkinId) || SKINS[0];

  return (
    <div 
      id="app-root"
      className={`relative w-full h-screen overflow-hidden transition-colors duration-1000 ${
        state.isNight ? 'bg-[#0F172A]' : 'bg-slate-200'
      }`}
    >
      {/* Background Gradients From Design */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute inset-0 transition-opacity duration-1000 ${state.isNight ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#312E81]" />
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/20 blur-[120px] rounded-full" />
        </div>
      </div>

      {/* Game Stage */}
      <div id="game-stage" className="absolute inset-0 z-0">
        <CarCanvas 
          key={state.status === 'PLAYING' ? 'active' : 'idle'}
          skin={currentSkin} 
          isNight={state.isNight} 
          onCoinCollect={handleCoinCollect}
          onDamage={handleDamage}
          onGameOver={handleGameOver}
          isPaused={isShopOpen || state.status !== 'PLAYING'}
          level={state.level}
          engineLevel={state.upgrades.engine}
        />
      </div>

      {/* Lighting Overlays */}
      <AnimatePresence>
        {state.isNight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none z-10"
          >
             {/* Glowing shadow effect for the car area */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[200px] bg-cyan-500/10 blur-[100px] rounded-full" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient Vignette & Border Overlay */}
      <div className="absolute inset-0 pointer-events-none z-20 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)] shadow-[inset_0_0_100px_rgba(0,0,0,0.4)]" />
      <div className="absolute inset-0 pointer-events-none z-20 border-[32px] border-white/5 mix-blend-overlay" />

      {/* Title Decoration */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 text-center pointer-events-none z-10 opacity-20">
         <h1 className="text-8xl font-black italic tracking-tighter uppercase text-white leading-none">DRIFT QUEST</h1>
         <p className="text-cyan-400 tracking-[1em] text-[10px] font-bold uppercase">Tokyo Midnight Edition</p>
      </div>

      {/* Survival Reward Timer - Visual Indicator */}
      {state.status === 'PLAYING' && !isShopOpen && (
        <div className="absolute top-44 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex flex-col items-center gap-1">
             <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-cyan-400 tabular-nums italic">
                  {Math.max(0, 20 - (survivalTimer / 10)).toFixed(1)}s
                </span>
             </div>
             <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  className="h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  animate={{ width: `${(survivalTimer / 200) * 100}%` }}
                />
             </div>
             <span className="text-[8px] font-black tracking-widest text-white/40 uppercase">Next Reward</span>
          </div>
        </div>
      )}

      {/* HUD */}
      <HUD 
        coins={state.coins} 
        isNight={state.isNight} 
        score={score}
        health={state.health}
        maxHealth={100 + (state.upgrades.battery * 20)}
        level={state.level}
        status={state.status}
        onOpenShop={() => setIsShopOpen(true)}
        onStart={handleRestart}
        onRestartCurrent={handleRestart}
      />

      {/* Garage Menu */}
      <Shop 
        isOpen={isShopOpen}
        coins={state.coins}
        unlockedSkins={state.unlockedSkins}
        currentSkinId={state.currentSkinId}
        upgrades={state.upgrades}
        onBuy={handleBuySkin}
        onSelect={handleSelectSkin}
        onUpgrade={handleUpgrade}
        onResetProgress={handleResetProgress}
        onClose={() => setIsShopOpen(false)}
      />

      {/* Start Message - Transient Overlay */}
      <AnimatePresence>
        {!isShopOpen && score < 20 && state.status === 'PLAYING' &&  (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 bottom-44 flex justify-center z-30 pointer-events-none"
          >
            <div className="px-10 py-4 bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-full font-bold text-[10px] uppercase tracking-widest">
              Use WASD to Drive | Space/V to Drift
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
