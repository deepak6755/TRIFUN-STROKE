import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  BookOpen, 
  BarChart3, 
  RotateCcw, 
  Bot, 
  Users, 
  Sparkles, 
  Palette, 
  Home, 
  Layers, 
  Gamepad2,
  Smartphone,
  Maximize,
  Minimize
} from 'lucide-react';
import { GameMode, AIDifficulty, GamePhase, ThemeId, ArcadeGame } from '../types';
import { sound } from '../utils/sound';
import { TrifunStrokeLogo } from './TrifunStrokeLogo';

interface NavbarProps {
  selectedArcadeGame: ArcadeGame;
  onSelectArcadeGame: (game: ArcadeGame) => void;
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  gamePhase: GamePhase;
  currentTheme: ThemeId;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  onOpenTheme: () => void;
  onRestart: () => void;
  onGoHome?: () => void;
  onOpenInstall?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedArcadeGame,
  onSelectArcadeGame,
  gameMode,
  aiDifficulty,
  gamePhase,
  currentTheme,
  isMuted,
  onToggleMute,
  onOpenRules,
  onOpenStats,
  onOpenTheme,
  onRestart,
  onGoHome,
  onOpenInstall,
}) => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    sound.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="w-full bg-black/40 backdrop-blur-xl border-b border-white/10 sticky top-0 z-30 shadow-xl" id="app-header">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand / Title */}
        <button 
          onClick={() => {
            if (onGoHome) {
              sound.playClick();
              onGoHome();
            }
          }}
          className="flex items-center gap-2.5 text-left transition-opacity cursor-pointer hover:opacity-90 shrink-0"
          id="nav-brand-btn"
        >
          <TrifunStrokeLogo size="sm" className="drop-shadow-[0_0_12px_rgba(56,189,248,0.5)] hover:scale-105 transition-transform" />
          <div>
            <div className="flex items-center gap-1 sm:gap-2">
              <h1 className="text-sm sm:text-base md:text-lg font-black tracking-wider text-white flex items-center gap-1 drop-shadow-xs font-brand uppercase">
                <span>TRIFUN <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">STROKE</span></span>
              </h1>
            </div>
            <div className="hidden xs:flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                {gameMode === 'vs_ai' ? (
                  <>
                    <Bot className="w-3 h-3 text-sky-400" />
                    <span>Solo AI</span>
                  </>
                ) : (
                  <>
                    <Users className="w-3 h-3 text-sky-400" />
                    <span>2-Player</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </button>

        {/* Center: Arcade Game Quick Switcher */}
        <div className="flex items-center bg-white/5 p-0.5 sm:p-1 rounded-2xl border border-white/10 shadow-inner">
          <button
            onClick={() => {
              sound.playClick();
              onSelectArcadeGame('oxo');
            }}
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              selectedArcadeGame === 'oxo'
                ? 'btn-3d-indigo bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 font-black shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="nav-game-oxo"
          >
            OXO
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onSelectArcadeGame('bingo');
            }}
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              selectedArcadeGame === 'bingo'
                ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="nav-game-bingo"
          >
            Bingo
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onSelectArcadeGame('uno');
            }}
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              selectedArcadeGame === 'uno'
                ? 'btn-3d-rose bg-gradient-to-r from-rose-500 to-red-600 text-white font-black shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="nav-game-uno"
          >
            UNO
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Install App Button */}
          {onOpenInstall && (
            <button
              onClick={onOpenInstall}
              className="cell-3d flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-sky-300 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 transition-all cursor-pointer shadow-[0_0_10px_rgba(56,189,248,0.2)]"
              id="nav-install-btn"
              title="Install Mobile App"
            >
              <Smartphone className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden lg:inline">App</span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="cell-3d p-1.5 sm:p-2 rounded-xl text-xs font-semibold text-slate-200 bg-black/30 hover:bg-black/50 hover:text-white border border-white/10 transition-colors cursor-pointer"
            id="nav-fullscreen-btn"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
          >
            {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-slate-300" /> : <Maximize className="w-3.5 h-3.5 text-slate-300" />}
          </button>

          {/* Rules button */}
          <button
            onClick={onOpenRules}
            className="cell-3d flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-slate-200 bg-black/30 hover:bg-black/50 hover:text-white border border-white/10 transition-colors cursor-pointer"
            id="nav-rules-btn"
            title="Official Rules"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Rules</span>
          </button>

          {/* Theme Switcher Button */}
          <button
            onClick={onOpenTheme}
            className="cell-3d flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-purple-300 bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/30 transition-all cursor-pointer shadow-[0_0_10px_rgba(168,85,247,0.2)]"
            id="nav-theme-btn"
            title="Choose Theme Design"
          >
            <Palette className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline capitalize">{currentTheme === 'glass' ? 'Theme' : currentTheme}</span>
          </button>

          {/* Stats button */}
          <button
            onClick={onOpenStats}
            className="cell-3d flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-slate-200 bg-black/30 hover:bg-black/50 hover:text-white border border-white/10 transition-colors cursor-pointer"
            id="nav-stats-btn"
            title="Game Stats"
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Stats</span>
          </button>

          {/* Audio toggle */}
          <button
            onClick={onToggleMute}
            className={`cell-3d p-1.5 sm:p-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              isMuted
                ? 'bg-black/40 text-slate-500 hover:text-slate-300 border-white/10'
                : 'bg-sky-500/15 text-sky-300 border-sky-400/30 shadow-[0_0_10px_rgba(56,189,248,0.25)]'
            }`}
            id="nav-audio-btn"
            title={isMuted ? 'Unmute sound' : 'Mute sound'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </header>
  );
};


