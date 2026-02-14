
export type Player = 'X' | 'O' | null;

export interface GameState {
  squares: Player[];
  xIsNext: boolean;
  winner: Player;
  winningLine: number[] | null;
  isDraw: boolean;
}

export interface Scores {
  X: number;
  O: number;
  Draws: number;
}
