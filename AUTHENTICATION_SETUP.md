# Authentication setup

For the current account flow, Google credential requirements, and the distinction between frontend demo login and a future backend integration, see [AUTH.md](AUTH.md).

The login dialog includes the official Google Identity Services button when `VITE_GOOGLE_CLIENT_ID` is set. In seed mode, the UI does not send its ID token. With seed mode disabled, it posts the token to `POST /api/auth/google` and expects an application access token in the response. That verification endpoint, Django/DRF backend, and MySQL configuration are not present in this repository. The existing email/password backend routes are `POST /api/auth/login` and `POST /api/auth/register`, configured through `VITE_API_BASE_URL`.

`VITE_GOOGLE_CLIENT_ID` is a public browser setting and can be used by the GIS button. Never put `GOOGLE_CLIENT_SECRET`, Django secrets, or MySQL credentials in frontend configuration. See `AUTH.md` for Google Cloud setup and the backend requirements. Update both guides when server-side Google token verification is implemented.
