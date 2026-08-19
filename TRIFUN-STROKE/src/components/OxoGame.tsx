import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  User, 
  RotateCcw, 
  Trophy, 
  Sparkles, 
  Flame,
  ArrowRight,
  HelpCircle,
  Zap,
  Play,
  Cpu
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  OxoGridSize, 
  OxoGameType, 
  OxoLetter, 
  CompletedOxoLine, 
  OxoPlayer,
  PlayerId,
  GameMode,
  AIDifficulty
} from '../types';
import { 
  checkNewOxoSequences, 
  checkTicTacToeWinner, 
  getAiOxoMove, 
  getAiTicTacToeMove 
} from '../utils/oxoLogic';
import { sound } from '../utils/sound';

interface OxoGameProps {
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  p1Name?: string;
  p2Name?: string;
  onOpenRules?: () => void;
  onBackToHome?: () => void;
  onGoHome?: () => void;
}

export const OxoGame: React.FC<OxoGameProps> = ({
  gameMode,
  aiDifficulty,
  p1Name = 'Player 1',
  p2Name = 'Player 2',
  onOpenRules,
  onBackToHome,
  onGoHome,
}) => {
  const [gameType, setGameType] = useState<OxoGameType>('tictactoe');
  const [gridSize, setGridSize] = useState<OxoGridSize>(3);
  const [board, setBoard] = useState<OxoLetter[]>(() => Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState<PlayerId>('p1');
  
  // Player's chosen symbol: 'X' or 'O' (Default: 'X')
  const [playerSymbol, setPlayerSymbol] = useState<'X' | 'O'>('X');
  
  // Word Mode letter selector (for O-X-O Word Builder)
  const [wordLetter, setWordLetter] = useState<'O' | 'X'>('O');
  
  const [completedLines, setCompletedLines] = useState<CompletedOxoLine[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [winner, setWinner] = useState<PlayerId | 'draw' | null>(null);
  const [winLineIndices, setWinLineIndices] = useState<number[] | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [gridAnimationKey, setGridAnimationKey] = useState<number>(0);
  const [isSettingGrid, setIsSettingGrid] = useState<boolean>(false);

  // Players state
  const [p1, setP1] = useState<OxoPlayer>({
    id: 'p1',
    name: p1Name,
    isAI: false,
    score: 0,
    assignedLetter: 'X',
  });

  const [p2, setP2] = useState<OxoPlayer>({
    id: 'p2',
    name: gameMode === 'vs_ai' ? 'AI Bot' : p2Name,
    isAI: gameMode === 'vs_ai',
    score: 0,
    assignedLetter: 'O',
  });

  // Refs for tracking synchronous state inside asynchronous AI timeouts
  const boardRef = useRef<OxoLetter[]>(board);
  boardRef.current = board;

  const winnerRef = useRef<PlayerId | 'draw' | null>(winner);
  winnerRef.current = winner;

  const currentTurnRef = useRef<PlayerId>(currentTurn);
  currentTurnRef.current = currentTurn;

  const gameTypeRef = useRef<OxoGameType>(gameType);
  gameTypeRef.current = gameType;

  const gridSizeRef = useRef<OxoGridSize>(gridSize);
  gridSizeRef.current = gridSize;

  const completedLinesRef = useRef<CompletedOxoLine[]>(completedLines);
  completedLinesRef.current = completedLines;

  const playerSymbolRef = useRef<'X' | 'O'>(playerSymbol);
  playerSymbolRef.current = playerSymbol;

  const aiDifficultyRef = useRef<AIDifficulty>(aiDifficulty);
  aiDifficultyRef.current = aiDifficulty;

  const gameModeRef = useRef<GameMode>(gameMode);
  gameModeRef.current = gameMode;

  // Initialize or reset board
  const resetGame = useCallback((
    newSize?: OxoGridSize, 
    newType?: OxoGameType, 
    sym?: 'X' | 'O',
    startingTurn: PlayerId = 'p1'
  ) => {
    const size = newSize ?? gridSize;
    const type = newType ?? gameType;
    const p1Sym = sym ?? playerSymbol;
    const p2Sym: 'X' | 'O' = p1Sym === 'X' ? 'O' : 'X';
    const totalCells = size * size;

    const freshBoard = Array(totalCells).fill(null);
    setBoard(freshBoard);
    boardRef.current = freshBoard;

    setCurrentTurn(startingTurn);
    currentTurnRef.current = startingTurn;

    setCompletedLines([]);
    completedLinesRef.current = [];

    setWinner(null);
    winnerRef.current = null;

    setWinLineIndices(null);
    setIsAiThinking(false);
    
    // Trigger Staggered 3D Grid Assembly Animation
    setGridAnimationKey(prev => prev + 1);
    setIsSettingGrid(true);
    sound.playGridAssemble(0);
    setTimeout(() => {
      setIsSettingGrid(false);
    }, totalCells * 40 + 200);

    setP1({
      id: 'p1',
      name: p1Name,
      isAI: false,
      score: 0,
      assignedLetter: p1Sym,
    });

    setP2({
      id: 'p2',
      name: gameMode === 'vs_ai' ? 'AI Bot' : p2Name,
      isAI: gameMode === 'vs_ai',
      score: 0,
      assignedLetter: p2Sym,
    });

    if (type === 'tictactoe') {
      const winCount = size === 3 ? 3 : 4;
      setStatusMessage(
        gameMode === 'vs_ai'
          ? `You (${p1Sym}) vs AI (${p2Sym}) • Connect ${winCount} in a row to win!`
          : `${p1Name} (${p1Sym}) vs ${p2Name} (${p2Sym}) • Connect ${winCount} in a row!`
      );
    } else {
      setStatusMessage('Place O or X to form "O-X-O" sequences for points!');
    }
  }, [gridSize, gameType, playerSymbol, p1Name, p2Name, gameMode]);

  // Handle symbol change: when user chooses X, AI takes O; when user chooses O, AI takes X
  const handleSelectSymbol = (chosenSym: 'X' | 'O') => {
    sound.playClick();
    setPlayerSymbol(chosenSym);
    resetGame(gridSize, gameType, chosenSym, 'p1');
  };

  // Run initial reset on mount or mode change
  useEffect(() => {
    resetGame();
  }, [gameMode, p1Name, p2Name]);

  // Core move execution logic (shared by human and AI)
  const applyMove = useCallback((cellIndex: number, letter: 'O' | 'X', moverId: PlayerId) => {
    const currentBoard = boardRef.current;
    if (winnerRef.current !== null || cellIndex < 0 || cellIndex >= currentBoard.length || currentBoard[cellIndex] !== null) {
      return false;
    }

    sound.playMarkOxo(letter);
    const updatedBoard = [...currentBoard];
    updatedBoard[cellIndex] = letter;
    
    boardRef.current = updatedBoard;
    setBoard(updatedBoard);

    const type = gameTypeRef.current;
    const size = gridSizeRef.current;

    if (type === 'oxo_words') {
      // OXO Word builder logic
      const newSeqs = checkNewOxoSequences(updatedBoard, size, cellIndex, completedLinesRef.current, moverId);
      
      let p1Inc = 0;
      let p2Inc = 0;

      if (newSeqs.length > 0) {
        sound.playScorePoint();
        const updatedSeqs = [...completedLinesRef.current, ...newSeqs];
        completedLinesRef.current = updatedSeqs;
        setCompletedLines(updatedSeqs);

        if (moverId === 'p1') {
          p1Inc = newSeqs.length;
          setP1(p => ({ ...p, score: p.score + p1Inc }));
        } else {
          p2Inc = newSeqs.length;
          setP2(p => ({ ...p, score: p.score + p2Inc }));
        }
        setStatusMessage(`✨ ${moverId === 'p1' ? p1Name : (gameModeRef.current === 'vs_ai' ? 'AI Bot' : p2Name)} scored +${newSeqs.length} pts!`);
      }

      // Check if board full
      const isFull = updatedBoard.every(c => c !== null);
      if (isFull) {
        setTimeout(() => {
          setP1(finalP1 => {
            setP2(finalP2 => {
              if (finalP1.score > finalP2.score) {
                setWinner('p1');
                winnerRef.current = 'p1';
                sound.playWinFanfare();
                try { confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } }); } catch {}
              } else if (finalP2.score > finalP1.score) {
                setWinner('p2');
                winnerRef.current = 'p2';
                sound.playWinFanfare();
              } else {
                setWinner('draw');
                winnerRef.current = 'draw';
              }
              return finalP2;
            });
            return finalP1;
          });
        }, 50);
        return true;
      }

      const nextTurn: PlayerId = moverId === 'p1' ? 'p2' : 'p1';
      currentTurnRef.current = nextTurn;
      setCurrentTurn(nextTurn);
      return true;

    } else {
      // Tic-Tac-Toe Win Check
      const result = checkTicTacToeWinner(updatedBoard, size);

      if (result.winner) {
        const humanSymbol = playerSymbolRef.current;
        const winPlayerId: PlayerId = (result.winner === humanSymbol) ? 'p1' : 'p2';
        setWinner(winPlayerId);
        winnerRef.current = winPlayerId;
        setWinLineIndices(result.winLine);
        sound.playWinFanfare();
        try { confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } }); } catch {}
        return true;
      } else if (result.isDraw) {
        setWinner('draw');
        winnerRef.current = 'draw';
        return true;
      }

      // Switch turn
      const nextTurn: PlayerId = moverId === 'p1' ? 'p2' : 'p1';
      currentTurnRef.current = nextTurn;
      setCurrentTurn(nextTurn);
      return true;
    }
  }, [p1Name, p2Name]);

  // Handle Human Cell Click
  const handleCellClick = (index: number) => {
    if (board[index] !== null || winner !== null || isAiThinking) return;
    if (currentTurn === 'p2' && gameMode === 'vs_ai') return;

    if (gameType === 'oxo_words') {
      applyMove(index, wordLetter, 'p1');
    } else {
      // In Tic-Tac-Toe, human places their selected symbol ('X' or 'O')
      applyMove(index, playerSymbol, 'p1');
    }
  };

  // AI Turn Handling - Watch currentTurn state
  useEffect(() => {
    if (winner !== null) return;
    if (gameMode !== 'vs_ai') return;
    if (currentTurn !== 'p2') return;

    setIsAiThinking(true);

    const timer = setTimeout(() => {
      if (winnerRef.current !== null || currentTurnRef.current !== 'p2') {
        setIsAiThinking(false);
        return;
      }

      const currentBoard = boardRef.current;
      const size = gridSizeRef.current;
      const type = gameTypeRef.current;
      const difficulty = aiDifficultyRef.current;
      const humanSym = playerSymbolRef.current;
      const aiSym: 'X' | 'O' = humanSym === 'X' ? 'O' : 'X';

      if (type === 'oxo_words') {
        const aiMove = getAiOxoMove(currentBoard, size, completedLinesRef.current, difficulty);
        applyMove(aiMove.cellIndex, aiMove.letter, 'p2');
      } else {
        const cellIndex = getAiTicTacToeMove(currentBoard, size, aiSym, humanSym, difficulty);
        applyMove(cellIndex, aiSym, 'p2');
      }

      setIsAiThinking(false);
    }, 450);

    return () => {
      clearTimeout(timer);
    };
  }, [currentTurn, gameMode, winner, applyMove]);

  // Highlight helper for completed lines
  const isCellInAnyCompletedLine = (cellIdx: number) => {
    if (gameType === 'oxo_words') {
      return completedLines.some(l => l.indices.includes(cellIdx as any));
    } else {
      return winLineIndices?.includes(cellIdx);
    }
  };

  const handleReturnHome = onBackToHome || onGoHome;

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-6 space-y-5 sm:space-y-6 relative z-10" id="oxo-game-view">
      {/* Top Banner / Mode Header */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-4 sm:p-5 border border-white/15 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="cell-3d w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shadow-lg border border-white/30">
            OXO
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white tracking-tight">
                {gameType === 'tictactoe' ? 'Tic-Tac-Toe (X vs O)' : 'OXO Word Builder'}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-slate-200 border border-white/20">
                {gridSize}×{gridSize}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 font-medium">
              {statusMessage}
            </p>
          </div>
        </div>

        {/* Action / Turn Controls */}
        <div className="flex items-center gap-2">
          {/* Turn indicator */}
          <div className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${
              currentTurn === 'p1' 
                ? (p1.assignedLetter === 'X' ? 'bg-sky-400 animate-pulse' : 'bg-purple-400 animate-pulse')
                : (p2.assignedLetter === 'X' ? 'bg-sky-400 animate-pulse' : 'bg-purple-400 animate-pulse')
            }`} />
            <span className="text-xs font-bold text-white">
              {currentTurn === 'p1' 
                ? `${p1.name}'s Turn (${p1.assignedLetter})` 
                : isAiThinking 
                ? `AI Calculating (${p2.assignedLetter})...` 
                : `${p2.name}'s Turn (${p2.assignedLetter})`}
            </span>
          </div>

          <button
            onClick={() => resetGame()}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 cursor-pointer transition-colors"
            title="Restart Match"
            id="oxo-reset-btn"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SYMBOL SELECTION (CRITICAL: You choose X -> AI takes O, You choose O -> AI takes X) */}
      <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold text-white">Choose Your Symbol:</span>
          <span className="text-[11px] text-slate-400 font-medium">
            (AI automatically takes the opposite)
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Option X */}
          <button
            onClick={() => handleSelectSymbol('X')}
            className={`flex-1 sm:flex-initial cell-3d px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer select-none border ${
              playerSymbol === 'X'
                ? 'btn-3d-sky bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black border-sky-200 shadow-[0_0_15px_rgba(56,189,248,0.5)] ring-2 ring-sky-300'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border-white/10'
            }`}
            id="choose-symbol-x"
          >
            <span className="text-base font-black font-mono">X</span>
            <span>You play as X</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase ${
              playerSymbol === 'X' ? 'bg-slate-950/20 text-slate-900' : 'bg-white/10 text-slate-400'
            }`}>
              {gameMode === 'vs_ai' ? 'AI: O' : 'P2: O'}
            </span>
          </button>

          {/* Option O */}
          <button
            onClick={() => handleSelectSymbol('O')}
            className={`flex-1 sm:flex-initial cell-3d px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer select-none border ${
              playerSymbol === 'O'
                ? 'btn-3d-indigo bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black border-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.5)] ring-2 ring-purple-300'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border-white/10'
            }`}
            id="choose-symbol-o"
          >
            <span className="text-base font-black font-mono">O</span>
            <span>You play as O</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase ${
              playerSymbol === 'O' ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-400'
            }`}>
              {gameMode === 'vs_ai' ? 'AI: X' : 'P2: X'}
            </span>
          </button>
        </div>
      </div>

      {/* Game Type & Grid Size Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 backdrop-blur-xl p-2.5 rounded-2xl border border-white/10">
        {/* Game Type Switcher */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setGameType('tictactoe');
              resetGame(gridSize, 'tictactoe');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              gameType === 'tictactoe'
                ? 'bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="mode-tictactoe"
          >
            Tic-Tac-Toe (X vs O)
          </button>
          <button
            onClick={() => {
              setGameType('oxo_words');
              resetGame(gridSize, 'oxo_words');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              gameType === 'oxo_words'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            id="mode-oxo-words"
          >
            OXO Word Builder (O-X-O)
          </button>
        </div>

        {/* Grid Size Switcher */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Grid:</span>
          {([3, 4, 5] as OxoGridSize[]).map(sz => (
            <button
              key={sz}
              onClick={() => {
                setGridSize(sz);
                resetGame(sz, gameType);
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                gridSize === sz
                  ? 'bg-white/25 text-white border border-white/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              id={`grid-size-${sz}`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Players Score / Symbol Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Player 1 (You) */}
        <div className={`p-4 rounded-2xl border transition-all ${
          currentTurn === 'p1' && winner === null
            ? p1.assignedLetter === 'X'
              ? 'bg-sky-500/15 border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.3)]'
              : 'bg-purple-500/15 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
            : 'bg-white/5 border-white/10'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${p1.assignedLetter === 'X' ? 'bg-sky-400' : 'bg-purple-400'}`} />
              <span className="font-bold text-sm text-white">{p1.name}</span>
            </div>
            <span className={`text-base font-black px-2.5 py-0.5 rounded-lg border ${
              p1.assignedLetter === 'X' 
                ? 'bg-sky-500/20 text-sky-400 border-sky-400/40' 
                : 'bg-purple-500/20 text-purple-400 border-purple-400/40'
            }`}>
              {p1.assignedLetter}
            </span>
          </div>
          {gameType === 'oxo_words' && (
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-sky-400">{p1.score}</span>
              <span className="text-[11px] text-slate-400">OXO Points</span>
            </div>
          )}
        </div>

        {/* Player 2 (AI or Opponent) */}
        <div className={`p-4 rounded-2xl border transition-all ${
          currentTurn === 'p2' && winner === null
            ? p2.assignedLetter === 'X'
              ? 'bg-sky-500/15 border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.3)]'
              : 'bg-purple-500/15 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
            : 'bg-white/5 border-white/10'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${p2.assignedLetter === 'X' ? 'bg-sky-400' : 'bg-purple-400'}`} />
              <span className="font-bold text-sm text-white">{p2.name}</span>
            </div>
            <span className={`text-base font-black px-2.5 py-0.5 rounded-lg border ${
              p2.assignedLetter === 'X' 
                ? 'bg-sky-500/20 text-sky-400 border-sky-400/40' 
                : 'bg-purple-500/20 text-purple-400 border-purple-400/40'
            }`}>
              {p2.assignedLetter}
            </span>
          </div>
          {gameType === 'oxo_words' && (
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-purple-400">{p2.score}</span>
              <span className="text-[11px] text-slate-400">OXO Points</span>
            </div>
          )}
        </div>
      </div>

      {/* In OXO Word Mode: Place Letter Selector (O or X) */}
      {gameType === 'oxo_words' && winner === null && (
        <div className="glass-panel p-3.5 rounded-2xl border border-white/15 flex items-center justify-center gap-4">
          <span className="text-xs font-semibold text-slate-300">Choose Letter to Place:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWordLetter('O')}
              className={`cell-3d w-11 h-11 rounded-xl text-lg font-black flex items-center justify-center transition-all cursor-pointer ${
                wordLetter === 'O'
                  ? 'btn-3d-indigo bg-gradient-to-tr from-purple-500 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] ring-2 ring-white'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20 border border-white/10'
              }`}
              id="choose-letter-o"
            >
              O
            </button>
            <button
              onClick={() => setWordLetter('X')}
              className={`cell-3d w-11 h-11 rounded-xl text-lg font-black flex items-center justify-center transition-all cursor-pointer ${
                wordLetter === 'X'
                  ? 'btn-3d-sky bg-gradient-to-tr from-sky-400 to-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(56,189,248,0.5)] ring-2 ring-white'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20 border border-white/10'
              }`}
              id="choose-letter-x"
            >
              X
            </button>
          </div>
        </div>
      )}

      {/* 3D OXO / TIC-TAC-TOE BOARD */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-4 sm:p-7 border border-white/15 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated Matrix Laser Scanline while Setting Grid */}
        <AnimatePresence>
          {isSettingGrid && (
            <motion.div
              initial={{ y: '-100%', opacity: 0 }}
              animate={{ y: '250%', opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_15px_rgba(56,189,248,0.9)] z-20 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Grid Setting Header Badge */}
        <div className="w-full flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {gridSize}×{gridSize} {gameType === 'tictactoe' ? 'Tic-Tac-Toe Grid' : 'OXO Matrix'}
            </span>
            {isSettingGrid && (
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-[10px] font-mono font-bold text-sky-300 animate-pulse">
                Setting Grid...
              </span>
            )}
          </div>

          <button
            onClick={() => resetGame()}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
            title="Rebuild and animate grid"
            id="rebuild-grid-btn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Re-set Grid</span>
          </button>
        </div>

        <div 
          key={`oxo-grid-${gridAnimationKey}-${gridSize}`}
          className="grid gap-2.5 sm:gap-3.5 max-w-md w-full"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`
          }}
        >
          {board.map((cell, idx) => {
            const isInLine = isCellInAnyCompletedLine(idx);
            const row = Math.floor(idx / gridSize) + 1;
            const col = (idx % gridSize) + 1;

            return (
              <motion.button
                key={`${gridAnimationKey}-${idx}`}
                initial={{ 
                  opacity: 0, 
                  scale: 0.4, 
                  y: 25, 
                  rotateX: 45 
                }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  y: 0, 
                  rotateX: 0 
                }}
                transition={{ 
                  delay: idx * 0.035, 
                  type: 'spring', 
                  stiffness: 320, 
                  damping: 20 
                }}
                whileHover={cell === null && !winner && !isAiThinking ? { scale: 1.05, y: -3 } : {}}
                whileTap={cell === null && !winner && !isAiThinking ? { scale: 0.95 } : {}}
                onClick={() => handleCellClick(idx)}
                disabled={cell !== null || winner !== null || isAiThinking || (currentTurn === 'p2' && gameMode === 'vs_ai')}
                className={`cell-3d aspect-square rounded-2xl border flex flex-col items-center justify-center text-3xl sm:text-5xl font-black select-none transition-all relative overflow-hidden group ${
                  cell === null
                    ? isAiThinking
                      ? 'bg-white/5 border-white/10 cursor-not-allowed opacity-80'
                      : 'bg-white/5 hover:bg-white/15 border-white/15 hover:border-sky-400/50 cursor-pointer shadow-md hover:shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                    : isInLine
                    ? 'bg-amber-500/25 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.5)] ring-2 ring-amber-400/60'
                    : 'bg-white/10 border-white/25 text-white shadow-lg'
                }`}
                id={`oxo-cell-${idx}`}
              >
                {/* Specular Glint */}
                <span className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

                {/* Subtle Grid Slot Coordinate Label (e.g. 1..N / R1C1) */}
                {cell === null && (
                  <span className="absolute top-1.5 left-2 text-[9px] font-mono font-bold text-slate-500/50 group-hover:text-sky-400/70 transition-colors select-none">
                    {row},{col}
                  </span>
                )}

                {cell && (
                  <motion.span
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className={
                      cell === 'X'
                        ? 'text-sky-400 drop-shadow-[0_0_14px_rgba(56,189,248,0.8)] font-mono'
                        : 'text-purple-400 drop-shadow-[0_0_14px_rgba(168,85,247,0.8)] font-mono'
                    }
                  >
                    {cell}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* VICTORY MODAL */}
      <AnimatePresence>
        {winner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-panel glass-card-reflection rounded-3xl max-w-md w-full p-6 border border-white/20 text-center space-y-5 shadow-2xl"
            >
              <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-400/40 flex items-center justify-center mx-auto shadow-lg">
                <Trophy className="w-9 h-9 fill-amber-400" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Match Finished</span>
                <h2 className="text-3xl font-black text-white mt-1">
                  {winner === 'draw'
                    ? "It's a Draw!"
                    : winner === 'p1'
                    ? `${p1.name} Wins!`
                    : `${p2.name} Wins!`}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {gameType === 'oxo_words'
                    ? `Final Score: ${p1.name} (${p1.score}) - ${p2.name} (${p2.score})`
                    : winner === 'draw'
                    ? 'Both players defended flawlessly!'
                    : `${winner === 'p1' ? p1.name : p2.name} connected the winning line!`}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  onClick={() => resetGame()}
                  className="btn-3d-sky flex-1 py-3 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
                  id="oxo-play-again-btn"
                >
                  <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                  <span>Play Again</span>
                </button>
                {handleReturnHome && (
                  <button
                    onClick={handleReturnHome}
                    className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm rounded-2xl border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    id="oxo-home-btn"
                  >
                    <span>Main Hub</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
