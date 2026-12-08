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
  test('header shows the day and the pairs; RDL has no guide, dead bug opens its how-to', () => {
    renderAt(MON);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'MON · Lower A' })).toBeTruthy();
    expect(screen.getByText('Pair A')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'How to: RDL from the rack' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /^Dead bug/ }));
    fireEvent.click(screen.getByRole('button', { name: 'How to: Dead bug' }));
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

  test('logging the second exercise of a round starts the rest timer at 90 seconds', () => {
    activeSession('LOWER_A', { sets: { 'rack-rdl-mon': [{ weight: 135, reps: 8, rir: 2 }] } });
    renderAt(MON);
    fireEvent.change(screen.getByLabelText('Weight · lbs'), { target: { value: '10' } });
    fireEvent.click(within(screen.getByRole('group', { name: 'Reps left in tank (RIR)' })).getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 3/ }));
    const timer = screen.getByRole('timer', { name: 'Rest' });
    expect(timer.textContent).toContain('1:30');
    fireEvent.click(screen.getByRole('button', { name: 'Skip rest' }));
    expect(screen.queryByRole('timer')).toBeNull();
  });

  // The next set starts from the set just logged: set 2 copies set 1, set 3 copies set 2.
  const pickRir = (n) =>
    fireEvent.click(within(screen.getByRole('group', { name: 'Reps left in tank (RIR)' })).getByRole('button', { name: String(n) }));

  test('set 2 starts with set 1\'s weight and reps, even with the pair partner logged in between', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 125 });
    activeSession('LOWER_A');
    renderAt(MON);
    // RDL set 1: 135 x 6 (below the 8-rep top of the range)
    fireEvent.change(screen.getByLabelText('Weight · lbs'), { target: { value: '135' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '6' } });
    pickRir(2);
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 3/ }));
    // Dead bug's turn, then back to RDL
    fireEvent.change(screen.getByLabelText('Weight · lbs'), { target: { value: '10' } });
    pickRir(2);
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 3/ }));
    expect(screen.getByRole('button', { name: /Log set 2 of 3/ })).toBeTruthy();
    expect(screen.getByLabelText('Weight · lbs').value).toBe('135');
    expect(screen.getByLabelText('Reps').value).toBe('6');
  });

  test('a card that stays open between sets also copies the last set', () => {
    activeSession('SHORT_2');
    renderAt(new Date(2026, 11, 12, 10)); // Saturday: Jefferson curl is on its own
    fireEvent.change(screen.getByLabelText('Weight · lbs'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '7' } });
    pickRir(3);
    fireEvent.click(screen.getByRole('button', { name: /Log set 1 of 2/ }));
    expect(screen.getByRole('button', { name: /Log set 2 of 2/ })).toBeTruthy();
    expect(screen.getByLabelText('Weight · lbs').value).toBe('20');
    expect(screen.getByLabelText('Reps').value).toBe('7');
  });

  test('reopening mid-workout: set 3 copies set 2, and RIR is left blank to rate fresh', () => {
    activeSession('LOWER_A', { sets: {
      'rack-rdl-mon': [{ weight: 135, reps: 6, rir: 2, setNumber: 1 }, { weight: 140, reps: 5, rir: 1, setNumber: 2 }],
      'dead-bug-mon': [{ weight: 10, reps: 8, rir: 2, setNumber: 1 }, { weight: 10, reps: 8, rir: 2, setNumber: 2 }],
    } });
    renderAt(MON);
    expect(screen.getByRole('button', { name: /Log set 3 of 3/ })).toBeTruthy();
    expect(screen.getByLabelText('Weight · lbs').value).toBe('140');
    expect(screen.getByLabelText('Reps').value).toBe('5');
    const rirButtons = within(screen.getByRole('group', { name: 'Reps left in tank (RIR)' })).getAllByRole('button');
    expect(rirButtons.every(b => b.getAttribute('aria-pressed') === 'false')).toBe(true);
  });

  test('easy week: a weight changed on set 1 carries to set 2 instead of the suggested lighter weight', () => {
    store('fitness_exercise_weights', { 'rack-rdl-mon': 135 }); // suggests 110 in easy week
    activeSession('LOWER_A', { easyWeek: true, sets: {
      'rack-rdl-mon': [{ weight: 100, reps: 8, rir: 3, setNumber: 1 }],
      'dead-bug-mon': [{ weight: 10, reps: 8, rir: 3, setNumber: 1 }],
    } });
    renderAt(MON);
    expect(screen.getByRole('button', { name: /Log set 2 of 2/ })).toBeTruthy();
    expect(screen.getByLabelText('Weight · lbs').value).toBe('100');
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

  test('optional banded leg extension is labelled optional', () => {
    renderAt(THU);
    fireEvent.click(screen.getByRole('button', { name: /Start workout/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Pair D/ }));
    const pairD = within(screen.getByRole('group', { name: 'Pair D' }));
    expect(pairD.getByRole('button', { name: /^Banded leg extension.*optional/ })).toBeTruthy();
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
    expect(screen.getByText(/1 of 2 rounds/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Round 2 done' })).toBeTruthy();
  });
});

describe('cardio finisher', () => {
  const TUE = new Date(2026, 11, 8, 10);

  test('type minutes on any mix of the four lines; clearing a box removes it', () => {
    activeSession('UPPER_A');
    renderAt(TUE);
    expect(screen.getByText('Plan: 10 min easy bike')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Bike HIIT minutes'), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText('Boxing easy minutes'), { target: { value: '20' } });
    expect(read('fitness_active_session').finisherDone).toEqual({
      'bike-hiit-tue': { done: true, duration: 12 },
      'boxing-easy-tue': { done: true, duration: 20 },
    });
    expect(screen.getByLabelText('Boxing easy minutes').value).toBe('20');
    fireEvent.change(screen.getByLabelText('Bike HIIT minutes'), { target: { value: '' } });
    expect(read('fitness_active_session').finisherDone).toEqual({ 'boxing-easy-tue': { done: true, duration: 20 } });
    expect(screen.getByLabelText('Bike HIIT minutes').value).toBe('');
  });

  test('Today describes Sunday as a free choice', () => {
    renderAt(new Date(2026, 11, 13, 10));
    expect(screen.getByText('Cardio, yoga video or walk — pick one, 20–30 min')).toBeTruthy();
  });

  test('Sunday has yoga and walk boxes too, and any minutes logged make it a full day', () => {
    activeSession('SHORT_3');
    renderAt(new Date(2026, 11, 13, 10));
    for (const name of ['Bike easy', 'Bike HIIT', 'Boxing easy', 'Boxing HIIT', 'Yoga video', 'Walk']) {
      expect(screen.getByLabelText(`${name} minutes`)).toBeTruthy();
    }
    fireEvent.change(screen.getByLabelText('Walk minutes'), { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save workout' }));
    const saved = read('fitness_workout_sessions')[0];
    expect([saved.finish, saved.finisherDone]).toEqual(['full', { 'walk-sun': { done: true, duration: 25 } }]);
  });
});

describe('finishing', () => {
  const pairA = {
    'rack-rdl-mon': sets(3, { weight: 135, reps: 8, rir: 2 }),
    'dead-bug-mon': sets(3, { weight: 10, reps: 8, rir: 2 }),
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
