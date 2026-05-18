// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from "react";

export default function useDebounce(value, options = {}) {
  const { delay = 300, leading = false } = options;

  const [debouncedValue, setDebouncedValue] = useState(value);
  const timeoutRef = useRef(null);
  const isFirstCall = useRef(true);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const flush = useCallback(() => {
    cancel();
    setDebouncedValue(value);
  }, [value, cancel]);

  useEffect(() => {
    // اجرای فوری در اولین بار (اگر leading فعال باشد)
    if (leading && isFirstCall.current) {
      setDebouncedValue(value);
      isFirstCall.current = false;
      return;
    }

    cancel();

    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return cancel;
  }, [value, delay, leading, cancel]);

  return {
    debouncedValue,
    cancel,
    flush,
  };
}
