# Backlog

Not started. Roughly in priority order.

## Logins and separate profiles

**Why:** so a second person (e.g. Chris's wife) can use the app with her own data, and so the data isn't open to anyone with the site's address.

**Today:** the app talks to Supabase with the public key and a fixed user (`USER_ID = 'chris'` in `src/lib/supabase.js`), with no login. The public key is in the site's JavaScript by design, so for the app to work the database must let anyone holding it read and write the `fitness_data` rows. In practice, anyone with the site's address can probably read or change the workout, nutrition, weight, body-fat and insulin data. Not confirmed: the Supabase connector used here couldn't see this project. To check, open the Supabase dashboard → Advisors → Security, or the RLS policies on `fitness_data`.

**Likely shape:**
- Supabase Auth (email magic link).
- Row-level security so each row belongs to `auth.uid()`.
- Replace the fixed `USER_ID`.
- Migrate the existing `chris` rows to Chris's new user ID.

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
