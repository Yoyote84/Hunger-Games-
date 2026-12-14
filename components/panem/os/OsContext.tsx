"use client";

import { createContext, useContext, ReactNode, useMemo } from "react";
import type { OsContextValue } from "./types";
import { usePanemOs } from "./OsEngine";

export const PanemOsContext = createContext<OsContextValue | null>(null);

interface PanemOsProviderProps {
  children: ReactNode;
  bridge?: any;
}

export function PanemOsProvider({ children, bridge }: PanemOsProviderProps) {
  const value = usePanemOs(bridge);
  const memoized = useMemo(() => value, [value]);
  return (
    <PanemOsContext.Provider value={memoized}>{children}</PanemOsContext.Provider>
  );
}

export function usePanemOsContext(): OsContextValue {
  const ctx = useContext(PanemOsContext);
  if (!ctx) {
    throw new Error("usePanemOsContext must be used within a PanemOsProvider");
  }
  return ctx;
}
