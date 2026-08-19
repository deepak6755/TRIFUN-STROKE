import React from 'react';
import { motion } from 'motion/react';
import { 
  Play, 
  Bot, 
  Users, 
  Sparkles, 
  HelpCircle, 
  BarChart3, 
  Palette, 
  ArrowRight, 
  Flame, 
  Settings2,
  Trophy,
  Zap,
  Layers,
  Gamepad2,
  Check
} from 'lucide-react';
import { GameMode, AIDifficulty, ThemeId, GameStats, ArcadeGame } from '../types';
import { sound } from '../utils/sound';
import { TrifunStrokeLogo } from './TrifunStrokeLogo';

interface StartScreenProps {
  selectedArcadeGame: ArcadeGame;
  setSelectedArcadeGame: (game: ArcadeGame) => void;
  gameMode: GameMode;
  setGameMode: (mode: GameMode) => void;
  aiDifficulty: AIDifficulty;
  setAiDifficulty: (diff: AIDifficulty) => void;
  onEnterSetup: () => void;
  onQuickStart: (mode: GameMode) => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  onOpenTheme: () => void;
  currentTheme: ThemeId;
  stats: GameStats;
}

const BINGO_LETTERS = [
  { letter: 'B', color: 'from-rose-500 to-red-600', shadow: 'shadow-rose-500/50', border: 'border-rose-300/60' },
  { letter: 'I', color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/50', border: 'border-amber-300/60' },
  { letter: 'N', color: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/50', border: 'border-emerald-300/60' },
  { letter: 'G', color: 'from-sky-500 to-cyan-600', shadow: 'shadow-sky-500/50', border: 'border-sky-300/60' },
  { letter: 'O', color: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/50', border: 'border-violet-300/60' },
];

const UNO_CHIPS = [
  { letter: 'U', color: 'from-rose-500 to-red-600', shadow: 'shadow-rose-500/50', border: 'border-rose-300/60' },
  { letter: 'N', color: 'from-amber-500 to-yellow-600', shadow: 'shadow-amber-500/50', border: 'border-amber-300/60' },
  { letter: 'O', color: 'from-sky-500 to-blue-600', shadow: 'shadow-sky-500/50', border: 'border-sky-300/60' },
  { letter: '!', color: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/50', border: 'border-emerald-300/60' },
];

const OXO_CHIPS = [
  { letter: 'O', color: 'from-sky-500 to-blue-600', shadow: 'shadow-sky-500/50', border: 'border-sky-300/60' },
  { letter: 'X', color: 'from-purple-500 to-indigo-600', shadow: 'shadow-purple-500/50', border: 'border-purple-300/60' },
  { letter: 'O', color: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-500/50', border: 'border-rose-300/60' },
];

export const StartScreen: React.FC<StartScreenProps> = ({
  selectedArcadeGame,
  setSelectedArcadeGame,
  gameMode,
  setGameMode,
  aiDifficulty,
  setAiDifficulty,
  onEnterSetup,
  onQuickStart,
  onOpenRules,
  onOpenStats,
  onOpenTheme,
  currentTheme,
  stats,
}) => {
  const handlePrimaryPlay = () => {
    sound.playClick();
    onQuickStart(gameMode);
  };

  const currentChips = selectedArcadeGame === 'bingo' ? BINGO_LETTERS : selectedArcadeGame === 'uno' ? UNO_CHIPS : OXO_CHIPS;

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-8 flex flex-col items-center justify-center space-y-6 sm:space-y-7 relative z-10" id="start-screen">
      {/* Trifun Stroke Master Brand Tag */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-purple-500/20 border border-white/20 shadow-md text-xs font-black text-sky-300 tracking-wider uppercase backdrop-blur-md font-brand"
      >
        <Sparkles className="w-4 h-4 text-sky-400" />
        <span>TRIFUN STROKE ARCADE SUITE</span>
      </motion.div>

      {/* Top Game Picker Tabs */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-1.5 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/15 grid grid-cols-3 gap-1.5 shadow-2xl max-w-lg w-full"
      >
        <button
          onClick={() => {
            sound.playClick();
            setSelectedArcadeGame('oxo');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer select-none flex items-center justify-center gap-2 ${
            selectedArcadeGame === 'oxo'
              ? 'btn-3d-indigo bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.5)] ring-1 ring-sky-300'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          id="tab-select-oxo"
        >
          <span>OXO & Tic-Tac</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setSelectedArcadeGame('bingo');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer select-none flex items-center justify-center gap-2 ${
            selectedArcadeGame === 'bingo'
              ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.5)] ring-1 ring-sky-300'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          id="tab-select-bingo"
        >
          <span>5×5 Bingo</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setSelectedArcadeGame('uno');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer select-none flex items-center justify-center gap-2 ${
            selectedArcadeGame === 'uno'
              ? 'btn-3d-rose bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)] ring-1 ring-rose-300'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          id="tab-select-uno"
        >
          <span>UNO Classic</span>
        </button>
      </motion.div>

      {/* Main Entrance Card */}
      <div className="w-full text-center space-y-6 relative">
        {/* Trifun Stroke Master Emblem Visual */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          whileHover={{ scale: 1.05, rotate: 2 }}
          className="flex justify-center cursor-pointer my-1"
          onClick={() => sound.playClick()}
        >
          <TrifunStrokeLogo size="lg" className="drop-shadow-[0_0_35px_rgba(56,189,248,0.45)]" />
        </motion.div>

        {/* Animated 3D Floating Chips */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-4.5 preserve-3d">
          {currentChips.map((item, idx) => (
            <motion.div
              key={`${selectedArcadeGame}-${item.letter}-${idx}`}
              initial={{ scale: 0, y: -40, rotateX: 60 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              transition={{ delay: idx * 0.07, type: 'spring', stiffness: 320, damping: 16 }}
              whileHover={{ scale: 1.18, rotateY: 180, y: -8 }}
              className={`cell-3d w-13 h-13 sm:w-18 sm:h-18 rounded-2xl sm:rounded-3xl bg-gradient-to-br ${item.color} text-white font-black text-2xl sm:text-4xl flex items-center justify-center ${item.shadow} border-2 ${item.border} select-none cursor-pointer relative overflow-hidden`}
              id={`letter-chip-${item.letter}-${idx}`}
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none" />
              <span className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">{item.letter}</span>
            </motion.div>
          ))}
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-2 max-w-xl mx-auto">
          <motion.h1 
            key={selectedArcadeGame}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-black text-white tracking-wider drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] font-brand"
          >
            {selectedArcadeGame === 'bingo' ? (
              <>5×5 NUMBER <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">BINGO</span></>
            ) : selectedArcadeGame === 'uno' ? (
              <>UNO <span className="bg-gradient-to-r from-rose-400 via-amber-300 to-sky-400 bg-clip-text text-transparent">CLASSIC 3D</span></>
            ) : (
              <>OXO & <span className="bg-gradient-to-r from-sky-400 via-purple-300 to-rose-400 bg-clip-text text-transparent">TIC-TAC-TOE</span></>
            )}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium drop-shadow-md"
          >
            {selectedArcadeGame === 'bingo'
              ? 'Match 5 lines, spell B-I-N-G-O, and hit the buzzer first to win!'
              : selectedArcadeGame === 'uno'
              ? 'Match colors & numbers, unleash Action cards & Wilds, and shout UNO!'
              : 'Form "O-X-O" words on 3×3/4×4/5×5 grids or play classic Tic-Tac-Toe!'}
          </motion.p>
        </div>

        {/* Game Mode Selector */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-md mx-auto p-1.5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/15 grid grid-cols-2 gap-1.5 shadow-2xl"
        >
          <button
            onClick={() => {
              sound.playClick();
              setGameMode('vs_ai');
            }}
            className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer select-none ${
              gameMode === 'vs_ai'
                ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black shadow-[0_0_20px_rgba(56,189,248,0.5)] ring-1 ring-sky-300'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="entrance-tab-ai"
          >
            <Bot className="w-4 h-4 stroke-[2.5]" />
            <span>Play vs AI Bot</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setGameMode('two_player');
            }}
            className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer select-none ${
              gameMode === 'two_player'
                ? 'btn-3d-indigo bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black shadow-[0_0_20px_rgba(99,102,241,0.5)] ring-1 ring-indigo-300'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="entrance-tab-2p"
          >
            <Users className="w-4 h-4 stroke-[2.5]" />
            <span>Pass & Play (2P)</span>
          </button>
        </motion.div>

        {/* AI Difficulty Options */}
        {gameMode === 'vs_ai' && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2"
          >
            <span className="text-xs text-slate-400 font-semibold mr-1">AI Intelligence:</span>
            {(['easy', 'medium', 'hard'] as AIDifficulty[]).map(diff => (
              <button
                key={diff}
                onClick={() => {
                  sound.playClick();
                  setAiDifficulty(diff);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer select-none ${
                  aiDifficulty === diff
                    ? 'btn-3d-sky bg-sky-400 text-slate-950 font-black shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 backdrop-blur-md'
                }`}
                id={`entrance-ai-${diff}-btn`}
              >
                {diff === 'hard' ? '🧠 Hard' : diff === 'medium' ? '⚡ Medium' : '🌱 Easy'}
              </button>
            ))}
          </motion.div>
        )}

        {/* MAIN PLAY BUTTON */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring' }}
          className="pt-2 max-w-sm mx-auto space-y-3.5"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={handlePrimaryPlay}
            className={`btn-3d-sky w-full py-4.5 sm:py-5 px-8 rounded-2xl sm:rounded-3xl font-black text-xl sm:text-2xl flex items-center justify-center gap-3.5 cursor-pointer select-none border-2 shadow-2xl ${
              selectedArcadeGame === 'uno'
                ? 'bg-gradient-to-r from-rose-500 via-red-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white border-rose-200 shadow-[0_0_35px_rgba(244,63,94,0.6)]'
                : selectedArcadeGame === 'oxo'
                ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-500 hover:from-indigo-400 hover:to-sky-400 text-white border-indigo-200 shadow-[0_0_35px_rgba(99,102,241,0.6)]'
                : 'bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 hover:from-sky-300 hover:to-cyan-200 text-slate-950 border-sky-100 shadow-[0_0_35px_rgba(56,189,248,0.6)]'
            }`}
            id="entrance-play-button"
          >
            <div className="w-9 h-9 rounded-full bg-slate-950/20 flex items-center justify-center shadow-inner">
              <Play className="w-5 h-5 fill-current ml-0.5 stroke-[2.5]" />
            </div>
            <span className="tracking-wider uppercase">
              {selectedArcadeGame === 'bingo' ? 'PLAY BINGO' : selectedArcadeGame === 'uno' ? 'PLAY UNO' : 'PLAY OXO'}
            </span>
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </motion.button>

          {/* Optional 5x5 Number Customization (if bingo selected) */}
          {selectedArcadeGame === 'bingo' && (
            <button
              onClick={() => {
                sound.playClick();
                onEnterSetup();
              }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-300 hover:text-sky-300 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 hover:border-sky-400/40 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              id="entrance-custom-setup-btn"
            >
              <Settings2 className="w-4 h-4 text-sky-400" />
              <span>Customize 5×5 Numbers (Manual Arrangement)</span>
            </button>
          )}
        </motion.div>
      </div>

      {/* Feature Badges */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3">
        {/* Quick Card 1 */}
        <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-xl hover:bg-white/8 transition-colors">
          <div className="cell-3d w-11 h-11 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0 font-black text-sm border border-sky-400/30">
            {selectedArcadeGame === 'bingo' ? '1–25' : selectedArcadeGame === 'uno' ? '7🂠' : 'OXO'}
          </div>
          <div>
            <div className="font-bold text-xs sm:text-sm text-white">
              {selectedArcadeGame === 'bingo' ? 'Call Any Number' : selectedArcadeGame === 'uno' ? '7 Starting Cards' : 'Form O-X-O Words'}
            </div>
            <div className="text-[11px] text-slate-300">
              {selectedArcadeGame === 'bingo' ? 'Marked on both sheets in real-time' : selectedArcadeGame === 'uno' ? 'Match color, number or symbol' : 'Score points across rows & cols'}
            </div>
          </div>
        </div>

        {/* Quick Card 2 */}
        <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-xl hover:bg-white/8 transition-colors">
          <div className="cell-3d w-11 h-11 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 font-black text-sm border border-indigo-400/30">
            {selectedArcadeGame === 'bingo' ? '5×' : selectedArcadeGame === 'uno' ? 'Wild' : '3×3'}
          </div>
          <div>
            <div className="font-bold text-xs sm:text-sm text-white">
              {selectedArcadeGame === 'bingo' ? '5 Lines = B-I-N-G-O' : selectedArcadeGame === 'uno' ? 'Action & Wild Cards' : 'Tic-Tac-Toe Mode'}
            </div>
            <div className="text-[11px] text-slate-300">
              {selectedArcadeGame === 'bingo' ? 'Horizontal, vertical, or diagonal' : selectedArcadeGame === 'uno' ? '+2, +4, Skips & Reverse attacks' : 'Connect 3 or 4 in a row to win'}
            </div>
          </div>
        </div>

        {/* Quick Card 3 */}
        <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-xl hover:bg-white/8 transition-colors">
          <div className="cell-3d w-11 h-11 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0 font-black text-sm border border-rose-400/30">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-xs sm:text-sm text-white">
              {selectedArcadeGame === 'bingo' ? 'Race to Buzzer' : selectedArcadeGame === 'uno' ? 'Shout UNO!' : 'Smart AI & 2P'}
            </div>
            <div className="text-[11px] text-slate-300">
              {selectedArcadeGame === 'bingo' ? 'First to declare wins the match' : selectedArcadeGame === 'uno' ? 'Empty your hand first to conquer' : 'Easy, medium, & hard difficulties'}
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Floating Bottom Bar */}
      <div className="w-full bg-white/5 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-white/10 text-xs shadow-xl">
        <div className="flex items-center gap-2 text-slate-300">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Session Record:</span>
          <span className="font-bold text-white">{stats.gamesPlayed} Matches</span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-400 font-bold">{stats.p1Wins} P1 Wins</span>
          <span className="text-slate-600">|</span>
          <span className="text-indigo-400 font-bold">{stats.p2Wins} P2/AI Wins</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRules}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white font-semibold flex items-center gap-1.5 border border-white/10 transition-colors cursor-pointer"
            id="entrance-rules-btn"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>Rules</span>
          </button>

          <button
            onClick={onOpenTheme}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white font-semibold flex items-center gap-1.5 border border-white/10 transition-colors cursor-pointer"
            id="entrance-themes-btn"
          >
            <Palette className="w-3.5 h-3.5 text-sky-400" />
            <span className="capitalize">{currentTheme === 'glass' ? 'Transparent Theme' : `${currentTheme} Theme`}</span>
          </button>

          <button
            onClick={onOpenStats}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white font-semibold flex items-center gap-1.5 border border-white/10 transition-colors cursor-pointer"
            id="entrance-stats-btn"
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Stats</span>
          </button>
        </div>
      </div>
    </div>
  );
};

