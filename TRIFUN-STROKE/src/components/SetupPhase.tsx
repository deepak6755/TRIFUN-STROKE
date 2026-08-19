import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  Users, 
  Shuffle, 
  RotateCcw, 
  ArrowRight, 
  ArrowLeft,
  Check, 
  Sparkles, 
  Sliders, 
  HelpCircle,
  Hash,
  Layers
} from 'lucide-react';
import { GameMode, AIDifficulty, PlayerData } from '../types';
import { generateRandomGrid, generateSequentialGrid } from '../utils/bingoLogic';
import { sound } from '../utils/sound';

interface SetupPhaseProps {
  gameMode: GameMode;
  setGameMode: (mode: GameMode) => void;
  aiDifficulty: AIDifficulty;
  setAiDifficulty: (diff: AIDifficulty) => void;
  p1: PlayerData;
  p2: PlayerData;
  onUpdateP1: (p: Partial<PlayerData>) => void;
  onUpdateP2: (p: Partial<PlayerData>) => void;
  onReadyToToss: () => void;
  onOpenRules: () => void;
  onBackToStart?: () => void;
}

export const SetupPhase: React.FC<SetupPhaseProps> = ({
  gameMode,
  setGameMode,
  aiDifficulty,
  setAiDifficulty,
  p1,
  p2,
  onUpdateP1,
  onUpdateP2,
  onReadyToToss,
  onOpenRules,
  onBackToStart,
}) => {
  const [activeSetupTab, setActiveSetupTab] = useState<'p1' | 'p2'>('p1');
  const [selectedNumToPlace, setSelectedNumToPlace] = useState<number | null>(null);

  const activePlayer = activeSetupTab === 'p1' ? p1 : p2;
  const updateActivePlayer = activeSetupTab === 'p1' ? onUpdateP1 : onUpdateP2;

  // Check how many numbers 1..25 are placed in active grid
  const currentGrid = activePlayer.grid || [];
  const placedNumbers = new Set(currentGrid.filter(n => n > 0));
  const isGridComplete = currentGrid.length === 25 && placedNumbers.size === 25;

  // Next available number to place in manual mode
  const nextUnplacedNum = Array.from({ length: 25 }, (_, i) => i + 1).find(
    n => !placedNumbers.has(n)
  );

  const isBothComplete = 
    p1.grid.length === 25 &&
    new Set(p1.grid.filter(n => n > 0)).size === 25 &&
    (gameMode === 'vs_ai' || (p2.grid.length === 25 && new Set(p2.grid.filter(n => n > 0)).size === 25));

  const handleCellClick = (index: number) => {
    sound.playClick();
    const newGrid = [...activePlayer.grid];
    const currentVal = newGrid[index];

    if (currentVal > 0) {
      // Cell already has a number: remove it
      newGrid[index] = 0;
      updateActivePlayer({ grid: newGrid });
    } else {
      // Empty cell: place selected number or next unplaced
      const numToPlace = selectedNumToPlace && !placedNumbers.has(selectedNumToPlace)
        ? selectedNumToPlace
        : nextUnplacedNum;

      if (numToPlace) {
        newGrid[index] = numToPlace;
        updateActivePlayer({ grid: newGrid });
        setSelectedNumToPlace(null);
      }
    }
  };

  const handleRandomFill = () => {
    sound.playClick();
    const randomized = generateRandomGrid();
    updateActivePlayer({ grid: randomized });
  };

  const handleSequentialFill = () => {
    sound.playClick();
    const seq = generateSequentialGrid();
    updateActivePlayer({ grid: seq });
  };

  const handleSpiralFill = () => {
    sound.playClick();
    const spiralIndices = [
      0, 1, 2, 3, 4,
      9, 14, 19, 24,
      23, 22, 21, 20,
      15, 10, 5,
      6, 7, 8,
      13, 18,
      17, 16,
      11,
      12
    ];
    const newGrid = new Array(25).fill(0);
    spiralIndices.forEach((gridIdx, valIndex) => {
      newGrid[gridIdx] = valIndex + 1;
    });
    updateActivePlayer({ grid: newGrid });
  };

  const handleClear = () => {
    sound.playClick();
    updateActivePlayer({ grid: new Array(25).fill(0) });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6" id="setup-view">
      {/* Top Banner: Mode & Difficulty Selection (Glass Frosted) */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 border border-white/15">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            {onBackToStart && (
              <button
                onClick={() => {
                  sound.playClick();
                  onBackToStart();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-sky-400 transition-colors mb-1 cursor-pointer"
                id="setup-back-to-start-btn"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Starting Screen</span>
              </button>
            )}
            <div>
              <span className="text-xs font-bold tracking-widest text-sky-400 uppercase">3D Match Setup</span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Create Your 5×5 Bingo Grids
              </h1>
              <p className="text-sm text-slate-300 mt-0.5">
                Fill each square with numbers 1 through 25. Custom arrangements or quick presets!
              </p>
            </div>
          </div>

          <button
            onClick={onOpenRules}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sky-400 hover:text-sky-300 font-semibold text-xs transition-colors cursor-pointer border border-white/10 self-start sm:self-auto shadow-xs"
            id="view-rules-setup-btn"
          >
            <HelpCircle className="w-4 h-4 text-sky-400" />
            <span>Official Rules</span>
          </button>
        </div>

        {/* Mode Selector Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => {
              sound.playClick();
              setGameMode('vs_ai');
              onUpdateP2({ name: 'AI Opponent', isAI: true, grid: generateRandomGrid() });
            }}
            className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all text-left cursor-pointer ${
              gameMode === 'vs_ai'
                ? 'border-sky-400/80 bg-sky-500/15 shadow-[0_0_20px_rgba(56,189,248,0.25)] ring-1 ring-sky-400/40 text-white font-bold'
                : 'border-white/10 hover:border-white/20 bg-black/30 text-slate-400'
            }`}
            id="setup-mode-ai-btn"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/30 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">Single Player (vs AI)</div>
              <div className="text-xs text-slate-400">Play against an intelligent computer bot</div>
            </div>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setGameMode('two_player');
              onUpdateP2({ name: 'Player 2', isAI: false, grid: generateRandomGrid() });
            }}
            className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all text-left cursor-pointer ${
              gameMode === 'two_player'
                ? 'border-indigo-400/80 bg-indigo-500/15 shadow-[0_0_20px_rgba(99,102,241,0.25)] ring-1 ring-indigo-400/40 text-white font-bold'
                : 'border-white/10 hover:border-white/20 bg-black/30 text-slate-400'
            }`}
            id="setup-mode-2p-btn"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">Pass & Play (2 Players)</div>
              <div className="text-xs text-slate-400">Two humans sharing the same screen</div>
            </div>
          </button>
        </div>
      </div>

      {/* Grid Configuration Card (Glass Frosted) */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 border border-white/15">
        {/* If 2 players, show tabs to switch between Player 1 and Player 2 setup */}
        {gameMode === 'two_player' && (
          <div className="flex rounded-2xl bg-black/40 p-1.5 border border-white/10">
            <button
              onClick={() => {
                sound.playClick();
                setActiveSetupTab('p1');
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeSetupTab === 'p1'
                  ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="setup-tab-p1-btn"
            >
              <span>{p1.name}'s Grid</span>
              {p1.grid.filter(n => n > 0).length === 25 ? (
                <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
              ) : (
                <span className="text-xs px-1.5 py-0.5 bg-black/30 text-slate-900 rounded-md font-mono font-bold">
                  {p1.grid.filter(n => n > 0).length}/25
                </span>
              )}
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveSetupTab('p2');
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeSetupTab === 'p2'
                  ? 'btn-3d-indigo bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="setup-tab-p2-btn"
            >
              <span>{p2.name}'s Grid</span>
              {p2.grid.filter(n => n > 0).length === 25 ? (
                <Check className="w-4 h-4 text-white stroke-[3]" />
              ) : (
                <span className="text-xs px-1.5 py-0.5 bg-black/30 text-white rounded-md font-mono font-bold">
                  {p2.grid.filter(n => n > 0).length}/25
                </span>
              )}
            </button>
          </div>
        )}

        {/* Player Name Input & Grid Completion Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-300">Player Name:</span>
            <input
              type="text"
              value={activePlayer.name}
              onChange={e => updateActivePlayer({ name: e.target.value })}
              maxLength={18}
              className="px-3.5 py-1.5 bg-black/40 border border-white/20 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
              placeholder="Enter name"
              id="player-name-input"
            />
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                isGridComplete
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              }`}
            >
              {isGridComplete ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Ready (25/25)</span>
                </>
              ) : (
                <>
                  <Hash className="w-3.5 h-3.5" />
                  <span>{placedNumbers.size} / 25 Placed</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Quick Arrangement Preset Toolbar */}
        <div className="flex flex-wrap items-center gap-2 p-2 bg-black/40 border border-white/10 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 px-2">Presets:</span>
          <button
            onClick={handleRandomFill}
            className="cell-3d flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-white/10 transition-all cursor-pointer"
            id="preset-random-btn"
          >
            <Shuffle className="w-3.5 h-3.5 text-sky-400" />
            <span>Random Scramble</span>
          </button>
          <button
            onClick={handleSequentialFill}
            className="cell-3d flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-white/10 transition-all cursor-pointer"
            id="preset-sequential-btn"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Sequential (1–25)</span>
          </button>
          <button
            onClick={handleSpiralFill}
            className="cell-3d flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-white/10 transition-all cursor-pointer"
            id="preset-spiral-btn"
          >
            <span>🌀 Spiral</span>
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-black/30 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 text-xs font-semibold rounded-xl border border-white/10 transition-colors cursor-pointer ml-auto"
            id="preset-clear-btn"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>Clear Grid</span>
          </button>
        </div>

        {/* 5x5 3D Interactive Board for setup */}
        <div className="flex flex-col items-center justify-center pt-2">
          <div className="grid grid-cols-5 gap-2.5 p-3.5 sm:p-4 bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl shadow-[inset_0_4px_12px_rgba(0,0,0,0.8)] w-full max-w-md aspect-square">
            {Array.from({ length: 25 }).map((_, idx) => {
              const val = activePlayer.grid[idx] || 0;
              return (
                <button
                  key={idx}
                  onClick={() => handleCellClick(idx)}
                  className={`cell-3d aspect-square rounded-2xl font-mono font-bold flex items-center justify-center text-lg sm:text-xl transition-all cursor-pointer select-none ${
                    val > 0
                      ? 'bg-gradient-to-br from-slate-800 to-slate-900 text-sky-300 shadow-md border border-sky-400/40 hover:border-sky-300'
                      : 'bg-black/40 hover:bg-white/5 text-slate-600 border border-white/5'
                  }`}
                  id={`setup-cell-${idx}`}
                >
                  {val > 0 ? (
                    val
                  ) : (
                    <span className="text-xs font-mono text-slate-600">
                      {idx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Click empty square to place next number, or click placed number to remove it.
          </p>
        </div>

        {/* Number Palette (Shows numbers 1-25 with placed status) */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Available Numbers (1–25):</span>
            <span className="text-slate-400">Tap to select specific number</span>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
            {Array.from({ length: 25 }, (_, i) => i + 1).map(num => {
              const isPlaced = placedNumbers.has(num);
              const isSelected = selectedNumToPlace === num;

              return (
                <button
                  key={num}
                  disabled={isPlaced}
                  onClick={() => {
                    sound.playClick();
                    setSelectedNumToPlace(num);
                  }}
                  className={`cell-3d w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${
                    isPlaced
                      ? 'bg-black/50 text-slate-600 line-through border border-white/5 cursor-not-allowed opacity-50'
                      : isSelected
                      ? 'btn-3d-sky bg-sky-400 text-slate-950 font-black ring-2 ring-sky-300 scale-110 z-10'
                      : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/10'
                  }`}
                  id={`palette-num-${num}`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ready to Begin Action */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-300">
            {isBothComplete
              ? '✨ All grids are set and verified. Ready to flip coin!'
              : '⚠️ Complete all 25 numbers for both players to start.'}
          </div>

          <button
            onClick={() => {
              if (isBothComplete) {
                sound.playClick();
                onReadyToToss();
              }
            }}
            disabled={!isBothComplete}
            className={`w-full sm:w-auto px-6 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isBothComplete
                ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black shadow-[0_0_25px_rgba(56,189,248,0.5)]'
                : 'bg-white/5 text-slate-600 border border-white/5 cursor-not-allowed'
            }`}
            id="proceed-to-coin-toss-btn"
          >
            <span>Proceed to 3D Coin Toss</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
