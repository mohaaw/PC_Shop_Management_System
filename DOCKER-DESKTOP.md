# Docker Desktop Setup Guide

**Last Updated:** March 7, 2026  
**Compatible with:** Docker Desktop v4.x+, Docker Compose Plugin v2.x+

---

## 🚀 Quick Start

### Start Services
```bash
docker compose up -d
```

### Stop Services
```bash
docker compose down
```

### View Logs
```bash
docker compose logs -f
```

### Restart Services
```bash
docker compose restart
```

### Check Status
```bash
docker compose ps
```

---

## 📦 Available Services

| Service | URL | Credentials | Purpose |
|---------|-----|-------------|---------|
| **PostgreSQL** | `localhost:5432` | `pcshop / pcshop_password` | Primary database |
| **Redis** | `localhost:6379` | No password | Caching & sessions |
| **Meilisearch** | `localhost:7700` | Key: `dev-master-key-change-in-production` | Product search |
| **MinIO** | `localhost:9000` | `minioadmin / minioadmin` | File storage (S3-compatible) |
| **MinIO Console** | `localhost:9001` | `minioadmin / minioadmin` | MinIO web UI |
| **Adminer** | `localhost:8080` | See PostgreSQL | Database GUI |

---

## 🔧 Common Commands

### Using npm Scripts
```bash
npm run docker:up        # Start all services
npm run docker:down      # Stop all services
npm run docker:logs      # View logs (follow mode)
npm run docker:ps        # Check service status
npm run docker:restart   # Restart all services
```

### Direct Docker Commands
```bash
# Start specific service
docker compose up -d postgres

# Stop specific service
docker compose stop redis

# View logs for specific service
docker compose logs -f postgres

# Rebuild and start (after docker-compose.yml changes)
docker compose up -d --build

# Remove all containers and volumes (WARNING: deletes data!)
docker compose down -v
```

---

## 🛠️ Troubleshooting

### Issue: `docker-compose: command not found`

**Solution:** Use the new syntax without hyphen:
```bash
# ❌ Old (standalone):
docker-compose up -d

# ✅ New (Docker Desktop plugin):
docker compose up -d
```

### Issue: Conflicts between `docker-compose` and `docker compose`

If you have both installed, they may conflict:

**Solution 1: Uninstall standalone docker-compose**
```bash
# If installed via pip
pip uninstall docker-compose

# If installed via apt
sudo apt remove docker-compose

# If installed via brew (macOS)
brew uninstall docker-compose
```

**Solution 2: Create alias (temporary)**
```bash
# Add to your shell config (~/.bashrc or ~/.zshrc)
alias docker-compose='docker compose'
```

### Issue: Port already in use

**Error:** `Bind for 0.0.0.0:5432 failed: port is already allocated`

**Solution:**
```bash
# Find what's using the port
lsof -i :5432

# Stop the conflicting service
# Or change the port in docker-compose.yml:
# ports:
#   - "5433:5432"  # Use 5433 externally, 5432 internally
```

### Issue: Containers won't start

**Solution:**
```bash
# Check Docker Desktop is running
docker info

# Remove stale containers
docker compose down --remove-orphans

# Rebuild from scratch
docker compose down -v
docker compose up -d --build
```

### Issue: Database connection fails

**Solution:**
```bash
# Check if PostgreSQL is healthy
docker compose ps postgres

# View PostgreSQL logs
docker compose logs postgres

# Wait for health check to pass (takes ~10-30s on first start)
docker compose exec postgres pg_isready -U pcshop
```

---

## 📊 Resource Usage

### View Container Resources
```bash
docker stats
```

### Set Resource Limits (in docker-compose.yml)
```yaml
services:
  postgres:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.25'
          memory: 256M
```

---

## 🔐 Security Notes

### For Production Deployment

1. **Change all default passwords** in `.env.docker`
2. **Use secrets management** instead of environment variables for sensitive data
3. **Enable TLS/SSL** for all services
4. **Restrict network access** using Docker networks
5. **Update Meilisearch master key** to a secure random value

### Generate Secure Keys
```bash
# Generate random JWT secret
openssl rand -base64 32

# Generate random Meilisearch key
openssl rand -hex 16
```

---

## 📁 Data Persistence

All data is stored in Docker volumes:

| Volume | Purpose | Location |
|--------|---------|----------|
| `postgres_data` | PostgreSQL database | Docker managed |
| `redis_data` | Redis data | Docker managed |
| `meili_data` | Meilisearch indexes | Docker managed |
| `minio_data` | MinIO objects | Docker managed |

### Backup Data
```bash
# Backup PostgreSQL
docker compose exec postgres pg_dump -U pcshop pcshop > backup.sql

# Restore PostgreSQL
docker compose exec -T postgres psql -U pcshop pcshop < backup.sql
```

### Reset All Data (Development Only!)
```bash
docker compose down -v
docker compose up -d
```

---

## 🔄 Updating Services

### Update All Images
```bash
docker compose pull
docker compose up -d --build
```

### Update Specific Service
```bash
docker compose pull postgres
docker compose up -d postgres
```

---

## 📝 Environment Configuration

Copy `.env.docker` to `.env` for Docker deployment:
```bash
cp .env.docker .env
```

Then update the values as needed for your environment.

---

## 🆘 Additional Resources

- [Docker Desktop Documentation](https://docs.docker.com/desktop/)
- [Docker Compose CLI Reference](https://docs.docker.com/compose/reference/)
- [Docker Compose File Reference](https://docs.docker.com/compose/compose-file/)

---

**Need help?** Check the main [INSTRUCTIONS.md](./INSTRUCTIONS.md) for complete setup guide.
