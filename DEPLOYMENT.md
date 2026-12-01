# Wireless TCP Lab deployment

## Local development
From the repository root:
```sh
pip install -r requirements-api.txt httpx
uvicorn api.main:app --reload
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

## Verification
Run `python -m pytest -q` and `npm run build` inside frontend for the latter command. CI also runs both checks. Browser/WebGL testing is separate. Before public deployment, configure resource limits, rate limiting and HTTPS at the hosting layer. No public hosting is configured by this repository.
