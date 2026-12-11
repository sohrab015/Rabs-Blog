# Fieldnotes frontend

Fieldnotes is the React + Vite frontend for the Django REST Framework blog API. The app uses React Router for navigation, Axios for API calls, and Tailwind CSS v4 through its Vite plugin.

## API URL configuration

The frontend reads its API root from `VITE_API_BASE_URL`.

- **Local development:** copy `.env.example` to `.env.local`. Its `/api` value uses the Vite development proxy, which forwards API requests to `http://127.0.0.1:8000`.
- **Vercel production:** set `VITE_API_BASE_URL` to the public Django API root, including `/api` (for example, `https://api.example.com/api`). Do not set this to the frontend domain unless the API is served from that same origin.

Vite embeds `VITE_*` values into the client bundle at build time. These values are public; never put passwords, tokens, or server secrets in them.

## Run locally

1. Start the Django backend from `django-basic` with its required `DJANGO_SECRET_KEY` environment variable set.
2. Ensure the backend database has the required Django, `authtoken`, and `core` migrations applied. The frontend does not run backend migrations.
3. In PowerShell:

   ```powershell
   Set-Location .\blog-frontEnd
   Copy-Item .env.example .env.local
   npm.cmd ci
   npm.cmd run dev
   ```

The Vite proxy in `vite.config.js` forwards `/api/*` to `http://127.0.0.1:8000`; the browser therefore makes same-origin development requests.

## Deploy to Vercel

1. Import the repository into Vercel.
2. Set the Vercel **Root Directory** to `blog-frontEnd`.
3. Use the following project settings (Vercel normally detects the build settings automatically):
   - Framework preset: **Vite**
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add this environment variable for **Production** (and Preview too, if previews should use an API):

   | Name | Value |
   | --- | --- |
   | `VITE_API_BASE_URL` | `https://<your-django-api-domain>/api` |

   Replace the example with the HTTPS URL of the Django API. Redeploy after changing the variable because Vite reads it during the build.
5. Deploy the frontend. `vercel.json` rewrites client-side routes to `index.html`, allowing a direct visit or refresh on paths such as `/dashboard` and `/post/123`.
6. Configure and deploy the Django backend separately. Confirm its URL is reachable over HTTPS from the browser, that its API routes are available under `/api/`, and that it has been migrated before using the frontend.

## Backend CORS requirement

The API must allow the exact browser origin of the deployed frontend. The current Django configuration allows local Vite origins only. Update the backend’s `CORS_ALLOWED_ORIGINS` with the stable Vercel production domain and any custom domain, for example:

```python
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://your-project.vercel.app',
    'https://www.example.com',
]
```

Add a Preview origin only if that deployment needs API access. Use exact origins (scheme + host, no path) rather than allowing every `vercel.app` origin. The browser sends the token in the `Authorization` header; the backend’s CORS middleware must allow that header and `OPTIONS` preflight requests. This frontend setup does not change or deploy the backend.

## API and content notes

- The public journal reads `GET /api/posts/` and post pages use `GET /api/posts/<id>/`.
- Registration, login, logout, and current-user verification use `/api/auth/register/`, `/api/auth/login/`, `/api/auth/logout/`, and `/api/auth/me/`.
- Authenticated changes send `Authorization: Token <token>`.
- Post creation, editing, and deletion use the existing `/api/posts/` endpoints. The backend remains responsible for author/staff permissions.
- The backend has no category or stored cover-image fields. Cards use illustrative remote images for presentation only; they are not uploaded or saved as post data.
