import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Sparkles, 
  Flame, 
  RotateCcw, 
  Bot, 
  Users, 
  Zap, 
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { 
  GameMode, 
  AIDifficulty, 
  GamePhase, 
  PlayerId, 
  PlayerData, 
  MoveRecord, 
  GameStats,
  ArcadeGame
} from './types';
import { 
  generateRandomGrid, 
  generateSequentialGrid, 
  getCompletedLines, 
  getAIMove 
} from './utils/bingoLogic';
import { sound } from './utils/sound';
import { Navbar } from './components/Navbar';
import { StartScreen } from './components/StartScreen';
import { RulesModal } from './components/RulesModal';
import { CoinTossModal } from './components/CoinTossModal';
import { SetupPhase } from './components/SetupPhase';
import { BingoBoard } from './components/BingoBoard';
import { BingoTracker } from './components/BingoTracker';
import { CalledNumbersBar } from './components/CalledNumbersBar';
import { VictoryModal } from './components/VictoryModal';
import { StatsModal } from './components/StatsModal';
import { ThemeModal } from './components/ThemeModal';
import { InstallAppModal } from './components/InstallAppModal';
import { FlyingMathBackground } from './components/FlyingMathBackground';
import { UnoGame } from './components/UnoGame';
import { OxoGame } from './components/OxoGame';
import { ThemeId } from './types';

const STATS_STORAGE_KEY = 'bingo_5x5_stats_v1';
const THEME_STORAGE_KEY = 'bingo_5x5_theme_v1';

export default function App() {
  // Arcade Game Switcher ('oxo' | 'bingo' | 'uno')
  const [selectedArcadeGame, setSelectedArcadeGame] = useState<ArcadeGame>('oxo');

  // Game Configuration State - Starts on Welcome / Landing Screen
  const [gameMode, setGameMode] = useState<GameMode>('vs_ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('medium');
  const [gamePhase, setGamePhase] = useState<GamePhase>('welcome');
  const [currentTurn, setCurrentTurn] = useState<PlayerId>('p1');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Mobile PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Theme State
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId;
      if (savedTheme && ['glass', 'midnight', 'synthwave', 'emerald', 'sunset', 'light'].includes(savedTheme)) {
        return savedTheme;
      }
    } catch {
      // Fallback
    }
    return 'glass';
  });

  const handleSelectTheme = (newTheme: ThemeId) => {
    setTheme(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // Fallback
    }
  };

  // Players State
  const [p1, setP1] = useState<PlayerData>({
    id: 'p1',
    name: 'Player 1',
    isAI: false,
    grid: generateRandomGrid(),
    completedLines: [],
    bingoCount: 0,
    hasClaimedBingo: false,
  });

  const [p2, setP2] = useState<PlayerData>({
    id: 'p2',
    name: 'AI Bot',
    isAI: true,
    grid: generateRandomGrid(),
    completedLines: [],
    bingoCount: 0,
    hasClaimedBingo: false,
  });

  // Match State
  const [markedNumbers, setMarkedNumbers] = useState<Set<number>>(new Set());
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [lastCalledNumber, setLastCalledNumber] = useState<number | null>(null);
  const [winner, setWinner] = useState<PlayerData | null>(null);

  // Modals & UI Controls
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [showCoinTossModal, setShowCoinTossModal] = useState<boolean>(false);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
  const [hideP2Board, setHideP2Board] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Session Stats
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return { gamesPlayed: 0, p1Wins: 0, p2Wins: 0, draws: 0 };
  });

  // Sync Audio Mute
  const handleToggleMute = () => {
    sound.isMuted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Save Stats
  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Fallback
    }
  }, [stats]);

  // AI React-To-Claim Timer Ref
  const aiClaimTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync refs to avoid stale closure in async callbacks
  const p1Ref = useRef(p1);
  p1Ref.current = p1;
  const p2Ref = useRef(p2);
  p2Ref.current = p2;
  const markedNumbersRef = useRef(markedNumbers);
  markedNumbersRef.current = markedNumbers;
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;

  // Start coin toss phase
  const handleReadyToToss = () => {
    if (aiClaimTimeoutRef.current) clearTimeout(aiClaimTimeoutRef.current);
    setShowCoinTossModal(true);
  };

  // Complete coin toss and launch match
  const handleCoinTossComplete = (firstPlayer: PlayerId) => {
    if (aiClaimTimeoutRef.current) clearTimeout(aiClaimTimeoutRef.current);
    setShowCoinTossModal(false);
    setCurrentTurn(firstPlayer);
    setMarkedNumbers(new Set());
    setHistory([]);
    setLastCalledNumber(null);
    setWinner(null);
    setP1(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setP2(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setGamePhase('playing');
  };

  // Claim BINGO handler - Strictly checks 5 completed lines
  const handleClaimBingo = useCallback((playerId: PlayerId) => {
    if (gamePhaseRef.current !== 'playing') return;

    const currentP1 = p1Ref.current;
    const currentP2 = p2Ref.current;
    const currentMarked = markedNumbersRef.current;

    const claimingPlayer = playerId === 'p1' ? currentP1 : currentP2;
    
    // CRITICAL: Calculate fresh lines from the grid directly with the marked numbers
    const verifiedLines = getCompletedLines(claimingPlayer.grid, currentMarked);

    // Strictly enforce 5 lines requirement:
    if (verifiedLines.length < 5) {
      console.warn(`Claim rejected: ${claimingPlayer.name} has only ${verifiedLines.length}/5 lines completed.`);
      return;
    }

    if (aiClaimTimeoutRef.current) {
      clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = null;
    }

    setWinner(claimingPlayer);
    setGamePhase('game_over');
    setShowVictoryModal(true);

    // Update Player Claimed flag
    if (playerId === 'p1') {
      setP1(prev => ({ ...prev, hasClaimedBingo: true, completedLines: verifiedLines, bingoCount: 5 }));
    } else {
      setP2(prev => ({ ...prev, hasClaimedBingo: true, completedLines: verifiedLines, bingoCount: 5 }));
    }

    // Update Stats
    setStats(prev => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      p1Wins: playerId === 'p1' ? prev.p1Wins + 1 : prev.p1Wins,
      p2Wins: playerId === 'p2' ? prev.p2Wins + 1 : prev.p2Wins,
    }));
  }, []);

  // Execute Number Pick (Step A + Step B + Step C)
  const executePickNumber = useCallback((numberPicked: number, byPlayerId: PlayerId) => {
    if (markedNumbers.has(numberPicked) || gamePhase !== 'playing') return;

    sound.playNumberPick();

    // 1. Mark number on both grids
    const newMarked = new Set<number>(markedNumbers);
    newMarked.add(numberPicked);
    setMarkedNumbers(newMarked);
    setLastCalledNumber(numberPicked);

    // 2. Re-evaluate lines for P1 & P2
    const p1Lines = getCompletedLines(p1.grid, newMarked);
    const p2Lines = getCompletedLines(p2.grid, newMarked);

    const prevP1Count = p1.completedLines.length;
    const prevP2Count = p2.completedLines.length;

    // Check if new lines or B-I-N-G-O letters achieved
    if (p1Lines.length > prevP1Count || p2Lines.length > prevP2Count) {
      sound.playLineComplete();
    }

    setP1(prev => ({
      ...prev,
      completedLines: p1Lines,
      bingoCount: Math.min(p1Lines.length, 5),
    }));

    setP2(prev => ({
      ...prev,
      completedLines: p2Lines,
      bingoCount: Math.min(p2Lines.length, 5),
    }));

    // 3. Record move in history
    const moveNumber = history.length + 1;
    setHistory(prev => [
      ...prev,
      {
        number: numberPicked,
        by: byPlayerId,
        turnNumber: moveNumber,
        timestamp: Date.now(),
        p1Lines: p1Lines.length,
        p2Lines: p2Lines.length,
      },
    ]);

    // 4. Check AI BINGO Race Declaration ONLY IF AI strictly reached 5 completed lines
    if (p2.isAI && p2Lines.length >= 5 && !p2.hasClaimedBingo) {
      const delay = aiDifficulty === 'hard' ? 700 : aiDifficulty === 'medium' ? 1200 : 2000;
      if (aiClaimTimeoutRef.current) clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = setTimeout(() => {
        const freshP2Lines = getCompletedLines(p2Ref.current.grid, markedNumbersRef.current);
        if (freshP2Lines.length >= 5 && gamePhaseRef.current === 'playing') {
          handleClaimBingo('p2');
        }
      }, delay);
    }

    // 5. Pass Turn
    const nextTurn: PlayerId = byPlayerId === 'p1' ? 'p2' : 'p1';
    setCurrentTurn(nextTurn);
  }, [markedNumbers, gamePhase, p1.grid, p1.completedLines.length, p2.grid, p2.completedLines.length, p2.isAI, p2.hasClaimedBingo, history.length, aiDifficulty, handleClaimBingo]);

  // AI Turn Handling
  useEffect(() => {
    if (gamePhase === 'playing' && currentTurn === 'p2' && p2.isAI && !winner && selectedArcadeGame === 'bingo') {
      setIsAiThinking(true);
      const thinkTime = 700 + Math.random() * 400;

      const timer = setTimeout(() => {
        setIsAiThinking(false);
        const aiChosen = getAIMove(p2.grid, p1.grid, markedNumbers, aiDifficulty);
        executePickNumber(aiChosen, 'p2');
      }, thinkTime);

      return () => clearTimeout(timer);
    }
  }, [gamePhase, currentTurn, p2.isAI, p2.grid, p1.grid, markedNumbers, aiDifficulty, winner, executePickNumber, selectedArcadeGame]);

  // Rematch with same grids
  const handleRematch = () => {
    if (aiClaimTimeoutRef.current) {
      clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = null;
    }
    setShowVictoryModal(false);
    setMarkedNumbers(new Set());
    setHistory([]);
    setLastCalledNumber(null);
    setWinner(null);
    setP1(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setP2(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setShowCoinTossModal(true);
  };

  // Reset to Grid Setup Phase
  const handleNewSetup = () => {
    if (aiClaimTimeoutRef.current) {
      clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = null;
    }
    setShowVictoryModal(false);
    setGamePhase('setup');
    setMarkedNumbers(new Set());
    setHistory([]);
    setLastCalledNumber(null);
    setWinner(null);
    setP1(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setP2(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
  };

  // Return to Starting Home Page
  const handleGoHome = () => {
    if (aiClaimTimeoutRef.current) {
      clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = null;
    }
    setShowVictoryModal(false);
    setShowCoinTossModal(false);
    setGamePhase('welcome');
    setMarkedNumbers(new Set());
    setHistory([]);
    setLastCalledNumber(null);
    setWinner(null);
    setP1(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
    setP2(prev => ({ ...prev, completedLines: [], bingoCount: 0, hasClaimedBingo: false }));
  };

  // Quick Start Game (Auto-randomizes 1..25 and proceeds straight to the game board)
  const handleQuickStart = (mode: GameMode) => {
    if (aiClaimTimeoutRef.current) {
      clearTimeout(aiClaimTimeoutRef.current);
      aiClaimTimeoutRef.current = null;
    }
    setGameMode(mode);
    const randomizedP1 = generateRandomGrid();
    const randomizedP2 = generateRandomGrid();
    setP1(prev => ({ 
      ...prev, 
      grid: randomizedP1, 
      completedLines: [], 
      bingoCount: 0, 
      hasClaimedBingo: false 
    }));
    setP2(prev => ({
      ...prev,
      name: mode === 'vs_ai' ? 'AI Bot' : 'Player 2',
      isAI: mode === 'vs_ai',
      grid: randomizedP2,
      completedLines: [],
      bingoCount: 0,
      hasClaimedBingo: false,
    }));
    // Choose opening turn (Player 1 starts or random) and go straight to playing screen
    setCurrentTurn('p1');
    setMarkedNumbers(new Set());
    setHistory([]);
    setLastCalledNumber(null);
    setWinner(null);
    setShowCoinTossModal(false);
    setShowVictoryModal(false);
    setGamePhase('playing');
  };

  // Switch Arcade Game
  const handleSelectArcadeGame = (game: ArcadeGame) => {
    setSelectedArcadeGame(game);
  };

  // Theme style mapping
  const themeClasses: Record<ThemeId, { bg: string; text: string; gridClass: string }> = {
    glass: { bg: 'bg-[#030712]/90', text: 'text-slate-100', gridClass: 'theme-glass-grid opacity-35' },
    midnight: { bg: 'bg-[#020617]', text: 'text-slate-200', gridClass: 'bg-dot-grid opacity-35' },
    synthwave: { bg: 'bg-[#0f051d]', text: 'text-fuchsia-100', gridClass: 'theme-synthwave-grid opacity-40' },
    emerald: { bg: 'bg-[#021811]', text: 'text-emerald-100', gridClass: 'theme-emerald-grid opacity-40' },
    sunset: { bg: 'bg-[#180802]', text: 'text-amber-100', gridClass: 'theme-sunset-grid opacity-40' },
    light: { bg: 'bg-[#f8fafc]', text: 'text-slate-900', gridClass: 'theme-light-grid opacity-60' },
  };

  const activeThemeStyle = themeClasses[theme] || themeClasses.midnight;

  return (
    <div className={`min-h-screen ${activeThemeStyle.bg} ${activeThemeStyle.text} flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-200 relative overflow-x-hidden transition-colors duration-300`}>
      {/* Background Subtle Tech Grid Glow */}
      <div className={`fixed inset-0 ${activeThemeStyle.gridClass} pointer-events-none z-0`} />

      {/* Floating Animated Numbers & Math Symbols Canvas */}
      <FlyingMathBackground theme={theme} />

      {/* Top Navigation */}
      <Navbar
        selectedArcadeGame={selectedArcadeGame}
        onSelectArcadeGame={handleSelectArcadeGame}
        gameMode={gameMode}
        aiDifficulty={aiDifficulty}
        gamePhase={gamePhase}
        currentTheme={theme}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenRules={() => setShowRulesModal(true)}
        onOpenStats={() => setShowStatsModal(true)}
        onOpenTheme={() => setShowThemeModal(true)}
        onRestart={handleNewSetup}
        onGoHome={handleGoHome}
        onOpenInstall={() => setShowInstallModal(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6 safe-bottom relative z-10">
        {/* Phase 0: Starting / Welcome Landing Page */}
        {gamePhase === 'welcome' ? (
          <StartScreen
            selectedArcadeGame={selectedArcadeGame}
            setSelectedArcadeGame={setSelectedArcadeGame}
            gameMode={gameMode}
            setGameMode={setGameMode}
            aiDifficulty={aiDifficulty}
            setAiDifficulty={setAiDifficulty}
            onEnterSetup={() => setGamePhase('setup')}
            onQuickStart={handleQuickStart}
            onOpenRules={() => setShowRulesModal(true)}
            onOpenStats={() => setShowStatsModal(true)}
            onOpenTheme={() => setShowThemeModal(true)}
            currentTheme={theme}
            stats={stats}
          />
        ) : selectedArcadeGame === 'uno' ? (
          /* UNO Game Screen */
          <UnoGame
            gameMode={gameMode}
            aiDifficulty={aiDifficulty}
            p1Name={p1.name}
            p2Name={p2.name}
            onOpenRules={() => setShowRulesModal(true)}
            onGoHome={handleGoHome}
            onBackToHome={handleGoHome}
          />
        ) : selectedArcadeGame === 'oxo' ? (
          /* OXO Game Screen */
          <OxoGame
            gameMode={gameMode}
            aiDifficulty={aiDifficulty}
            p1Name={p1.name}
            p2Name={p2.name}
            onOpenRules={() => setShowRulesModal(true)}
            onGoHome={handleGoHome}
            onBackToHome={handleGoHome}
          />
        ) : (
          /* BINGO Game Screen */
          <>
            {/* Phase 1: Setup Phase */}
            {gamePhase === 'setup' && (
              <SetupPhase
                gameMode={gameMode}
                setGameMode={setGameMode}
                aiDifficulty={aiDifficulty}
                setAiDifficulty={setAiDifficulty}
                p1={p1}
                p2={p2}
                onUpdateP1={p => setP1(prev => ({ ...prev, ...p }))}
                onUpdateP2={p => setP2(prev => ({ ...prev, ...p }))}
                onReadyToToss={handleReadyToToss}
                onOpenRules={() => setShowRulesModal(true)}
                onBackToStart={handleGoHome}
              />
            )}

            {/* Phase 2: Active Playing / Match Phase */}
            {(gamePhase === 'playing' || gamePhase === 'game_over') && (
              <div className="space-y-6" id="game-arena">
                {/* Active Turn Alert / Status Ribbon */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/15 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div
                      className={`w-3.5 h-3.5 rounded-full ${
                        currentTurn === 'p1'
                          ? 'bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)] animate-pulse'
                          : 'bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.9)] animate-pulse'
                      }`}
                    />
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Current Turn
                      </div>
                      <div className="text-lg font-bold text-white flex items-center gap-2">
                        <span>
                          {currentTurn === 'p1'
                            ? `${p1.name}'s Move`
                            : p2.isAI
                            ? isAiThinking
                            ? 'AI Bot is calculating...'
                              : `${p2.name}'s Move`
                            : `${p2.name}'s Move`}
                        </span>
                        {isAiThinking && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 bg-sky-500/20 text-sky-300 border border-sky-400/30 rounded-full">
                            <Clock className="w-3 h-3 animate-spin" />
                            <span>Selecting number</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Center Last Number Callout */}
                  {lastCalledNumber ? (
                    <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl shadow-inner">
                      <span className="text-xs font-medium text-slate-300">Last Called:</span>
                      <span className="text-xl font-mono font-bold text-sky-300 bg-sky-500/20 px-3 py-0.5 rounded-xl border border-sky-400/30 shadow-[0_0_10px_rgba(56,189,248,0.3)]">
                        {lastCalledNumber}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        (Marked on both sheets)
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs font-medium text-slate-300 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl">
                      Select any unmarked square (1–25) to begin
                    </div>
                  )}

                  {/* Race to Click BINGO Alert if eligible */}
                  {(p1.completedLines.length >= 5 || p2.completedLines.length >= 5) && !winner && (
                    <div className="flex items-center gap-2 px-3.5 py-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-2xl animate-pulse text-xs font-bold shadow-[0_0_15px_rgba(244,63,94,0.25)]">
                      <Flame className="w-4 h-4 text-rose-400 fill-rose-400" />
                      <span>RACE TO CLICK BINGO IS LIVE!</span>
                    </div>
                  )}
                </div>

                {/* Side-by-Side Dual Arena (Trackers + Boards) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Player 1 Column */}
                  <div className="space-y-4">
                    <BingoTracker
                      playerName={p1.name}
                      bingoCount={p1.bingoCount}
                      completedLinesCount={p1.completedLines.length}
                      hasClaimedBingo={p1.hasClaimedBingo}
                      onClaimBingo={() => handleClaimBingo('p1')}
                      isCurrentTurn={currentTurn === 'p1'}
                      accentColor="orange"
                    />

                    <BingoBoard
                      playerName={p1.name}
                      grid={p1.grid}
                      markedNumbers={markedNumbers}
                      completedLines={p1.completedLines}
                      lastCalledNumber={lastCalledNumber}
                      isCurrentTurn={currentTurn === 'p1'}
                      canPickNumber={currentTurn === 'p1' && gamePhase === 'playing'}
                      onPickNumber={num => executePickNumber(num, 'p1')}
                      accentColor="orange"
                    />
                  </div>

                  {/* Player 2 / AI Column */}
                  <div className="space-y-4">
                    <BingoTracker
                      playerName={p2.name}
                      isAI={p2.isAI}
                      bingoCount={p2.bingoCount}
                      completedLinesCount={p2.completedLines.length}
                      hasClaimedBingo={p2.hasClaimedBingo}
                      onClaimBingo={() => handleClaimBingo('p2')}
                      isCurrentTurn={currentTurn === 'p2'}
                      accentColor="indigo"
                    />

                    <BingoBoard
                      playerName={p2.name}
                      grid={p2.grid}
                      markedNumbers={markedNumbers}
                      completedLines={p2.completedLines}
                      lastCalledNumber={lastCalledNumber}
                      isCurrentTurn={currentTurn === 'p2'}
                      canPickNumber={currentTurn === 'p2' && !p2.isAI && gamePhase === 'playing'}
                      onPickNumber={num => executePickNumber(num, 'p2')}
                      isAI={p2.isAI}
                      hideGridNumbers={hideP2Board && gameMode === 'two_player'}
                      onToggleHide={
                        gameMode === 'two_player'
                          ? () => setHideP2Board(prev => !prev)
                          : undefined
                      }
                      accentColor="indigo"
                    />
                  </div>
                </div>

                {/* Called Numbers Board (1..25) & Move History */}
                <CalledNumbersBar
                  markedNumbers={markedNumbers}
                  history={history}
                  p1Name={p1.name}
                  p2Name={p2.name}
                  lastCalledNumber={lastCalledNumber}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Rules Modal */}
      <RulesModal
        isOpen={showRulesModal}
        onClose={() => setShowRulesModal(false)}
        defaultGame={selectedArcadeGame}
      />

      {/* Coin Toss Modal */}
      <CoinTossModal
        isOpen={showCoinTossModal}
        p1Name={p1.name}
        p2Name={p2.name}
        onComplete={handleCoinTossComplete}
      />

      {/* Session Stats Modal */}
      <StatsModal
        isOpen={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        stats={stats}
        onResetStats={() => setStats({ gamesPlayed: 0, p1Wins: 0, p2Wins: 0, draws: 0 })}
        p1Name={p1.name}
        p2Name={p2.name}
      />

      {/* Victory Celebration Modal */}
      <VictoryModal
        isOpen={showVictoryModal}
        winner={winner}
        loser={winner ? (winner.id === 'p1' ? p2 : p1) : null}
        gameMode={gameMode}
        totalTurns={history.length}
        markedNumbers={markedNumbers}
        onRematch={handleRematch}
        onNewGame={handleNewSetup}
      />

      {/* Visual Themes & Design Switcher Modal */}
      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        currentTheme={theme}
        onSelectTheme={handleSelectTheme}
      />

      {/* Mobile App PWA Install Modal */}
      <InstallAppModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        deferredPrompt={deferredPrompt}
        onInstalled={() => {
          setDeferredPrompt(null);
          setShowInstallModal(false);
        }}
      />
    </div>
  );
}
