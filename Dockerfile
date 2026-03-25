# --- Build frontend (Vite) ---
FROM node:18-alpine AS frontend_builder
WORKDIR /app/frontend

# Install deps first for better layer caching
COPY frontend/package.json ./
RUN npm install

# Copy source and build
COPY frontend/ ./
RUN npm run build


# --- Build runtime image (backend serves API + static frontend) ---
FROM node:18-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production

# Install backend deps
COPY backend/package.json ./backend/package.json
WORKDIR /app/backend
RUN npm install --omit=dev

# Copy backend source
COPY backend/ ./

# Copy built frontend into backend/public
COPY --from=frontend_builder /app/frontend/dist ./public

# Fly routes HTTP traffic to the port your app listens on.
EXPOSE 8080

# Start API (which will also serve ./public if present)
CMD ["node", "server.js"]
