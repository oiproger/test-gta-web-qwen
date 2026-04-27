// src/hooks/useInput.ts
import { useEffect, useState, useCallback } from 'react';
import type { InputState } from '../types';

const initialInput: InputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  action: false,
  jump: false,
};

export const useInput = () => {
  const [input, setInput] = useState<InputState>(initialInput);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setInput((prev) => ({ ...prev, forward: true }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setInput((prev) => ({ ...prev, backward: true }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setInput((prev) => ({ ...prev, left: true }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setInput((prev) => ({ ...prev, right: true }));
          break;
        case 'Space':
          setInput((prev) => ({ ...prev, jump: true }));
          break;
        case 'KeyE':
        case 'Enter':
          setInput((prev) => ({ ...prev, action: true }));
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setInput((prev) => ({ ...prev, forward: false }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setInput((prev) => ({ ...prev, backward: false }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setInput((prev) => ({ ...prev, left: false }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setInput((prev) => ({ ...prev, right: false }));
          break;
        case 'Space':
          setInput((prev) => ({ ...prev, jump: false }));
          break;
        case 'KeyE':
        case 'Enter':
          setInput((prev) => ({ ...prev, action: false }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const resetAction = useCallback(() => {
    setInput((prev) => ({ ...prev, action: false, jump: false }));
  }, []);

  return { input, resetAction };
};
