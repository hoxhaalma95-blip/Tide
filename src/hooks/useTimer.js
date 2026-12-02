import { useState, useEffect, useRef, useCallback } from "react";

// onComplete(finishedModeIndex) runs when the countdown hits 0
// and returns the index of the mode to switch to next.
export function useTimer(modes, onComplete) {
  const [mode, setMode] = useState(0);
  const [left, setLeft] = useState(modes[0].min * 60);
  const [running, setRunning] = useState(false);

  const endsAt = useRef(0);
  const onCompleteRef = useRef(onComplete);

  // Keep the latest callback without restarting the interval.
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const go = useCallback(
    (index) => {
      setMode(index);
      setLeft(modes[index].min * 60);
      setRunning(false);
    },
    [modes]
  );

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      // Compare against a fixed end time, not a counter,
      // so the timer stays right even if the tab is throttled.
      const remaining = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setLeft(remaining);

      if (remaining === 0) {
        clearInterval(id);
        setRunning(false);
        go(onCompleteRef.current(mode));
      }
    }, 250);

    return () => clearInterval(id);
  }, [running, mode, go]);

  const toggle = useCallback(() => {
    if (running) {
      setRunning(false);
    } else {
      endsAt.current = Date.now() + left * 1000;
      setRunning(true);
    }
  }, [running, left]);

  return { mode, left, running, total: modes[mode].min * 60, go, toggle };
}