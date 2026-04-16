'use client';

import { useCallback } from 'react';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useKeyboard } from '@/hooks/useKeyboard';
import { GameBoard } from '@/components/GameBoard';
import { NextPuyo } from '@/components/NextPuyo';
import { ScoreBoard } from '@/components/ScoreBoard';

export default function PuyoPage() {
  const {
    gameState,
    moveLeft,
    moveRight,
    moveDown,
    rotateCW,
    rotateCCW,
    doHardDrop,
    setSoftDrop,
    restart,
  } = useGameLoop();

  const handleSoftDropStart = useCallback(() => setSoftDrop(true), [setSoftDrop]);
  const handleSoftDropEnd = useCallback(() => setSoftDrop(false), [setSoftDrop]);

  useKeyboard({
    onMoveLeft: moveLeft,
    onMoveRight: moveRight,
    onMoveDown: moveDown,
    onRotateCW: rotateCW,
    onRotateCCW: rotateCCW,
    onHardDrop: doHardDrop,
    onSoftDropStart: handleSoftDropStart,
    onSoftDropEnd: handleSoftDropEnd,
    isAnimating: gameState.isAnimating,
    gameOver: gameState.gameOver,
  });

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center gap-6 select-none">
      {/* 左: スコアボード */}
      <div className="flex flex-col gap-4">
        <ScoreBoard
          score={gameState.score}
          level={gameState.level}
          lines={gameState.lines}
        />
      </div>

      {/* 中央: ゲームフィールド + ゲームオーバーオーバーレイ */}
      <div className="relative">
        <GameBoard
          field={gameState.field}
          currentPair={gameState.currentPair}
        />

        {gameState.gameOver && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-4 rounded">
            <p className="text-white text-2xl font-bold tracking-widest">GAME OVER</p>
            <p className="text-gray-300 text-lg font-mono">
              {gameState.score.toString().padStart(8, '0')}
            </p>
            <button
              onClick={restart}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              もう一度
            </button>
          </div>
        )}
      </div>

      {/* 右: ネクストぷよ + 操作説明 */}
      <div className="flex flex-col gap-4">
        <NextPuyo pair={gameState.nextPair} />

        <div className="bg-gray-800 border border-gray-600 p-3 rounded text-gray-400 text-xs leading-6">
          <div className="font-semibold text-gray-300 mb-1 tracking-widest">操作</div>
          <div>← → : 移動</div>
          <div>↓ : 加速</div>
          <div>Z : 左回転</div>
          <div>X : 右回転</div>
          <div>Space : 即落下</div>
        </div>
      </div>
    </main>
  );
}
