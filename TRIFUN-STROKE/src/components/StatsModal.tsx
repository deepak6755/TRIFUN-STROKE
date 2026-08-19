import React from 'react';
import { Trophy, BarChart3, X, RotateCcw } from 'lucide-react';
import { GameStats } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  onResetStats: () => void;
  p1Name: string;
  p2Name: string;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  onResetStats,
  p1Name,
  p2Name,
}) => {
  if (!isOpen) return null;

  const winRateP1 =
    stats.gamesPlayed > 0 ? Math.round((stats.p1Wins / stats.gamesPlayed) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <div
        className="glass-panel glass-card-reflection rounded-3xl shadow-2xl max-w-md w-full p-6 border border-white/20 text-slate-100"
        id="stats-modal"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/20 text-sky-300 border border-sky-400/30 rounded-xl shadow-xs">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Session Statistics</h3>
              <p className="text-xs text-slate-300">Track records across played games</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
            id="close-stats-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Metrics */}
        <div className="grid grid-cols-3 gap-3 my-6 text-center">
          <div className="bg-black/40 border border-white/10 rounded-2xl p-3 shadow-inner">
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Games</span>
            <span className="text-2xl font-mono font-black text-white">{stats.gamesPlayed}</span>
          </div>
          <div className="bg-sky-500/15 border border-sky-400/30 rounded-2xl p-3 shadow-sm">
            <span className="text-[11px] font-bold uppercase text-sky-300 block truncate">
              {p1Name}
            </span>
            <span className="text-2xl font-mono font-black text-sky-300">{stats.p1Wins}</span>
          </div>
          <div className="bg-indigo-500/15 border border-indigo-400/30 rounded-2xl p-3 shadow-sm">
            <span className="text-[11px] font-bold uppercase text-indigo-300 block truncate">
              {p2Name}
            </span>
            <span className="text-2xl font-mono font-black text-indigo-300">{stats.p2Wins}</span>
          </div>
        </div>

        {/* Win Rate Progress Bar */}
        <div className="space-y-1.5 mb-6">
          <div className="flex justify-between text-xs font-bold text-slate-300">
            <span>{p1Name} Win Rate</span>
            <span className="font-mono text-sky-400">{winRateP1}%</span>
          </div>
          <div className="w-full h-3 bg-black/50 border border-white/10 rounded-full overflow-hidden flex shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-cyan-400 transition-all duration-500 shadow-[0_0_8px_rgba(56,189,248,0.7)]"
              style={{ width: `${winRateP1}%` }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <button
            onClick={onResetStats}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 cursor-pointer transition-colors"
            id="reset-stats-btn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Stats</span>
          </button>
          <button
            onClick={onClose}
            className="btn-3d-sky px-4 py-2 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 text-xs font-black rounded-xl cursor-pointer"
            id="done-stats-btn"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
