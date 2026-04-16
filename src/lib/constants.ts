import type { PuyoColor, Rotation } from './types';

export const ROWS = 12;
export const COLS = 6;
export const SPAWN_ROW = 1;
export const SPAWN_COL = 2;
export const MIN_CHAIN = 4;

export const COLORS: NonNullable<PuyoColor>[] = ['red', 'blue', 'green', 'yellow'];

export const FALL_INTERVALS: number[] = [800, 720, 640, 560, 480, 400, 340, 280, 220, 160];
export const SOFT_DROP_INTERVAL = 80;
export const LEVEL_UP_THRESHOLD = 30;

export const ROTATION_OFFSET: Record<Rotation, { row: number; col: number }> = {
  up:    { row: -1, col:  0 },
  right: { row:  0, col: +1 },
  down:  { row: +1, col:  0 },
  left:  { row:  0, col: -1 },
};

export const ROTATION_ORDER: Rotation[] = ['up', 'right', 'down', 'left'];

// Tailwind v4 では動的クラス名がパージされるため静的マッピングが必須
export const PUYO_BG_CLASSES: Record<NonNullable<PuyoColor>, string> = {
  red:    'bg-red-500 border-red-700 shadow-red-300',
  blue:   'bg-blue-500 border-blue-700 shadow-blue-300',
  green:  'bg-green-500 border-green-700 shadow-green-300',
  yellow: 'bg-yellow-400 border-yellow-600 shadow-yellow-200',
};

// スコア計算
export function getChainBonus(chainCount: number): number {
  if (chainCount <= 1) return 0;
  if (chainCount === 2) return 8;
  if (chainCount === 3) return 16;
  return 16 + (chainCount - 3) * 32;
}

export const COLOR_BONUS: Record<number, number> = { 1: 0, 2: 3, 3: 6, 4: 12 };

export function getGroupBonus(size: number): number {
  if (size >= 8) return 10;
  const table: Record<number, number> = { 4: 0, 5: 2, 6: 3, 7: 4 };
  return table[size] ?? 0;
}
