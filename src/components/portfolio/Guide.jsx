import { useEffect, useRef, useState } from 'react';
import data from '@src/constants/journey.json';
import { useStill } from './Motion';

export default function Guide({ aim }) {
  const timer = useRef(null);
  const voice = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [beam, fire] = useState(false);
  const still = useStill();
  function cancel() {
    const { current } = voice;
    voice.current = null;
    if (current instanceof HTMLAudioElement) {
      current.onended = null;
      current.onerror = null;
      current.pause();
    } else if (current) {
      window.speechSynthesis?.cancel();
    }
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancel();
    },
    [],
  );
  function stop() {
    cancel();
    setSpeaking(false);
  }
  function introduce() {
    if (voice.current) {
      stop();
      return;
    }
    setUnavailable(false);
    if (!data.recording && (!window.speechSynthesis || !window.SpeechSynthesisUtterance)) {
      setUnavailable(true);
      return;
    }
    const line = data.recording ? new Audio(data.recording) : new SpeechSynthesisUtterance(data.introduction);
    const finish = (failed) => {
      if (voice.current !== line) return;
      voice.current = null;
      setSpeaking(false);
      setUnavailable(failed);
    };
    const failed = () => finish(true);
    voice.current = line;
    setSpeaking(true);
    line.onerror = failed;
    try {
      if (data.recording) {
        line.onended = () => finish(false);
        line.play().catch(failed);
      } else {
        line.lang = 'en-IN';
        line.onend = () => finish(false);
        window.speechSynthesis.speak(line);
      }
    } catch {
      failed();
    }
  }
  function launch(e) {
    if (timer.current) return;
    stop();
    const area = e.currentTarget.closest('.orbit');
    const points = aim.current?.();
    if (points)
      points.forEach(([x, y], i) => {
        area.style.setProperty(`--x${i}`, `${x}%`);
        area.style.setProperty(`--y${i}`, `${y}%`);
      });
    else ['--x0', '--x1', '--y0', '--y1'].forEach((k) => area.style.removeProperty(k));
    const go = () => {
      const target = document.getElementById('work');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
      fire(false);
      timer.current = null;
    };
    if (still) {
      go();
      return;
    }
    fire(true);
    timer.current = setTimeout(go, 730);
  }
  return (
    <>
      <button type="button" className="botBody" aria-label={speaking ? 'Stop introduction' : 'Play introduction'} onClick={introduce} />
      <button type="button" className="botEyes" aria-label="Laser eyes, explore projects" onClick={launch} />
      <div className="botHints" aria-live="polite">
        <button type="button" onClick={introduce}>
          {speaking ? '■ Stop voice' : '▶ Body · Meet me'}
        </button>
        <button type="button" onClick={launch}>
          Eyes · Projects ↓
        </button>
        {unavailable && <a href="#about">Audio unavailable · Read about me ↓</a>}
      </div>
      {beam && (
        <div className="beams" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
    </>
  );
}
