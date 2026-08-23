# ---- Stage 1: Build ----
FROM node:20-alpine AS build

WORKDIR /app

# Cache package files
COPY package*.json ./

RUN npm ci

# Copy source and build static assets
COPY . .
RUN npm run build

# ---- Stage 2: Run ----
FROM nginx:stable-alpine

# Copy Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build assets
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
