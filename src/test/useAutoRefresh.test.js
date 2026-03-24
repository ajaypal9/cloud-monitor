import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';

describe('useAutoRefresh', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('does not call onRefresh when disabled', () => {
    const onRefresh = vi.fn();
    renderHook(() =>
      useAutoRefresh({ enabled: false, intervalMs: 1000, onRefresh })
    );
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it('calls onRefresh on each interval tick when enabled', () => {
    const onRefresh = vi.fn();
    renderHook(() =>
      useAutoRefresh({ enabled: true, intervalMs: 1000, onRefresh })
    );
    act(() => { vi.advanceTimersByTime(3000); });
    expect(onRefresh).toHaveBeenCalledTimes(3);
  });

  it('stops polling when enabled switches from true to false', () => {
    const onRefresh = vi.fn();
    const { rerender } = renderHook(
      ({ enabled }) => useAutoRefresh({ enabled, intervalMs: 1000, onRefresh }),
      { initialProps: { enabled: true } }
    );

    act(() => { vi.advanceTimersByTime(2000); });
    expect(onRefresh).toHaveBeenCalledTimes(2);

    rerender({ enabled: false });
    act(() => { vi.advanceTimersByTime(3000); });
    // Should still be 2 — no new calls after disabling
    expect(onRefresh).toHaveBeenCalledTimes(2);
  });

  it('cleans up interval on unmount — no calls after unmount', () => {
    const onRefresh = vi.fn();
    const { unmount } = renderHook(() =>
      useAutoRefresh({ enabled: true, intervalMs: 1000, onRefresh })
    );

    act(() => { vi.advanceTimersByTime(1000); });
    expect(onRefresh).toHaveBeenCalledTimes(1);

    unmount();
    act(() => { vi.advanceTimersByTime(5000); });
    // Must still be 1 — cleanup fired
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('always calls the latest onRefresh without recreating the interval', () => {
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();

    const { rerender } = renderHook(
      ({ onRefresh }) => useAutoRefresh({ enabled: true, intervalMs: 1000, onRefresh }),
      { initialProps: { onRefresh: firstCallback } }
    );

    act(() => { vi.advanceTimersByTime(1000); });
    expect(firstCallback).toHaveBeenCalledTimes(1);

    // Swap callback — interval should not reset
    rerender({ onRefresh: secondCallback });
    act(() => { vi.advanceTimersByTime(1000); });

    expect(secondCallback).toHaveBeenCalledTimes(1);
    expect(firstCallback).toHaveBeenCalledTimes(1); // not called again
  });
});
