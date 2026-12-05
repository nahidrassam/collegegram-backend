
# Stage 1: Build
FROM public.ecr.aws/docker/library/node:26-bookworm-slim AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN rm -f /etc/apt/sources.list.d/* \
    && rm -f /etc/apt/sources.list \
    && echo "deb http://ftp.halifax.rwth-aachen.de/debian bookworm main" > /etc/apt/sources.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && npm ci

# Copy project files
COPY . .

# Prisma config needs DATABASE_URL during build
ENV DATABASE_URL="mysql://root:buildpassword@localhost:3306/college"

# Generate Prisma Client and compile TypeScript
RUN npm run build

# # Remove development dependencies
# RUN npm prune --omit=dev


# Stage 2: Migration
FROM builder AS migration

USER root

RUN apt-get update && apt-get install -y openssl \
    && rm -rf /var/lib/apt/lists/*
    

# Stage 3: Production Dependencies
FROM builder AS production-deps

RUN npm prune --omit=dev

# Stage 4: Production
FROM public.ecr.aws/docker/library/node:26-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder --chown=node:node /app/package*.json ./
COPY --from=production-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist

# Persistent upload directory
RUN mkdir -p /app/uploads/profiles /app/uploads/posts \
    && chown -R node:node /app/uploads
USER node

EXPOSE 3000

CMD ["npm", "start"]
