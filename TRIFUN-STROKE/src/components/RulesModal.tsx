import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X as CloseIcon, 
  BookOpen as BookIcon, 
  Zap as ZapIcon, 
  CheckCircle2 as CheckIcon, 
  Layers as LayersIcon,
  Flame,
  Gamepad2
} from 'lucide-react';
import { ArcadeGame } from '../types';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultGame?: ArcadeGame;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose, defaultGame = 'bingo' }) => {
  const [activeTab, setActiveTab] = useState<ArcadeGame>(defaultGame);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="glass-panel glass-card-reflection rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-white/20 overflow-hidden text-slate-100"
          id="rules-modal"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gradient-to-r from-sky-500 via-indigo-600 to-rose-600 text-white">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-black/30 rounded-xl border border-white/20 shadow-xs">
                <BookIcon className="w-5 h-5 text-sky-200" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight">Game Rulebook</h2>
                <p className="text-xs text-sky-100 font-medium">Official instructions & winning conditions</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Close rules"
              id="close-rules-btn"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Game Selector Tabs */}
          <div className="flex border-b border-white/10 bg-black/40 p-2 gap-2">
            <button
              onClick={() => setActiveTab('bingo')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'bingo'
                  ? 'btn-3d-sky bg-sky-400 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              5×5 Bingo
            </button>
            <button
              onClick={() => setActiveTab('uno')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'uno'
                  ? 'btn-3d-rose bg-rose-500 text-white font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              UNO Classic
            </button>
            <button
              onClick={() => setActiveTab('oxo')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'oxo'
                  ? 'btn-3d-indigo bg-indigo-500 text-white font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              OXO & Tic-Tac
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-6 text-slate-200 text-sm leading-relaxed">
            {activeTab === 'bingo' && (
              <>
                {/* Quick summary banner */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/40 border border-white/10 rounded-2xl p-3.5 text-center shadow-inner">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Players</span>
                    <span className="text-base font-extrabold text-white">2 Players / AI</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Grid</span>
                    <span className="text-base font-mono font-bold text-sky-400">5×5 (25 cells)</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Numbers</span>
                    <span className="text-base font-mono font-bold text-sky-400">1 to 25</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Win Goal</span>
                    <span className="text-base font-extrabold text-white">5 Lines + BINGO!</span>
                  </div>
                </div>

                {/* Rule 1: Objective */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 text-xs font-black border border-sky-400/40">1</span>
                    <h3>Objective</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    Be the first player to complete <strong className="text-white">5 lines</strong> (Horizontal, Vertical, or Diagonal) on your 5×5 grid, spell out all letters of <strong className="text-sky-400 font-bold">B-I-N-G-O</strong>, and declare victory by clicking the <strong className="text-sky-400 font-bold">"BINGO!"</strong> buzzer button.
                  </p>
                </div>

                {/* Rule 2: Setup */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 text-xs font-black border border-sky-400/40">2</span>
                    <h3>Grid Setup</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    Both players fill their 5×5 grids with numbers ranging from <strong className="text-white">1 to 25</strong> without duplicates. You may arrange numbers randomly, sequentially, or manually.
                  </p>
                </div>

                {/* Rule 3: Gameplay */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 text-xs font-black border border-sky-400/40">3</span>
                    <h3>Gameplay Procedure</h3>
                  </div>
                  <div className="pl-8 space-y-2 text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckIcon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span><strong className="text-white">Turn-based:</strong> Take turns choosing any available number (1–25).</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckIcon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span><strong className="text-white">Marked for Both:</strong> Once called, that number is crossed out on <strong className="text-white">both players' grids</strong> simultaneously.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckIcon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span><strong className="text-white">5 Lines = Win:</strong> 5 full lines unlocks your BINGO buzzer!</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'uno' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/40 border border-white/10 rounded-2xl p-3.5 text-center shadow-inner">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Hand Size</span>
                    <span className="text-base font-extrabold text-white">7 Cards Each</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Deck</span>
                    <span className="text-base font-mono font-bold text-rose-400">108 Cards</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Colors</span>
                    <span className="text-base font-bold text-amber-400">🔴 🔵 🟢 🟡</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Win Goal</span>
                    <span className="text-base font-extrabold text-white">Empty Hand!</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black border border-rose-400/40">1</span>
                    <h3>How to Play</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    Match the top card on the Discard pile by either <strong className="text-white">color</strong>, <strong className="text-white">number</strong>, or <strong className="text-white">action symbol</strong>. If you cannot play, draw a card from the deck.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black border border-rose-400/40">2</span>
                    <h3>Action & Wild Cards</h3>
                  </div>
                  <div className="pl-8 space-y-2 text-slate-300">
                    <div><strong className="text-rose-400">Draw Two (+2):</strong> Opponent draws 2 cards and loses their turn.</div>
                    <div><strong className="text-amber-400">Skip:</strong> Skips the opponent's turn.</div>
                    <div><strong className="text-sky-400">Reverse:</strong> Reverses turn direction.</div>
                    <div><strong className="text-purple-400">Wild & Wild Draw 4:</strong> Change active color to anything, or force opponent to draw 4!</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black border border-rose-400/40">3</span>
                    <h3>Calling UNO!</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    When you have only 1 card left, shout <strong className="text-rose-400 font-bold">UNO!</strong> before playing your last card to claim victory!
                  </p>
                </div>
              </>
            )}

            {activeTab === 'oxo' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/40 border border-white/10 rounded-2xl p-3.5 text-center shadow-inner">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Modes</span>
                    <span className="text-base font-extrabold text-white">OXO / Tic-Tac</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Grids</span>
                    <span className="text-base font-mono font-bold text-indigo-400">3×3, 4×4, 5×5</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Letters</span>
                    <span className="text-base font-bold text-sky-400">Place 'O' or 'X'</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-400 font-bold">Win Goal</span>
                    <span className="text-base font-extrabold text-white">Most O-X-O Words</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-black border border-indigo-400/40">1</span>
                    <h3>OXO Word Builder Mode</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    On your turn, choose either letter <strong className="text-sky-400">'O'</strong> or <strong className="text-purple-400">'X'</strong> and place it on any empty square. Whenever you complete a contiguous <strong className="text-white font-bold">"O - X - O"</strong> in any row, column, or diagonal, you score 1 point and get another turn!
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold text-base">
                    <span className="cell-3d flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-black border border-indigo-400/40">2</span>
                    <h3>Tic-Tac-Toe Mode</h3>
                  </div>
                  <p className="pl-8 text-slate-300">
                    Classic alignment game: Player 1 plays <strong className="text-sky-400 font-bold">X</strong> and Player 2 plays <strong className="text-rose-400 font-bold">O</strong>. Connect 3 in a row (or 4 on larger 5×5 grids) to win immediately!
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-black/40 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="btn-3d-sky px-5 py-2.5 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 text-sm font-black rounded-xl cursor-pointer"
              id="got-it-rules-btn"
            >
              Got it, let's play!
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

