import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Dices, ArrowRight, Layers } from 'lucide-react';
import { sound } from '../utils/sound';
import { PlayerId } from '../types';

interface CoinTossModalProps {
  isOpen: boolean;
  p1Name: string;
  p2Name: string;
  onComplete: (firstPlayer: PlayerId) => void;
}

export const CoinTossModal: React.FC<CoinTossModalProps> = ({
  isOpen,
  p1Name,
  p2Name,
  onComplete,
}) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [rotations, setRotations] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setIsFlipping(false);
      setWinner(null);
      setRotations(0);
    }
  }, [isOpen]);

  const handleFlip = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    sound.playCoinFlip();

    const chosen: PlayerId = Math.random() < 0.5 ? 'p1' : 'p2';
    // 5 to 7 full 360-degree rotations plus final side
    const extraRotations = 1800 + (chosen === 'p1' ? 0 : 180);
    setRotations(extraRotations);

    setTimeout(() => {
      setWinner(chosen);
      setIsFlipping(false);
      sound.playLineComplete();
    }, 2200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 15 }}
        className="glass-panel glass-card-reflection rounded-3xl shadow-2xl max-w-md w-full p-6 text-center border border-white/20 overflow-hidden text-slate-100"
        id="coin-toss-modal"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-full text-xs font-bold uppercase tracking-wider mb-2 shadow-xs">
          <Dices className="w-3.5 h-3.5" /> Turn Decider
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">3D Coin Toss</h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 mb-6">
          Flip the dual-sided coin to determine who picks the opening number!
        </p>

        {/* 3D Coin & Shadow Arc Container */}
        <div className="py-6 flex flex-col justify-center items-center perspective-1000">
          <motion.div
            className="w-32 h-32 relative preserve-3d cursor-pointer select-none"
            animate={{ 
              rotateY: rotations,
              y: isFlipping ? [0, -60, 0] : 0,
              scale: isFlipping ? [1, 1.15, 1] : 1
            }}
            transition={{ 
              duration: 2.2, 
              ease: [0.25, 1, 0.5, 1] 
            }}
            onClick={!winner && !isFlipping ? handleFlip : undefined}
          >
            {/* FRONT FACE (P1 Heads) */}
            <div className="absolute inset-0 rounded-full backface-hidden flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.5)] border-4 border-sky-300 bg-gradient-to-br from-sky-400 via-cyan-300 to-blue-600 text-slate-950 p-2">
              <div className="w-full h-full rounded-full border-2 border-dashed border-slate-950/40 flex flex-col items-center justify-center shadow-inner">
                <span className="text-3xl font-black tracking-tighter">B</span>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest">HEADS</span>
              </div>
            </div>

            {/* BACK FACE (P2 Tails) */}
            <div 
              className="absolute inset-0 rounded-full backface-hidden flex items-center justify-center shadow-[0_0_30px_rgba(129,140,248,0.5)] border-4 border-indigo-300 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-700 text-white p-2"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <div className="w-full h-full rounded-full border-2 border-dashed border-white/40 flex flex-col items-center justify-center shadow-inner">
                <span className="text-2xl font-black tracking-tighter">5×5</span>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-indigo-100">TAILS</span>
              </div>
            </div>
          </motion.div>

          {/* Dynamic 3D Ground Shadow */}
          <motion.div 
            className="w-24 h-4 bg-black/60 rounded-full blur-md mt-4"
            animate={{
              scale: isFlipping ? [1, 0.5, 1] : 1,
              opacity: isFlipping ? [0.6, 0.2, 0.6] : 0.6
            }}
            transition={{ duration: 2.2, ease: [0.25, 1, 0.5, 1] }}
          />
        </div>

        {/* Matchup Badges */}
        <div className="flex items-center justify-center gap-3 my-4">
          <div
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              winner === 'p1'
                ? 'bg-sky-500 text-slate-950 border-sky-200 shadow-[0_0_15px_rgba(56,189,248,0.5)] font-black'
                : 'bg-black/40 text-slate-400 border-white/10'
            }`}
          >
            {p1Name} (Heads)
          </div>
          <span className="text-xs font-bold text-slate-500">VS</span>
          <div
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              winner === 'p2'
                ? 'bg-indigo-500 text-white border-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.5)] font-black'
                : 'bg-black/40 text-slate-400 border-white/10'
            }`}
          >
            {p2Name} (Tails)
          </div>
        </div>

        {/* Action Button or Winner Announcement */}
        {!winner ? (
          <button
            onClick={handleFlip}
            disabled={isFlipping}
            className="btn-3d-sky w-full py-3.5 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black text-base rounded-2xl cursor-pointer disabled:opacity-50"
            id="flip-coin-btn"
          >
            {isFlipping ? 'Flipping 3D Token...' : '🪙 Flip Coin to Decide'}
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="p-3.5 bg-emerald-500/15 border border-emerald-400/40 rounded-2xl text-emerald-300 shadow-md">
              <div className="flex items-center justify-center gap-1.5 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>{winner === 'p1' ? p1Name : p2Name} Won the Toss!</span>
              </div>
              <p className="text-xs text-emerald-400 mt-0.5">
                {winner === 'p1' ? p1Name : p2Name} selects the opening number.
              </p>
            </div>

            <button
              onClick={() => onComplete(winner)}
              className="btn-3d-sky w-full py-3.5 bg-gradient-to-r from-sky-400 via-cyan-400 to-sky-500 text-slate-950 font-black text-base rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
              id="start-match-btn"
            >
              <span>Begin Game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
