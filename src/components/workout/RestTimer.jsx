import { useEffect, useRef, useState } from 'react';
import { useWorkout } from '../../context/WorkoutContext';

// A short beep at the end of rest. Browsers only allow sound after the person has
// tapped the page, so the audio is unlocked on the first tap and reused.
// Phones on silent may still mute it; vibration works on Android but not on iPhone.
let audioCtx = null;
function unlockAudio() {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function beep() {
  try {
    if (audioCtx) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.2;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    }
    navigator.vibrate?.([200, 100, 200]);
  } catch { /* sound is a nice-to-have */ }
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Rest countdown pinned above the tab bar. Counts from the stored end time, so it
 *  stays right after the phone locks or the tab is in the background. */
export default function RestTimer() {
  const { restEndsAt, adjustRest, cancelRest } = useWorkout();
  const [now, setNow] = useState(Date.now());
  const beeped = useRef(null);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    if (!restEndsAt) return undefined;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [restEndsAt]);

  const remaining = restEndsAt ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : 0;

  useEffect(() => {
    if (restEndsAt && remaining === 0 && beeped.current !== restEndsAt) {
      beeped.current = restEndsAt;
      beep();
    }
  }, [restEndsAt, remaining]);

  if (!restEndsAt) return null;
  const over = remaining === 0;

  return (
    <div className="fixed left-0 right-0 bottom-24 z-40 px-4 pointer-events-none">
      <div
        role="timer"
        aria-label="Rest"
        aria-live="off"
        className={`pointer-events-auto max-w-lg mx-auto rounded-card border px-4 py-2 flex items-center gap-3 shadow-lg ${
          over ? 'bg-teal border-teal text-floor' : 'bg-bench border-orange text-chalk'
        }`}
      >
        <div className="flex-1">
          <p className={`text-xs font-bold uppercase tracking-[0.14em] ${over ? 'text-floor' : 'text-dust'}`}>{over ? 'Rest over' : 'Rest'}</p>
          <p className="font-display font-bold text-3xl leading-none tabular-nums">{over ? 'Go' : mmss(remaining)}</p>
        </div>
        {!over && (
          <button onClick={() => adjustRest(30)} className="min-h-[44px] px-3 rounded-input bg-floor border border-seam text-chalk font-semibold">
            +30 s
          </button>
        )}
        <button
          onClick={cancelRest}
          aria-label="Skip rest"
          className={`min-h-[44px] px-3 rounded-input font-semibold ${over ? 'bg-floor text-chalk' : 'bg-floor border border-seam text-chalk'}`}
        >
          {over ? 'Done' : 'Skip'}
        </button>
      </div>
    </div>
  );
}
