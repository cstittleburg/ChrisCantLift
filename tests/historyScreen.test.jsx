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
