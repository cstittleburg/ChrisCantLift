# ChrisCantLift — Weekly Workout Program

> **Context for Claude:** This is my current lifting program, exported from my workout-tracking app (ChrisCantLift). The exercise list, pairings and rep ranges are exactly what the app has. The progression section describes the rule the app actually applies, not an ideal rule. I'm not a coder, so explain your reasoning, tell me honestly if something in the program looks off, and say so when you aren't certain.
>
> Snapshot taken 2026-12-07; it will go stale if I change the program in the app.

**Week order (starts Friday):** FRI → SAT → SUN → MON → TUE → WED → THU

| Day | Session | Focus | Exercises |
|-----|---------|-------|-----------|
| Fri | Lower | Heavy | 6 (3 supersets) |
| Sat | Upper | Heavy | 6 (3 supersets) |
| Sun | Lower | More reps | 6 (3 supersets) |
| Mon | Upper | More reps | 6 (3 supersets) |
| Tue | Short day | — | 3 (1 tri-set) |
| Wed | Short day | — | 2 (1 superset) |
| Thu | Short day | — | 3 (1 tri-set) |

## How to read the tables

- **Pairing** = exercises done back to back: one set of each, then rest (this is how the app's superset card describes it). Repeat until all sets are done.
- **Rep scheme** = sets × reps. A range like `4–6` means 4 is the floor, 6 is the target. A single number (e.g. `8`) means no range is defined.
- **Type** = what the app logs: **Weighted** = weight + reps + RIR (reps left in the tank, 0 = failure); **Reps only** = reps, no weight, no RIR.
- All exercises are 3 sets.

---

## Friday — Lower (Heavy)

| Superset | Exercise | Rep scheme | Type |
|----------|----------|-----------|------|
| A | RDL | 3 × 4–6 | Weighted |
| A | Standing Plate Twist | 3 × 8 each side | Weighted |
| B | Step-Ups | 3 × 6–8 each leg | Weighted |
| B | Lying Leg Raises | 3 × 6–8 | Reps only |
| C | Hip Thrust | 3 × 8–10 | Weighted |
| C | Side-Lying Abduction | 3 × 12–15 each side | Weighted |

**Finisher:** Heavy Bag 10 min · Work Ride (bike) 30 min easy, while working

## Saturday — Upper (Heavy)

| Superset | Exercise | Rep scheme | Type |
|----------|----------|-----------|------|
| A | Incline Barbell Bench | 3 × 4–6 | Weighted |
| A | Pull-Ups | 3 × 4–6 | Reps only |
| B | Meadows Row | 3 × 6–8 each arm | Weighted |
| B | Assisted Dips | 3 × 6–8 | Reps only |
| C | Incline DB Curl | 3 × 8–10 | Weighted |
| C | Incline DB Flye | 3 × 8–10 | Weighted |

**Finisher:** Bike 10 min

## Sunday — Lower (More Reps)

| Superset | Exercise | Rep scheme | Type |
|----------|----------|-----------|------|
| A | Half Squat to Pins | 3 × 4–6 | Weighted |
| A | Dumbbell Side Bend | 3 × 8 each side | Weighted |
| B | Single-Leg RDL | 3 × 6–8 each leg | Weighted |
| B | Jefferson Curl | 3 × 6–8 | Weighted |
| C | Step-Ups | 3 × 8–10 each leg | Weighted |
| C | Copenhagen Plank | 3 × 12–15 each side | Reps only |

**Finisher:** Bike 10 min

## Monday — Upper (More Reps)

| Superset | Exercise | Rep scheme | Type |
|----------|----------|-----------|------|
| A | Incline DB Bench | 3 × 4–6 | Weighted |
| A | Barbell Row | 3 × 4–6 | Weighted |
| B | Chest-Supported DB Row | 3 × 6–8 | Weighted |
| B | Lat Prayer Pulldown | 3 × 6–8 | Weighted |
| C | Barbell Curl | 3 × 8–10 | Weighted |
| C | Barbell Overhead Triceps Extension | 3 × 8–10 | Weighted |

**Finisher:** Heavy Bag 10 min · Work Ride (bike) 30 min easy, while working

## Tuesday — Short Day

| Group | Exercise | Rep scheme | Type |
|-------|----------|-----------|------|
| Tri-set | Hammer Curl | 3 × 8–10 | Weighted |
| Tri-set | Cable Pushdown | 3 × 8–10 | Weighted |
| Tri-set | Jefferson Curl | 3 × 12–15 | Weighted |

**Finisher:** Bag or Bike 20 min

## Wednesday — Short Day

| Group | Exercise | Rep scheme | Type |
|-------|----------|-----------|------|
| Superset | Flat Bench | 3 × 8–10 (2–3 reps in reserve) | Weighted |
| Superset | T-Bar Row | 3 × 8–10 | Weighted |

**Finisher:** Bag or Bike 20 min

## Thursday — Short Day

| Group | Exercise | Rep scheme | Type |
|-------|----------|-----------|------|
| Tri-set | Incline DB Curl | 3 × 8–10 | Weighted |
| Tri-set | Overhead Cable Triceps Extension | 3 × 8–10 | Weighted |
| Tri-set | Copenhagen Plank | 3 × 12–15 each side | Reps only |

**Finisher:** Bag or Bike 20 min

---

## Progression rules (as implemented in the app)

The app checks progression **once, when you complete a workout**, separately for each weighted exercise.

An exercise earns a weight increase only if **all** of these are true:

1. **All prescribed sets were logged** (3 of 3).
2. **At least one set had a weight above 0.**
3. **Total reps ≥ sets × top of the rep range.** For a 3 × 4–6 exercise that means 18+ total reps, i.e. 6 / 6 / 6 (or equivalent, such as 7 / 6 / 5). For 3 × 8–10 it's 30+ reps.
4. **Average RIR across the sets is 2 or higher.** If it was a grind (average under 2), no increase.

If all four are met, the app adds **+5 lbs** to the last weight logged for that exercise and pre-fills it next time you do that day's workout. Otherwise, the weight stays the same and you keep working toward the top of the range.

Details worth knowing:

- **Each day tracks its own weight.** Step-Ups on Friday and Step-Ups on Sunday are separate exercises with separate weights (the exercise IDs end in the day).
- **The increase is a flat +5 lbs for every exercise.** It does not scale by exercise.
- **The rep floor (the lower number of a range) is not enforced.** It is shown on screen, but nothing happens if you land below it: no deload, no warning.
- **Reps-only exercises never auto-progress** (Lying Leg Raises, Pull-Ups, Assisted Dips, Copenhagen Plank). The app has no rule for them; you'd decide yourself (e.g. add reps, reduce assistance, or add load).
- **Finishers (bag/bike) have no progression**; they're logged as time only.
- **Wednesday's Flat Bench** carries a "2–3 reps in reserve" note on the card, but that is a label. The app's progression rule (average RIR ≥ 2) is the same as for every other lift.

## Things I noticed that you may want to verify

These are observations from reading the code, not facts about whether the program is good:

- The +5 lb jump is fairly large for small lifts (curls, side-lying abduction, lateral work, triceps extensions). On a 20 lb lift it's a 25% jump. Whether that's a problem depends on how you load them (per-hand dumbbells vs. total).
- Because the rule needs the **top of the range on every set**, a heavy day like 3 × 4–6 takes a while to advance when the weight is right at the edge of what you can do. That's by design, but it is slow.
- Two sessions are labelled "Heavy" and two "More Reps", but their rep ranges are nearly identical (4–6 for the first pair of lifts on all four days). The "more reps" distinction shows up in the later pairings (e.g. Sunday's Step-Ups 8–10 versus Friday's 6–8), not in a different overall scheme.
