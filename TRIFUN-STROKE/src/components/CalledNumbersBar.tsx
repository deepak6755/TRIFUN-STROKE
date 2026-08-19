import React from 'react';
import { History, Hash, Sparkles } from 'lucide-react';
import { MoveRecord } from '../types';

interface CalledNumbersBarProps {
  markedNumbers: Set<number>;
  history: MoveRecord[];
  p1Name: string;
  p2Name: string;
  lastCalledNumber: number | null;
}

export const CalledNumbersBar: React.FC<CalledNumbersBarProps> = ({
  markedNumbers,
  history,
  p1Name,
  p2Name,
  lastCalledNumber,
}) => {
  return (
    <div className="glass-panel glass-card-reflection rounded-3xl p-4 sm:p-5 shadow-2xl space-y-4" id="called-numbers-panel">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
            <Hash className="w-3.5 h-3.5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Number Call Tracker (1–25)
          </h4>
        </div>
        <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-lg">
          {markedNumbers.size} / 25 Called
        </span>
      </div>

      {/* 1..25 3D Number Tokens */}
      <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
        {Array.from({ length: 25 }, (_, i) => i + 1).map(num => {
          const isCalled = markedNumbers.has(num);
          const isLast = lastCalledNumber === num;

          return (
            <div
              key={num}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center transition-all select-none ${
                isLast
                  ? 'btn-3d-sky bg-gradient-to-tr from-sky-400 to-cyan-300 text-slate-950 ring-2 ring-sky-300 ring-offset-2 ring-offset-slate-950 font-black shadow-[0_0_16px_rgba(56,189,248,0.8)] scale-110 z-10'
                  : isCalled
                  ? 'cell-3d-marked bg-black/50 text-slate-600 line-through border border-white/5 opacity-60'
                  : 'cell-3d bg-slate-800/80 hover:bg-slate-700/90 text-slate-200 border border-white/10'
              }`}
              id={`tracker-pill-${num}`}
            >
              {num}
            </div>
          );
        })}
      </div>

      {/* Move History Log (Recent 6 Moves) */}
      {history.length > 0 && (
        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <History className="w-3 h-3 text-slate-400" />
            <span>Recent Turns</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {history
              .slice(-6)
              .reverse()
              .map((move) => (
                <div
                  key={move.turnNumber}
                  className="px-2.5 py-1 bg-black/40 border border-white/10 rounded-xl text-xs flex items-center gap-1.5 text-slate-300 font-medium backdrop-blur-xs shadow-xs"
                >
                  <span className="text-slate-500 font-mono text-[10px]">#{move.turnNumber}</span>
                  <span className="font-bold text-white">
                    {move.by === 'p1' ? p1Name : p2Name}
                  </span>
                  <span className="text-slate-400">called</span>
                  <span className="px-1.5 py-0.2 bg-sky-500/20 text-sky-400 font-mono font-bold rounded-md border border-sky-500/40 shadow-xs">
                    {move.number}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
