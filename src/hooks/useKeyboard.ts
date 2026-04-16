'use client';

import { useEffect, useCallback } from 'react';

interface KeyboardHandlers {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onMoveDown: () => void;
  onRotateCW: () => void;
  onRotateCCW: () => void;
  onHardDrop: () => void;
  onSoftDropStart: () => void;
  onSoftDropEnd: () => void;
  isAnimating: boolean;
  gameOver: boolean;
}

export function useKeyboard({
  onMoveLeft,
  onMoveRight,
  onMoveDown,
  onRotateCW,
  onRotateCCW,
  onHardDrop,
  onSoftDropStart,
  onSoftDropEnd,
  isAnimating,
  gameOver,
}: KeyboardHandlers) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (isAnimating || gameOver) return;

      switch (e.code) {
        case 'ArrowLeft':
          e.preventDefault();
          onMoveLeft();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onMoveRight();
          break;
        case 'ArrowDown':
          e.preventDefault();
          onMoveDown();
          onSoftDropStart();
          break;
        case 'KeyZ':
          e.preventDefault();
          onRotateCCW();
          break;
        case 'KeyX':
          e.preventDefault();
          onRotateCW();
          break;
        case 'Space':
          e.preventDefault();
          onHardDrop();
          break;
      }
    },
    [isAnimating, gameOver, onMoveLeft, onMoveRight, onMoveDown, onRotateCW, onRotateCCW, onHardDrop, onSoftDropStart]
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown') {
        onSoftDropEnd();
      }
    },
    [onSoftDropEnd]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
}
