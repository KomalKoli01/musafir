# MUSAFIR Authentication and Google Credentials Guide

## Read this before creating credentials

This repository is currently a static HTML/CSS/JavaScript frontend. The account dialog now includes the official Google Identity Services (GIS) button when a public client ID is configured. It can pass Google's ID-token credential to `POST /api/auth/google`. However, this repository does **not** contain a Django project, Django REST Framework (DRF), a MySQL connection, a Google ID-token verification endpoint, or JWT refresh/logout endpoints. The button alone cannot complete login; the backend endpoint must verify the token and return an application access token.

The current account dialog is a local demonstration when `VITE_ENABLE_SEED_DATA=true`. Demo profiles are stored in this browser and are not real accounts. The Google button is rendered using Google's library if `VITE_GOOGLE_CLIENT_ID` is set. Seed mode deliberately does not submit Google credentials. With seed mode disabled, the frontend sends the Google ID-token credential to `POST /api/auth/google`; the `/api` prefix comes from `VITE_API_BASE_URL` in `.env.example`. This endpoint, like `POST /api/auth/login` and `POST /api/auth/register`, must be supplied by a separately implemented backend.

This guide tells you how to prepare Google Cloud and credential values for a future Google sign-in integration. It also identifies what is and is not needed by this repository today. Google Console labels can change; use the official [Google Auth Platform setup guide](https://support.google.com/cloud/answer/15544987) if the console differs from these steps.

## A. Prepare Google Cloud Console

1. Open [Google Cloud Console](https://console.cloud.google.com/) and sign in with the Google account that should own the project.
2. Open the project picker at the top. Select an existing project or choose **New project**, enter a recognizable project name such as `MUSAFIR Web`, and create it. Make sure the new project is selected before continuing.
3. Open **Google Auth Platform** from the console menu. If prompted, choose **Get started** and configure the application.
4. In **Branding**, set the app name, support email, developer contact email, and (when publishing) app logo and links to the real home page, privacy policy, and terms. Use a domain you control for production links.
5. In **Audience**, select the audience that matches the product. **Internal** is only for eligible Google Workspace organizations. For general users, choose **External**. While the app is in **Testing**, add each Google account that needs to sign in under **Test users**. Only listed test accounts can use a testing app; publishing/verification requirements depend on requested scopes and Google policy.
6. If the console has a **Data Access** step, request only the identity scopes needed for sign-in (`openid`, `email`, and `profile`). Do not request access to Gmail, Drive, or other Google data unless a real feature requires it.
7. Open **Clients** and choose **Create client** (or **Create OAuth client**). Select **Web application**.
8. Give the OAuth client a descriptive name, such as `MUSAFIR local web` or `MUSAFIR production web`.
9. Under **Authorized JavaScript origins**, add the exact browser origins that will show a Google button. For the current local server, use `http://localhost:5173`. Add `http://localhost:3000` only if you actually serve the frontend there. For production, use the actual frontend origin, for example `https://your-domain.com` or the Vercel hostname you use. An origin includes scheme, host, and optional port; it has no path. Do not add a trailing slash.
10. **Authorized redirect URIs** are callback URLs used by redirect-based OAuth flows. MUSAFIR's button uses the GIS popup callback and posts the ID-token credential to the expected backend with `fetch`; this popup flow does not use an OAuth redirect URI. The expected backend route is not implemented here. If a future implementation deliberately changes to redirect UX or the OAuth authorization-code flow, add the exact callback URL implemented by that backend (for example `https://api.your-domain.com/api/auth/google/callback/`). Do not copy that example unless the code really exposes that callback.
11. Save/create the client. Copy the generated **Client ID** to a private setup note for now. Google may also show a **Client secret**; keep it private and only configure it on the server if the chosen server-side authorization-code exchange requires it. Never paste a client secret into HTML, JavaScript, a `VITE_` variable, GitHub, or a browser-visible runtime config.
12. Repeat/configure appropriate entries for development and production. You may use separate OAuth clients for these environments to limit mistakes. Do not use localhost origins for the production client unless there is a specific development reason.

Official references: [Google Auth Platform setup](https://support.google.com/cloud/answer/15544987), [get a web client ID](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid), [Sign in with Google JavaScript API](https://developers.google.com/identity/gsi/web/reference/js-reference), and [Google Identity Services server-side flow](https://developers.google.com/identity/sign-in/web/server-side-flow).

## B. What the credentials are for

| Variable | Purpose | Obtain it from | Required for this repository today? | Required in a future implementation? |
| --- | --- | --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Public identifier for the web OAuth client; used by the GIS button in the browser and checked as the token audience by the backend | Google Cloud → Google Auth Platform → Clients → your Web application client | Optional. Without it, the Google button reports that configuration is missing. | Required to render/use the Google button. It is public, not a secret; still restrict its authorized origins in Google Cloud. |
| `GOOGLE_CLIENT_SECRET` | Confidential OAuth client credential used for a server-side authorization-code exchange | Displayed with the OAuth Web application client in Google Cloud | No. | Only if the implemented flow needs the server to exchange an authorization code. It is not required merely to validate a GIS ID token posted to a backend. Store it server-side only. |
| `DJANGO_SECRET_KEY` | Signs/protects Django sessions and other framework security features | Generate a unique, random value using a trusted local secret generator | No Django application exists here. | Required if/when a Django backend is added. Keep different development and production values. |
| `DB_NAME` | MySQL database/schema name | Your local or hosted MySQL provider | No database connection exists here. | Required if the future backend is configured to use MySQL. |
| `DB_USER` | MySQL account name | Your MySQL provider/administrator | No. | Required for MySQL-backed Django. Use a least-privilege application account. |
| `DB_PASSWORD` | Password for `DB_USER` | Set through your MySQL provider/administrator | No. | Required for MySQL-backed Django. Treat it as a secret. |
| `DB_HOST` | MySQL server hostname | Your MySQL provider | No. | Required for MySQL-backed Django. |
| `DB_PORT` | MySQL TCP port (commonly `3306`) | Your MySQL provider | No. | Required for MySQL-backed Django. |

In `.env.example`, the frontend variables are `VITE_API_BASE_URL`, `VITE_ENABLE_SEED_DATA`, `VITE_API_TIMEOUT_MS`, and `VITE_GOOGLE_CLIENT_ID`. The Google client ID is intentionally public and is shipped to the browser so GIS can render its official button. None of these variables creates a Django server, MySQL database, or Google token-verification endpoint. Do not add secrets to any `VITE_*` variable.

## C. Origins, redirects, and environment URLs

An **authorized JavaScript origin** identifies the website origin allowed to initialize a browser-based Google sign-in integration. The origin is the scheme, hostname, and optional port. It is not an API base URL. For example, `http://localhost:5173` is different from `http://localhost:3000`, and `https://your-domain.com` is different from `https://www.your-domain.com`.

An **authorized redirect URI** is an exact URL to which Google returns a browser after an OAuth redirect flow. It can include a path and must match the implemented callback exactly. Google Identity Services popup/button credential callbacks can instead deliver an ID token to frontend JavaScript, which then posts it to the backend; that flow has no Google redirect URI. A GIS redirect UX or authorization-code flow may require one. The backend callback is not automatically the same as the frontend origin.

Example values only; replace them with the actual running/deployed URLs:

| Environment | Frontend origin (Google JavaScript origin) | Backend API base | Possible callback only if code implements redirect flow |
| --- | --- | --- | --- |
| Development | `http://localhost:5173` | `http://localhost:8000/api` | `http://localhost:8000/api/auth/google/callback/` |
| Production | `https://your-domain.com` | `https://api.your-domain.com/api` | `https://api.your-domain.com/api/auth/google/callback/` |

The callback examples are **not implemented by this repository**. Do not register them unless your future backend actually accepts the callback there. Localhost is allowed for development; production origins and callbacks should use HTTPS. If Vercel hosts the frontend, include the exact production hostname and any preview hostname you intentionally support.

For local testing, run the current frontend with `npm run dev` (or `npm.cmd run dev` in PowerShell if needed), then use its actual origin. The current local server listens on port `5173`. A backend might listen on port `8000`, but that service is not in this repository. The frontend's API URL is configured separately from Google's JavaScript origin.

For production, enter the deployed frontend origin in Google's JavaScript origins and configure the API URL to point at the deployed backend. Configure production Google settings and backend allowlists/CORS together. An origin mismatch is a Google client/origin configuration issue; CORS is a browser-to-backend policy issue and is configured on the backend. One does not fix the other.

## D. Environment files and safe values

The repository root is the folder containing `package.json` and `.env.example`. The `.env.example` file is checked in and contains safe examples. A local `.env` file is optional for this frontend; copy the example to `.env` in that same folder if you want to override local development values. `.gitignore` excludes `.env` and `.env.*`, while allowing `.env.example`.

Current frontend `.env` example (these are the only variables the existing app reads):

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api
VITE_ENABLE_SEED_DATA=true
VITE_API_TIMEOUT_MS=10000
VITE_GOOGLE_CLIENT_ID=
```

Use plain `KEY=value` lines: no commas around a value, no `export`, and no surrounding quotes unless a specific parser requires them. Replace the URL with your actual API base. `true` enables the local demo; `false` makes the app request the configured API. Restart `npm run dev` after changing local environment settings. Run `npm run build` again after changing values used in a production build.

If Django and MySQL are added later, a separate **backend-only** `.env` might contain entries like these. They are examples of variable names and placeholders, not values consumed by MUSAFIR's current code:

```dotenv
DJANGO_SECRET_KEY=REPLACE_WITH_A_RANDOM_SECRET
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
GOOGLE_CLIENT_ID=REPLACE_WITH_WEB_CLIENT_ID
# Needed only for a server-side authorization-code exchange:
GOOGLE_CLIENT_SECRET=REPLACE_WITH_SERVER_SIDE_SECRET
DB_NAME=REPLACE_WITH_DATABASE_NAME
DB_USER=REPLACE_WITH_DATABASE_USER
DB_PASSWORD=REPLACE_WITH_DATABASE_PASSWORD
DB_HOST=localhost
DB_PORT=3306
```

Do not copy those backend variables into a browser-accessible frontend environment. Set production secrets in the backend host's private environment-variable manager, with `DJANGO_DEBUG=False`, the real allowed hosts, database values, and HTTPS origins. For Vercel, set only frontend-safe variables in Vercel project settings. Use different credentials for development and production. Never send credentials to anyone in chat or commit `.env` to GitHub.

There is no `.env` file creation or Django restart command for this static-only project. If a Django backend is added, restart that backend process after changing its environment; use the backend provider's instructions for production secret updates and restarts.

## E. Google Login activation checklist

- [ ] Google Cloud project created/selected.
- [ ] Google Auth Platform configured.
- [ ] OAuth branding and consent information configured.
- [ ] Audience configured and test users added if required.
- [ ] OAuth Web application Client ID generated.
- [ ] Authorized JavaScript origins configured for the actual development/production frontends.
- [ ] Redirect URI added only if the implemented OAuth flow uses a redirect callback.
- [ ] `VITE_GOOGLE_CLIENT_ID` set to the Web client ID in local `.env` and production frontend environment settings.
- [ ] `GOOGLE_CLIENT_SECRET` stored server-side only if the chosen flow requires it.
- [ ] Django backend and its Google-token verification endpoint implemented (not present now).
- [ ] MySQL credentials configured only if a MySQL-backed Django service is implemented.
- [ ] Django database connectivity verified only after that service exists.
- [ ] Google Login tested on localhost after the UI and backend integration exist.
- [ ] Google Login tested on the production domain after deployment.
- [ ] Application JWT authentication/refresh/logout verified only after implemented.

## F. Troubleshooting

| Error or symptom | What to check |
| --- | --- |
| `400: redirect_uri_mismatch` | The flow sent a redirect URI that does not exactly match a URI in the selected Google Web client. Compare scheme, hostname, port, path, and trailing slash. If using a popup ID-token callback flow, remove unused redirect assumptions instead of inventing a callback. |
| `origin_mismatch` / `403: disallowed_useragent` or origin error | Add the exact frontend origin under the correct OAuth client’s **Authorized JavaScript origins**. Origins have no path and must include the actual port in local development. Confirm the page is using that client ID. |
| `403: access_denied` | The user may have cancelled, be outside the test-user allowlist, or be blocked by audience/consent configuration or policy. Check Audience, Test users, publishing state, scopes, and Google Workspace restrictions. |
| Invalid Google Client ID | Copy the full Client ID for the **Web application** client in the correct project. Do not use a secret, project ID, or client from another environment. A client ID alone cannot enable this repository's missing Google integration. |
| Consent screen / branding not configured | Complete the Google Auth Platform branding and audience steps, set support/developer contacts, and configure scopes and test users before retrying. |
| App is in Testing mode | Only configured test users can use it. Add the intended test account, or follow Google’s publishing/verification requirements before opening access. |
| Test user not added | Add the exact Google account under **Audience → Test users**, save, then retry. |
| Invalid or expired Google ID token | The future backend must verify token signature, expiry, issuer, and audience with Google's supported library and reject invalid tokens. Obtain a fresh credential and confirm the server checks the expected `GOOGLE_CLIENT_ID`. Never treat frontend-supplied email/name as proof of identity. |
| CORS error | Configure the backend to allow the exact frontend origin and required methods/headers. CORS is a backend setting; changing Google redirect URIs does not fix it. The current repository has no backend CORS settings. |
| Django/MySQL connection error | There is no Django database configuration here yet. In a future backend, check server reachability, DB name/user/password/host/port, firewall/IP allowlists, TLS requirements, installed MySQL driver, and database grants. Do not expose connection details in API errors. |
| JWT login/refresh/logout failure | The current frontend only holds a returned access token in memory and sends it as `Authorization: Bearer ...`; refresh rotation, secure refresh-cookie handling, JWT verification endpoints, and token blacklist/logout are not implemented here. Verify the backend's contract and cookie/CORS/CSRF settings after those features exist. |

## Credentials I Need to Configure Manually

For the current frontend-only project, `VITE_GOOGLE_CLIENT_ID` is needed to render the Google button. Completing sign-in also requires a backend at `VITE_API_BASE_URL` that verifies Google's credential; that endpoint is not implemented here. No Django or MySQL credentials are required by this repository today. `VITE_ENABLE_SEED_DATA` controls the local demo (`true`) or backend requests (`false`). The frontend examples are in `.env.example`.

If you later implement the named services, you will need to configure the following yourself. Do not share the values with the frontend or commit them to Git:

| `.env` variable | Where to obtain it | Mandatory? |
| --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Google Cloud Console → Google Auth Platform → Clients → Web application | Required for the browser Google button; public value, currently used by the frontend. Backend verification still needs implementation. |
| `GOOGLE_CLIENT_SECRET` | The same Google OAuth Web client | Conditional: only if the selected server-side authorization-code exchange requires it. Not required just to verify a GIS ID token. Unused today. |
| `DJANGO_SECRET_KEY` | Generate securely for the future Django backend; use a separate value per environment | Required only if/when Django is added. |
| `DB_NAME` | MySQL database provider/administrator | Required only if/when the backend uses MySQL. |
| `DB_USER` | MySQL database provider/administrator | Required only if/when the backend uses MySQL. |
| `DB_PASSWORD` | Set at the MySQL provider/administrator | Required only if/when the backend uses MySQL. Keep secret. |
| `DB_HOST` | MySQL database provider | Required only if/when the backend uses MySQL. |
| `DB_PORT` | MySQL provider (often `3306`) | Required only if/when the backend uses MySQL. |

The companion `AUTHENTICATION_SETUP.md` points to this guide and summarizes the implemented account flow. There is still no Django/backend Google verifier. Keep both guides aligned with `.env.example` and update them when the server-side token verification endpoint is implemented.
