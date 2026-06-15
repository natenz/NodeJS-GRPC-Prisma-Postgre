# Base image
FROM node:20-alpine

# Working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy prisma schema
COPY prisma ./prisma/

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY proto ./proto/
COPY src ./src/

# Expose gRPC port
EXPOSE 50051

# Start server
CMD ["node", "src/server.js"]
