import { createContext, useContext, useEffect, useState } from 'react';
import { useMedia } from 'react-use';

export const Still = createContext(false);
export function useStill() {
  const manual = useContext(Still);
  const system = useMedia('(prefers-reduced-motion: reduce)', true);
  return manual || system;
}
export function useActive(ref) {
  const [active, set] = useState(false);
  useEffect(() => {
    let visible = false;
    const update = () => set(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
  return active;
}
