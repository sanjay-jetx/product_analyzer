import { createContext, useContext } from 'react';

export const ScanContext = createContext(null);

export function useScan() {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error('useScan must be used within ScanProvider');
  return ctx;
}

