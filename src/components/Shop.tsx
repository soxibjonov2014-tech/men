import React, { useState } from 'react';
import { CarSkin, UpgradeState } from '../types';
import { SKINS, GAME_CONFIG } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Check, Lock, X, Zap, Battery, RotateCcw } from 'lucide-react';

interface ShopProps {
  coins: number;
  unlockedSkins: string[];
  currentSkinId: string;
  upgrades: UpgradeState;
  onSelect: (skinId: string) => void;
  onBuy: (skin: CarSkin) => void;
  onUpgrade: (type: keyof UpgradeState) => void;
  onResetProgress: () => void;
  onClose: () => void;
  isOpen: boolean;
}

export const Shop: React.FC<ShopProps> = ({
  coins, unlockedSkins, currentSkinId, upgrades, onSelect, onBuy, onUpgrade, onResetProgress, onClose, isOpen
}) => {
  const [tab, setTab] = useState<'skins' | 'upgrades'>('skins');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="shop-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/80 backdrop-blur-xl"
        >
          <motion.div 
            initial={{ y: 40, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            className="w-full max-w-2xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(34,211,238,0.1)] relative"
          >
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <div className="flex flex-col">
                <div className="flex gap-4 mb-2">
                  <button 
                    onClick={() => setTab('skins')}
                    className={`text-[10px] font-black tracking-[0.5em] uppercase transition-colors ${tab === 'skins' ? 'text-cyan-400' : 'text-white/20'}`}
                  >Garage</button>
                  <button 
                    onClick={() => setTab('upgrades')}
                    className={`text-[10px] font-black tracking-[0.5em] uppercase transition-colors ${tab === 'upgrades' ? 'text-cyan-400' : 'text-white/20'}`}
                  >Upgrades</button>
                </div>
                <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">
                  {tab === 'skins' ? 'Vehicle Style' : 'Pro Mods'}
                </h3>
              </div>
              <div className="flex items-center gap-6">
                <div className="bg-white/10 px-6 py-2 rounded-full border border-white/20 flex items-center gap-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-black font-bold text-[10px]">$</div>
                  <span className="font-bold text-white tracking-widest">{coins}</span>
                </div>
                <button
                  onClick={onClose}
                  className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {tab === 'skins' ? SKINS.map((skin) => {
                const isUnlocked = unlockedSkins.includes(skin.id);
                const isSelected = currentSkinId === skin.id;
                const canAfford = coins >= skin.price;

                return (
                  <motion.div
                    key={skin.id}
                    whileHover={{ y: -4, backgroundColor: 'rgba(255,255,255,0.08)' }}
                    className={`relative p-6 rounded-[2rem] border-2 transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'border-cyan-500 bg-white/10 shadow-[0_0_30px_rgba(34,211,238,0.2)]'
                        : 'border-white/5 bg-white/5 hover:border-white/20'
                    }`}
                    onClick={() => isUnlocked ? onSelect(skin.id) : null}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 blur-[40px] opacity-20 -mr-16 -mt-16 rounded-full" style={{ backgroundColor: skin.color }} />
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-black text-xl italic text-white uppercase tracking-tighter">{skin.name}</h3>
                          <div className="flex gap-2 mt-2">
                             <div className="px-2 py-0.5 bg-white/5 rounded text-[8px] font-bold text-white/40 tracking-widest uppercase">Spd: {skin.speed}</div>
                             <div className="px-2 py-0.5 bg-white/5 rounded text-[8px] font-bold text-white/40 tracking-widest uppercase">Drift: {skin.driftFactor*100}%</div>
                          </div>
                        </div>
                        <div className="w-12 h-12 rounded-2xl border-2 border-white/20 shadow-xl" style={{ backgroundColor: skin.color }} />
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        {!isUnlocked ? (
                          <button onClick={(e) => { e.stopPropagation(); if (canAfford) onBuy(skin); }} disabled={!canAfford}
                            className={`flex items-center gap-3 px-6 py-2 rounded-xl font-black transition-all text-xs tracking-widest uppercase ${canAfford ? 'bg-white text-black hover:scale-105 active:scale-95' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}>
                            <Lock className="w-3 h-3" />
                            <span>{skin.price}</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 text-cyan-400 font-black uppercase tracking-[0.2em] text-[10px]">
                            <Check className="w-4 h-4" />
                            <span>Available</span>
                          </div>
                        )}
                        {isSelected && <span className="text-cyan-400 font-bold text-[10px] uppercase tracking-widest bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">Equipped</span>}
                      </div>
                    </div>
                  </motion.div>
                );
              }) : (
                <>
                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-rose-500/20 rounded-2xl text-rose-500">
                        <Zap className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-white italic uppercase tracking-tighter">Nitro Engine</h4>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Level {upgrades.engine}</p>
                      </div>
                    </div>
                    <p className="text-xs text-white/60">Increases top speed and acceleration by +10% per level.</p>
                    <button 
                      onClick={() => onUpgrade('engine')}
                      disabled={coins < (upgrades.engine + 1) * GAME_CONFIG.UPGRADE_BASE_COST}
                      className="mt-4 w-full bg-cyan-500 text-black py-4 rounded-2xl font-black uppercase italic tracking-tighter shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale transition-all"
                    >
                      UPGRADE (${(upgrades.engine + 1) * GAME_CONFIG.UPGRADE_BASE_COST})
                    </button>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-cyan-500/20 rounded-2xl text-cyan-500">
                        <Battery className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-white italic uppercase tracking-tighter">Armor Plate</h4>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Level {upgrades.battery}</p>
                      </div>
                    </div>
                    <p className="text-xs text-white/60">Increases maximum health bar by +20 HP per level.</p>
                    <button 
                      onClick={() => onUpgrade('battery')}
                      disabled={coins < (upgrades.battery + 1) * GAME_CONFIG.UPGRADE_BASE_COST}
                      className="mt-4 w-full bg-cyan-500 text-black py-4 rounded-2xl font-black uppercase italic tracking-tighter shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale transition-all"
                    >
                      UPGRADE (${(upgrades.battery + 1) * GAME_CONFIG.UPGRADE_BASE_COST})
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 bg-black/20 flex justify-center border-t border-white/5">
               <button 
                onClick={() => {
                  if (confirm("Haqiqatan ham hamma natijalaringizni o'chirib yubormoqchimisiz?")) {
                    onResetProgress();
                  }
                }}
                className="text-[10px] text-white/20 hover:text-rose-500 flex items-center gap-2 font-black uppercase tracking-widest px-4 py-2 transition-colors"
               >
                 <RotateCcw className="w-3 h-3" />
                 Reset Progress
               </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
