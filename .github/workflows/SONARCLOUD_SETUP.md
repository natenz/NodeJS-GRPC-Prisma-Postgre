# SonarCloud Setup Guide

Panduan lengkap setup SonarCloud untuk repo `NodeJS-GRPC-Prisma-Postgre`.

## 📋 Step-by-Step Setup

### Step 1: Daftar SonarCloud

1. Buka **https://sonarcloud.io**
2. Klik **Log in** → pilih **GitHub**
3. Authorize SonarCloud untuk akses repo lo

### Step 2: Import Organization

1. Setelah login, klik **+ (Create new organization)** di kanan atas
2. Pilih **Import an organization from GitHub**
3. Pilih organization/user `natenz` (atau username GitHub lo)
4. Pilih **Free plan** (untuk public repo)
5. Klik **Create Organization**

**Catat `Organization Key` lo** (biasanya sama kayak username GitHub, contoh: `natenz`)

### Step 3: Import Project

1. Di dashboard SonarCloud, klik **+ (Analyze new project)**
2. Pilih repo `NodeJS-GRPC-Prisma-Postgre`
3. Klik **Set Up**

**Catat `Project Key` lo** (biasanya: `natenz_NodeJS-GRPC-Prisma-Postgre`)

### Step 4: Setup Analysis Method

1. SonarCloud bakal tanya "How do you want to analyze your repository?"
2. Pilih **With GitHub Actions**
3. Lo bakal dikasih 2 info:
   - `SONAR_TOKEN` (klik "Generate a token")
   - Contoh workflow YAML (kita udah bikin, skip aja)
4. **COPY TOKEN nya!** (ini cuma muncul 1x)

### Step 5: Tambahin Token ke GitHub Secrets

1. Buka repo GitHub: **https://github.com/natenz/NodeJS-GRPC-Prisma-Postgre**
2. **Settings** → **Secrets and variables** → **Actions**
3. Klik **New repository secret**
4. Isi:
   - Name: `SONAR_TOKEN`
   - Value: `<paste token dari step 4>`
5. Klik **Add secret**

### Step 6: Disable Automatic Analysis (PENTING!)

Karena kita mau pake GitHub Actions (bukan auto-analysis dari SonarCloud):

1. Di SonarCloud, buka project lo
2. **Administration** → **Analysis Method**
3. **Turn OFF** "Automatic Analysis"
4. Save

### Step 7: Update Config File

Buka `sonar-project.properties` di root repo, pastikan `sonar.organization` sama dengan Organization Key lo:

```properties
sonar.projectKey=natenz_NodeJS-GRPC-Prisma-Postgre
sonar.organization=natenz
```

### Step 8: Push Code & Cek Hasilnya

```bash
git add .
git commit -m "Add SonarCloud integration"
git push origin main
```

Buka **Actions** tab di GitHub, tunggu workflow `SonarCloud Analysis` selesai.

Lalu buka **https://sonarcloud.io/projects** → klik project lo → liat hasil scan!

---

## 🎯 Yang Lo Bakal Liat di SonarCloud

### Dashboard Metrics:
- **Bugs** 🐛 - Bug yang perlu di-fix
- **Vulnerabilities** 🔒 - Security issue
- **Code Smells** 👃 - Code yang bau (bisa jalan tapi jelek)
- **Coverage** 📊 - % code yang di-cover unit test
- **Duplications** 📋 - Code duplikat
- **Quality Gate** ✅/❌ - PASS atau FAIL

### Quality Gate Default:
- Bugs baru: 0
- Vulnerabilities baru: 0
- Code coverage: >= 80%
- Duplications baru: < 3%

Kalo salah satu FAIL, badge project lo bakal merah.

---

## 🏷️ Tambahin Badge di README

Setelah scan pertama sukses, tambahin badge di README utama:

```markdown
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=natenz_NodeJS-GRPC-Prisma-Postgre&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=natenz_NodeJS-GRPC-Prisma-Postgre)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=natenz_NodeJS-GRPC-Prisma-Postgre&metric=bugs)](https://sonarcloud.io/summary/new_code?id=natenz_NodeJS-GRPC-Prisma-Postgre)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=natenz_NodeJS-GRPC-Prisma-Postgre&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=natenz_NodeJS-GRPC-Prisma-Postgre)
```

---

## 🚨 Troubleshooting

### Error: "Project not found"
- Cek `sonar.projectKey` di `sonar-project.properties` sama dengan project key di SonarCloud
- Format: `<org>_<repo-name>` contoh: `natenz_NodeJS-GRPC-Prisma-Postgre`

### Error: "Not authorized"
- Cek `SONAR_TOKEN` di GitHub Secrets bener/enggak
- Coba generate token baru di SonarCloud

### Error: "Automatic Analysis is enabled"
- Balik ke Step 6, matiin Automatic Analysis

### Coverage 0%
- Belum ada unit test, atau workflow belum run test coverage
- Uncomment bagian "Run tests with coverage" di `sonarcloud.yml`
- Perlu install `jest` + bikin test file dulu

---

## 📊 Contoh Hasil Scan

Setelah scan, lo bakal liat:

```
Quality Gate: PASSED ✅

Reliability:      A (0 bugs)
Security:         A (0 vulnerabilities)
Maintainability:  B (12 code smells)
Coverage:         0.0% (no tests yet)
Duplications:     2.5%
Lines of Code:    847
```

Contoh code smell yang biasa ke-detect:
- `console.log` yang lupa dihapus
- Unused variables
- Function terlalu panjang (>50 lines)
- Cognitive complexity tinggi (kondisi ribet)
- Magic numbers (angka hardcode tanpa constant)
