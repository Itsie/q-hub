import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface DisplaySettings {
  compactMode: boolean;
  setCompactMode: (value: boolean) => void;
}

const DisplaySettingsContext = createContext<DisplaySettings | undefined>(undefined);

const STORAGE_KEY = "q-hub-display-settings";

interface StoredSettings {
  compactMode: boolean;
}

export function DisplaySettingsProvider({ children }: { children: ReactNode }) {
  const [compactMode, setCompactModeState] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: StoredSettings = JSON.parse(stored);
        return parsed.compactMode ?? false;
      }
    } catch {
    }
    return false;
  });

  useEffect(() => {
    try {
      const settings: StoredSettings = { compactMode };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
    }
  }, [compactMode]);

  useEffect(() => {
    if (compactMode) {
      document.documentElement.classList.add("compact-mode");
    } else {
      document.documentElement.classList.remove("compact-mode");
    }
  }, [compactMode]);

  const setCompactMode = (value: boolean) => {
    setCompactModeState(value);
  };

  return (
    <DisplaySettingsContext.Provider value={{ compactMode, setCompactMode }}>
      {children}
    </DisplaySettingsContext.Provider>
  );
}

export function useDisplaySettings() {
  const context = useContext(DisplaySettingsContext);
  if (context === undefined) {
    throw new Error("useDisplaySettings must be used within a DisplaySettingsProvider");
  }
  return context;
}
