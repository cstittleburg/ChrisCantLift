// How-to guides for exercises in the revised program (Dec 2026).
// Images live in public/exercise-guides/ so Vite and Netlify serve them at /exercise-guides/<file>.
// A GitHub-readable copy of the same content is in docs/exercise-guide.md.
//
// Program exercise IDs end in their day (e.g. copenhagen-plank-thu), so look guides up with
// getExerciseGuide(exercise.id) rather than reading EXERCISE_GUIDES directly.

const DAY_SUFFIX = /-(fri|sat|sun|mon|tue|wed|thu)$/;

export const EXERCISE_GUIDES = {
  'dead-bug': {
    id: 'dead-bug',
    name: 'Dead bug (loaded)',
    aliases: ['loaded-dead-bug', 'cable-dead-bug'],
    why: 'Trains your abs to stop the low back from arching, which is the movement that flares your tailbone area.',
    image: {
      src: '/exercise-guides/dead-bug.png',
      alt: 'Dead bug, start and finish: lying on your back, then lowering one arm overhead and the opposite leg out',
    },
    setup: [
      'Lie on your back on the floor or a mat.',
      'Arms straight up over your shoulders, a kettlebell in each hand (start with 5–10 lb).',
      'Hips and knees bent to 90°, shins parallel to the floor.',
    ],
    steps: [
      'Exhale and gently press your low back into the floor. Ribs stay down.',
      'Over about 3 seconds, lower your right arm overhead and straighten your left leg out. Both hover just above the floor.',
      'Bring them back to the start, then do the left arm and right leg. That is one rep per side.',
    ],
    cues: [
      'Your low back stays in contact with the floor the whole time. If it lifts, shorten the range.',
      'Move slowly; speed hides the hard part.',
    ],
    progress: [
      'Heavier kettlebells (up to 15 lb).',
      'Lower the arm and leg closer to the floor.',
      'Cable version: lie with your head toward the high pulley, far enough away that the cable angles toward overhead. Hold the straight bar with straight arms above your chest; arms stay still while the legs alternate.',
    ],
    notes: [],
    changeIf: 'The overhead reach pinches the front of your left shoulder. Keep both arms still over your chest, or switch to the cable version.',
  },

  'petersen-step-up': {
    id: 'petersen-step-up',
    name: 'Petersen step-up',
    aliases: ['peterson-step-up'],
    why: 'Quad strength with the knee traveling forward under control, plus balance and knee tracking.',
    image: {
      src: '/exercise-guides/petersen-step-up.png',
      alt: 'Petersen step-up, start and finish: standing on a low step, then bending the working knee forward until the free heel taps the floor',
    },
    setup: [
      'Use a sturdy 6-inch step next to a rack upright.',
      'Stand on the step on the working leg, ball of the foot near the front edge.',
      'Dumbbell in the hand opposite the working leg; other hand lightly on the rack.',
      'The free leg hangs straight just in front of the step, toes pulled up.',
    ],
    steps: [
      'Bend the working knee so it travels forward over your toes, letting that heel lift off the step.',
      'Keep lowering until the free heel just taps the floor. Don\'t put weight on it.',
      'Drive back up through the ball of the working foot until the knee is straight, then lower that heel.',
      'Finish all reps on one leg, then switch.',
    ],
    cues: [
      'The knee points over your middle toes, never caving inward.',
      'Hips stay level; torso stays tall.',
      'Take 2–3 seconds on the way down.',
    ],
    progress: [
      'More reps first.',
      'Then a heavier dumbbell.',
      'If your knees complain the next morning, go back to a lower step.',
    ],
    notes: [
      'Why the opposite hand: weight on the opposite side makes the glute med on the working side work harder to keep the hips level and the knee from caving. One study found far more glute med activity with opposite-side loading on walking lunges; it was not tested on this exercise. If balance limits the weight, switch the dumbbell to the same side to focus on the quads.',
      'Knee bend: you use a 6-inch step. By rough geometry, a heel tap from a 3–4 inch step is already about 60–75° of knee bend, so 6 inches is deeper than that. A lower step means less bend. If your knees complain, lower the step or stop when the free heel is an inch or two above the floor.',
    ],
    changeIf: 'Knee pain goes above about 5/10, or is still there the next morning.',
  },

  'copenhagen-plank': {
    id: 'copenhagen-plank',
    name: 'Copenhagen plank, short lever',
    aliases: ['copenhagen', 'copenhagen-plank-short'],
    why: 'Strengthens the inner thigh (adductors) and the side of your core, which help hold the pelvis and knee in line.',
    image: {
      src: '/exercise-guides/copenhagen-plank.png',
      alt: 'Copenhagen plank, start and finish: lying on your side with the top knee on a bench, then lifting the hips into a straight line',
    },
    setup: [
      'Lie on your side next to the flat bench, with your body at a right angle to it.',
      'Elbow on the floor under your shoulder, with a pad under it.',
      'Inner side of your top knee on the bench, lower leg resting across it (short lever).',
      'Bottom leg straight on the floor, under the bench.',
    ],
    steps: [
      'Press the top knee down into the bench and lift your hips until shoulders, hips and knees form one straight line. The bottom leg rises toward the underside of the bench.',
      'Lower your hips back toward the floor under control. That is one rep.',
      'Finish the set, then switch sides.',
    ],
    cues: [
      'Don\'t let your hips sag backward or rotate toward the floor.',
      'Exhale as you lift.',
    ],
    progress: [
      'More reps.',
      'Then a 2-second pause at the top.',
      'Move to the long lever (ankle on the bench) only if your knees are fine with it; it puts more load across the knee.',
    ],
    notes: [],
    changeIf: 'You feel sharp groin pain or pain on the inside of the knee.',
  },

  'decline-reverse-crunch': {
    id: 'decline-reverse-crunch',
    name: 'Decline reverse crunch',
    aliases: ['reverse-crunch'],
    why: 'A lower-ab exercise that rounds the low back (forward bending, which your back tolerates) instead of arching it, unlike lying leg raises.',
    image: {
      src: '/exercise-guides/decline-reverse-crunch.png',
      alt: 'Decline reverse crunch, start and finish: lying head-up on a decline bench, then curling the hips up toward the chest',
    },
    setup: [
      'Set the FID bench to its shallowest decline.',
      'Lie face up with your head at the high end.',
      'Reach back and grip the bench behind your head.',
      'Knees bent, thighs pointing up.',
    ],
    steps: [
      'Exhale and curl your hips up off the bench, bringing your knees toward your chest. Roll the pelvis up; don\'t swing the legs.',
      'Pause for a moment at the top.',
      'Lower over 3 seconds until your hips are back on the bench. Your low back touches down before your legs drop away.',
    ],
    cues: [
      'No swinging or bouncing.',
      'If your low back arches off the bench at the bottom, your legs are dropping too far; stop sooner.',
    ],
    progress: [
      'Slower lowering.',
      'A steeper decline.',
      'A light dumbbell squeezed between your feet.',
      'Hanging knee raises from the pull-up bar, curling the pelvis up rather than just lifting the knees.',
    ],
    notes: [],
    changeIf: 'Your low back or tailbone area flares during or after.',
  },

  'banded-leg-extension': {
    id: 'banded-leg-extension',
    name: 'Banded leg extension',
    aliases: ['band-leg-extension', 'leg-extension-band'],
    why: 'Quad work with no load through the foot, in the range where open-chain extensions are easiest on the kneecap (90° to about 45° of bend). The band pulls from behind, so it resists at the start, where an ankle weight gives almost nothing.',
    image: {
      src: '/exercise-guides/banded-leg-extension.png',
      alt: 'Banded leg extension, start and finish: seated with a band from the rack to the ankle, extending the knee from 90 to about 45 degrees of bend',
    },
    setup: [
      'Loop a heavy long loop band (about 41 in) around a rack upright, low, near ankle height when you sit.',
      'Put the flat bench in front of the rack, facing away from it. Sit near the front edge with the back of the working knee at the edge.',
      'Loop the band around the front of the working ankle. Run it alongside the bench rather than through the frame, so it doesn\'t rub.',
      'Slide the bench forward until the band is already tight with your shin straight down. The other foot stays flat on the floor.',
    ],
    steps: [
      'Start with the shin vertical (90° knee bend).',
      'Straighten the knee until it is bent about 45°, with the shin halfway between vertical and level.',
      'Pause for 1 second, then lower over 2–3 seconds.',
      'Finish all reps on one leg, then switch.',
    ],
    cues: [
      'Your thigh stays on the bench. Sit tall with your hands on the bench.',
      'Don\'t lock out; near straight is where open-chain extensions put the most stress on the kneecap.',
    ],
    progress: [
      'Move the bench farther from the rack for more stretch.',
      'Use a thicker band.',
      'Pause longer at the top.',
    ],
    notes: [
      'Log it as reps only and note which band you used.',
      'Check the band for nicks or tears before each session, and make sure it can\'t slide up the upright.',
    ],
    changeIf: 'Pain at the front of the knee goes above about 5/10, or is still there the next morning.',
  },
};

/**
 * Maps a program exercise ID (e.g. "copenhagen-plank-thu") to a guide key, or null if there is no guide.
 */
export function guideKeyFor(exerciseId) {
  if (!exerciseId || typeof exerciseId !== 'string') return null;
  const base = exerciseId.toLowerCase().replace(DAY_SUFFIX, '');
  if (EXERCISE_GUIDES[base]) return base;
  const match = Object.values(EXERCISE_GUIDES).find(g => g.aliases.includes(base));
  return match ? match.id : null;
}

/**
 * Returns the guide for a program exercise ID, or null.
 */
export function getExerciseGuide(exerciseId) {
  const key = guideKeyFor(exerciseId);
  return key ? EXERCISE_GUIDES[key] : null;
}
