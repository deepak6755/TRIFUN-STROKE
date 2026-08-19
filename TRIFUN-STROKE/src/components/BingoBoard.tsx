import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Check, X as CloseIcon, Eye, EyeOff, Sparkles, HelpCircle, Layers } from 'lucide-react';
import { sound } from '../utils/sound';

interface BingoBoardProps {
  playerName: string;
  grid: number[];
  markedNumbers: Set<number>;
  completedLines: number[][];
  lastCalledNumber: number | null;
  isCurrentTurn: boolean;
  canPickNumber: boolean;
  onPickNumber: (num: number) => void;
  isAI?: boolean;
  isOpponentView?: boolean;
  hideGridNumbers?: boolean;
  onToggleHide?: () => void;
  accentColor?: 'orange' | 'indigo';
}

export const BingoBoard: React.FC<BingoBoardProps> = ({
  playerName,
  grid,
  markedNumbers,
  completedLines,
  lastCalledNumber,
  isCurrentTurn,
  canPickNumber,
  onPickNumber,
  isAI = false,
  isOpponentView = false,
  hideGridNumbers = false,
  onToggleHide,
  accentColor = 'orange',
}) => {
  // 3D Tilt interactive state
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate subtle 3D angles (max ~6 degrees)
    const rotateY = ((x - centerX) / centerX) * 5;
    const rotateX = -((y - centerY) / centerY) * 5;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  // Set of cell indices that belong to completed lines
  const completedCellIndices = new Set<number>();
  completedLines.forEach(line => {
    line.forEach(idx => completedCellIndices.add(idx));
  });

  const handleCellClick = (num: number) => {
    if (!canPickNumber || markedNumbers.has(num)) return;
    onPickNumber(num);
  };

  const isOrange = accentColor === 'orange';

  return (
    <div
      ref={boardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out',
      }}
      className={`glass-panel glass-card-reflection rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col items-center relative transition-shadow ${
        isCurrentTurn
          ? isOrange
            ? 'border-sky-400/50 ring-2 ring-sky-400/30 shadow-[0_0_35px_rgba(56,189,248,0.25)]'
            : 'border-indigo-400/50 ring-2 ring-indigo-400/30 shadow-[0_0_35px_rgba(99,102,241,0.25)]'
          : 'border-white/10'
      }`}
      id={`bingo-board-${playerName.replace(/\s+/g, '-').toLowerCase()}`}
    >
      {/* Subtle 3D Depth Indicator Badge */}
      <div className="w-full flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
                <span>{playerName}</span>
                {isCurrentTurn && (
                  <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping inline-block" />
                )}
              </h3>
              {isAI && (
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 bg-slate-800/80 border border-slate-700/80 text-slate-300 rounded-full shadow-inner">
                  AI BOT
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400 font-medium">
              {isCurrentTurn
                ? canPickNumber
                  ? '🎯 Choose an unmarked number'
                  : '⏳ Waiting for move...'
                : 'Opponent turn'}
            </span>
          </div>
        </div>

        {/* Visibility Toggle for Pass & Play */}
        {onToggleHide && (
          <button
            onClick={onToggleHide}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-white/10 rounded-xl transition-all cursor-pointer shadow-sm hover:scale-102"
            id={`toggle-hide-btn-${playerName.replace(/\s+/g, '-').toLowerCase()}`}
          >
            {hideGridNumbers ? (
              <>
                <Eye className="w-3.5 h-3.5 text-sky-400" />
                <span>Show Grid</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                <span>Hide Board</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* 3D 5x5 Grid Canvas & Recessed Board Tray */}
      <div className="relative w-full max-w-sm aspect-square preserve-3d">
        <div className="grid grid-cols-5 gap-2 p-3 sm:p-3.5 bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl shadow-[inset_0_4px_12px_rgba(0,0,0,0.8)] w-full h-full">
          {grid.map((num, index) => {
            const isMarked = markedNumbers.has(num);
            const isLastCalled = lastCalledNumber === num;
            const isInCompletedLine = completedCellIndices.has(index);

            return (
              <button
                key={index}
                disabled={!canPickNumber || isMarked}
                onClick={() => handleCellClick(num)}
                className={`relative aspect-square rounded-2xl font-bold font-mono text-base sm:text-xl flex items-center justify-center transition-all select-none overflow-hidden ${
                  hideGridNumbers
                    ? 'bg-slate-900/60 text-transparent border border-white/5 cursor-default'
                    : isMarked
                    ? isInCompletedLine
                      ? isOrange
                        ? 'cell-3d-completed-sky bg-gradient-to-br from-sky-400 via-cyan-400 to-sky-600 text-slate-950 border border-sky-200 font-black'
                        : 'cell-3d-completed-indigo bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700 text-white border border-indigo-200 font-black'
                      : 'cell-3d-marked bg-slate-950/80 text-slate-600 border border-white/5'
                    : canPickNumber
                    ? 'cell-3d bg-slate-800/80 hover:bg-sky-500/25 text-white hover:text-sky-300 border border-white/15 hover:border-sky-400/80 active:translate-y-1 cursor-pointer'
                    : 'bg-slate-900/40 text-slate-500 border border-white/5 cursor-default'
                } ${isLastCalled ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950 z-10 shadow-[0_0_20px_rgba(56,189,248,0.7)]' : ''}`}
                id={`cell-${playerName.replace(/\s+/g, '-').toLowerCase()}-${index}`}
              >
                {/* 3D Top Bevel Specular Sheen */}
                <span className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

                {/* Number Display */}
                {hideGridNumbers ? (
                  <span className="text-slate-600 text-xs">🔒</span>
                ) : (
                  <span className="drop-shadow-sm">{num}</span>
                )}

                {/* 3D Stamped Cross-Out Token Animation if Marked */}
                {isMarked && !hideGridNumbers && (
                  <motion.div
                    initial={{ scale: 2.2, opacity: 0, rotate: -25 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div
                      className={`w-full h-full flex items-center justify-center drop-shadow-md ${
                        isInCompletedLine ? 'text-slate-950' : 'text-rose-400'
                      }`}
                    >
                      <CloseIcon className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
                    </div>
                  </motion.div>
                )}

                {/* 3D Last Called Beacon */}
                {isLastCalled && !hideGridNumbers && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,1)] animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Board Footer Summary */}
      <div className="w-full flex items-center justify-between text-xs text-slate-400 mt-3 px-1">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
          Marked: <strong className="text-slate-200 font-mono">{markedNumbers.size}/25</strong>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Lines Done: <strong className="text-slate-200 font-mono">{completedLines.length}/5</strong>
        </span>
      </div>
    </div>
  );
};
