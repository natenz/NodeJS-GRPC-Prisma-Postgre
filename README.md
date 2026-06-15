# Node.js gRPC Backend - Clean Architecture

Backend gRPC dengan Node.js, PostgreSQL, dan Prisma ORM menggunakan clean architecture.

## Tech Stack

- **Node.js** - Runtime
- **gRPC** - RPC Framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **Joi** - Validation

## Struktur Project

```
nodejs-grpc/
├── prisma/
│   └── schema.prisma          # Database schema
├── proto/
│   └── product.proto          # gRPC service definition
├── src/
│   ├── config/
│   │   └── database.js        # Prisma client
│   ├── validations/
│   │   └── product.validation.js
│   ├── controllers/
│   │   └── product.controller.js
│   ├── services/
│   │   └── product.service.js
│   └── server.js
└── package.json
```

## Flow Request

```
gRPC Request → Controller (Validation) → Service (Logic) → Prisma → PostgreSQL
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` dengan PostgreSQL credentials:

```
DATABASE_URL="postgresql://username:password@localhost:5432/grpc_db?schema=public"
```

### 3. Create Database

```bash
# Buat database di PostgreSQL
createdb grpc_db

# Atau via psql
psql -U postgres -c "CREATE DATABASE grpc_db"
```

### 4. Run Migration

```bash
npm run db:migrate
```

### 5. Start Server

```bash
npm start

# Atau dengan nodemon (auto-reload)
npm run dev
```

Server akan berjalan di `localhost:50051`

## Testing dengan grpcurl

Install grpcurl: https://github.com/fullstorydev/grpcurl

### Create Product

```bash
grpcurl -plaintext -d '{"name": "Laptop", "price": 15000000, "stock": 10}' \
  localhost:50051 product.ProductService/CreateProduct
```

### Get Product

```bash
grpcurl -plaintext -d '{"id": 1}' \
  localhost:50051 product.ProductService/GetProduct
```

### Get All Products

```bash
grpcurl -plaintext \
  localhost:50051 product.ProductService/GetAllProducts
```

### Update Product

```bash
grpcurl -plaintext -d '{"id": 1, "name": "Laptop Gaming", "price": 20000000, "stock": 5}' \
  localhost:50051 product.ProductService/UpdateProduct
```

### Delete Product

```bash
grpcurl -plaintext -d '{"id": 1}' \
  localhost:50051 product.ProductService/DeleteProduct
```

### List Services

```bash
grpcurl -plaintext localhost:50051 list
grpcurl -plaintext localhost:50051 describe product.ProductService
```

## Testing dengan Postman

1. Buka Postman
2. New → gRPC Request
3. Enter URL: `localhost:50051`
4. Import proto file: `proto/product.proto`
5. Select method dan kirim request

## Testing dengan BloomRPC

1. Download BloomRPC: https://github.com/bloomrpc/bloomrpc
2. Import `proto/product.proto`
3. Set address: `localhost:50051`
4. Kirim request

## Scripts

```bash
npm start        # Start server
npm run dev      # Start dengan nodemon
npm run db:migrate   # Run Prisma migration
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio (GUI)
```
