# ChrisCantLift — Weekly Workout Program (Bowflex week, Dec 2026)

> **Context for Claude:** This is my current lifting program as built into my workout-tracking app (ChrisCantLift). The exercises, groups, rep ranges and rules below are exactly what the app does. I'm not a coder, so explain your reasoning, tell me honestly if something in the program looks off, and say so when you aren't certain.
>
> Snapshot taken 2026-12-20 from `src/data/workoutProgram.js`, `src/utils/progression.js`, `src/utils/kneeCheck.js` and `src/utils/sessionPlan.js`. It goes stale if the program changes.

**Week (Monday start):** MON Lower A → TUE Upper A → WED Short 1 → THU Lower B → FRI Upper B → SAT Short 2 → SUN Short 3. The two lower days sit three days apart.

## How every session runs

1. **Warm-up:** one "Bowflex warm-up" check-off, Monday to Saturday. Whatever suits the day; it isn't logged further. (The bike is upstairs, so it's no longer the warm-up.)
2. **Lifting days (Mon, Tue, Thu, Fri):**
   - **Pair A:** the main lift plus a partner, one set of each back to back. 3 sets. Rest 2–3 min.
   - **Pairs B and C:** 2 sets each. Rest 1.5–2 min.
   - **Finisher:** three lifts back to back, 3 rounds. Rest 30 s–1 min after each round.
   - **Bike, 10 min easy** (the app shows it under "Wrap-up").
3. **Ramp-up sets** before the main lift are assumed, not checked off.
4. **Rest:** no timer in the app (a phone timer is used). Each group shows its rest range as text.
5. **Effort:** main lifts stop at 2 reps in reserve (RIR); accessories can go to 1 RIR.
6. **Finisher gear:** each finisher's three lifts use gear that can stay set for all three rounds (one pair of adjustable dumbbells, the bells set separately; the Bowflex; the pin cable; and so on). No finisher has two Bowflex lifts.
7. **What a finished session counts as:**
   - **Full:** every required lift, every circuit round, and on Sunday the hip opener plus one activity.
   - **Minimum (lifting days only):** Pair A done. Saves as "Minimum" and counts as done. The warm-up box isn't required for this.
   - **Partial:** anything less. Short days have no minimum.

## Mon — Lower A (hinge and glutes)

| Group | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A | RDL from the rack | 3 × 6–8 | weight, reps, RIR | J-hooks at mid-thigh; start at the top |
| A | Bowflex leg extension | 3 × 12–15 each leg | weight (rods per side), reps, RIR | Single leg; 2 s hold with the leg straight; all the rods (105). Never suggests an increase. Knee-loading |
| B | Hip thrust | 2 × 8–10 | weight, reps, RIR | |
| B | Petersen step-up | 2 × 10–12 each leg | weight, reps, RIR | 6-inch step; knee-loading |
| C | Step-up, 24" box | 2 × 6–8 each leg | weight, reps, RIR | Knee-loading |
| C | Side-lying hip abduction | 2 × 12–15 each side | weight, reps, RIR | |
| Finisher | Bowflex crunch | 3 × 10–12 | weight (rods per side), reps, RIR | |
| Finisher | Standing plate twist, light | 3 × 8 each side | weight, reps, RIR | Never suggests an increase |
| Finisher | Dead bug | 3 × 8 each side | weight (per hand), reps, RIR | Kettlebell in each hand |

## Tue — Upper A (incline heavy)

| Group | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A | Incline barbell bench | 3 × 4–6 | weight, reps, RIR | |
| A | Pull-ups | 3 × 4–6 | reps | |
| B | Meadows row | 2 × 6–8 each arm | weight, reps, RIR | |
| B | Landmine press, standing | 2 × 8–10 each arm | weight, reps, RIR | Stop if the front of the left shoulder pinches |
| C | Bowflex single-arm row | 2 × 8–10 each arm | weight (rods on the cable you pull), reps, RIR | Cross-body from the mid-height pulley |
| C | Face pull | 2 × 12–15 | weight, reps, RIR | |
| Finisher | Overhead cable triceps extension | 3 × 10–12 | weight, reps, RIR | |
| Finisher | Bowflex cable curl | 3 × 10–12 | weight (rods per side), reps, RIR | |
| Finisher | DB lateral raise | 3 × 12–15 | weight, reps, RIR | |

## Wed — Short 1 (bag, shoulders, core)

Warm-up, then **3 rounds** of the circuit (rest about 60 s), then the FB Hip Opener, then heavy bag 15–20 min in 3-minute rounds with 1 minute off. Circuit rounds are checked off, not logged set by set.

| Circuit exercise | Per round |
| --- | --- |
| Face pull | 15 reps |
| DB lateral raise | 15 reps |
| Dead bug | 8 each side |
| Suitcase hold, heavy DB | 30 s each side |

**FB Hip Opener:** 2 × 6–8 each side, one dumbbell (weight, reps, RIR; standard increases).

## Thu — Lower B (knees and single leg)

| Group | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A | Pin squat, pins one hole higher | 3 × 6–8 | weight, reps, RIR | Knee-loading |
| A | Suitcase hold | 3 × 30 s each side | weight, seconds | No increase suggestions |
| B | Single-leg RDL | 2 × 8–10 each leg | weight, reps, RIR | DB or landmine |
| B | Somersault squat | 2 × 12–15 | weight (one dumbbell), reps, RIR | Heels raised; hold the weight close to the hips; straighten the knees and keep the hips back. Knee-loading |
| C | Petersen step-up | 2 × 10–12 each leg | weight, reps, RIR | 6-inch step; knee-loading |
| C | DB side bend, light | 2 × 8 each side | weight, reps, RIR | Strict progression |
| Finisher | Copenhagen plank, knee on bench | 3 × 12–15 each side | reps | Unloaded |
| Finisher | Banded lateral walk | 3 × 12 steps each way | reps | |
| Finisher | DB shrug | 3 × 10–12 | weight (per hand), reps, RIR | Both hands at once |

## Fri — Upper B (flat bench and volume)

| Group | Exercise | Sets × reps | Logs | Notes |
| --- | --- | --- | --- | --- |
| A | Flat bench (barbell or DBs) | 3 × 6–8 | weight, reps, RIR | 2–3 RIR |
| A | Lat prayer pulldown | 3 × 10–12 | weight, reps, RIR | |
| B | Incline DB bench | 2 × 8–10 | weight, reps, RIR | |
| B | Chest-supported DB row | 2 × 6–8 | weight (per hand), reps, RIR | Chest on the incline bench |
| C | Incline DB curl | 2 × 8–10 | weight, reps, RIR | |
| C | Face pull | 2 × 12–15 | weight, reps, RIR | |
| Finisher | Cable pushdown | 3 × 10–12 | weight, reps, RIR | |
| Finisher | Hammer curl | 3 × 10–12 | weight, reps, RIR | |
| Finisher | Bowflex chest fly | 3 × 12–15 | weight (rods per side), reps, RIR | Stop if the front of the left shoulder pinches |

## Sat — Short 2 (knees, hips, yoga)

Warm-up, then **2 rounds** of the circuit, then optional Jefferson curl, then the FB Hip Opener, then yoga 15–20 min (forward bends and twists; skip deep backbends).

| Circuit exercise | Per round |
| --- | --- |
| Banded lateral walk | 12 steps each way |
| Side-lying hip abduction | 15 each side |
| Petersen step-up, light | 15 each leg |
| Single-leg glute bridge | 10 each side |

**Optional:** Jefferson curl, 2 × 6–8, very light and slow (weight, reps, RIR; strict progression).
**FB Hip Opener:** 2 × 6–8 each side, one dumbbell.

## Sun — Short 3 (easy)

No warm-up box. The FB Hip Opener (2 × 6–8 each side, one dumbbell), then 20–30 minutes of one: yoga video, easy bike or a walk.

---

## Progression rules (as the app applies them)

Checked when a session is finished. If a lift qualifies, its next weight pre-fills next time.

**Standard (most weighted lifts, the new ones included):** all sets logged, total reps ≥ sets × top of the range (e.g. 3 × 10–12 needs 36 reps), and:

- **Cable, barbell, dumbbell and kettlebell lifts:** average RIR ≥ 1.
- **Bowflex and landmine lifts:** average RIR ≥ 2.

**Strict (DB side bend, Jefferson curl):** every set reaches the top of the range **and** every set has RIR ≥ 3.

**Never suggests an increase:** standing plate twist, Bowflex leg extension (it starts at the maximum), reps-only exercises (pull-ups, Copenhagen plank, banded lateral walk), timed holds (suitcase hold), and anything during an easy week.

**How much heavier:**

| Equipment | Increase |
| --- | --- |
| Barbell (pair of 2.5 lb plates) | +5 lb |
| Dumbbells (adjustable, 5 lb steps, logged per hand) | +5 lb |
| Cable (plates on a loading pin) | +2.5 lb |
| Landmine (one 2.5 lb plate on the sleeve) | +2.5 lb |
| Bowflex Xtreme SE (Power Rods, logged per side) | +5 lb, never above 105 |

**Bowflex rods:** each side has a 50, a 30, two 10s and a 5, so 105 lb per side, and every 5 lb step from 5 to 105 can be hooked. Bowflex itself says its resistance figures are estimates and that rods lose some resistance with heavy use, so rod pounds don't match plate pounds; Bowflex lifts keep their own history.

**History:** each lift tracks its own weight. Lifts that carried over kept their weights and history, even where they moved day or group (the incline DB curl is now on Friday; the lat prayer pulldown is now Friday's Pair A partner). New lifts start fresh. The EZ-bar curl, decline reverse crunch, chest-supported T-bar row and banded leg extension left the program; their past sets keep their names in History and Progress.

## Knee check (Mon and Thu)

- **When:** at Finish, rate knee pain during the session 0–10 (required). The next morning, the Today screen asks again.
- **Pass:** 5/10 or less during, and 0 the next morning.
- **Fail:** above 5/10 during; any pain left the next morning; or "building", meaning rising three sessions of the same workout in a row (e.g. 2 → 3 → 4).
- **Knee-loading lifts:** Monday's Bowflex leg extension, step-up and Petersen step-up; Thursday's pin squat, somersault squat and Petersen step-up.
- **Effects:**
  - Above 5/10 during holds back increases on knee-loading lifts.
  - Pain the next morning cancels their pending increases.
  - The next time that workout comes up, a warning says to change the knee exercise first (raise the pins, lower the step or box, or drop the load).

The pain rule is a common physical therapy rule of thumb, not something sourced here; confirm it with a PT. Reading "building" as three rising sessions in a row is a judgment call. A trainer quoted in coverage of the somersault squat advises skipping it after knee surgery or with recurring knee issues, because of the deep knee bend (articles found: [AOL/Men's Health](https://www.aol.com/articles/true-story-quad-blasting-viral-172300579.html), [BusinessDay](https://www.businessday.co.za/lifestyle/wellness/2026-01-19-devlin-brown-at-the-water-cooler-why-social-media-hype-about-somersault-squats-is-justified/), [MuscleWiki](https://musclewiki.com/exercise/kettlebell-somersault-squat?model=f)). It's flagged knee-loading so the check covers it.

## Easy week

Started by hand from the Today screen; lasts 7 days or until ended.

- One set fewer everywhere: Pair A 2, Pairs B and C 1, the Finisher 2 rounds, the hip opener 1. One fewer circuit round (Wednesday 2, Saturday 1).
- Weights pre-fill about 20% lighter, rounded to the lift's increment.
- No increases, and easy-week weights don't replace your normal ones.
- From 6 weeks after the last one (or after starting this program), the Today screen points out it's due. Your plan suggests every 6–8 weeks, or when a joint flares.

## Exercise guides

Tap **How to** on these for a diagram, setup, steps, cues and when to change it: dead bug, Petersen step-up, Copenhagen plank (short lever).

The Bowflex lifts, somersault squat and FB Hip Opener have no guide. The banded leg extension and decline reverse crunch guides are still in the app's data, unused, in case those lifts come back.
