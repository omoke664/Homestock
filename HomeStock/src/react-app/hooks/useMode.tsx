import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ViewMode = 'personal' | 'household';

interface ModeContextType {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
  isPersonalMode: boolean;
  isHouseholdMode: boolean;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ViewMode>('personal');

  const setMode = (newMode: ViewMode) => {
    setModeState(newMode);
    localStorage.setItem('homestock_mode', newMode);
  };

  useEffect(() => {
    const storedMode = localStorage.getItem('homestock_mode') as ViewMode;
    if (storedMode && (storedMode === 'personal' || storedMode === 'household')) {
      setModeState(storedMode);
    }
  }, []);

  const isPersonalMode = mode === 'personal';
  const isHouseholdMode = mode === 'household';

  return (
    <ModeContext.Provider value={{ mode, setMode, isPersonalMode, isHouseholdMode }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
}
