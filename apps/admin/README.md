# `@tides/admin` — founder analytics dashboard

A private, founder-only dashboard. It is an internal product instrument,
separate from the mobile experience. Configured `ADMIN_EMAILS` are excluded
throughout.

Admin v2 follows the design spec `.claude/design/admin-v2-design-2026-10-19.md`.
Every view is built:

- **Overview**: the reading sentence, the Tides+ milestone, needs attention, the
  people tiles, new accounts and check-ins.
- **Growth** and **Retention**: signups, activation, sign-in methods, languages,
  the cohort grid, retention curves and exact days.
- **Engagement**: depth, rhythm, written check-ins, dreams, awareness, essays
  and question sets. Awareness and question-set totals are suppressed on the server
  below 5 people; a split hides only when a non-zero part is suppressed, and a
  zero is always shown.
- **Mood & sky**: the mood mix, mood over time, sun signs and mood by sign,
  filtered by period, language and basis.
- **Features**: opt-ins, awareness consent, current Terms and Privacy,
  language and reflection lens.
- **AI & cost**: calls by family, canned fallbacks, estimated spend and the
  projection at 1,000 people.
- **Clients**: platforms and builds, newest first.
- **Users**: the account directory. Search, filters, sorting and pagination run
  on the server, 50 accounts per page.
- **Flags**: read only. Each setting the server reports, the value it runs with
  and where that value comes from. Keys and secrets are never listed.

No reflection text, mood entry, sun sign or birth data of any one person is
ever rendered. Mood and sign appear only as server-side aggregates.

### Metric definitions

These describe what the original admin endpoints compute.

- **First check-in:** accounts with at least one saved entry / all accounts.
  Onboarding completion is reported separately; it is not a prerequisite to count
  an entry that exists in storage.
- **People checking in:** distinct entry authors in the past 7 or 30 rolling days.
- **Came back to check in:** authors with entries on at least two distinct saved
  local dates in the past 30 days (UTC fallback for legacy entries).
- **D2/D7/D30 check-in retention:** a saved entry on exactly that date offset from
  the account's UTC signup date, using the entry's saved local date (UTC fallback).
  The target date must be before the current UTC date to enter the denominator.
  This is a civil-date approximation across time zones. It deliberately excludes
  incomplete current-date windows. Each cell reports the actual returned and
  eligible counts, not a percentage multiplied by total cohort size. It replaces
  the previous rolling, on-or-after session-based return metric.
- **Last sign-in:** a durable `User.lastSignedInAt` written atomically with session
  issuance after successful Apple, Google or email authentication. Refresh-token
  rotation does not change it. Existing accounts start unknown; there is no
  historical backfill. This timestamp persists until account deletion and does
  not create a sign-in event history.
- **Last activity:** latest surviving session activity, recorded sign-in or saved
  check-in. Session activity is throttled to hourly updates; session cleanup and
  reset can remove history. It is not a measure of foreground app use or time spent.
- **Server-active 24h/7d/30d:** accounts with surviving session activity inside
  each rolling window. Background calls may count; offline activity may not.
- **Product context:** actual server access flags, founding-member status,
  language preferences, and settings. Effective astrology uses the same explicit
  consent plus complete valid birth-data check as `/me`; settings are not proof
  a feature was viewed.

Deleted accounts and deleted entries are absent from these metrics. Small samples
are directional. There is no screen-view, share, notification or time-spent
telemetry. The activity chart includes zero-filled calendar dates; signup dates
are UTC and entry dates use saved local dates.

### Release prerequisite

The v2 views read endpoints that need the server's admin v2 migrations
(`client_sighting`, `ai_usage_day`, `metric_day`) applied first.

Apply `20260920120000_user_last_signed_in` before deploying the server. The
migration only adds a nullable column and is compatible with older clients.
The published privacy text must be reviewed and aligned with the already-existing
internal analytics and the new durable sign-in timestamp before release; this
implementation does not alter the legal documents or deploy anything.

## Stack

- Vite + React 19 + TypeScript SPA. Charts use Recharts through the `src/ui`
  series primitives (bar, stacked bar, line); only the retention curves draw
  with it directly.
- Auth: Google Identity Services web SDK (loaded via `<script>` in `index.html`),
  no Expo/RN dependency.
- Reuses pure-TS workspace packages: `@tides/http-client` (`createHttpClient`),
  `@tides/react-kit` (`useQuery`), `@tides/models` (admin response types).
- Design tokens are CSS variables in `src/tokens.css`; `src/theme.ts` mirrors
  the colours and motion for code, and takes the canvas, ink and sage from
  `@tides/styleguide/src/palette`. The styleguide is reachable only through its
  `src/*` subpaths, because its root index pulls in react-native-reanimated.
  Type roles are classes in `src/type.css`. Components never carry their own
  colours, lengths or durations; `src/styles-guard.spec.ts` enforces it.

## Structure

- `src/core/`: env, API bindings, `queries.ts` (each view's `queryKey` and
  `queryFn` as plain objects, passed to `useQuery` where the data is used),
  routing, the sync store and polling, formatting.
- `src/ui/`: DOM primitives (plate, stat tile, data table, pagination, pills,
  suppressed value, definition popover, skeleton, text button and the rest).
- `src/screens/`: sign-in and the app shell.
- `src/views/`: one folder per view.

## Routes

One path per view: `/overview`, `/growth`, `/retention`, `/engagement`,
`/mood-sky`, `/features`, `/ai`, `/clients`, `/users`, `/flags`. `/` and unknown
paths settle on `/overview`. Routing is client-side through the History API, so
any static host needs an SPA fallback; the Dockerfile's `serve -s` provides it.

Only the open view's queries run. They refresh every 2 minutes while the tab is
visible, and the top bar reports the oldest sync time across them.

## Required environment variables

All are **build-time** (`vite build` inlines `import.meta.env.VITE_*`). They are
public values, not secrets. Changing them requires a rebuild.

| Var | Meaning | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Tides API base URL, **no** trailing `/api` (the client appends it) | `http://localhost:8472` / `https://tides-server.up.railway.app` |
| `VITE_GOOGLE_WEB_CLIENT_ID` | Google OAuth **web** client id (same one the server verifies against) | `…apps.googleusercontent.com` |

See `.env.example`. For local dev, copy it to `.env`.

## Local development

```bash
# From the repo root
bun install
cp apps/admin/.env.example apps/admin/.env   # fill in VITE_GOOGLE_WEB_CLIENT_ID
bun run dev:admin                            # → http://localhost:4173
```

The server must be running with your Google account in `ADMIN_EMAILS` and the
admin origin allowed in CORS:

```bash
# apps/server/.env
ADMIN_EMAILS=admin@example.com
ADMIN_WEB_ORIGIN=http://localhost:4173
```

Then `bun run dev:server`. Sign in with Google; a non-allowlisted account gets a
calm "not authorized" line, never a stack trace.

Other scripts: `bun --cwd apps/admin build` (production bundle to `dist/`),
`preview` (serve the built bundle), `typecheck` (`tsc --noEmit`), `test`
(`vitest run`).

## Deployment — Railway (second service)

The admin SPA deploys as a **separate Railway service** in the existing Tides
project (the root `railway.json` only configures the API server). Configure the
admin service in the Railway dashboard:

1. **New service** → deploy from the same repo/branch (`main`). Like the server,
   it builds from `main` on push.
2. **Build**: Dockerfile. Set the Dockerfile path to `apps/admin/Dockerfile` and
   the build context / root to the repo root (the Dockerfile copies workspace
   manifests + the packages the SPA consumes, so it needs the monorepo root as
   context — do **not** set the service root to `apps/admin`).
3. **Service variables** (Railway forwards these as Docker build args — they must
   exist at build time because Vite inlines them):
   - `VITE_API_BASE_URL` = the server service's public Railway URL (no `/api`).
   - `VITE_GOOGLE_WEB_CLIENT_ID` = the Google web client id.
4. **Start**: the Dockerfile already serves `dist/` on `$PORT` with SPA fallback
   (`serve -s dist -l $PORT`). Railway sets `$PORT`; no start command override
   needed.

### Server service (existing) — required for the dashboard to work

- `ADMIN_EMAILS` = the founder Google account(s), comma-separated.
- `ADMIN_WEB_ORIGIN` = the admin service's public Railway URL (no trailing
  slash), comma-separated if you also want `http://localhost:4173`. Without this,
  the browser blocks every admin API call (CORS).

### GCP — one manual OAuth step (no code)

In Google Cloud Console → the project's OAuth **web** client (the one whose id is
`GOOGLE_WEB_CLIENT_ID`), add to **Authorized JavaScript origins**:

- the admin service's Railway URL (e.g. `https://tides-admin.up.railway.app`)
- `http://localhost:4173` (for local dev)

Google Identity Services refuses to render the sign-in button on an origin that
isn't on this list.
