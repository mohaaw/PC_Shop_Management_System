# 🐳 Docker Desktop Quick Start Guide

**For PC Shop Management System**

---

## ⚡ Quick Commands

### Start All Services
```bash
# Option 1: Using npm
npm run docker:up

# Option 2: Direct command
docker compose up -d
```

### Check Service Status
```bash
# Option 1: Using npm
npm run docker:ps

# Option 2: Direct command
docker compose ps
```

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f postgres
docker compose logs -f redis
```

### Stop All Services
```bash
# Option 1: Using npm
npm run docker:down

# Option 2: Direct command
docker compose down
```

### Restart Services
```bash
# All services
docker compose restart

# Specific service
docker compose restart postgres
```

---

## 🔗 Service Access

| Service | Container Name | Host Port | Internal Port | Access URL |
|---------|---------------|-----------|---------------|------------|
| **PostgreSQL** | pcshop-postgres | 5432 | 5432 | localhost:5432 |
| **Redis** | pcshop-redis | 6379 | 6379 | localhost:6379 |
| **Meilisearch** | pcshop-meilisearch | 7700 | 7700 | http://localhost:7700 |
| **MinIO** | pcshop-minio | 9000, 9001 | 9000, 9001 | http://localhost:9000, http://localhost:9001 |
| **Adminer** | pcshop-adminer | 8080 | 8080 | http://localhost:8080 |

---

## 🔐 Default Credentials

### PostgreSQL (via Adminer)
- **Host:** pcshop-postgres
- **Username:** pcshop
- **Password:** pcshop_password
- **Database:** pcshop

### MinIO (S3 Storage)
- **Access Key:** minioadmin
- **Secret Key:** minioadmin
- **Console:** http://localhost:9001

### Meilisearch
- **Master Key:** dev-master-key-change-in-production (from .env)

---

## 🛠️ Common Issues & Solutions

### Issue 1: Port Already in Use
```bash
# Check what's using the port
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :8080  # Adminer

# Kill the process
kill -9 <PID>

# Or change port in docker-compose.yml
```

### Issue 2: Docker Desktop Not Running
```bash
# Open Docker Desktop application
# Wait for whale icon to stop animating (ready)
# Then run:
docker compose up -d
```

### Issue 3: Services Won't Start
```bash
# Remove old containers
docker compose down -v

# Remove unused volumes (careful!)
docker volume prune

# Start fresh
docker compose up -d
```

### Issue 4: Database Connection Fails
```bash
# Check if PostgreSQL is healthy
docker compose ps

# View PostgreSQL logs
docker compose logs postgres

# Restart PostgreSQL
docker compose restart postgres
```

### Issue 5: "docker-compose: command not found"
**Solution:** You're using Docker Desktop with the new plugin syntax.
- ✅ Use: `docker compose` (without hyphen)
- ❌ Don't use: `docker-compose` (with hyphen)

---

## 📊 Resource Usage

### Typical Resource Consumption
| Service | CPU | RAM | Disk |
|---------|-----|-----|------|
| PostgreSQL | ~5% | ~500MB | ~200MB |
| Redis | ~1% | ~50MB | ~10MB |
| Meilisearch | ~2% | ~200MB | ~100MB |
| MinIO | ~3% | ~300MB | ~500MB |
| Adminer | ~1% | ~100MB | ~50MB |
| **Total** | ~12% | ~1.1GB | ~1GB |

### Reduce Resource Usage
```yaml
# In docker-compose.yml, add resource limits:
services:
  postgres:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
```

---

## 🔄 Development Workflow

### 1. Start Development Environment
```bash
# Start all services
docker compose up -d

# Wait for services to be healthy (30 seconds)
sleep 30

# Check status
docker compose ps
```

### 2. Initialize Database
```bash
cd packages/database
npx prisma migrate dev
npx prisma db seed
```

### 3. Start Application
```bash
# Terminal 1: API
cd apps/api && npm run dev

# Terminal 2: Web
cd apps/web && npm run dev
```

### 4. Stop When Done
```bash
# Stop all Docker services
docker compose down

# Or keep data and just stop
docker compose stop
```

---

## 🗄️ Database Management

### Backup Database
```bash
# Create backup directory
mkdir -p backups

# Backup PostgreSQL
docker compose exec -T postgres pg_dump -U pcshop pcshop > backups/backup-$(date +%Y%m%d).sql
```

### Restore Database
```bash
# Restore from backup
cat backups/backup-20260303.sql | docker compose exec -T postgres psql -U pcshop pcshop
```

### Reset Database
```bash
# Stop services
docker compose down -v

# Start fresh
docker compose up -d

# Wait for services
sleep 30

# Run migrations
cd packages/database
npx prisma migrate reset
npx prisma db seed
```

---

## 🔍 Monitoring

### View Real-time Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f postgres

# Last 100 lines
docker compose logs --tail=100 postgres
```

### Service Health
```bash
# Check all services
docker compose ps

# Detailed stats
docker stats
```

### Access Database GUI
1. Open http://localhost:8080
2. Login with PostgreSQL credentials
3. Browse tables, run queries

---

## 📝 Environment Variables

Copy `.env.docker` to `.env` and customize:

```bash
# Database
POSTGRES_DB=pcshop
POSTGRES_USER=pcshop
POSTGRES_PASSWORD=pcshop_password

# Redis
REDIS_PASSWORD=

# Meilisearch
MEILI_MASTER_KEY=your-master-key

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
```

---

## 🎯 Next Steps

After Docker services are running:

1. ✅ Verify all services are healthy: `docker compose ps`
2. ✅ Run database migrations: `npm run db:migrate`
3. ✅ Seed sample data: `npm run db:seed`
4. ✅ Start API: `cd apps/api && npm run dev`
5. ✅ Start Web: `cd apps/web && npm run dev`
6. ✅ Open browser: http://localhost:3000

---

**🎉 You're all set! Happy coding!**

For more details, see:
- [INSTRUCTIONS.md](./INSTRUCTIONS.md) - Complete setup guide
- [docker-compose.yml](./docker-compose.yml) - Service configuration
