# Deploy the Django backend to Render

## Render service settings

Create a managed PostgreSQL database and a Python web service. Set the service **Root Directory** to `django-basic` (the directory containing `manage.py` and `requirements.txt`).

The `.python-version` file pins the Render build/runtime to the project's inspected Python 3.13.9 environment.

- **Build Command:** `bash build.sh`
- **Start Command:** `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`

`build.sh` installs the pinned requirements, runs `collectstatic`, and applies Django migrations. It refuses to run outside Render and unless `DATABASE_URL` starts with `postgres://` or `postgresql://`, so it cannot silently run deployment migrations against a local database. Render runs the build for deployment; do not invoke this script against a local database.

## Environment variables

Configure these on the Render web service:

| Variable | Value |
| --- | --- |
| `DJANGO_SECRET_KEY` | A newly generated secret value. Store it in Render's environment settings; never commit it. |
| `DATABASE_URL` | The Render PostgreSQL **internal** connection URL for the database, available from the database dashboard. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated exact frontend origins, e.g. `https://your-site.vercel.app,https://www.example.com`. |
| `ALLOWED_HOSTS` | Optional comma-separated custom backend hostnames. Render's `RENDER_EXTERNAL_HOSTNAME` is added automatically. |
| `CSRF_TRUSTED_ORIGINS` | Optional comma-separated HTTPS origins for custom Django/admin domains. Render's own service origin is added automatically. |
| `DEBUG` | Set to `False`. The settings also force `DEBUG=False` whenever Render's `RENDER=true` is present. |

Render supplies `RENDER_EXTERNAL_HOSTNAME`, `RENDER`, and `PORT` for the web service. No frontend files are modified by this setup. The Django API remains at `/api/`, and token authentication remains enabled.

## Database safety and existing SQLite posts

Render's PostgreSQL database is a separate database. The deployment migration creates the schema there; it does not copy, upload, or modify `db.sqlite3`. Existing SQLite posts remain in the local file. Do not set production `DATABASE_URL` to a SQLite URL.

If the local posts are needed in production, plan a separate, reviewed data transfer: back up the SQLite file, export only the `Post` records and their existing fields, import them into PostgreSQL after schema migrations, then verify row counts and content. The current `Post` migration leaves `author` as `NULL` and sets `is_published=True` for legacy rows; map authors only if corresponding users are deliberately transferred. Do not copy the SQLite file over PostgreSQL or run an automatic cross-database import as part of deployment.

## GitHub repository prerequisite

The current workspace's top-level repository records `django-basic` as a Git gitlink, but there is no `.gitmodules` file. A normal clone of the parent repository therefore cannot resolve and populate the backend folder. The referenced upstream commit exists, but it does not include local API/deployment edits made in this workspace. Before creating a Render service, publish the backend source and these changes in a repository tree Render can clone (or correctly configure and publish a submodule, including its changes). This guide does not rewrite Git history or change the repository index.
