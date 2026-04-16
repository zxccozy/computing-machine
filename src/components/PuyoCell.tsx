'use client';

import type { PuyoColor } from '@/lib/types';
import { PUYO_BG_CLASSES } from '@/lib/constants';

interface PuyoCellProps {
  color: PuyoColor;
  size?: number;
}

export function PuyoCell({ color, size = 40 }: PuyoCellProps) {
  if (!color) {
    return (
      <div
        className="bg-gray-900 border border-gray-800"
        style={{ width: size, height: size }}
      />
    );
  }

  const colorClasses = PUYO_BG_CLASSES[color];

  return (
    <div
      className={`rounded-full border-2 shadow-inner ${colorClasses}`}
      style={{ width: size, height: size }}
    />
  );
}
