import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useNotesSave } from '../hooks/useNotesSave.js';

describe('useNotesSave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with idle status', () => {
    const { result } = renderHook(() =>
      useNotesSave({ onSave: vi.fn(), debounceMs: 2000 })
    );
    expect(result.current.saveStatus).toBe('idle');
  });

  it('transitions to typing when handleChange is called', () => {
    const { result } = renderHook(() =>
      useNotesSave({ onSave: vi.fn(), debounceMs: 2000 })
    );

    act(() => {
      result.current.handleChange('hello');
    });

    expect(result.current.saveStatus).toBe('typing');
  });

  it('transitions to saving after debounce delay', async () => {
    const onSave = vi.fn(() => new Promise((res) => setTimeout(res, 100)));
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    act(() => { result.current.handleChange('hello'); });
    expect(result.current.saveStatus).toBe('typing');

    await act(async () => { vi.advanceTimersByTime(2000); });
    expect(result.current.saveStatus).toBe('saving');
  });

  it('transitions to saved after successful save', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    act(() => { result.current.handleChange('hello'); });
    await act(async () => { vi.runAllTimersAsync(); });

    expect(result.current.saveStatus).toBe('saved');
    expect(onSave).toHaveBeenCalledWith('hello');
  });

  it('CRITICAL: does NOT show saved if user typed while save was in progress', async () => {
    let resolveFirst;
    const onSave = vi.fn().mockImplementation(
      () => new Promise((res) => { resolveFirst = res; })
    );
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    // Start first save
    act(() => { result.current.handleChange('hello'); });
    await act(async () => { vi.advanceTimersByTime(2000); });
    expect(result.current.saveStatus).toBe('saving');

    // User types while save is in-flight
    act(() => { result.current.handleChange('hello world'); });

    // First save resolves
    await act(async () => { resolveFirst(); });

    // Must NOT show saved — should still be typing (pending save)
    expect(result.current.saveStatus).not.toBe('saved');
    expect(result.current.saveStatus).toBe('typing');
  });

  it('transitions to error on failed save', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    act(() => { result.current.handleChange('hello'); });
    await act(async () => { vi.runAllTimersAsync(); });

    expect(result.current.saveStatus).toBe('error');
  });

  it('debounces — only calls onSave once for rapid changes', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    act(() => {
      result.current.handleChange('h');
      result.current.handleChange('he');
      result.current.handleChange('hel');
      result.current.handleChange('hell');
      result.current.handleChange('hello');
    });

    await act(async () => { vi.runAllTimersAsync(); });

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith('hello');
  });

  it('reset returns to idle and cancels pending save', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useNotesSave({ onSave, debounceMs: 2000 })
    );

    act(() => { result.current.handleChange('hello'); });
    act(() => { result.current.reset(); });

    await act(async () => { vi.runAllTimersAsync(); });

    expect(result.current.saveStatus).toBe('idle');
    expect(onSave).not.toHaveBeenCalled();
  });
});
