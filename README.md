# STARTXI

STARTXI is a football lineup builder and matchday graphics editor. Create a squad, set your starting XI and bench, then export a lineup graphic as a PNG.

### Create a matchday graphic

1. In **Teams**, create a team and add players, or choose **Import a club** to load a professional squad.
2. In **Lineup Studio**, select your team and formation. Assign players to pitch slots, drag slots or move them with the arrow keys, pick substitutes, and enter match details.
3. In **Templates**, choose Classic, Broadcast, Minimal, Matchday, or Tournament. Adjust colours, badge visibility, typography, pitch style, and player markers, then select **Download PNG**.
4. Use **Save project** to keep an editable copy. Reopen it from **Recent projects** on the home page.

| PNG format | Dimensions |
| --- | --- |
| Square (1:1) | 2160 × 2160 |
| Portrait (4:5) | 2160 × 2700 |
| Story (9:16) | 2160 × 3840 |

Teams and saved projects are stored in IndexedDB for the current browser and site. Use the same browser profile and site address to reopen them. Clearing site data removes these records.

### Import professional squads

In **Teams → Import a club**, search by club name and import its squad. STARTXI saves the squad and available club badges and player photos in your browser. It assigns available jersey numbers when imported numbers are missing or duplicated. You can edit club colours in **Teams**.


### Run locally

You need Node.js 22 or newer and npm. Run these commands from the project directory.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). In PowerShell, use `npm.cmd` in place of `npm` if your execution policy blocks `npm.ps1`.

### Configure club import

For local development, copy [`.env.example`](.env.example) to `.env.local`, set `API_FOOTBALL_KEY` to your direct API-Football key from the API-Sports dashboard, and restart the dev server. For production, set the same variable in your hosting provider's server environment. Manual squad creation, lineup editing, and PNG export work without a key.

The server caches club searches and squad lookups. For public deployments with import enabled, configure host-level rate limits for `/api/football/*` to protect your provider quota.

### Development checks

```sh
npm run typecheck
npm run build
npm test
```

Build before running the tests because the route smoke test starts the production server. To run the production build locally, use `npm start`.

STARTXI uses Next.js App Router, React, TypeScript, and Tailwind CSS. Pages and football API routes live in [`app/`](app/), the editors and graphics renderer in [`components/`](components/), and lineup logic, storage, export, and provider integration in [`lib/`](lib/). Tests use Node.js's built-in test runner and live in [`tests/`](tests/).
