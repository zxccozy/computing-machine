'use client';

import type { PuyoPair } from '@/lib/types';
import { PuyoCell } from './PuyoCell';

interface NextPuyoProps {
  pair: PuyoPair;
}

export function NextPuyo({ pair }: NextPuyoProps) {
  return (
    <div className="bg-gray-800 border border-gray-600 p-3 rounded">
      <p className="text-gray-400 text-xs mb-2 text-center tracking-widest">NEXT</p>
      <div className="flex flex-col items-center gap-0.5">
        <PuyoCell color={pair.sub.color} size={36} />
        <PuyoCell color={pair.main.color} size={36} />
      </div>
    </div>
  );
}
