# GitHub Actions CI/CD

## Workflows

### 1. `ci.yml` - Continuous Integration
**Trigger:** Push ke `main`/`develop`, atau Pull Request ke `main`

**Yang dilakuin:**
- Install dependencies
- Generate Prisma client
- Run database migrations
- Validate server bisa start
- Validate proto files

### 2. `docker-build.yml` - Build Docker Image
**Trigger:** Push ke `main`, atau release tag (`v1.0.0`)

**Yang dilakuin:**
- Build Docker image untuk auth-service & product-service
- Push ke GitHub Container Registry (ghcr.io)
- Auto-tag berdasarkan branch/tag/commit

### 3. `deploy.yml` - Deploy ke VPS
**Trigger:** Push ke `main` (manual via workflow_dispatch)

**Yang dilakuin:**
- SSH ke VPS
- Pull code terbaru
- Install deps, migrate DB
- Restart service pakai PM2

---

## Setup Secrets (Untuk Deploy)

Di GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**

| Secret Name | Description | Contoh |
|-------------|-------------|--------|
| `VPS_HOST` | IP/domain VPS lo | `123.45.67.89` |
| `VPS_USERNAME` | User SSH | `root` atau `ubuntu` |
| `VPS_SSH_KEY` | Private key SSH (full file) | `-----BEGIN OPENSSH PRIVATE KEY-----...` |
| `VPS_PORT` | SSH port (default 22) | `22` |

### Cara Generate SSH Key (kalau belum ada)
```bash
ssh-keygen -t ed25519 -C "github-actions"
# Copy public key ke VPS: ~/.ssh/authorized_keys
# Private key di-paste ke GitHub Secrets (VPS_SSH_KEY)
```

---

## Status Badge

Tambahin di README.md utama:

```markdown
![CI](https://github.com/natenz/NodeJS-GRPC-Prisma-Postgre/actions/workflows/ci.yml/badge.svg)
![Docker](https://github.com/natenz/NodeJS-GRPC-Prisma-Postgre/actions/workflows/docker-build.yml/badge.svg)
```

---

## Cara Test Workflow

### Trigger manual:
1. Buka repo di GitHub
2. **Actions** tab
3. Pilih workflow
4. Klik **Run workflow** → pilih branch → **Run**

### Trigger via push:
```bash
git add .
git commit -m "test ci"
git push origin main
```

Liat hasilnya di tab **Actions**.

---

## Docker Image Setelah Build

Image bakal ada di:
```
ghcr.io/natenz/auth-service:main
ghcr.io/natenz/auth-service:latest
ghcr.io/natenz/product-service:main
```

### Pull image:
```bash
docker pull ghcr.io/natenz/auth-service:main
docker pull ghcr.io/natenz/product-service:main
```
