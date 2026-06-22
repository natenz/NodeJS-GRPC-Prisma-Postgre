FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY services/auth-service/package*.json ./

# Install dependencies
RUN npm ci

# Copy prisma schema
COPY services/auth-service/prisma ./prisma/

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY services/auth-service/server.js ./
COPY shared ./shared/

# ===== Production stage =====
FROM node:20-alpine

WORKDIR /app

# Copy from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/server.js ./
COPY --from=builder /app/shared ./shared

EXPOSE 50051

CMD ["node", "server.js"]
