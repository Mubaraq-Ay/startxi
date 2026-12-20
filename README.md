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
