import { useEffect, useState } from 'react';

// A storage failure must not crash the demo or erase in-memory state.
// The optional codec validates untrusted persisted data before it reaches UI.
export const usePersistentState = (key, defaultValue, codec) => {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultValue;
      const parsed = JSON.parse(raw);
      return (codec ? codec.decode(parsed) : parsed) ?? defaultValue;
    } catch {
      return defaultValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(codec ? codec.encode(value) : value));
    } catch {
      // Browser storage may be disabled, full, or unavailable. Keep session state.
    }
  }, [key, value, codec]);
  return [value, setValue];
};
