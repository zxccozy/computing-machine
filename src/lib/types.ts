export type PuyoColor = 'red' | 'blue' | 'green' | 'yellow' | null;

export type Rotation = 'up' | 'right' | 'down' | 'left';

export interface PuyoPiece {
  color: PuyoColor;
  row: number;
  col: number;
}

export interface PuyoPair {
  main: PuyoPiece;
  sub: PuyoPiece;
  rotation: Rotation;
}

export interface Cell {
  color: PuyoColor;
}

export type Field = Cell[][];

export interface GroupData {
  size: number;
  color: NonNullable<PuyoColor>;
}

export interface EliminateResult {
  newField: Field;
  eliminated: boolean;
  groupData: GroupData[];
  eliminatedCount: number;
}

export interface GameState {
  field: Field;
  currentPair: PuyoPair;
  nextPair: PuyoPair;
  score: number;
  level: number;
  lines: number;
  gameOver: boolean;
  isAnimating: boolean;
}
