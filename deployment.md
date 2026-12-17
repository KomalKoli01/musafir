# MUSAFIR deployment and project audit

## Overview and audit

MUSAFIR is a static, single page car rental experience. It uses HTML, CSS and browser JavaScript with classic script files, CSS, and a Three.js import map for its 3D hero. There is no framework, server rendering, router, database, package dependency, or backend implementation in this repository. GSAP 3.12.5 and Three.js are vendored in `vendor/`; Google Fonts and vehicle photos load from external services. The browser URL hash links navigate sections on the single page. Authentication and reservations were originally local browser demonstrations, not real accounts or bookings.

Node.js v26.15.0 was present during this audit. `package.json` has no declared Node engine and there is no npm lockfile because the project has no npm dependencies. Vercel currently supports Node 20, 22, 24, and 26 for build/runtime functions; this static build uses Node only for its build script. No package vulnerability scan applies in the absence of package dependencies. Local builds need Node.js and npm. `.git` is already initialized. The deployable files are generated into `dist/`.

Important files: `index.html` is the page; `styles.css`, `cinematic.css`, `brand.css` are styles; `app.js`, `cinematic.js`, `motion.js` provide interactions; `build.js` copies the static site; `server.js` is the simple local development server; `assets/` and `vendor/` hold static resources; `config/`, `data/`, and `services/` provide browser runtime config, seed inventory, and API access.

## Requirements and local setup

Install Node.js 20 or newer (Node 22 or 24 LTS is suitable). Clone the repository, then run:

```sh
npm run dev
```

Open `http://localhost:5173`. Copy `.env.example` to `.env` before changing local options. No `npm install` is needed because there are no package dependencies. On Windows PowerShell, `npm.cmd run dev` and `npm.cmd run build` work if the `npm` PowerShell script is blocked by execution policy.

## Environment and seed data

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Public backend origin and API prefix; safe for browser exposure | `https://api.example.com/api` |
| `VITE_ENABLE_SEED_DATA` | `true` uses local demo vehicles/bookings; `false` requests backend data | `true` |
| `VITE_API_TIMEOUT_MS` | Browser API request timeout in milliseconds | `10000` |
| `VITE_GOOGLE_CLIENT_ID` | Public Google OAuth Web client ID for the GIS button; never a client secret | Set the ID from your Google Cloud Web client |

Despite the `VITE_` naming convention, this is not a Vite project. The custom build/server reads these values and emits only these explicitly safe values into `runtime-config.js`. Never put secrets, passwords, private tokens, or database credentials in these variables. Build-time values are baked into the output: rebuild after changing them.

Seed mode starts with six sample vehicles and records booking/account demonstrations in this browser only. Its CRUD service is in-memory for vehicle changes; it does not claim backend persistence. With seed disabled, vehicle list uses `GET /vehicles`; authentication uses `POST /auth/login` and `POST /auth/register`; Google GIS sends its ID token to `POST /auth/google`; booking uses `POST /bookings`. The browser expects JSON. The API must allow the deployed MUSAFIR origin through CORS and return a vehicle array (or `{ "data": [] }`). Login/register should return a user and optionally `token` or `accessToken`; Google login must return an application access token after server-side ID-token verification. The access token is held in memory and attached as a bearer token; refresh loses the session, so a production identity provider or secure same-site httpOnly cookie design is recommended. The Google verification endpoint is not implemented in this repository.

Backend mode intentionally shows no seed inventory when the service fails. The UI reports the failure or an empty inventory. Backend deployments should provide authentication, authorization, validation, rate limits, availability and pricing rules, and payment handling independently. This frontend is not a real rental/payment system.

## Build and local server

```sh
npm run build
npm test
```

The build copies the static site and generates `dist/runtime-config.js`; deploy `dist/`. The local server serves the same dynamic config and a custom 404 response. `npm start` starts the local server, not a production backend.

## Vercel setup

1. Push this repository to GitHub (workflow below).
2. In Vercel, choose **Add New → Project**, import the GitHub repository, and set the project root directory to the folder containing `package.json` and `vercel.json` (the repository root if this project folder is the repository root).
3. Use the included settings: framework **Other**, build command `npm run build`, output directory `dist`, install command blank. The project has no dependency install step.
4. Set `VITE_ENABLE_SEED_DATA=true` for a demo deployment. For a connected backend, set it to `false` and set `VITE_API_BASE_URL` to the backend API prefix. Add variables for Production, Preview, and Development as appropriate.
5. Click **Deploy**. Vercel builds the repository and serves `dist/`. The `404.html` file is the custom not-found page. Hash routes are sections, so they do not require SPA rewrite rules.
6. Test the production domain, direct `/` access, an unknown path, mobile layouts, fleet filters, booking validation, account flow and API integration. Browser automation was not available during this audit, so perform this interactive pass before accepting real customer traffic.

The Vercel configuration follows its documented `buildCommand` and `outputDirectory` options. Vercel Node build environments support Node 20, 22, 24, and 26; set the project Node version to a supported LTS if required by team policy.

## GitHub and continuous deployment

Git is already initialized. Check before the first push:

```sh
git status
git add .
git commit -m "Prepare MUSAFIR for deployment"
git branch -M main
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Create the GitHub repository first and replace the example remote with its URL. Do not commit `.env`; `.gitignore` excludes it and allows `.env.example`. Import the repository in Vercel and keep the production branch set to `main`. Pushing to `main` creates production deployments; pushes to other branches and pull requests create preview deployments. Normal updates use `git add .`, `git commit -m "Describe the change"`, then `git push`.

## Domain, troubleshooting, future backend, rollback

Add a custom domain in Vercel project **Settings → Domains** and apply the DNS records Vercel displays at the domain provider. DNS propagation can take time.

- Build fails: verify the project root and run `npm run build` locally; Node and npm are required.
- Fleet is empty: check `VITE_ENABLE_SEED_DATA`, the API base URL, endpoint response shape and browser network panel.
- Browser reports a CORS error: allow the Vercel production and preview origins on the backend.
- 404 on a hash section: section fragments are not separate server routes; verify the fragment matches an element ID.
- 3D hero fails: the vendored model and Three.js assets must be present; confirm their static URLs and browser WebGL support.
- Images/fonts fail: these are external resources, so check network access or replace them with local assets.

To integrate another backend, configure its base URL and map the endpoint paths in `config/defaults.js`, then match the request/response contracts above. Add backend-specific fields in the service layer rather than scattering URLs through page code. Use HTTPS and configure CORS. Vercel rollback: open **Deployments**, select a prior successful deployment, and promote/rollback to it; fix the source and push a new commit afterward.

## Maintenance checklist

- Keep Node on a supported version and review vendored library updates.
- Check production and preview deployments after every meaningful UI/API change.
- Keep secrets on the backend or in server-side Vercel functions, never browser config.
- Verify mobile, keyboard, reduced-motion, image fallback, and API failure states.
- Ensure real prices/availability are backend-authoritative before accepting rentals.
- Review external image/font availability and the 404 page periodically.
