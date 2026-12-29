import { useCallback, useEffect, useState } from "react";
import { useProfile } from "./ProfileContext";

export function useProfileStorage(moduleName, initialValue) {
  const { activeProfileId, getStorageKey } = useProfile();
  const storageKey = getStorageKey(moduleName, activeProfileId);

  const readValue = useCallback(() => {
    if (!storageKey) return initialValue;
    try {
      const raw = localStorage.getItem(storageKey);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  }, [storageKey, initialValue]);

  const [value, setValue] = useState(readValue);

  useEffect(() => {
    setValue(readValue());
  }, [readValue]);

  const setStoredValue = useCallback(
    (updater) => {
      setValue((prev) => {
        const nextValue = typeof updater === "function" ? updater(prev) : updater;
        if (storageKey) {
          localStorage.setItem(storageKey, JSON.stringify(nextValue));
        }
        return nextValue;
      });
    },
    [storageKey]
  );

  return [value, setStoredValue];
}
