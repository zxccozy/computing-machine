'use client';

import type { Field, PuyoPair } from '@/lib/types';
import { ROWS, COLS } from '@/lib/constants';
import { getDisplayColor } from '@/lib/gameLogic';
import { PuyoCell } from './PuyoCell';

interface GameBoardProps {
  field: Field;
  currentPair: PuyoPair;
}

const CELL_SIZE = 40;

export function GameBoard({ field, currentPair }: GameBoardProps) {
  return (
    <div
      className="bg-gray-800 border-2 border-gray-600 p-1 inline-grid gap-0.5"
      style={{ gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)` }}
    >
      {Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => {
          const color = getDisplayColor(field, currentPair, r, c);
          return (
            <PuyoCell key={`${r}-${c}`} color={color} size={CELL_SIZE} />
          );
        })
      )}
    </div>
  );
}
