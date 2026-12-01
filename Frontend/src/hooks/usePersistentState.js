import { useCallback, useEffect, useRef, useState } from 'react';

const getStore = (kind) => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null; // storage blocked (e.g. some private modes) - fall back to plain state
  }
};

const read = (store, key, fallback) => {
  if (!store || !key) return fallback;
  try {
    const raw = store.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

/**
 * useState that survives a page refresh.
 * - 'session' (default): kept until the browser tab is closed - right for form drafts.
 * - 'local': kept until cleared - right for things the shopper expects to stay (e.g. their reviews).
 * Returns [value, setValue, clear]. clear() removes the saved copy and resets to the initial value.
 * Never use this for passwords or card details.
 */
export default function usePersistentState(key, initialValue, kind = 'session') {
  const store = getStore(kind);
  const initialRef = useRef(initialValue);

  // Key and value are kept together so a key change (e.g. another product) never
  // writes the previous key's value under the new key.
  const [state, setState] = useState(() => ({ key, value: read(store, key, initialValue) }));
  let current = state;
  if (state.key !== key) {
    current = { key, value: read(store, key, initialRef.current) };
    setState(current);
  }

  useEffect(() => {
    if (!store || !current.key) return;
    try {
      store.setItem(current.key, JSON.stringify(current.value));
    } catch {
      /* storage full or blocked - keep working without saving */
    }
  }, [current.key, current.value, store]);

  const setValue = useCallback((next) => {
    setState(prev => ({ key: prev.key, value: typeof next === 'function' ? next(prev.value) : next }));
  }, []);

  const clear = useCallback(() => {
    try { store?.removeItem(current.key); } catch { /* ignore */ }
    setState(prev => ({ key: prev.key, value: initialRef.current }));
  }, [current.key, store]);

  return [current.value, setValue, clear];
}
