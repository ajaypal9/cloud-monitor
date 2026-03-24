/**
 * useAutoRefresh
 * Manages polling with proper cleanup.
 * Clears interval on unmount AND when enabled changes.
 * Safe to use across tab switches.
 */
import { useEffect, useRef } from 'react';

export const useAutoRefresh = ({ enabled, intervalMs, onRefresh }) => {
  const callbackRef = useRef(onRefresh);

  // Keep ref current so interval always calls latest callback without re-creating it
  useEffect(() => {
    callbackRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    if (!enabled) return;

    const id = setInterval(() => {
      callbackRef.current?.();
    }, intervalMs);

    return () => clearInterval(id); // Proper cleanup
  }, [enabled, intervalMs]);
};
