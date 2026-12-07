# Wireless TCP Lab deployment

## Local development
From the repository root:
```sh
pip install -r requirements-api.txt httpx
uvicorn backend.main:app --reload
```
In another terminal:
```sh
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Docker
```sh
docker build -t wireless-tcp-lab .
docker run --rm -p 8000:8000 wireless-tcp-lab
```
Open http://localhost:8000. API documentation: /docs.

## Vercel

Vercel deploys the `frontend-3d-redesign` branch from the repository root using `Dockerfile.vercel`. The container compiles the Vite frontend, serves it through FastAPI, and keeps `/api/health` and `/api/simulate` on the same origin. The Python source lives under `backend/` so Vercel routes those public `/api/*` paths to the container instead of auto-generating conflicting Python functions. No environment variables are required.

The runtime port is supplied by Vercel through `PORT`; local container runs fall back to port 8000.

## Verification
Run `python -m pytest -q` and `npm run build` inside frontend for the latter command. CI also runs both checks. Browser/WebGL testing is separate. Before public deployment, configure resource limits, rate limiting and HTTPS at the hosting layer. No public hosting is configured by this repository.
