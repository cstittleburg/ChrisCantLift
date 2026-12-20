# ChrisCantLift — Weekly Workout Program (Dec 2026)

> **Context for Claude:** This is my current lifting program as built into my workout-tracking app (ChrisCantLift). The exercises, pairings, rep ranges and rules below are exactly what the app does. I'm not a coder, so explain your reasoning, tell me honestly if something in the program looks off, and say so when you aren't certain.
>
> Snapshot taken 2026-12-20 (Bowflex update) from `src/data/workoutProgram.js`, `src/utils/progression.js`, `src/utils/kneeCheck.js` and `src/utils/sessionPlan.js`. It goes stale if the program changes.

**Week (Monday start):** MON Lower A → TUE Upper A → WED Short 1 → THU Lower B → FRI Upper B → SAT Short 2 → SUN Short 3. The two lower days sit three days apart.

## How every session runs

1. **Bike, 5 min easy** (every day but Sunday). This is the warm-up.
2. **Warm-up sets:** 2–3 lighter sets of A1 before its first working set (lifting days). Checked off, not logged.
3. **Pairs:** one set of each exercise back to back, then rest 60–90 s. The app starts a 90 s rest timer when a round is done (+30 s and Skip buttons).
4. **Sets:** Pair A gets 3 sets; Pairs B, C and D get 2.
5. **Effort:** main lifts stop at 2 reps in reserve (RIR); accessories can go to 1 RIR.
6. **Minimum workout:** bike + Pair A. Finishing with only Pair A done saves as "Minimum" and counts as done.
7. **Finisher:** bike 10 min easy on lifting days.

## Mon — Lower A (hinge and glutes)

| Pair | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A1 | RDL from the rack | 3 × 6–8 | weight, reps, RIR | J-hooks at mid-thigh; start at the top |
| A2 | Dead bug | 3 × 8 each side | weight (per hand), reps, RIR | Kettlebell in each hand |
| B1 | Step-up, 24" box | 2 × 6–8 each leg | weight, reps, RIR | Knee-loading |
| B2 | Decline reverse crunch | 2 × 10–12 | reps | |
| C1 | Hip thrust | 2 × 8–10 | weight, reps, RIR | |
| C2 | Petersen step-up | 2 × 10–12 each leg | weight, reps, RIR | 6-inch step; knee-loading |
| D1 | Side-lying hip abduction | 2 × 12–15 each side | weight, reps, RIR | |
| D2 | Standing plate twist, light | 2 × 8 each side | weight, reps, RIR | Never suggests an increase |

## Tue — Upper A (incline heavy)

| Pair | Exercise | Sets × reps | Logs |
| --- | --- | --- | --- |
| A1 | Incline barbell bench | 3 × 4–6 | weight, reps, RIR |
| A2 | Pull-ups | 3 × 4–6 | reps |
| B1 | Meadows row | 2 × 6–8 each arm | weight, reps, RIR |
| B2 | Landmine press, standing | 2 × 8–10 each arm | weight, reps, RIR |
| C1 | Incline DB curl | 2 × 8–10 | weight, reps, RIR |
| C2 | DB lateral raise | 2 × 12–15 | weight, reps, RIR |
| D1 | Overhead cable triceps extension | 2 × 10–12 | weight, reps, RIR |
| D2 | Face pull | 2 × 12–15 | weight, reps, RIR |

## Wed — Short 1 (bag, shoulders, core)

Bike 5 min, then **2 rounds** (rest about 60 s), then heavy bag 15–20 min in 3-minute rounds with 1 minute off. Rounds are checked off, not logged set by set.

| Circuit exercise | Per round |
| --- | --- |
| Face pull | 15 reps |
| DB lateral raise | 15 reps |
| Dead bug | 8 each side |
| Suitcase hold, heavy DB | 30 s each side |

## Thu — Lower B (knees and single leg)

| Pair | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A1 | Pin squat, pins one hole higher | 3 × 6–8 | weight, reps, RIR | Knee-loading |
| A2 | Suitcase hold | 3 × 30 s each side | weight, seconds | No increase suggestions |
| B1 | Single-leg RDL | 2 × 8–10 each leg | weight, reps, RIR | DB or landmine |
| B2 | Copenhagen plank, knee on bench | 2 × 12–15 each side | reps | Unloaded |
| C1 | Petersen step-up | 2 × 10–12 each leg | weight, reps, RIR | 6-inch step; knee-loading |
| C2 | DB side bend, light | 2 × 8 each side | weight, reps, RIR | Strict progression |
| D1 | Bowflex leg extension | 2 × 12–15 | weight (rods per side), reps, RIR | **Optional**; knee-loading. Knee from 90° to about 45° of bend, no lockout |
| D2 | Banded lateral walk | 2 × 12 steps each way | reps | |

## Fri — Upper B (flat bench and volume)

| Pair | Exercise | Sets × reps | Logs |
| --- | --- | --- | --- |
| A1 | Flat bench (barbell or DBs) | 3 × 6–8 | weight, reps, RIR (2–3 RIR) |
| A2 | Chest-supported DB row | 3 × 6–8 | weight (per hand), reps, RIR |
| B1 | Incline DB bench | 2 × 8–10 | weight, reps, RIR |
| B2 | Lat prayer pulldown | 2 × 10–12 | weight, reps, RIR |
| C1 | EZ-bar curl | 2 × 8–10 | weight, reps, RIR |
| C2 | Cable pushdown | 2 × 10–12 | weight, reps, RIR |
| D1 | Hammer curl | 2 × 10–12 | weight, reps, RIR |
| D2 | Face pull | 2 × 12–15 | weight, reps, RIR |

## Sat — Short 2 (knees, hips, yoga)

Bike 5 min, then **2 rounds**, then optional Jefferson curl, then yoga 15–20 min (forward bends and twists; skip deep backbends).

| Circuit exercise | Per round |
| --- | --- |
| Banded lateral walk | 12 steps each way |
| Side-lying hip abduction | 15 each side |
| Petersen step-up, light | 15 each leg |
| Single-leg glute bridge | 10 each side |

**Optional:** Jefferson curl, 2 × 6–8, very light and slow (weight, reps, RIR; strict progression).

## Sun — Short 3 (easy)

20–30 minutes of one: yoga video, easy bike or a walk. No lifting.

---

## Progression rules (as the app applies them)

Checked when a session is finished. If a lift qualifies, its next weight pre-fills next time.

**Standard (most weighted lifts):** all sets logged, total reps ≥ sets × top of the range (e.g. 2 × 8–10 needs 20 reps), and average RIR ≥ 2.

**Strict (DB side bend, Jefferson curl):** every set reaches the top of the range **and** every set has RIR ≥ 3.

**Never suggests an increase:** standing plate twist, reps-only exercises (pull-ups, reverse crunch, Copenhagen plank, banded work), timed holds (suitcase hold), and anything during an easy week.

**How much heavier:**

| Equipment | Increase |
| --- | --- |
| Barbell (pair of 2.5 lb plates) | +5 lb |
| Dumbbells (adjustable, 5 lb steps, logged per hand) | +5 lb |
| Cable (plates on a loading pin) | +2.5 lb |
| Bowflex Xtreme SE (Power Rods; 5 lb lightest rod, logged per side) | +5 lb |
| Landmine (one 2.5 lb plate on the sleeve) | +2.5 lb |

Each lift tracks its own weight. Lifts that carried over unchanged from the previous program kept their old weights and history.

**Bowflex lifts start fresh.** Bowflex rod ratings are estimates and rods get harder as they bend, so rod pounds don't match plate or band pounds. A lift that moves onto the Bowflex gets new history instead of continuing the old one. The chest-supported DB row on Friday is the same lift as in the Oct–Dec 2026 program (same 3 × 6–8), so it picks up its old weight and history.

## Knee check (Mon and Thu)

- **When:** at Finish, rate knee pain during the session 0–10 (required). The next morning, the Today screen asks again.
- **Pass:** 5/10 or less during, and 0 the next morning.
- **Fail:** above 5/10 during; any pain left the next morning; or "building", meaning rising three sessions of the same workout in a row (e.g. 2 → 3 → 4).
- **Effects:**
  - Above 5/10 during holds back increases on knee-loading lifts (step-up, Petersen step-up, pin squat, Bowflex leg extension).
  - Pain the next morning cancels their pending increases.
  - The next time that workout comes up, a warning says to change the knee exercise first (raise the pins, lower the step or box, or drop the load).

The pain rule is a common physical therapy rule of thumb, not something sourced here; confirm it with a PT. Reading "building" as three rising sessions in a row is a judgment call.

## Easy week

Started by hand from the Today screen; lasts 7 days or until ended.

- One set fewer per exercise (Pair A 2, others 1) and one fewer circuit round.
- Weights pre-fill about 20% lighter, rounded to the lift's increment.
- No increases, and easy-week weights don't replace your normal ones.
- From 6 weeks after the last one (or after starting this program), the Today screen points out it's due. Your plan suggests every 6–8 weeks, or when a joint flares.

## Exercise guides

Tap **How to** on these for a diagram, setup, steps, cues and when to change it: dead bug, Petersen step-up, Copenhagen plank (short lever), decline reverse crunch.

The Bowflex leg extension has no guide: the banded version's setup steps don't apply to the machine, so see the Bowflex owner's manual. The banded guide is still in the app's data in case the band comes back.
