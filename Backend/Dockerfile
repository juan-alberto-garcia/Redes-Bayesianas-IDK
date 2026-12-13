FROM node:22-bookworm-slim AS frontend
WORKDIR /frontend
COPY Frontend/package.json Frontend/package-lock.json ./
RUN npm ci
COPY Frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /servidor
COPY Backend/requirements-runtime.txt ./
RUN pip install --no-cache-dir -r requirements-runtime.txt
COPY Backend/aplicacion ./aplicacion
COPY --from=frontend /frontend/dist ./frontend
ENV IDK_FRONTEND_DIST=/servidor/frontend
EXPOSE 8000
CMD ["uvicorn", "aplicacion.main:aplicacion", "--host", "0.0.0.0", "--port", "8000"]
