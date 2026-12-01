import { useCallback, useRef, useState } from "react";

export function useRounds(total: number) {
  const [index, setIndex] = useState(0);
  const [points, setPoints] = useState(0);
  const [scored, setScored] = useState(false);
  const scoredRef = useRef(false);

  const hit = useCallback(() => {
    if (scoredRef.current) return;
    scoredRef.current = true;
    setScored(true);
    setPoints((value) => value + 10);
  }, []);

  const next = useCallback(() => {
    scoredRef.current = false;
    setIndex((value) => (value + 1 < total ? value + 1 : value));
    setScored(false);
  }, [total]);

  return { index, points, scored, hit, next, last: index >= total - 1 };
}
