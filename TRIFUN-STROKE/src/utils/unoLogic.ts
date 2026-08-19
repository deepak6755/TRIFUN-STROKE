import { UnoCard, UnoColor, UnoValue, AIDifficulty } from '../types';

export const UNO_COLORS: UnoColor[] = ['red', 'blue', 'green', 'yellow'];

export function generateUnoDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  let idCounter = 1;

  for (const color of UNO_COLORS) {
    // One '0' per color
    deck.push({ id: `card-${idCounter++}`, color, value: '0' });

    // Two of '1' through '9'
    for (let num = 1; num <= 9; num++) {
      const val = num.toString() as UnoValue;
      deck.push({ id: `card-${idCounter++}`, color, value: val });
      deck.push({ id: `card-${idCounter++}`, color, value: val });
    }

    // Two Skip, Reverse, Draw 2
    deck.push({ id: `card-${idCounter++}`, color, value: 'skip' });
    deck.push({ id: `card-${idCounter++}`, color, value: 'skip' });
    deck.push({ id: `card-${idCounter++}`, color, value: 'reverse' });
    deck.push({ id: `card-${idCounter++}`, color, value: 'reverse' });
    deck.push({ id: `card-${idCounter++}`, color, value: 'draw2' });
    deck.push({ id: `card-${idCounter++}`, color, value: 'draw2' });
  }

  // 4 Wild and 4 Wild Draw Four
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `card-${idCounter++}`, color: 'wild', value: 'wild' });
    deck.push({ id: `card-${idCounter++}`, color: 'wild', value: 'wild4' });
  }

  return shuffleDeck(deck);
}

export function shuffleDeck(deck: UnoCard[]): UnoCard[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function canPlayCard(card: UnoCard, topCard: UnoCard, activeColor: UnoColor): boolean {
  if (card.color === 'wild' || card.value === 'wild' || card.value === 'wild4') {
    return true;
  }
  if (card.color === activeColor) {
    return true;
  }
  if (card.value === topCard.value) {
    return true;
  }
  return false;
}

export function getPlayableCards(hand: UnoCard[], topCard: UnoCard, activeColor: UnoColor): UnoCard[] {
  return hand.filter(card => canPlayCard(card, topCard, activeColor));
}

// AI decision maker
export function chooseAiMove(
  hand: UnoCard[],
  topCard: UnoCard,
  activeColor: UnoColor,
  opponentHandCount: number,
  difficulty: AIDifficulty
): { cardToPlay: UnoCard | null; chosenColor: UnoColor } {
  const playable = getPlayableCards(hand, topCard, activeColor);
  if (playable.length === 0) {
    return { cardToPlay: null, chosenColor: activeColor };
  }

  // Determine dominant color in AI's hand
  const colorCounts: Record<UnoColor, number> = { red: 0, blue: 0, green: 0, yellow: 0, wild: 0 };
  hand.forEach(c => {
    if (c.color !== 'wild') {
      colorCounts[c.color]++;
    }
  });

  let bestColor: UnoColor = 'red';
  let maxCount = -1;
  for (const c of UNO_COLORS) {
    if (colorCounts[c] > maxCount) {
      maxCount = colorCounts[c];
      bestColor = c;
    }
  }

  if (difficulty === 'easy') {
    // Pick random playable card
    const randomCard = playable[Math.floor(Math.random() * playable.length)];
    const chosenColor = randomCard.color === 'wild' ? UNO_COLORS[Math.floor(Math.random() * UNO_COLORS.length)] : randomCard.color;
    return { cardToPlay: randomCard, chosenColor };
  }

  // Medium / Hard Strategy:
  // If opponent has <= 2 cards, prioritize Draw 4, Draw 2, Skip, Reverse
  if (opponentHandCount <= 2) {
    const attackCard = playable.find(c => c.value === 'wild4' || c.value === 'draw2' || c.value === 'skip' || c.value === 'reverse');
    if (attackCard) {
      const chosenColor = attackCard.color === 'wild' ? bestColor : attackCard.color;
      return { cardToPlay: attackCard, chosenColor };
    }
  }

  // Try matching color first with regular or action cards before using Wild
  const nonWildPlayable = playable.filter(c => c.color !== 'wild');
  if (nonWildPlayable.length > 0) {
    // Prefer cards matching bestColor
    const bestColorMatches = nonWildPlayable.filter(c => c.color === bestColor);
    if (bestColorMatches.length > 0) {
      return { cardToPlay: bestColorMatches[0], chosenColor: bestColor };
    }
    // Else any non-wild
    const chosen = nonWildPlayable[0];
    return { cardToPlay: chosen, chosenColor: chosen.color };
  }

  // If only wild is playable
  const wildCard = playable[0];
  return { cardToPlay: wildCard, chosenColor: bestColor };
}
