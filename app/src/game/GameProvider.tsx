import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { freshState, GameState, normalize } from './logic';

const STORAGE_KEY = 'ostrakon-save-v1';

type GameContext = {
  state: GameState;
  /** Remplace l'état et le sauvegarde. */
  setState: (next: GameState) => void;
  toast: string | null;
  showToast: (message: string) => void;
};

const Ctx = createContext<GameContext | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setLocal] = useState<GameState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setLocal(normalize(raw ? JSON.parse(raw) : null)))
      .catch(() => setLocal(normalize(null)));
  }, []);

  const setState = useCallback((next: GameState) => {
    setLocal(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  if (!state) return null;
  return <Ctx.Provider value={{ state, setState, toast, showToast }}>{children}</Ctx.Provider>;
}

export function useGame() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useGame doit être utilisé dans GameProvider');
  return ctx;
}

/** Nouvelle partie ; les réglages du joueur sont conservés. */
export const resetState = (keep?: GameState) => ({ ...normalize(freshState()), ...(keep ? { settings: keep.settings } : {}) });
