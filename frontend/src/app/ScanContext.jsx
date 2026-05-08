import { useMemo, useState } from 'react';
import { ScanContext } from './scanContext';
import { loadRecentScans, saveRecentScans } from './storage';

export function ScanProvider({ children }) {
  const [recentScans, setRecentScans] = useState(() => loadRecentScans());
  const [draftImage, setDraftImage] = useState(null); // { file, previewUrl }
  const [lastResult, setLastResult] = useState(null); // backend response

  const addRecentScan = (scan) => {
    setRecentScans((prev) => {
      const next = [scan, ...prev].slice(0, 12);
      saveRecentScans(next);
      return next;
    });
  };

  const startDraftFromFile = (file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setDraftImage({ file, previewUrl, createdAt: new Date().toISOString() });
  };

  const clearDraft = () => {
    setDraftImage((prev) => {
      try {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      } catch {
        // ignore
      }
      return null;
    });
  };

  const value = useMemo(
    () => ({
      recentScans,
      addRecentScan,
      draftImage,
      startDraftFromFile,
      clearDraft,
      lastResult,
      setLastResult
    }),
    [recentScans, draftImage, lastResult]
  );

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}
