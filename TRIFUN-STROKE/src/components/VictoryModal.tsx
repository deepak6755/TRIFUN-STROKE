import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, ArrowRight, Eye, Sparkles, CheckCircle2, Flame, Layers } from 'lucide-react';
import { PlayerData, GameMode } from '../types';
import { sound } from '../utils/sound';

interface VictoryModalProps {
  isOpen: boolean;
  winner: PlayerData | null;
  loser: PlayerData | null;
  gameMode: GameMode;
  totalTurns: number;
  markedNumbers: Set<number>;
  onRematch: () => void;
  onNewGame: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  winner,
  loser,
  gameMode,
  totalTurns,
  markedNumbers,
  onRematch,
  onNewGame,
}) => {
  useEffect(() => {
    if (isOpen && winner) {
      sound.playWinFanfare();

      // Trigger Confetti explosion
      try {
        const duration = 2.5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        const interval = setInterval(() => {
          const timeLeft = animationEnd - Date.now();
          if (timeLeft <= 0) {
            return clearInterval(interval);
          }
          const particleCount = 50 * (timeLeft / duration);
          confetti({
            ...defaults,
            particleCount,
            origin: { x: 0.2, y: 0.6 },
            colors: ['#38bdf8', '#818cf8', '#ec4899', '#f59e0b'],
          });
          confetti({
            ...defaults,
            particleCount,
            origin: { x: 0.8, y: 0.6 },
            colors: ['#38bdf8', '#818cf8', '#ec4899', '#f59e0b'],
          });
        }, 250);

        return () => clearInterval(interval);
      } catch {
        // Safe fallback
      }
    }
  }, [isOpen, winner]);

  if (!isOpen || !winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="glass-panel glass-card-reflection rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col border border-white/20 overflow-hidden text-slate-100"
        id="victory-modal"
      >
        {/* Banner Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-sky-500 via-cyan-500 to-indigo-600 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ scale: 0, rotateY: 180 }}
              animate={{ scale: 1, rotateY: 0 }}
              transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
              className="cell-3d w-16 h-16 rounded-3xl bg-black/40 backdrop-blur-md flex items-center justify-center shadow-2xl border border-white/30 mb-3"
            >
              <Trophy className="w-9 h-9 text-amber-300 fill-amber-300 drop-shadow-md" />
            </motion.div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-sky-100 mb-1">
              B-I-N-G-O! Victory Declared
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-md">
              {winner.name} Wins!
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 mt-1 max-w-md font-medium">
              Completed 5 lines, spelled B-I-N-G-O, and declared victory in {totalTurns} turns!
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10 bg-black/30 text-center py-3">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Turns
            </span>
            <span className="text-lg font-mono font-bold text-white">{totalTurns}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Winner Lines
            </span>
            <span className="text-lg font-mono font-bold text-sky-400">{winner.completedLines.length}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Opponent Lines
            </span>
            <span className="text-lg font-mono font-bold text-slate-400">{loser ? loser.completedLines.length : 0}</span>
          </div>
        </div>

        {/* Board Comparison View */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-sky-400" />
              <span>Final 5×5 Board Comparison</span>
            </h3>
            <span className="text-xs text-slate-400">
              Numbers marked: <strong className="text-white font-mono">{markedNumbers.size}/25</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Winner Board */}
            <div className="bg-black/40 border border-sky-400/40 rounded-2xl p-3.5 space-y-2 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  {winner.name} (Winner)
                </span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-sky-500/20 text-sky-300 rounded-full border border-sky-500/30">
                  {winner.completedLines.length} Lines
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 aspect-square bg-black/50 rounded-xl p-2 border border-white/10">
                {winner.grid.map((num, i) => {
                  const isMarked = markedNumbers.has(num);
                  return (
                    <div
                      key={i}
                      className={`cell-3d aspect-square rounded-lg flex items-center justify-center font-mono font-bold text-xs ${
                        isMarked
                          ? 'bg-gradient-to-br from-sky-400 to-cyan-400 text-slate-950 font-black shadow-[0_0_8px_rgba(56,189,248,0.5)] border border-sky-200'
                          : 'bg-slate-800/80 text-slate-400 border border-white/5'
                      }`}
                    >
                      {num}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Loser Board */}
            {loser && (
              <div className="bg-black/30 border border-white/10 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {loser.name} {loser.isAI ? '(AI)' : ''}
                  </span>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-slate-800/80 text-slate-400 rounded-full border border-white/10">
                    {loser.completedLines.length} Lines
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 aspect-square bg-black/50 rounded-xl p-2 border border-white/10">
                  {loser.grid.map((num, i) => {
                    const isMarked = markedNumbers.has(num);
                    return (
                      <div
                        key={i}
                        className={`aspect-square rounded-lg flex items-center justify-center font-mono font-bold text-xs ${
                          isMarked
                            ? 'cell-3d-marked bg-black/60 text-slate-500 line-through border border-white/5'
                            : 'cell-3d bg-slate-800/60 text-slate-400 border border-white/5'
                        }`}
                      >
                        {num}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 sm:p-6 bg-black/40 border-t border-white/10 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onRematch}
            className="btn-3d-sky flex-1 py-3 px-4 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
            id="rematch-btn"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>Rematch (Keep Same Grids)</span>
          </button>
          <button
            onClick={onNewGame}
            className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm rounded-2xl border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="new-setup-btn"
          >
            <span>New Grids Setup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
