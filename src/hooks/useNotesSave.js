/**
 * useNotesSave
 * Debounced auto-save with a proper state machine to avoid stale "Saved" states.
 *
 * States: idle → typing → saving → saved
 * If user types while saving: reverts to typing state, queues another save.
 */
import { useReducer, useRef, useCallback, useEffect } from 'react';

const initialState = {
  saveStatus: 'idle', // idle | typing | saving | saved | error
  pendingSave: false,
};

function saveReducer(state, action) {
  switch (action.type) {
    case 'TYPING':
      return {
        saveStatus: state.saveStatus === 'saving' ? 'saving' : 'typing',
        pendingSave: state.saveStatus === 'saving' ? true : false,
      };
    case 'SAVE_START':
      return { saveStatus: 'saving', pendingSave: false };
    case 'SAVE_SUCCESS':
      // If user typed while saving, go back to typing — not saved
      return {
        saveStatus: state.pendingSave ? 'typing' : 'saved',
        pendingSave: false,
      };
    case 'SAVE_ERROR':
      return { saveStatus: 'error', pendingSave: false };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export const useNotesSave = ({ onSave, debounceMs = 2000 }) => {
  const [state, dispatch] = useReducer(saveReducer, initialState);
  const timerRef = useRef(null);
  const latestValueRef = useRef('');

  const handleChange = useCallback(
    (value) => {
      latestValueRef.current = value;
      dispatch({ type: 'TYPING' });

      // Clear previous debounce timer
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(async () => {
        dispatch({ type: 'SAVE_START' });
        try {
          await onSave(latestValueRef.current);
          dispatch({ type: 'SAVE_SUCCESS' });
        } catch {
          dispatch({ type: 'SAVE_ERROR' });
        }
      }, debounceMs);
    },
    [onSave, debounceMs]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    dispatch({ type: 'RESET' });
  }, []);

  return { saveStatus: state.saveStatus, handleChange, reset };
};
