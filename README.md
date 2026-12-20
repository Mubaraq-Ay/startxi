# STARTXI

Build your team. Set your lineup. Own matchday.

## Development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. In PowerShell, use `npm.cmd` if your execution policy blocks `npm.ps1`.

```sh
npm run typecheck
npm run build
npm test
```

The production route smoke test uses the output from `npm run build`.

Milestone 1 provides Home, Teams, Lineup Studio and Templates through the Next.js App Router. The shell uses TypeScript, Tailwind CSS, shadcn/ui Card primitives, Hugeicons, and a shared SVG formation preview.

## Professional squad import

Set `API_FOOTBALL_KEY` in `.env.local` or in the deployment's server environment, then restart the app. Use the direct API-Football key from the API-Sports dashboard. In Teams, choose **Import a club**, search by club name, and import its current squad. Teams, player records, and available images are saved in local browser storage. Missing or duplicate provider jersey numbers are assigned available numbers and reported on import. Imports use default club colours, which you can edit in Teams.

The search and squad routes run on the Next.js server and use cached provider responses. When publicly deploying the app, configure host-level limits for `/api/football/*` to protect the provider quota.
