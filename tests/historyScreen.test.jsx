// @vitest-environment jsdom
import { test, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('../src/utils/cloudSync.js', () => ({
  pushToCloud: () => {},
  pullFromCloud: async () => true,
  onSyncStatusChange: () => () => {},
}));

import HistoryTab from '../src/components/history/HistoryTab.jsx';

afterEach(() => { cleanup(); localStorage.clear(); });

test('a saved Lower B shows holds in seconds, the minimum badge, easy week and knee ratings', () => {
  localStorage.setItem('fitness_workout_sessions', JSON.stringify([{
    id: 's1', workoutId: 'LOWER_B', workoutName: 'Thu — Lower B (knees and single leg)', status: 'completed',
    finish: 'minimum', easyWeek: true, kneePain: 3, kneeMorning: { value: 0 },
    startTime: new Date(2026, 11, 10, 18).toISOString(), endTime: new Date(2026, 11, 10, 18, 40).toISOString(),
    sets: { 'suitcase-hold-thu': [{ weight: 70, seconds: 30 }] },
  }]));
  render(<HistoryTab />);
  expect(screen.getByText('Minimum')).toBeTruthy();
  expect(screen.getByText('Easy week')).toBeTruthy();
  expect(screen.getByText('Knee 3/10 · next morning 0')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Thu — Lower B/ }));
  expect(screen.getByText('70 lb · 30 s')).toBeTruthy();
});

test('cardio minutes show on saved sessions, old finisher IDs included', () => {
  localStorage.setItem('fitness_workout_sessions', JSON.stringify([
    {
      id: 's2', workoutId: 'UPPER_A', workoutName: 'Tue — Upper A', status: 'completed',
      startTime: new Date(2026, 11, 8, 18).toISOString(), endTime: new Date(2026, 11, 8, 19).toISOString(),
      sets: {}, finisherDone: { 'bike-hiit-tue': { done: true, duration: 12 }, 'boxing-easy-tue': { done: true, duration: 20 } },
    },
    {
      id: 's1', workoutId: 'LOWER_A', workoutName: 'Mon — Lower A', status: 'completed',
      startTime: new Date(2026, 11, 7, 18).toISOString(), endTime: new Date(2026, 11, 7, 19).toISOString(),
      sets: {}, finisherDone: { 'bike-finish-mon': { done: true, duration: 10 } },
    },
  ]));
  render(<HistoryTab />);
  fireEvent.click(screen.getByRole('button', { name: /Tue — Upper A/ }));
  expect(screen.getByText('Bike HIIT · 12 min')).toBeTruthy();
  expect(screen.getByText('Boxing easy · 20 min')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Mon — Lower A/ }));
  expect(screen.getByText('Bike · 10 min')).toBeTruthy();
});
