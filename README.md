# NagarSeva AI
### Report. Verify. Resolve.

A civic issue reporting prototype for Indian communities, built for **Vibe2Ship 2026 — Google for Developers × Coding Ninjas**.

NagarSeva AI brings photo/video reports, AI-assisted issue descriptions, a public grievance ledger and civic analytics into one interface.

[Project demo](https://nagarseva-ai-599210868879.asia-southeast1.run.app) · [Report an issue](https://github.com/pravik-dev/nagarseva-ai/issues)

## Screenshots

<!-- TODO: add real screenshots to docs/screenshots/ and uncomment.
![Report issue](docs/screenshots/report-issue.png)
![Civic dashboard](docs/screenshots/dashboard.png)
![Grievance ledger](docs/screenshots/ledger.png)
-->

> Screenshots coming soon. Until then, try the [live demo](https://nagarseva-ai-599210868879.asia-southeast1.run.app).

## Authorship and contribution

This project was created as an AI-assisted hackathon experiment. **The implementation was generated using Gemini AI. Vikash Kumar's contribution was limited to a few UI ideas.**

The technology and features documented below describe the prototype; they are not a claim that Vikash independently implemented its frontend, backend or AI integration.

<!-- TODO (Vikash): add anything else you personally did, e.g. product idea, testing, categories, demo. Only list what is true. -->

## What you can do

- Submit civic issues with an image or video and location details.
- Request Gemini-assisted categorization, severity, summary and suggested action.
- Track reports through **Pending → In Progress → Resolved**.
- Explore a civic dashboard, charts, map views and a filtered grievance ledger.
- View a citizen leaderboard with Seva Points.

**About "Verify":** in this prototype, verification means public listings that a ward representative or engineer could review and update. It is not automated image verification.

Supported categories are **Pothole, Broken Streetlight, Waterlogging, Garbage, Damaged Road and Other**.

## Project status

This is a hackathon prototype. It includes sample reports and seeded leaderboard entries. Report status changes are application records; they do not demonstrate municipal acceptance or real-world resolution.

When Gemini requests fail, time out or lack configuration, the backend can return predefined category-based fallback text marked `isAIFallback: true`. Fallback output is not image verification. AI-generated resolution estimates are suggestions, not service commitments.

## Technology

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Interface | Tailwind CSS, Lucide icons, Motion |
| Visualization | Recharts, D3, Google Maps React bindings |
| Backend | Node.js, Express |
| AI | Google GenAI SDK |
| Persistence | Local `data/reports.json` file |

## Run locally

Use a current compatible Node.js installation; Node.js 22 is a practical starting point.

```bash
git clone https://github.com/pravik-dev/nagarseva-ai.git
cd nagarseva-ai
npm ci
```

Copy [.env.example](.env.example) to **`.env`** and replace the Gemini placeholder with your own key:

```dotenv
GEMINI_API_KEY=your_key_here
```

The server calls `dotenv.config()`, which reads `.env` by default. The existing template also lists `APP_URL` for the hosting environment.

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000).

### Optional map configuration

`vite.config.ts` reads `GOOGLE_MAPS_PLATFORM_KEY` from the process environment and embeds it into the browser bundle. Supply it to the build/development process when using Google Maps, restrict the browser key to your application, and rebuild after changing it.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express with Vite development middleware |
| `npm run lint` | Run TypeScript checking with `tsc --noEmit` |
| `npm run build` | Build the frontend and bundle the server |
| `npm start` | Run `dist/server.cjs` |

For production mode, build first and set `NODE_ENV=production` before starting:

```bash
npm run build
NODE_ENV=production npm start
```

In PowerShell, use `$env:NODE_ENV="production"` followed by `npm start`.

The server listens on the `PORT` environment variable and defaults to **3000**. A static-only host cannot run the Express API.

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/reports` | List reports, newest first |
| POST | `/api/reports` | Submit a report |
| PUT | `/api/reports/:id/status` | Change report status |
| POST | `/api/reports/analyze` | Analyze submitted media or return fallback text |
| GET | `/api/leaderboard` | Return citizen rankings |
| GET | `/api/proxy-image` | Proxy image fetching |

## Repository guide

| Path | Purpose |
| --- | --- |
| [server.ts](server.ts) | API routes, Gemini calls, persistence and server startup |
| [src/App.tsx](src/App.tsx) | Main application interface |
| [src/components/](src/components/) | Reporting, dashboard, maps and leaderboard |
| [src/types.ts](src/types.ts) | Report and leaderboard types |
| [data/reports.json](data/reports.json) | Current file-backed report data |
| [vite.config.ts](vite.config.ts) | Frontend plugins and map-key injection |

## Before a public production deployment

The current backend has no authentication guard on report status updates and uses synchronous JSON-file persistence. Add authentication, authorization, stricter request validation and durable database storage before accepting real public reports at scale.

Container-local files may be lost on restart or differ between instances. Media used for AI analysis is sent to the configured AI service; avoid submitting sensitive personal information during demonstrations.

## License

Released under the [MIT License](LICENSE).

## Contributing

Include the steps to reproduce a problem, expected behavior and relevant screenshots in an issue. For code changes, run `npm run lint` and `npm run build`, and check the report submission flow.

**Hackathon participant / UI ideas:** [Vikash Kumar](https://github.com/pravik-dev)  
**Implementation:** Generated using Gemini AI.
