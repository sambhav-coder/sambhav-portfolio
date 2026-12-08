import { useEffect, useRef, useState } from 'react';

// A quiet suspended chord. The audio graph is created only on a user gesture.
export default function Sound() {
  const audio = useRef(null);
  const [state, set] = useState('off');
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  async function toggle() {
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        audio.current = ctx;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.024, ctx.currentTime + 1.5);
        gain.connect(ctx.destination);
        [110, 164.81, 220.25, 293.66, 329.5].forEach((hz, i) => {
          const tone = ctx.createOscillator();
          tone.frequency.value = hz;
          const level = ctx.createGain();
          level.gain.value = 0.42;
          const drift = ctx.createOscillator();
          drift.frequency.value = 0.039 + i * 0.013;
          const depth = ctx.createGain();
          depth.gain.value = 0.38;
          drift.connect(depth).connect(level.gain);
          tone.connect(level).connect(gain);
          tone.start();
          drift.start();
        });
      }
      if (state === 'on') {
        await audio.current.suspend();
        set('off');
      } else {
        await audio.current.resume();
        set('on');
      }
    } catch {
      set('unavailable');
    }
  }
  return (
    <button className="sound" type="button" onClick={toggle} aria-label={`Ambient sound ${state}`} aria-pressed={state === 'on'} title={`Ambient sound ${state}`}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 8v4m4-8v12m4-14v16m4-13v10m4-7v4" />
        {state !== 'on' && <path d="M2 2l16 16" />}
      </svg>
      <span>{state}</span>
    </button>
  );
}
