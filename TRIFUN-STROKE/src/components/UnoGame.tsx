import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCw, 
  RotateCcw, 
  Sparkles, 
  Bot, 
  Users, 
  AlertTriangle, 
  Trophy, 
  RotateCcw as ResetIcon, 
  HelpCircle,
  Flame,
  ArrowRight,
  ShieldAlert,
  Layers,
  Zap,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  UnoCard, 
  UnoColor, 
  UnoPlayer, 
  GameMode, 
  AIDifficulty, 
  PlayerId 
} from '../types';
import { 
  generateUnoDeck, 
  canPlayCard, 
  getPlayableCards, 
  chooseAiMove, 
  UNO_COLORS 
} from '../utils/unoLogic';
import { sound } from '../utils/sound';

interface UnoGameProps {
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  p1Name?: string;
  p2Name?: string;
  onOpenRules?: () => void;
  onGoHome?: () => void;
  onBackToHome?: () => void;
}

const COLOR_STYLES: Record<UnoColor, { bg: string; border: string; text: string; glow: string; accentBg: string }> = {
  red: { 
    bg: 'bg-gradient-to-br from-rose-500 via-red-600 to-red-700', 
    border: 'border-red-400', 
    text: 'text-rose-100', 
    glow: 'shadow-[0_0_22px_rgba(244,63,94,0.65)]',
    accentBg: 'bg-red-500'
  },
  blue: { 
    bg: 'bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700', 
    border: 'border-sky-300', 
    text: 'text-sky-100', 
    glow: 'shadow-[0_0_22px_rgba(14,165,233,0.65)]',
    accentBg: 'bg-sky-500'
  },
  green: { 
    bg: 'bg-gradient-to-br from-emerald-400 via-green-600 to-emerald-800', 
    border: 'border-emerald-300', 
    text: 'text-emerald-100', 
    glow: 'shadow-[0_0_22px_rgba(16,185,129,0.65)]',
    accentBg: 'bg-emerald-500'
  },
  yellow: { 
    bg: 'bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600', 
    border: 'border-yellow-200', 
    text: 'text-amber-950', 
    glow: 'shadow-[0_0_22px_rgba(245,158,11,0.65)]',
    accentBg: 'bg-amber-400'
  },
  wild: { 
    bg: 'bg-gradient-to-br from-purple-600 via-pink-600 to-cyan-500', 
    border: 'border-white/60', 
    text: 'text-white', 
    glow: 'shadow-[0_0_28px_rgba(217,70,239,0.75)]',
    accentBg: 'bg-gradient-to-r from-rose-500 via-yellow-400 to-sky-500'
  },
};

export const UnoGame: React.FC<UnoGameProps> = ({
  gameMode,
  aiDifficulty,
  p1Name,
  p2Name,
  onOpenRules,
  onGoHome,
  onBackToHome,
}) => {
  const handleReturnHome = onGoHome || onBackToHome;
  const [deck, setDeck] = useState<UnoCard[]>([]);
  const [discardPile, setDiscardPile] = useState<UnoCard[]>([]);
  const [activeColor, setActiveColor] = useState<UnoColor>('red');
  const [currentTurn, setCurrentTurn] = useState<PlayerId>('p1');
  const [direction, setDirection] = useState<'cw' | 'ccw'>('cw');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [colorPickerCard, setColorPickerCard] = useState<UnoCard | null>(null);
  const [winner, setWinner] = useState<UnoPlayer | null>(null);
  const [announcement, setAnnouncement] = useState<string>('Game started! Match color or number.');
  const [drawPenaltyNotice, setDrawPenaltyNotice] = useState<string | null>(null);

  // Visual Dealing Sequence State
  const [isDealing, setIsDealing] = useState<boolean>(true);
  const [dealingCardCount, setDealingCardCount] = useState<number>(0);
  const [dealingTarget, setDealingTarget] = useState<'p1' | 'p2' | 'discard' | null>(null);
  const [handLayoutMode, setHandLayoutMode] = useState<'grid' | 'fan'>('grid');
  const [gridAssembleKey, setGridAssembleKey] = useState<number>(0);
  const dealIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stash full dealt cards for the dealing animation
  const pendingDealRef = useRef<{
    p1Full: UnoCard[];
    p2Full: UnoCard[];
    startCard: UnoCard;
    remainingDeck: UnoCard[];
  } | null>(null);

  // Players
  const [p1, setP1] = useState<UnoPlayer>({
    id: 'p1',
    name: p1Name || 'Player 1',
    isAI: false,
    hand: [],
    hasCalledUno: false,
  });

  const [p2, setP2] = useState<UnoPlayer>({
    id: 'p2',
    name: gameMode === 'vs_ai' ? 'AI Bot' : (p2Name || 'Player 2'),
    isAI: gameMode === 'vs_ai',
    hand: [],
    hasCalledUno: false,
  });

  // Pass and play switch curtain for 2-player mode
  const [isHidingHandForPass, setIsHidingHandForPass] = useState(false);

  // Sort active player's hand and trigger grid setting animation
  const handleSortHand = (criterion: 'color' | 'number') => {
    sound.playGridSnap();
    setGridAssembleKey(prev => prev + 1);
    
    const sortCards = (cards: UnoCard[]) => {
      const colorOrder: Record<UnoColor, number> = { red: 1, blue: 2, green: 3, yellow: 4, wild: 5 };
      return [...cards].sort((a, b) => {
        if (criterion === 'color') {
          if (colorOrder[a.color] !== colorOrder[b.color]) {
            return colorOrder[a.color] - colorOrder[b.color];
          }
          return a.value.localeCompare(b.value);
        } else {
          if (a.value !== b.value) {
            return a.value.localeCompare(b.value);
          }
          return colorOrder[a.color] - colorOrder[b.color];
        }
      });
    };

    if (currentTurn === 'p1') {
      setP1(prev => ({ ...prev, hand: sortCards(prev.hand) }));
    } else {
      setP2(prev => ({ ...prev, hand: sortCards(prev.hand) }));
    }
  };

  // Skip Dealing Animation (Instant Deal)
  const skipDealing = () => {
    if (dealIntervalRef.current) {
      clearInterval(dealIntervalRef.current);
      dealIntervalRef.current = null;
    }
    if (pendingDealRef.current) {
      const { p1Full, p2Full, startCard, remainingDeck } = pendingDealRef.current;
      const initialColor = startCard.color === 'wild' ? 'red' : startCard.color;
      setP1(prev => ({ ...prev, hand: p1Full }));
      setP2(prev => ({ ...prev, hand: p2Full }));
      setDiscardPile([startCard]);
      setDeck(remainingDeck);
      setActiveColor(initialColor);
      setAnnouncement(`First card is ${startCard.color.toUpperCase()} ${startCard.value.toUpperCase()}! Your turn.`);
    }
    setIsDealing(false);
    setDealingTarget(null);
  };

  // Initialize New Match with Visual Distribution Animation
  const startNewGame = () => {
    if (dealIntervalRef.current) {
      clearInterval(dealIntervalRef.current);
      dealIntervalRef.current = null;
    }

    const freshDeck = generateUnoDeck();
    
    // Reserve 7 cards for p1, 7 for p2, and 1 for top discard
    const p1Hand = freshDeck.splice(0, 7);
    const p2Hand = freshDeck.splice(0, 7);

    // Initial discard top card (must not be wild4 to start smoothly)
    let startCardIndex = 0;
    while (freshDeck[startCardIndex].value === 'wild4' && startCardIndex < freshDeck.length - 1) {
      startCardIndex++;
    }
    const [startCard] = freshDeck.splice(startCardIndex, 1);

    pendingDealRef.current = {
      p1Full: p1Hand,
      p2Full: p2Hand,
      startCard,
      remainingDeck: freshDeck,
    };

    // Reset board to empty hands for distribution sequence
    setDeck(freshDeck);
    setDiscardPile([]);
    setActiveColor(startCard.color === 'wild' ? 'red' : startCard.color);
    setCurrentTurn('p1');
    setDirection('cw');
    setWinner(null);
    setColorPickerCard(null);
    setIsAiThinking(false);
    setIsHidingHandForPass(false);
    setIsDealing(true);
    setDealingCardCount(0);
    setAnnouncement('Dealing initial set of 7 UNO cards to each player...');

    setP1({
      id: 'p1',
      name: p1Name || 'Player 1',
      isAI: false,
      hand: [],
      hasCalledUno: false,
    });

    setP2({
      id: 'p2',
      name: gameMode === 'vs_ai' ? 'AI Bot' : (p2Name || 'Player 2'),
      isAI: gameMode === 'vs_ai',
      hand: [],
      hasCalledUno: false,
    });

    // Start Dealing Interval: card-by-card distribution
    let step = 0;
    dealIntervalRef.current = setInterval(() => {
      if (step < 14) {
        const isForP1 = step % 2 === 0;
        const cardIndex = Math.floor(step / 2);
        
        sound.playCardDealSwish(step % 7);
        setDealingCardCount(step + 1);
        setDealingTarget(isForP1 ? 'p1' : 'p2');

        if (isForP1) {
          setP1(prev => ({
            ...prev,
            hand: [...prev.hand, p1Hand[cardIndex]],
          }));
        } else {
          setP2(prev => ({
            ...prev,
            hand: [...prev.hand, p2Hand[cardIndex]],
          }));
        }
        step++;
      } else if (step === 14) {
        // Deal center discard card
        sound.playCardPlay();
        setDealingTarget('discard');
        setDiscardPile([startCard]);
        setAnnouncement(`Cards distributed! First card is ${startCard.color.toUpperCase()} ${startCard.value.toUpperCase()}.`);
        step++;
      } else {
        // Complete dealing phase
        if (dealIntervalRef.current) {
          clearInterval(dealIntervalRef.current);
          dealIntervalRef.current = null;
        }
        setIsDealing(false);
        setDealingTarget(null);
      }
    }, 110);
  };

  useEffect(() => {
    startNewGame();
    return () => {
      if (dealIntervalRef.current) {
        clearInterval(dealIntervalRef.current);
      }
    };
  }, [gameMode, p1Name, p2Name]);

  const topCard = discardPile[discardPile.length - 1];
  const activePlayer = currentTurn === 'p1' ? p1 : p2;
  const opponent = currentTurn === 'p1' ? p2 : p1;

  // Draw card helper
  const drawCards = (count: number, toPlayerId: PlayerId): UnoCard[] => {
    let currentDeck = [...deck];
    let currentDiscard = [...discardPile];
    const drawn: UnoCard[] = [];

    for (let i = 0; i < count; i++) {
      if (currentDeck.length === 0) {
        // Reshuffle discard pile except top card
        if (currentDiscard.length <= 1) break;
        const top = currentDiscard.pop()!;
        currentDeck = currentDiscard.sort(() => Math.random() - 0.5);
        currentDiscard = [top];
      }
      if (currentDeck.length > 0) {
        drawn.push(currentDeck.pop()!);
      }
    }

    setDeck(currentDeck);
    setDiscardPile(currentDiscard);

    if (toPlayerId === 'p1') {
      setP1(prev => ({ ...prev, hand: [...prev.hand, ...drawn], hasCalledUno: false }));
    } else {
      setP2(prev => ({ ...prev, hand: [...prev.hand, ...drawn], hasCalledUno: false }));
    }

    sound.playCardDraw();
    return drawn;
  };

  // Play a Card
  const executePlayCard = (card: UnoCard, chosenColor?: UnoColor) => {
    sound.playCardPlay();
    const finalColor = card.color === 'wild' ? (chosenColor || 'red') : card.color;

    // Remove from active player's hand
    const remainingHand = activePlayer.hand.filter(c => c.id !== card.id);
    const newDiscard = [...discardPile, card];

    setDiscardPile(newDiscard);
    setActiveColor(finalColor);

    if (currentTurn === 'p1') {
      setP1(prev => ({ ...prev, hand: remainingHand }));
    } else {
      setP2(prev => ({ ...prev, hand: remainingHand }));
    }

    // Check Victory
    if (remainingHand.length === 0) {
      setWinner(activePlayer);
      sound.playWinFanfare();
      try {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      } catch {}
      return;
    }

    // Auto-warn if on 1 card
    if (remainingHand.length === 1) {
      sound.playUnoCall();
      setAnnouncement(`🔥 ${activePlayer.name} has only ONE CARD LEFT! (UNO!)`);
    }

    // Handle Action Cards
    let nextPlayer: PlayerId = currentTurn === 'p1' ? 'p2' : 'p1';
    let extraNotice: string | null = null;

    if (card.value === 'skip') {
      extraNotice = `⛔ ${activePlayer.name} played SKIP! ${opponent.name}'s turn is skipped!`;
      nextPlayer = currentTurn; // Skip next player, so active player plays again in 2p
    } else if (card.value === 'reverse') {
      setDirection(prev => (prev === 'cw' ? 'ccw' : 'cw'));
      extraNotice = `🔄 ${activePlayer.name} played REVERSE!`;
      nextPlayer = currentTurn; // In 2-player, reverse acts like skip
    } else if (card.value === 'draw2') {
      drawCards(2, opponent.id);
      extraNotice = `⚡ ${activePlayer.name} played +2 DRAW TWO! ${opponent.name} drew 2 cards and turn skipped!`;
      nextPlayer = currentTurn; // In 2-player, opponent draws and misses turn
    } else if (card.value === 'wild4') {
      sound.playWildCard();
      drawCards(4, opponent.id);
      extraNotice = `💥 ${activePlayer.name} played WILD +4! Changed color to ${finalColor.toUpperCase()} & ${opponent.name} drew 4 cards!`;
      nextPlayer = currentTurn; // Opponent draws 4 and misses turn
    } else if (card.value === 'wild') {
      sound.playWildCard();
      extraNotice = `🌈 ${activePlayer.name} played WILD! Color is now ${finalColor.toUpperCase()}!`;
    }

    if (extraNotice) {
      setAnnouncement(extraNotice);
    } else {
      setAnnouncement(`${activePlayer.name} played ${card.color.toUpperCase()} ${card.value.toUpperCase()}.`);
    }

    // Handle Pass & Play switch
    if (gameMode === 'two_player' && nextPlayer !== currentTurn) {
      setIsHidingHandForPass(true);
    }

    setCurrentTurn(nextPlayer);
  };

  // Human clicks a card in hand
  const handleCardClick = (card: UnoCard) => {
    if (isDealing || winner || isAiThinking) return;
    if (currentTurn === 'p2' && gameMode === 'vs_ai') return;
    if (!topCard) return;

    if (!canPlayCard(card, topCard, activeColor)) {
      return;
    }

    if (card.color === 'wild') {
      setColorPickerCard(card);
    } else {
      executePlayCard(card);
    }
  };

  // Player clicks Draw Pile
  const handleDrawPileClick = () => {
    if (isDealing || winner || isAiThinking) return;
    if (currentTurn === 'p2' && gameMode === 'vs_ai') return;

    const drawn = drawCards(1, currentTurn);
    if (drawn.length > 0) {
      setAnnouncement(`${activePlayer.name} drew a card.`);
      
      // Auto pass turn in 2-player mode if drawn card is not played
      setTimeout(() => {
        const nextPlayer = currentTurn === 'p1' ? 'p2' : 'p1';
        if (gameMode === 'two_player') {
          setIsHidingHandForPass(true);
        }
        setCurrentTurn(nextPlayer);
      }, 700);
    }
  };

  // AI Turn Handling
  useEffect(() => {
    if (isDealing || winner) return;
    if (currentTurn === 'p2' && gameMode === 'vs_ai' && topCard) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const decision = chooseAiMove(p2.hand, topCard, activeColor, p1.hand.length, aiDifficulty);
        
        if (decision.cardToPlay) {
          executePlayCard(decision.cardToPlay, decision.chosenColor);
        } else {
          // AI must draw
          drawCards(1, 'p2');
          setAnnouncement(`AI Bot drew a card and passed turn.`);
          setCurrentTurn('p1');
        }
        setIsAiThinking(false);
      }, 950);

      return () => clearTimeout(timer);
    }
  }, [isDealing, currentTurn, gameMode, winner, topCard, activeColor, p2.hand]);

  // Call UNO Action
  const handleCallUno = () => {
    sound.playUnoCall();
    if (currentTurn === 'p1') {
      setP1(prev => ({ ...prev, hasCalledUno: true }));
      setAnnouncement(`📢 ${p1.name} SHOUTED "UNO!" 🌟`);
    } else {
      setP2(prev => ({ ...prev, hasCalledUno: true }));
      setAnnouncement(`📢 ${p2.name} SHOUTED "UNO!" 🌟`);
    }
  };

  const playableCards = topCard && !isDealing ? getPlayableCards(activePlayer.hand, topCard, activeColor) : [];

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 py-2 sm:py-4 space-y-5 relative z-10" id="uno-game-view">
      {/* Top Banner / Status Header */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-4 sm:p-5 border border-white/15 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="cell-3d w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-500 via-amber-500 to-sky-500 flex items-center justify-center text-white font-black text-lg shadow-lg border border-white/30 shrink-0">
            U
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">UNO Classic 3D</h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                activeColor === 'red' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                activeColor === 'blue' ? 'bg-sky-500/20 text-sky-300 border-sky-400/40' :
                activeColor === 'green' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' :
                'bg-amber-500/20 text-amber-300 border-amber-400/40'
              }`}>
                Active: {activeColor.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
              <span>{announcement}</span>
            </p>
          </div>
        </div>

        {/* Action / Turn Controls */}
        <div className="flex items-center gap-2.5">
          {/* Turn indicator */}
          <div className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full animate-ping ${currentTurn === 'p1' ? 'bg-sky-400' : 'bg-purple-400'}`} />
            <span className="text-xs font-bold text-white">
              {isDealing ? 'Dealing Cards...' : currentTurn === 'p1' ? `${p1.name}'s Turn` : isAiThinking ? 'AI Thinking...' : `${p2.name}'s Turn`}
            </span>
          </div>

          <button
            onClick={startNewGame}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 cursor-pointer transition-colors"
            title="Redeal Fresh Deck"
            id="uno-restart-btn"
          >
            <ResetIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* VISUAL DEALING ANIMATION BANNER (Shown during Card Distribution) */}
      <AnimatePresence>
        {isDealing && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-sky-400/40 bg-gradient-to-r from-sky-950/60 via-slate-900/80 to-purple-950/60 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/40 flex items-center justify-center animate-spin">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-white">Distributing 7 Cards to Each Player</span>
                  <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 rounded-full text-[11px] font-mono font-bold border border-sky-400/30">
                    {dealingCardCount} / 14 Dealt
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {dealingTarget === 'p1' ? `✨ Card dealt to ${p1.name}` : dealingTarget === 'p2' ? `✨ Card dealt to ${p2.name}` : 'Dealing cards from top deck...'}
                </p>
              </div>
            </div>

            <button
              onClick={skipDealing}
              className="btn-3d-sky px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-sky-300 text-xs font-bold border border-sky-400/30 cursor-pointer flex items-center gap-1.5 transition-colors"
              id="skip-deal-btn"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Fast Deal (Skip)</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Opponent Card Stack (Top of table) */}
      <div className={`glass-panel rounded-2xl p-3 sm:p-4 border transition-all ${
        dealingTarget === 'p2' ? 'border-purple-400/60 ring-2 ring-purple-400/40 shadow-[0_0_20px_rgba(168,85,247,0.3)]' : 'border-white/10'
      } flex flex-col sm:flex-row items-center justify-between gap-3`}>
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-400/30 font-bold text-xs">
              {p2.isAI ? <Bot className="w-4 h-4" /> : <Users className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>{p2.name}</span>
                {p2.hand.length === 1 && (
                  <span className="px-1.5 py-0.2 bg-rose-500 text-white rounded text-[10px] font-black animate-bounce">
                    UNO!
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">{p2.hand.length} Cards in Hand</div>
            </div>
          </div>
        </div>

        {/* Visual Opponent Card Backs (Fanned Layout) */}
        <div className="flex items-center -space-x-3 sm:-space-x-4 overflow-x-auto max-w-full py-1 px-2">
          {p2.hand.map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -30, opacity: 0, scale: 0.7 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="cell-3d w-8 h-12 sm:w-11 sm:h-16 rounded-xl bg-gradient-to-br from-slate-900 via-rose-950 to-slate-950 border-2 border-white/20 flex flex-col items-center justify-center shadow-md select-none shrink-0 relative overflow-hidden group hover:-translate-y-1 transition-transform"
            >
              {/* Inner Golden Ellipse for classic UNO look */}
              <div className="w-6 h-9 sm:w-8 sm:h-12 rounded-full border border-amber-400/50 bg-black/40 flex items-center justify-center rotate-[-18deg]">
                <span className="text-[9px] sm:text-[11px] font-black text-rose-500 italic drop-shadow-sm">UNO</span>
              </div>
            </motion.div>
          ))}
          {p2.hand.length === 0 && (
            <span className="text-xs text-slate-500 italic px-2">Hand empty</span>
          )}
        </div>
      </div>

      {/* CENTER PLAYING MAT: Draw Pile & Discard Pile (3D Tabletop) */}
      <div className="glass-panel glass-card-reflection rounded-3xl p-5 sm:p-8 border border-white/15 shadow-2xl flex flex-col items-center justify-center gap-6 relative min-h-[220px]">
        {/* Active Color Ambient Glow */}
        <div className={`absolute inset-0 rounded-3xl pointer-events-none opacity-25 transition-all duration-700 ${
          activeColor === 'red' ? 'bg-rose-500 shadow-[0_0_60px_rgba(244,63,94,0.4)]' :
          activeColor === 'blue' ? 'bg-sky-500 shadow-[0_0_60px_rgba(14,165,233,0.4)]' :
          activeColor === 'green' ? 'bg-emerald-500 shadow-[0_0_60px_rgba(16,185,129,0.4)]' :
          'bg-amber-500 shadow-[0_0_60px_rgba(245,158,11,0.4)]'
        }`} />

        <div className="flex items-center justify-center gap-6 sm:gap-12 z-10">
          {/* DRAW PILE (Clickable Deck Stack) */}
          <div className="flex flex-col items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.06, y: -4 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDrawPileClick}
              disabled={isDealing || winner !== null || isAiThinking || (currentTurn === 'p2' && gameMode === 'vs_ai')}
              className={`cell-3d w-20 h-28 sm:w-24 sm:h-36 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 border-2 border-white/30 flex flex-col items-center justify-center shadow-[4px_4px_0_#1e293b,8px_8px_0_#0f172a] cursor-pointer relative overflow-hidden group ${
                playableCards.length === 0 && currentTurn === 'p1' && !isDealing
                  ? 'ring-4 ring-amber-400 animate-pulse shadow-[0_0_25px_rgba(251,191,36,0.6)]'
                  : ''
              }`}
              id="uno-draw-pile"
            >
              {/* Stack depth visual layers */}
              <div className="absolute -top-1 -right-1 w-full h-full rounded-2xl border border-white/10 pointer-events-none" />
              <div className="w-12 h-16 sm:w-14 sm:h-20 rounded-xl bg-black/60 border border-white/20 flex flex-col items-center justify-center rotate-[-5deg] group-hover:rotate-0 transition-transform">
                <span className="text-base sm:text-lg font-black text-rose-500 italic drop-shadow-md">
                  UNO
                </span>
                <span className="text-[9px] font-mono text-slate-400 mt-1">DRAW</span>
              </div>
            </motion.button>
            <span className="text-xs font-semibold text-slate-300">
              Draw Pile ({deck.length})
            </span>
          </div>

          {/* DISCARD PILE (Top Card) */}
          <div className="flex flex-col items-center gap-2">
            {topCard ? (
              <motion.div
                key={topCard.id}
                initial={{ scale: 0.5, rotateY: 180 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className={`cell-3d w-20 h-28 sm:w-24 sm:h-36 rounded-2xl ${COLOR_STYLES[topCard.color].bg} border-2 ${COLOR_STYLES[topCard.color].border} flex flex-col items-center justify-between p-2 shadow-2xl relative select-none ${COLOR_STYLES[topCard.color].glow}`}
                id="uno-discard-pile"
              >
                {/* Specular Glint */}
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none" />
                
                {/* Top Corner Value */}
                <div className="w-full flex justify-between items-start text-xs font-black text-white/90">
                  <span>{topCard.value.toUpperCase()}</span>
                </div>

                {/* Center Symbol / Value */}
                <div className="w-12 h-16 sm:w-14 sm:h-20 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center border border-white/30 shadow-inner">
                  <span className="text-xl sm:text-2xl font-black text-white drop-shadow-md">
                    {topCard.value === 'draw2' ? '+2' :
                     topCard.value === 'wild4' ? '+4' :
                     topCard.value === 'skip' ? '⊘' :
                     topCard.value === 'reverse' ? '⇄' :
                     topCard.value === 'wild' ? '🌈' :
                     topCard.value}
                  </span>
                </div>

                {/* Bottom Corner Value */}
                <div className="w-full flex justify-end items-end text-xs font-black text-white/90">
                  <span>{topCard.value.toUpperCase()}</span>
                </div>
              </motion.div>
            ) : (
              <div className="w-20 h-28 sm:w-24 sm:h-36 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center text-xs text-slate-500">
                Waiting...
              </div>
            )}
            <span className="text-xs font-semibold text-slate-300">
              Discard ({discardPile.length})
            </span>
          </div>
        </div>

        {/* Call UNO Button (When on 1 or 2 cards) */}
        {!isDealing && activePlayer.hand.length <= 2 && activePlayer.hand.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            onClick={handleCallUno}
            className="btn-3d-sky px-6 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600 text-white font-black text-sm uppercase tracking-widest shadow-[0_0_25px_rgba(244,63,94,0.6)] cursor-pointer flex items-center gap-2 border border-white/40 animate-bounce"
            id="call-uno-btn"
          >
            <Flame className="w-4 h-4 fill-white" />
            <span>SHOUT "UNO!"</span>
          </motion.button>
        )}
      </div>

      {/* ACTIVE PLAYER HAND (Tactical Grid Matrix & Fanned Interactive Cards) */}
      <div className={`glass-panel rounded-3xl p-4 sm:p-5 border transition-all ${
        dealingTarget === 'p1' ? 'border-sky-400/60 ring-2 ring-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.3)]' : 'border-white/15'
      } shadow-xl space-y-3 relative overflow-hidden`}>
        {/* Laser Grid Setting Sweep */}
        <AnimatePresence>
          {isDealing && (
            <motion.div
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: '200%', opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-y-0 w-1 bg-gradient-to-b from-transparent via-sky-400 to-transparent shadow-[0_0_15px_rgba(56,189,248,0.8)] z-10 pointer-events-none"
            />
          )}
        </AnimatePresence>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">{activePlayer.name}'s Hand</span>
            <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 rounded-full text-xs font-mono font-bold border border-sky-400/30">
              {activePlayer.hand.length} Cards
            </span>
            {isDealing && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-300 animate-pulse">
                Setting Card Grid...
              </span>
            )}
          </div>

          {/* Grid Layout & Sorting Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle (Grid Matrix vs Fan) */}
            <div className="flex rounded-xl bg-black/40 p-1 border border-white/10 text-xs">
              <button
                onClick={() => setHandLayoutMode('grid')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  handLayoutMode === 'grid'
                    ? 'bg-sky-500/30 text-sky-300 border border-sky-400/40 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                id="uno-layout-grid-btn"
              >
                Grid Matrix
              </button>
              <button
                onClick={() => setHandLayoutMode('fan')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  handLayoutMode === 'fan'
                    ? 'bg-sky-500/30 text-sky-300 border border-sky-400/40 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                id="uno-layout-fan-btn"
              >
                Arcade Fan
              </button>
            </div>

            {/* Quick Sort Actions */}
            {!isDealing && activePlayer.hand.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleSortHand('color')}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
                  title="Sort Grid by Color"
                  id="uno-sort-color-btn"
                >
                  Color Sort
                </button>
                <button
                  onClick={() => handleSortHand('number')}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
                  title="Sort Grid by Number"
                  id="uno-sort-num-btn"
                >
                  Value Sort
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card Row / Fan with smooth staggered entry */}
        <div 
          key={`uno-hand-grid-${gridAssembleKey}-${handLayoutMode}`}
          className={`py-3 min-h-[140px] items-center justify-center ${
            handLayoutMode === 'grid'
              ? 'grid grid-cols-4 sm:grid-cols-7 gap-2.5 sm:gap-3.5 max-w-2xl mx-auto'
              : 'flex flex-wrap gap-2 sm:gap-3.5'
          }`}
        >
          {activePlayer.hand.map((card, idx) => {
            const isPlayable = !isDealing && canPlayCard(card, topCard, activeColor);
            const total = activePlayer.hand.length;
            const tiltAngle = handLayoutMode === 'fan' && total > 1 ? (idx - (total - 1) / 2) * Math.min(20 / total, 3.5) : 0;
            const yArch = handLayoutMode === 'fan' && total > 1 ? Math.abs(idx - (total - 1) / 2) * 1.5 : 0;

            return (
              <div key={card.id} className="relative flex items-center justify-center">
                {/* Holographic Slot Bed in Grid Mode */}
                {handLayoutMode === 'grid' && (
                  <div className="absolute inset-0 rounded-2xl border border-dashed border-white/15 bg-black/20 flex items-center justify-center pointer-events-none">
                    <span className="text-[9px] font-mono font-bold text-slate-600 select-none">
                      #{idx + 1}
                    </span>
                  </div>
                )}

                <motion.button
                  initial={{ y: 40, opacity: 0, scale: 0.5, rotateX: 35 }}
                  animate={{ y: yArch, opacity: 1, scale: 1, rotate: tiltAngle, rotateX: 0 }}
                  transition={{ delay: (idx % 7) * 0.04, type: 'spring', stiffness: 320, damping: 20 }}
                  whileHover={isPlayable ? { scale: 1.15, y: -14, rotate: 0, zIndex: 30 } : { scale: 1.02 }}
                  whileTap={isPlayable ? { scale: 0.95 } : {}}
                  onClick={() => handleCardClick(card)}
                  disabled={!isPlayable || isAiThinking || (currentTurn === 'p2' && gameMode === 'vs_ai')}
                  className={`cell-3d w-14 h-22 sm:w-20 sm:h-30 rounded-2xl ${COLOR_STYLES[card.color].bg} border-2 ${COLOR_STYLES[card.color].border} flex flex-col items-center justify-between p-1.5 sm:p-2 select-none transition-all cursor-pointer relative z-10 ${
                    isPlayable
                      ? `${COLOR_STYLES[card.color].glow} ring-2 ring-white/70 shadow-xl cursor-pointer`
                      : 'opacity-40 grayscale-[50%] cursor-not-allowed'
                  }`}
                  id={`uno-hand-card-${card.id}`}
                >
                  {/* Top Corner Value */}
                  <div className="w-full flex justify-start text-[10px] sm:text-xs font-black text-white/90">
                    <span>{card.value.toUpperCase()}</span>
                  </div>

                  {/* Center Symbol */}
                  <div className="w-8 h-10 sm:w-12 sm:h-16 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center border border-white/25 shadow-inner">
                    <span className="text-sm sm:text-xl font-black text-white drop-shadow-md">
                      {card.value === 'draw2' ? '+2' :
                       card.value === 'wild4' ? '+4' :
                       card.value === 'skip' ? '⊘' :
                       card.value === 'reverse' ? '⇄' :
                       card.value === 'wild' ? '🌈' :
                       card.value}
                    </span>
                  </div>

                  {/* Bottom Corner Value */}
                  <div className="w-full flex justify-end text-[10px] sm:text-xs font-black text-white/90">
                    <span>{card.value.toUpperCase()}</span>
                  </div>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* WILD COLOR PICKER MODAL */}
      <AnimatePresence>
        {colorPickerCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel glass-card-reflection rounded-3xl p-6 max-w-sm w-full border border-white/20 text-center space-y-4 shadow-2xl"
            >
              <h3 className="text-lg font-black text-white">Choose Next Color</h3>
              <p className="text-xs text-slate-300">Select the active color for the table:</p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {UNO_COLORS.map(col => (
                  <button
                    key={col}
                    onClick={() => {
                      executePlayCard(colorPickerCard, col);
                      setColorPickerCard(null);
                    }}
                    className={`cell-3d p-4 rounded-2xl ${COLOR_STYLES[col].bg} border-2 ${COLOR_STYLES[col].border} text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition-transform`}
                    id={`wild-color-${col}`}
                  >
                    <span>{col}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">UNO Champion</span>
                <h2 className="text-3xl font-black text-white mt-1">{winner.name} Wins!</h2>
                <p className="text-xs text-slate-300 mt-1">Successfully cleared all cards from hand!</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  onClick={startNewGame}
                  className="btn-3d-sky flex-1 py-3 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 font-black text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
                  id="uno-play-again-btn"
                >
                  <ResetIcon className="w-4 h-4 stroke-[2.5]" />
                  <span>Play Again</span>
                </button>
                {handleReturnHome && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      handleReturnHome();
                    }}
                    className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm rounded-2xl border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    id="uno-home-btn"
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
