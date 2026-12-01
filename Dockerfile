FROM node:22-alpine AS frontend
WORKDIR /build
COPY frontend/ ./
RUN npm install && npm run build

FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt requirements-api.txt ./
RUN pip install --no-cache-dir -r requirements-api.txt
COPY simulator/ simulator/
COPY api/ api/
COPY --from=frontend /build/dist /app/static
EXPOSE 8000
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000"]
