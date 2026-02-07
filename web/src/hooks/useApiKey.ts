import { useState, useEffect } from 'react';

const STORAGE_KEY = 'tsdump_agent_openai_key';

export function useApiKey() {
  const [key, setKey] = useState<string>('');
  const [rememberKey, setRememberKey] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setKey(stored);
      setRememberKey(true);
    }
  }, []);

  const saveKey = (newKey: string, remember: boolean) => {
    setKey(newKey);
    setRememberKey(remember);

    if (remember) {
      localStorage.setItem(STORAGE_KEY, newKey);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearKey = () => {
    setKey('');
    setRememberKey(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  return { key, rememberKey, saveKey, clearKey };
}
