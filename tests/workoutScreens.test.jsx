// @vitest-environment jsdom
// Drives the real Today and workout screens. Dates are fixed so each weekday is known.
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';

vi.mock('../src/utils/cloudSync.js', () => ({
  pushToCloud: () => {},
  pullFromCloud: async () => true,
  onSyncStatusChange: () => () => {},
}));

import { WorkoutProvider } from '../src/context/WorkoutContext.jsx';
import WorkoutTab from '../src/components/workout/WorkoutTab.jsx';

const MON = new Date(2026, 11, 7, 10);  // Monday Dec 7, 2026
const TUE_7AM = new Date(2026, 11, 8, 7);
const WED = new Date(2026, 11, 9, 10);
const THU = new Date(2026, 11, 10, 10);
const SUN = new Date(2026, 11, 13, 10);

const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const read = (key) => JSON.parse(localStorage.getItem(key));
const sets = (n, s) => Array.from({ length: n }, () => ({ ...s }));

function renderAt(date) {
  vi.setSystemTime(date);
  return render(<WorkoutProvider><WorkoutTab /></WorkoutProvider>);
}

function activeSession(workoutId, extra = {}) {
  store('fitness_active_session', {
    id: 'session_test', workoutId, workoutName: workoutId, startTime: new Date().toISOString(),
    endTime: null, status: 'active', sets: {}, warmUpDone: {}, finisherDone: {}, accessoryDone: {},
    circuitRounds: {}, skipReasons: {}, notes: '', ...extra,
  });
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Today screen', () => {
  test('Monday is Lower A, and the week starts Monday', () => {
    renderAt(MON);
    expect(screen.getByRole('heading', { level: 2, name: 'Lower A' })).toBeTruthy();
    expect(screen.getByText('Week starts Monday')).toBeTruthy();
    expect(screen.getByLabelText(/^Mon — Lower A.*\(up next\)$/)).toBeTruthy();
  });

  test('sums up a lifting day: 9 lifts, 3 pairs + finisher', () => {
    renderAt(MON);
    expect(screen.getByText('9 lifts · 3 pairs + finisher')).toBeTruthy();
  });

  test("sums up Sunday as the hip opener plus pick one", () => {
    renderAt(SUN);
    expect(screen.getByText('FB Hip Opener + pick one')).toBeTruthy();
  });

  test('asks about knees the morning after a rated lower day, and a sore morning cancels knee-lift increases', () => {
    store('fitness_workout_sessions', [{
      id: 'mon1', workoutId: 'LOWER_A', workoutName: 'Mon — Lower A', status: 'completed',
      startTime: MON.toISOString(), endTime: MON.toISOString(), sets: {}, kneePain: 4,
    }]);
    store('fitness_pending_advances', { 'step-up-fri': 45, 'hip-thrust-fri': 190 });
    renderAt(TUE_7AM);
    const group = screen.getByRole('group', { name: 'Knees this morning (0–10)' });
    fireEvent.click(within(group).getByRole('button', { name: '2' }));
    expect(read('fitness_workout_sessions')[0].kneeMorning.value).toBe(2);
    expect(read('fitness_pending_advances')).toEqual({ 'hip-thrust-fri': 190 });
    expect(screen.queryByRole('group', { name: 'Knees this morning (0–10)' })).toBeNull();
  });

  test('warns before a lower day whose last session failed the knee check', () => {
    store('fitness_workout_sessions', [{
      id: 'mon0', workoutId: 'LOWER_A', workoutName: 'Mon — Lower A', status: 'completed',
      startTime: new Date(2026, 10, 30, 18).toISOString(), sets: {}, kneePain: 7, kneeMorning: { value: 0 },
    }]);
    renderAt(MON);
    expect(screen.getByText(/Knee check failed last time/)).toBeTruthy();
    expect(screen.getByText(/7\/10 during the session/)).toBeTruthy();
  });

  test('easy week can be started from Today and marks the next session', () => {
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: 'Start easy week' }));
    expect(read('fitness_easy_week')).toEqual({ startDate: '2026-12-07' });
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    expect(read('fitness_active_session').easyWeek).toBe(true);
  });
});

describe('workout session', () => {
  test('header shows the day and the groups; RDL has no guide, dead bug (in the Finisher) opens its how-to', () => {
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'MON · Lower A' })).toBeTruthy();
    expect(screen.getByText('Pair A')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'How to: RDL from the rack' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /^Finisher: Bowflex crunch \+ Standing plate twist, light \+ Dead bug/ }));
    const finisher = within(screen.getByRole('group', { name: 'Finisher' }));
    fireEvent.click(finisher.getByRole('button', { name: /^Dead bug/ }));
    fireEvent.click(finisher.getByRole('button', { name: 'How to: Dead bug' }));
    const dialog = screen.getByRole('dialog', { name: 'Dead bug (loaded)' });
    for (const heading of ['Setup', 'Steps', 'Cues', 'How to progress', 'Change it if']) {
      expect(within(dialog).getByRole('heading', { name: heading })).toBeTruthy();
    }
    expect(within(dialog).getByRole('img').getAttribute('src')).toBe('/exercise-guides/dead-bug.png');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('weight steps by the lift increment: 2.5 lb on cable and landmine lifts', () => {
    activeSession('UPPER_A');
    renderAt(new Date(2026, 11, 8, 10));
    fireEvent.click(screen.getByRole('button', { name: /^Pair B/ }));
    const pairB = () => within(screen.getByRole('group', { name: 'Pair B' }));
    fireEvent.click(pairB().getByRole('button', { name: /^Landmine press, standing/ }));
    fireEvent.change(pairB().getByLabelText('Weight · lbs'), { target: { value: '40' } });
    fireEvent.click(pairB().getByRole('button', { name: 'Increase Weight · lbs' }));
    expect(pairB().getByLabelText('Weight · lbs').value).toBe('42.5');
  });

  test('warm-up is one Bowflex check-off: no bike warm-up, no warm-up sets', () => {
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    expect(screen.queryByText(/Bike, 5 min/)).toBeNull();
    expect(screen.queryByText('Warm-up sets')).toBeNull();
    expect(screen.getByText('Whatever suits the day')).toBeTruthy(); // no stray leading dot
    fireEvent.click(screen.getByRole('button', { name: 'Mark Bowflex warm-up done' }));
    expect(read('fitness_active_session').warmUpDone['warmup-mon'].done).toBe(true);
    expect(screen.getByText('Warm-up done')).toBeTruthy();
  });

  test('no rest timer: finishing a round of Pair A starts none, and the pair shows its rest as text', () => {
    activeSession('LOWER_A', { sets: { 'rack-rdl-mon': [{ weight: 135, reps: 8, rir: 2 }] } });
    renderAt(MON);
    const pairA = () => within(screen.getByRole('group', { name: 'Pair A' }));
    fireEvent.change(pairA().getByLabelText('Weight · lbs'), { target: { value: '105' } });
    fireEvent.click(within(pairA().getByRole('group', { name: 'Reps left in tank (RIR)' })).getByRole('button', { name: '2' }));
    fireEvent.click(pairA().getByRole('button', { name: /Log set 1 of 3/ }));
    expect(read('fitness_active_session').sets['bowflex-leg-extension-mon']).toHaveLength(1);
    expect(screen.queryByRole('timer')).toBeNull();
    expect(pairA().getByText('One set of each, back to back, then rest 2–3 min')).toBeTruthy();
  });

  test('Thursday ends with a three-lift Finisher over 3 rounds, then the bike under Wrap-up', () => {
    renderAt(THU);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Finisher: Copenhagen plank, knee on bench \+ Banded lateral walk \+ DB shrug/ }));
    const finisher = within(screen.getByRole('group', { name: 'Finisher' }));
    expect(finisher.getByText('Round 1 of 3')).toBeTruthy();
    expect(finisher.getByText('One set of each, back to back, then rest 30 s–1 min')).toBeTruthy();
    expect(screen.getByText('Wrap-up')).toBeTruthy();
  });

  test('suitcase hold logs weight and seconds, not reps', () => {
    activeSession('LOWER_B', { sets: { 'pin-squat-high-thu': [{ weight: 135, reps: 8, rir: 2 }] } });
    renderAt(THU);
    expect(screen.getByLabelText('Seconds')).toBeTruthy();
    expect(screen.queryByLabelText('Reps')).toBeNull();
    fireEvent.change(screen.getByLabelText('Weight · lbs'), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 3/ }));
    const logged = read('fitness_active_session').sets['suitcase-hold-thu'][0];
    expect([logged.weight, logged.seconds, logged.reps]).toEqual([70, 30, undefined]);
  });

  test('easy week: one set fewer, and the weight pre-fills about 20% lighter', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 135 });
    activeSession('LOWER_A', { easyWeek: true });
    renderAt(MON);
    expect(screen.getByText(/Easy week/)).toBeTruthy();
    expect(screen.getByLabelText('Weight · lbs').value).toBe('110');
    expect(screen.getByRole('button', { name: /Log set 1 of 2/ })).toBeTruthy();
  });

  test('easy-week sets do not replace the normal weight', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 135 });
    activeSession('LOWER_A', { easyWeek: true });
    renderAt(MON);
    fireEvent.click(within(screen.getByRole('group', { name: 'Reps left in tank (RIR)' })).getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 2/ }));
    expect(read('fitness_exercise_weights')['rack-rdl-mon']).toBe(135);
  });
});

describe('circuits (Wednesday)', () => {
  test('lists each exercise per round and checks off rounds', () => {
    renderAt(WED);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    expect(screen.getByText('Suitcase hold, heavy DB')).toBeTruthy();
    expect(screen.getByText('30 s each side')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'How to: Dead bug' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Round 1 done' }));
    expect(read('fitness_active_session').circuitRounds['circuit-wed']).toBe(1);
    expect(screen.getByText(/1 of 5 sets & rounds/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Round 2 done' })).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
  });

  test('the FB Hip Opener comes after the circuit and before the bag, and logs a weight', () => {
    activeSession('SHORT_1', { circuitRounds: { 'circuit-wed': 3 } });
    renderAt(WED);
    const text = document.body.textContent;
    expect(text.indexOf('Circuit')).toBeLessThan(text.indexOf('FB Hip Opener'));
    expect(text.indexOf('FB Hip Opener')).toBeLessThan(text.indexOf('Heavy bag'));
    const hip = () => within(screen.getByRole('group', { name: 'Hip opener' }));
    fireEvent.change(hip().getByLabelText('Weight · lbs'), { target: { value: '20' } });
    fireEvent.click(within(hip().getByRole('group', { name: 'Reps left in tank (RIR)' })).getByRole('button', { name: '2' }));
    fireEvent.click(hip().getByRole('button', { name: /Log set 1 of 2/ }));
    expect(read('fitness_active_session').sets['fb-hip-opener-wed'][0].weight).toBe(20);
  });
});

describe('Sunday', () => {
  test('the hip opener, then pick one; a walk alone does not count as everything done', () => {
    activeSession('SHORT_3', { finisherDone: { 'walk-sun': { done: true, duration: 25 } } });
    renderAt(SUN);
    expect(screen.getByRole('group', { name: 'Hip opener' })).toBeTruthy();
    expect(screen.getByText('Pick one')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.queryByText(/Everything is done/)).toBeNull();
  });
});

describe('finishing', () => {
  const pairA = {
    'rack-rdl-mon': sets(3, { weight: 135, reps: 8, rir: 2 }),
    'bowflex-leg-extension-mon': sets(3, { weight: 105, reps: 15, rir: 2 }),
  };

  test('a lower day needs a knee rating before it can be saved', () => {
    activeSession('LOWER_A');
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    const save = screen.getByRole('button', { name: 'Save workout' });
    expect(save.disabled).toBe(true);
    fireEvent.click(within(screen.getByRole('group', { name: 'Knee pain during this session (0–10)' })).getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save workout' }));
    expect(read('fitness_workout_sessions')[0].kneePain).toBe(3);
  });

  test('upper days do not ask about knees', () => {
    activeSession('UPPER_A');
    renderAt(new Date(2026, 11, 8, 10));
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.queryByRole('group', { name: /Knee pain/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Save workout' }).disabled).toBe(false);
  });

  test('Pair A only counts as the minimum workout', () => {
    activeSession('LOWER_A', { sets: pairA });
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByText(/minimum workout/i)).toBeTruthy();
    fireEvent.click(within(screen.getByRole('group', { name: 'Knee pain during this session (0–10)' })).getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save workout' }));
    const saved = read('fitness_workout_sessions')[0];
    expect([saved.status, saved.finish]).toEqual(['completed', 'minimum']);
  });

  test('finishing sets the next increase using each lift\'s own increment', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 135 });
    activeSession('LOWER_A', { sets: pairA });
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Knee pain during this session (0–10)' })).getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save workout' }));
    expect(read('fitness_pending_advances')).toEqual({ 'rack-rdl-mon': 140 });
  });
});

describe('correcting a logged weight', () => {
  const rdl = (weight) => ({ weight, reps: 8, rir: 2 });
  // Two sets each of Pair A, so the RDL is "up next" and shows its full card
  const startRdl = (weights, extra = {}) => activeSession('LOWER_A', {
    sets: {
      'rack-rdl-mon': weights.map((w, i) => ({ ...rdl(w), setNumber: i + 1 })),
      'bowflex-leg-extension-mon': sets(2, { weight: 105, reps: 15, rir: 2 }),
    },
    ...extra,
  });
  const editWeight = (setNumber, value) => {
    fireEvent.click(screen.getByRole('button', { name: `Edit set ${setNumber}` }));
    fireEvent.change(screen.getByLabelText('Weight'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  };
  const remembered = () => read('fitness_exercise_weights')['rack-rdl-mon'];

  test('fixing the latest set fixes the weight remembered for next time', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 315 }); // typo for 135
    startRdl([135, 315]);
    renderAt(MON);
    editWeight(2, '135');
    expect(remembered()).toBe(135);
  });

  test('fixing an earlier set leaves the latest weight remembered', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 145 });
    startRdl([315, 145]);
    renderAt(MON);
    editWeight(1, '135');
    expect(remembered()).toBe(145);
  });

  test('fixing a set in an easy week does not replace the normal weight', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 135 });
    activeSession('LOWER_A', {
      easyWeek: true,
      sets: { 'rack-rdl-mon': [{ ...rdl(110), setNumber: 1 }], 'bowflex-leg-extension-mon': [{ weight: 85, reps: 15, rir: 3 }] },
    });
    renderAt(MON);
    editWeight(1, '100');
    expect(remembered()).toBe(135);
  });
});

describe('"Ready to advance" at the Bowflex maximum', () => {
  const FRI = new Date(2026, 11, 11, 10);
  const openFly = (weight) => {
    activeSession('UPPER_B', { sets: { 'bowflex-chest-fly-fri': sets(3, { weight, reps: 15, rir: 2 }) } });
    renderAt(FRI);
    fireEvent.click(screen.getByRole('button', { name: /^Finisher:/ }));
    const finisher = () => within(screen.getByRole('group', { name: 'Finisher' }));
    fireEvent.click(finisher().getByRole('button', { name: /^Bowflex chest fly/ }));
    return finisher();
  };

  test('at 105 it says so and promises no increase', () => {
    const card = openFly(105);
    expect(card.queryByText(/will pre-fill next session/)).toBeNull();
    expect(card.getByText(/already at the 105 lb maximum/)).toBeTruthy();
  });

  test('below the maximum it still promises the 5 lb increase', () => {
    const card = openFly(100);
    expect(card.getByText(/\+5 lbs will pre-fill next session/)).toBeTruthy();
    expect(card.queryByText(/maximum/)).toBeNull();
  });
});
