export type ArcadeGame = 'bingo' | 'uno' | 'oxo';

export type GameMode = 'vs_ai' | 'two_player';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type GamePhase = 'welcome' | 'setup' | 'coin_toss' | 'playing' | 'game_over';
export type PlayerId = 'p1' | 'p2';
export type ThemeId = 'glass' | 'midnight' | 'synthwave' | 'emerald' | 'sunset' | 'light';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  category: 'dark' | 'light';
  previewColors: [string, string, string];
  description: string;
}

// BINGO TYPES
export interface PlayerData {
  id: PlayerId;
  name: string;
  isAI: boolean;
  grid: number[]; // 25 numbers
  completedLines: number[][]; // Array of line index arrays
  bingoCount: number; // 0 to 5
  hasClaimedBingo: boolean;
}

export interface MoveRecord {
  number: number;
  by: PlayerId;
  turnNumber: number;
  timestamp: number;
  p1Lines: number;
  p2Lines: number;
}

export interface GameStats {
  gamesPlayed: number;
  p1Wins: number;
  p2Wins: number;
  draws: number;
}

// UNO TYPES
export type UnoColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';
export type UnoValue = 
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: string;
  color: UnoColor;
  value: UnoValue;
}

export interface UnoPlayer {
  id: PlayerId;
  name: string;
  isAI: boolean;
  hand: UnoCard[];
  hasCalledUno: boolean;
}

// OXO & TIC-TAC-TOE TYPES
export type OxoGameType = 'oxo_words' | 'tictactoe';
export type OxoGridSize = 3 | 4 | 5;
export type OxoLetter = 'O' | 'X' | null;

export interface OxoPlayer {
  id: PlayerId;
  name: string;
  isAI: boolean;
  score: number;
  assignedLetter?: 'X' | 'O';
}

export interface CompletedOxoLine {
  indices: [number, number, number];
  by: PlayerId;
  color: string;
}
