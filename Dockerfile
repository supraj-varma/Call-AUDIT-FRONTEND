# ============================================
# Frontend Dockerfile - React + Vite (Nginx)
# ============================================

# ---------- Stage 1: Build ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first for better layer caching
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build the frontend (output goes to dist/)
RUN npm run build -- --outDir dist

# ---------- Stage 2: Serve with Nginx ----------
FROM nginx:alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Add custom nginx config with reverse proxy to backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose the frontend port
EXPOSE 5205
CMD ["nginx", "-g", "daemon off;"]
