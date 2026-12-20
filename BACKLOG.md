# Backlog

Not started. Roughly in priority order.

## Logins and separate profiles

**Why:** so Chris's wife, and maybe Chris's daughter, can each use the app with their own data, and so the data isn't open to anyone with the site's address.

**Size, honestly:** several sessions of work, not a quick add-on. The login itself is the small part. Most of the app assumes there is one person, Chris, in more places than the database.

**Today:**
- **Database:** the app talks to Supabase with the public key and a fixed user (`USER_ID = 'chris'` in `src/lib/supabase.js`), with no login. The public key is in the site's JavaScript by design, so for the app to work the database must let anyone holding it read and write the `fitness_data` rows. In practice, anyone with the site's address can probably read or change the workout, nutrition, weight, body-fat and insulin data. Not confirmed: the Supabase connector used here couldn't see this project. To check, open the Supabase dashboard → Advisors → Security, or the RLS policies on `fitness_data`.
- **On the phone:** every saved item uses one fixed localStorage key (`fitness_workout_sessions`, `fitness_exercise_weights` and so on, listed in `src/utils/storage.js`). Two people on the same phone or browser would see and overwrite each other's data.
- **The program is Chris's:** `src/data/workoutProgram.js` is written around Chris's knees (knee check on Mon/Thu, knee-load lifts held back on pain, 24" box, 6" step). Starting weights in `fitness_exercise_weights` are Chris's.
- **The body profile is Chris's:** `src/data/userProfile.js` hardcodes Chris's age, weight, goal weight, conditions and calorie/macro targets (a 500-calorie deficit). The Progress tab reads it directly.

**What has to change:**
1. **Login:** Supabase Auth, probably an email magic link (no passwords to remember).
2. **Database rules:** row-level security so each row can only be read and written by its owner (`user_id = auth.uid()`). Replace the fixed `USER_ID` with the logged-in user's ID.
3. **Move Chris's data:** copy the existing `chris` rows to Chris's new login ID before switching the rules on. Test this on a copy first; a mistake here loses history.
4. **Per-person storage on the phone:** prefix the localStorage keys with the user ID, or clear them on log-out. Otherwise a shared device mixes people's data.
5. **Per-person program:** each profile needs its own workout plan. Options, simplest first:
   - a few hardcoded programs picked by profile (simple, but every change needs a code edit);
   - programs stored as data per user (more work, but editable without code).
   The knee-check and easy-week features should be on/off per profile.
6. **Per-person body profile and goals:** move `userProfile.js` values into stored data per user, with a setup screen. Don't carry Chris's calorie deficit over to anyone else by default.
7. **Per-person tabs:** decide which tabs each person sees. Insulin, body fat and calorie tracking may not suit everyone.

**Decisions for later (Chris's call):**
- **Daughter's account:** her own login (needs her own email; her data is private from the parents) or a profile under a parent's login (no email needed; the parent can see everything). Simpler is the parent-owned profile; more private is her own login.
- **Teen-appropriate defaults:** if she's a teenager, calorie-deficit targets and body-fat tracking probably shouldn't be on by default. That's a judgment call, not a technical limit.
- **Who can see whose data:** fully separate, or a shared family view.

**Do with this:** "Move the Anthropic API key off the phone" (below). Once there are logins, the server function can check who's calling.

## Move the Anthropic API key off the phone

**Today:** the key is typed into the app, stored only in that browser's localStorage (not synced to Supabase), and sent from the phone straight to Anthropic (`NutritionTab.jsx`, `FormCheckModal.jsx`). Anyone using that browser, a browser extension, or code running on the page could read it. No key is in the code or git history (checked Dec 2026).

**Fix:** a Netlify Function that holds the key as a server-side environment variable and makes the Anthropic calls. **Do this together with logins**: without a login, anyone who finds the function's address could spend money through it.

**Until then:** use a key just for this app with a monthly spending limit set in the Anthropic Console.

## Form check is probably broken

Not tested:
- `FormCheckModal.jsx` calls Anthropic from the browser without the `anthropic-dangerous-direct-browser-access` header that `NutritionTab.jsx` sends. That header is required for browser calls, so the request likely fails.
- It also names the model `claude-sonnet-4-20250514`, which may be retired.

## Smaller ideas

- **Rolling order instead of fixed weekdays:** "next workout after the last one done", so a missed day doesn't skip a session. The plan says the order matters more than the day.
- **Knee check on Saturday:** Short 2 includes light Petersen step-ups. Right now only Mon and Thu ask.
- **Verify the glute-med study:** the Petersen guide's note about opposite-side loading. The source link is in `docs/exercise-guide.md`, but nobody has checked it says that.
- **Easy weeks on charts:** easy-week weights show as dips on Progress charts. They could be greyed out or hidden.
- **Lint:** `npm run lint` can't run because eslint isn't installed.
- **Weight stepper has no maximum:** on Bowflex lifts the app never *suggests* more than 105 per side, but the + button can still go past it.
- **Warm-up and "Minimum":** a session counts as Minimum once Pair A is done, whether or not the warm-up box is ticked. Requiring the box is a one-line change, but a forgotten tick would then turn a real workout into Partial.
- **FB Hip Opener has no description** beyond "One dumbbell." A one-line cue can be added once the move is written down.
