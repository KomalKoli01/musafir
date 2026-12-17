# Authentication setup

For the current account flow, Google credential requirements, and the distinction between frontend demo login and a future backend integration, see [AUTH.md](AUTH.md).

This repository currently has no Google Identity Services integration, Django/DRF backend, or MySQL database configuration. `VITE_ENABLE_SEED_DATA=true` uses the browser-only demo account flow. With seed mode disabled, the frontend expects backend `POST /api/auth/login` and `POST /api/auth/register` routes configured through `VITE_API_BASE_URL`.

Do not configure `GOOGLE_CLIENT_SECRET`, Django, or MySQL values in the frontend. They are not read by this application. Update this guide and `AUTH.md` when those backend services and a Google sign-in flow are implemented.
