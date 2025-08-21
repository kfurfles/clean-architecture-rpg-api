# =============================================================================
# 🐳 Multi-stage Dockerfile following Docker best practices
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Dependencies (cached layer for faster rebuilds)
# -----------------------------------------------------------------------------
FROM node:20.11.1-alpine AS dependencies

# Set working directory
WORKDIR /app

# Add metadata labels
LABEL maintainer="API RPG Team"
LABEL version="1.0.0"
LABEL description="Character Management API"

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy package files first (better cache utilization)
COPY package.json yarn.lock ./

# Install dependencies with optimizations
RUN yarn install --frozen-lockfile --production=false \
    && yarn cache clean

# -----------------------------------------------------------------------------
# Stage 2: Build (compile TypeScript)
# -----------------------------------------------------------------------------
FROM dependencies AS builder

# Copy source code
COPY . .

# Build the application
RUN yarn build \
    && yarn install --production --frozen-lockfile \
    && yarn cache clean

# -----------------------------------------------------------------------------
# Stage 3: Production (minimal runtime image)
# -----------------------------------------------------------------------------
FROM node:20.11.1-alpine AS production

# Install dumb-init for proper signal handling and wget for health checks
RUN apk add --no-cache dumb-init wget

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs \
    && adduser -S nestjs -u 1001

# Set working directory
WORKDIR /app

# Create logs and data directories with proper permissions
RUN mkdir -p logs data \
    && chown nestjs:nodejs /app logs data

# Copy built application from builder stage
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./

# Switch to non-root user
USER nestjs

# Expose port (documentation)
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Use dumb-init for proper signal handling and run as non-root
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
