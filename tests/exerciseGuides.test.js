// Run with: npm test
// Checks the exercise guide data the app reads, the image files it points to,
// and the GitHub-readable copy of the guide.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EXERCISE_GUIDES, guideKeyFor, getExerciseGuide } from '../src/data/exerciseGuides.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = join(ROOT, 'public');
const DOC_PATH = join(ROOT, 'docs', 'exercise-guide.md');

const EXPECTED_KEYS = [
  'dead-bug',
  'petersen-step-up',
  'copenhagen-plank',
  'decline-reverse-crunch',
  'banded-leg-extension',
];

test('all five guides exist', () => {
  assert.deepEqual(Object.keys(EXERCISE_GUIDES).sort(), [...EXPECTED_KEYS].sort());
});

test('each guide has the fields the app needs', () => {
  for (const [key, g] of Object.entries(EXERCISE_GUIDES)) {
    assert.equal(g.id, key, `${key}: id must match its key`);
    assert.ok(g.name && typeof g.name === 'string', `${key}: name`);
    assert.ok(g.why && typeof g.why === 'string', `${key}: why`);
    assert.ok(g.image?.src?.startsWith('/exercise-guides/'), `${key}: image.src`);
    assert.ok(g.image?.alt, `${key}: image.alt`);
    for (const list of ['setup', 'steps', 'cues', 'progress']) {
      assert.ok(Array.isArray(g[list]) && g[list].length > 0, `${key}: ${list} must be a non-empty list`);
      g[list].forEach((item, i) => assert.ok(typeof item === 'string' && item.length > 0, `${key}: ${list}[${i}]`));
    }
  }
});

test('every guide image exists in public/ (served by Vite and Netlify)', () => {
  for (const g of Object.values(EXERCISE_GUIDES)) {
    const file = join(PUBLIC_DIR, g.image.src);
    assert.ok(existsSync(file), `missing image: public${g.image.src}`);
  }
});

test('day-suffixed program IDs map to the right guide', () => {
  assert.equal(guideKeyFor('copenhagen-plank-thu'), 'copenhagen-plank');
  assert.equal(guideKeyFor('dead-bug-mon'), 'dead-bug');
  assert.equal(guideKeyFor('petersen-step-up-sat'), 'petersen-step-up');
  assert.equal(guideKeyFor('peterson-step-up-thu'), 'petersen-step-up'); // common spelling
  assert.equal(guideKeyFor('reverse-crunch-mon'), 'decline-reverse-crunch');
  assert.equal(guideKeyFor('banded-leg-extension-thu'), 'banded-leg-extension');
});

test('exercises without a guide return null', () => {
  assert.equal(guideKeyFor('rdl-fri'), null);
  assert.equal(getExerciseGuide('incline-barbell-bench-sat'), null);
  assert.equal(getExerciseGuide(undefined), null);
});

test('getExerciseGuide returns the full guide', () => {
  assert.equal(getExerciseGuide('copenhagen-plank-thu')?.name, 'Copenhagen plank, short lever');
});

test('GitHub doc links every image with a path that resolves from docs/', () => {
  const doc = readFileSync(DOC_PATH, 'utf8');
  const links = [...doc.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(m => m[1]);
  assert.equal(links.length, EXPECTED_KEYS.length, 'one image per exercise');
  for (const link of links) {
    assert.ok(!link.startsWith('data:'), 'images must be files, not embedded data');
    assert.ok(existsSync(join(ROOT, 'docs', link)), `broken image link in doc: ${link}`);
  }
});

// Chris uses a 6-inch step (Dec 2026). The app guide and the GitHub doc must say so,
// and must not still recommend the old 2–4 inch start.
test('Petersen step-up guide and doc use the 6-inch step', () => {
  const g = EXERCISE_GUIDES['petersen-step-up'];
  const appText = JSON.stringify(g);
  assert.match(appText, /6-inch step/);
  assert.doesNotMatch(appText, /2–4 inch/);
  const doc = readFileSync(DOC_PATH, 'utf8');
  assert.match(doc, /6-inch step/);
  assert.doesNotMatch(doc, /2–4 inch/);
});
