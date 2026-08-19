import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Zap, Flame, Trophy } from 'lucide-react';
import { sound } from '../utils/sound';

interface BingoTrackerProps {
  playerName: string;
  isAI?: boolean;
  bingoCount: number;
  completedLinesCount: number;
  hasClaimedBingo: boolean;
  onClaimBingo: () => void;
  isCurrentTurn: boolean;
  accentColor?: 'orange' | 'indigo';
}

const BINGO_LETTERS = [
  { letter: 'B', lineLabel: '1st Line', color: 'from-rose-500 to-red-600', shadow: 'shadow-rose-500/40' },
  { letter: 'I', lineLabel: '2nd Line', color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/40' },
  { letter: 'N', lineLabel: '3rd Line', color: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/40' },
  { letter: 'G', lineLabel: '4th Line', color: 'from-sky-500 to-cyan-600', shadow: 'shadow-sky-500/40' },
  { letter: 'O', lineLabel: '5th Line', color: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/40' },
];

export const BingoTracker: React.FC<BingoTrackerProps> = ({
  playerName,
  isAI = false,
  bingoCount,
  completedLinesCount,
  hasClaimedBingo,
  onClaimBingo,
  isCurrentTurn,
  accentColor = 'orange',
}) => {
  const isEligibleToWin = completedLinesCount >= 5 && !hasClaimedBingo;

  const handleClaim = () => {
    if (isEligibleToWin) {
      sound.playBingoDeclare();
      onClaimBingo();
    }
  };

  const isOrange = accentColor === 'orange';

  return (
    <div
      className={`glass-panel glass-card-reflection rounded-3xl p-4 sm:p-5 transition-all ${
        isEligibleToWin
          ? 'bg-gradient-to-b from-rose-950/40 via-amber-950/30 to-black/60 border-rose-500/60 shadow-[0_0_30px_rgba(244,63,94,0.3)] ring-2 ring-rose-500/40'
          : isCurrentTurn
          ? isOrange
            ? 'border-sky-400/50 shadow-[0_0_25px_rgba(56,189,248,0.2)] ring-1 ring-sky-400/30'
            : 'border-indigo-400/50 shadow-[0_0_25px_rgba(99,102,241,0.2)] ring-1 ring-indigo-400/30'
          : 'border-white/10 shadow-xl'
      }`}
      id={`bingo-tracker-${playerName.replace(/\s+/g, '-').toLowerCase()}`}
    >
      {/* Header Info */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isCurrentTurn
                ? isOrange
                  ? 'bg-sky-400 animate-pulse shadow-[0_0_10px_rgba(56,189,248,1)]'
                  : 'bg-indigo-400 animate-pulse shadow-[0_0_10px_rgba(129,140,248,1)]'
                : 'bg-slate-700'
            }`}
          />
          <span className="text-sm font-bold text-white tracking-wide truncate">{playerName}</span>
          {isAI && (
            <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/80 text-slate-300 text-[10px] font-mono font-bold rounded-full">
              BOT
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          <span className="text-slate-400">Lines:</span>
          <span
            className={`px-2.5 py-0.5 rounded-lg font-mono font-bold ${
              completedLinesCount >= 5
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : isOrange
                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
            }`}
          >
            {completedLinesCount} / 5
          </span>
        </div>
      </div>

      {/* 3D B-I-N-G-O Letters Track */}
      <div className="grid grid-cols-5 gap-2 my-2.5 preserve-3d">
        {BINGO_LETTERS.map((item, index) => {
          const isUnlocked = completedLinesCount > index;
          return (
            <motion.div
              key={item.letter}
              animate={
                isUnlocked
                  ? { 
                      scale: [1, 1.18, 1],
                      rotateY: [0, 180, 360],
                      transition: { duration: 0.6, ease: 'easeInOut' }
                    }
                  : {}
              }
              className={`relative rounded-2xl flex flex-col items-center justify-center p-2 sm:p-2.5 transition-all select-none overflow-hidden ${
                isUnlocked
                  ? `bg-gradient-to-br ${item.color} text-white shadow-lg ${item.shadow} border border-white/40 font-black cell-3d`
                  : 'bg-slate-950/60 text-slate-600 border border-white/5 shadow-inner'
              }`}
              id={`tracker-letter-${item.letter}-${index}`}
            >
              {/* 3D Glossy Reflection Sheen */}
              <span className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

              {/* 3D Ribbon Stamped Stripe */}
              {isUnlocked && (
                <motion.div 
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  className="absolute inset-x-1.5 top-1/2 -translate-y-1/2 h-1 bg-white/80 rounded-full shadow-sm" 
                />
              )}
              
              <span className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-md">
                {item.letter}
              </span>
              
              <span className={`text-[9px] font-bold uppercase mt-0.5 ${isUnlocked ? 'text-white/90 drop-shadow-xs' : 'text-slate-600'}`}>
                {item.lineLabel}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Critical Action: Tactile 3D "CLAIM BINGO!" Buzzer */}
      <div className="mt-3.5">
        {isEligibleToWin ? (
          isAI ? (
            <div className="w-full py-3 px-4 bg-gradient-to-r from-rose-600/30 to-amber-600/30 border border-rose-500/50 text-rose-300 font-black text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg animate-pulse">
              <Flame className="w-4 h-4 text-rose-400 fill-rose-400" />
              <span className="uppercase tracking-wider">AI Bot reached 5 lines & declaring BINGO!</span>
            </div>
          ) : (
            <motion.button
              onClick={handleClaim}
              animate={{ 
                scale: [1, 1.03, 1],
                boxShadow: [
                  '0 0 0 0 rgba(244, 63, 94, 0.6)',
                  '0 0 0 14px rgba(244, 63, 94, 0)',
                  '0 0 0 0 rgba(244, 63, 94, 0.6)'
                ] 
              }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-rose-600 via-amber-500 to-sky-500 text-white font-black text-base rounded-2xl shadow-[0_8px_25px_rgba(244,63,94,0.5)] flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 active:translate-y-1 active:shadow-md border border-white/40"
              id={`claim-bingo-btn-${playerName.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <Flame className="w-5 h-5 text-yellow-300 fill-yellow-300 animate-bounce" />
              <span className="tracking-wide uppercase drop-shadow-sm">SMASH "BINGO!" TO WIN!</span>
              <Sparkles className="w-5 h-5 text-yellow-200" />
            </motion.button>
          )
        ) : hasClaimedBingo ? (
          <div className="w-full py-2.5 px-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-sm rounded-2xl text-center flex items-center justify-center gap-1.5 shadow-md">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span>BINGO DECLARED!</span>
          </div>
        ) : (
          <div className="w-full py-2 px-3 bg-black/30 border border-white/5 rounded-xl text-center text-xs font-medium text-slate-400 backdrop-blur-xs">
            {completedLinesCount === 4
              ? '🔥 1 Line away from BINGO eligibility!'
              : `${5 - completedLinesCount} more line(s) required to declare BINGO`}
          </div>
        )}
      </div>
    </div>
  );
};
