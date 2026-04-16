'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState } from '@/lib/types';
import { FALL_INTERVALS, LEVEL_UP_THRESHOLD } from '@/lib/constants';
import {
  createEmptyField,
  createRandomPair,
  canMove,
  movePair,
  lockPair,
  applyGravity,
  findGroups,
  eliminateGroups,
  calcScore,
  isGameOver,
  hardDrop,
  rotatePair,
} from '@/lib/gameLogic';

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function calcLevel(lines: number): number {
  return Math.min(10, Math.floor(lines / LEVEL_UP_THRESHOLD) + 1);
}

function createInitialState(): GameState {
  return {
    field: createEmptyField(),
    currentPair: createRandomPair(),
    nextPair: createRandomPair(),
    score: 0,
    level: 1,
    lines: 0,
    gameOver: false,
    isAnimating: false,
  };
}

export function useGameLoop() {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const isSoftDropping = useRef(false);

  // 連鎖処理（async）
  const processChainLoop = useCallback(async (lockedField: ReturnType<typeof lockPair>, prevLines: number, prevScore: number) => {
    let currentField = lockedField;
    let chainCount = 0;
    let totalScore = 0;
    let totalEliminated = 0;

    while (true) {
      const groups = findGroups(currentField);
      const result = eliminateGroups(currentField, groups);

      if (!result.eliminated) break;

      chainCount++;
      const scoreGain = calcScore(result.groupData, chainCount);
      totalScore += scoreGain;
      totalEliminated += result.eliminatedCount;

      // 消去後フィールドに更新（消去アニメーション）
      setGameState(prev => ({ ...prev, field: result.newField, isAnimating: true }));
      await sleep(500);

      // 重力適用
      const afterGravity = applyGravity(result.newField);
      setGameState(prev => ({ ...prev, field: afterGravity }));
      await sleep(300);

      currentField = afterGravity;
    }

    // 連鎖完了 → 次ペアをスポーン
    const newLines = prevLines + totalEliminated;
    const newLevel = calcLevel(newLines);
    const newScore = prevScore + totalScore;

    const nextPair = createRandomPair();

    if (isGameOver(currentField)) {
      setGameState(prev => ({
        ...prev,
        field: currentField,
        score: newScore,
        level: newLevel,
        lines: newLines,
        isAnimating: false,
        gameOver: true,
      }));
      return;
    }

    setGameState(prev => ({
      ...prev,
      field: currentField,
      currentPair: prev.nextPair,
      nextPair,
      score: newScore,
      level: newLevel,
      lines: newLines,
      isAnimating: false,
    }));
  }, []);

  // 着地処理
  const handleLanding = useCallback((state: GameState) => {
    const lockedField = lockPair(state.field, state.currentPair);
    processChainLoop(lockedField, state.lines, state.score);
  }, [processChainLoop]);

  // メイン落下タイマー
  useEffect(() => {
    if (gameState.gameOver || gameState.isAnimating) return;

    const interval = isSoftDropping.current
      ? 80
      : (FALL_INTERVALS[gameState.level - 1] ?? 160);

    const timer = setInterval(() => {
      setGameState(prev => {
        if (prev.gameOver || prev.isAnimating) return prev;

        if (canMove(prev.field, prev.currentPair, 1, 0)) {
          return { ...prev, currentPair: movePair(prev.field, prev.currentPair, 1, 0) };
        } else {
          // 着地 → 非同期で連鎖処理開始
          setTimeout(() => handleLanding(prev), 0);
          return { ...prev, isAnimating: true };
        }
      });
    }, interval);

    return () => clearInterval(timer);
  }, [gameState.gameOver, gameState.isAnimating, gameState.level, handleLanding]);

  // 操作メソッド
  const moveLeft = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      return { ...prev, currentPair: movePair(prev.field, prev.currentPair, 0, -1) };
    });
  }, []);

  const moveRight = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      return { ...prev, currentPair: movePair(prev.field, prev.currentPair, 0, 1) };
    });
  }, []);

  const moveDown = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      if (canMove(prev.field, prev.currentPair, 1, 0)) {
        return { ...prev, currentPair: movePair(prev.field, prev.currentPair, 1, 0) };
      }
      return prev;
    });
  }, []);

  const rotateCW = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      return { ...prev, currentPair: rotatePair(prev.field, prev.currentPair, 'cw') };
    });
  }, []);

  const rotateCCW = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      return { ...prev, currentPair: rotatePair(prev.field, prev.currentPair, 'ccw') };
    });
  }, []);

  const doHardDrop = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isAnimating) return prev;
      const droppedPair = hardDrop(prev.field, prev.currentPair);
      const newState = { ...prev, currentPair: droppedPair, isAnimating: true };
      setTimeout(() => handleLanding(newState), 0);
      return newState;
    });
  }, [handleLanding]);

  const setSoftDrop = useCallback((active: boolean) => {
    isSoftDropping.current = active;
  }, []);

  const restart = useCallback(() => {
    setGameState(createInitialState());
  }, []);

  return {
    gameState,
    moveLeft,
    moveRight,
    moveDown,
    rotateCW,
    rotateCCW,
    doHardDrop,
    setSoftDrop,
    restart,
  };
}
