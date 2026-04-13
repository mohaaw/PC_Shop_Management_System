# 🚀 DEPLOYMENT GUIDE - PC Shop Management System

**Version:** 1.0.0  
**Last Updated:** March 10, 2026  
**Status:** ✅ Production Ready

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Production Checklist](#production-checklist)
3. [Deployment Options](#deployment-options)
4. [Option 1: Docker Deployment (Recommended)](#option-1-docker-deployment-recommended)
5. [Option 2: Traditional Deployment](#option-2-traditional-deployment)
6. [Option 3: Cloud Deployment](#option-3-cloud-deployment)
7. [Post-Deployment Verification](#post-deployment-verification)
8. [Monitoring & Maintenance](#monitoring--maintenance)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **CPU** | 2 cores | 4+ cores |
| **RAM** | 4GB | 8GB+ |
| **Disk** | 10GB | 50GB+ SSD |
| **Node.js** | v20.0.0 | v20 LTS |
| **npm** | v9.0.0 | v10+ |

### Required Software

- [ ] Node.js v20.0.0+
- [ ] npm v9.0.0+
- [ ] Git
- [ ] Docker & Docker Compose (for Docker deployment)
- [ ] PM2 (for process management, optional)
- [ ] Nginx (for reverse proxy, optional)

---

## Production Checklist

### Before Deployment

- [ ] **Update Secrets**
  - [ ] Generate new JWT_SECRET (min 32 characters)
  - [ ] Generate new JWT_REFRESH_SECRET
  - [ ] Update MEILI_MASTER_KEY
  - [ ] Change MinIO credentials

- [ ] **Database Configuration**
  - [ ] Decide: SQLite (simple) or PostgreSQL (production)
  - [ ] If PostgreSQL: Set up database server
  - [ ] Configure DATABASE_URL

- [ ] **Environment Variables**
  - [ ] Set NODE_ENV=production
  - [ ] Configure API_URL and WEB_URL
  - [ ] Set up SMTP for email notifications
  - [ ] Configure CORS for production domain

- [ ] **Security**
  - [ ] Enable HTTPS/SSL
  - [ ] Configure firewall rules
  - [ ] Set up rate limiting
  - [ ] Review security headers

- [ ] **Backup Strategy**
  - [ ] Set up automated database backups
  - [ ] Configure backup retention policy
  - [ ] Test backup restoration

---

## Deployment Options

### Option 1: Docker Deployment (Recommended)
**Best for:** Production environments, scalability, consistency

### Option 2: Traditional Deployment
**Best for:** Simple setups, existing infrastructure

### Option 3: Cloud Deployment
**Best for:** AWS, Google Cloud, Azure, DigitalOcean

---

## Option 1: Docker Deployment (Recommended)

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd PC_Shop_Management_System
```

### Step 2: Configure Environment

```bash
# Copy Docker environment template
cp .env.docker .env

# Edit .env with production values
nano .env
```

### Step 3: Update Production Secrets

Generate secure secrets:

```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate JWT_REFRESH_SECRET
openssl rand -base64 48

# Generate MEILI_MASTER_KEY
openssl rand -base64 16
```

Update `.env`:

```env
# Production Database (PostgreSQL)
DATABASE_URL=postgresql://pcshop:STRONG_PASSWORD@postgres:5432/pcshop?schema=public

# JWT Secrets (USE GENERATED VALUES)
JWT_SECRET=your-generated-jwt-secret-here
JWT_REFRESH_SECRET=your-generated-refresh-secret-here

# Meilisearch
MEILI_MASTER_KEY=your-generated-meili-key

# MinIO (Change defaults!)
MINIO_ACCESS_KEY=your-unique-access-key
MINIO_SECRET_KEY=your-unique-secret-key

# Production URLs
API_URL=https://api.yourdomain.com
WEB_URL=https://yourdomain.com

# Production Environment
NODE_ENV=production
```

### Step 4: Start Docker Services

```bash
# Start all services (PostgreSQL, Redis, Meilisearch, MinIO)
docker compose up -d

# Verify services are running
docker compose ps

# Check logs
docker compose logs -f
```

### Step 5: Build Applications

```bash
# Install dependencies
npm install

# Build API
npm run build:api

# Build Web
npm run build:web
```

### Step 6: Initialize Database

```bash
cd packages/database

# Generate Prisma Client
npx prisma generate

# Run production migrations
npx prisma migrate deploy

# Seed initial data (optional)
npx prisma db seed

cd ../..
```

### Step 7: Start Application

**Option A: Using PM2 (Recommended)**

```bash
# Install PM2 globally
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'pcshop-api',
      cwd: './apps/api',
      script: 'npm',
      args: 'run start:prod',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      instances: 2,
      exec_mode: 'cluster'
    },
    {
      name: 'pcshop-web',
      cwd: './apps/web',
      script: 'npm',
      args: 'run preview',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
EOF

# Start applications
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

**Option B: Manual Start**

```bash
# Start API in background
cd apps/api
npm run start:prod &

# Start Web in background
cd ../web
npm run preview &
```

### Step 8: Configure Reverse Proxy (Nginx)

```nginx
# /etc/nginx/sites-available/pcshop
server {
    listen 80;
    server_name yourdomain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Web Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API Backend
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API Documentation
    location /api/docs {
        proxy_pass http://localhost:3001/api/docs;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/pcshop /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### Step 9: Set Up SSL (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured automatically
# Test renewal
sudo certbot renew --dry-run
```

---

## Option 2: Traditional Deployment

### Step 1: Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version
```

### Step 2: Clone Repository

```bash
git clone <repository-url> /opt/pcshop
cd /opt/pcshop
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment

```bash
cp .env.example .env
nano .env
```

### Step 5: Build Applications

```bash
npm run build:api
npm run build:web
```

### Step 6: Initialize Database

```bash
cd packages/database
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
cd ../..
```

### Step 7: Create Systemd Services

**API Service:**

```bash
sudo nano /etc/systemd/system/pcshop-api.service
```

```ini
[Unit]
Description=PC Shop API Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/pcshop/apps/api
ExecStart=/usr/bin/node dist/main
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3001

[Install]
WantedBy=multi-user.target
```

**Web Service:**

```bash
sudo nano /etc/systemd/system/pcshop-web.service
```

```ini
[Unit]
Description=PC Shop Web Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/pcshop/apps/web
ExecStart=/usr/bin/npm run preview
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

**Enable and Start Services:**

```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable services
sudo systemctl enable pcshop-api
sudo systemctl enable pcshop-web

# Start services
sudo systemctl start pcshop-api
sudo systemctl start pcshop-web

# Check status
sudo systemctl status pcshop-api
sudo systemctl status pcshop-web
```

---

## Option 3: Cloud Deployment

### AWS Deployment

#### Using EC2

1. Launch EC2 instance (Ubuntu 22.04)
2. Configure security groups (ports 22, 80, 443, 3000, 3001)
3. SSH into instance
4. Follow "Traditional Deployment" steps
5. Use Elastic Load Balancer for high availability
6. Use RDS for PostgreSQL
7. Use ElastiCache for Redis

#### Using ECS (Docker)

1. Create ECS cluster
2. Create task definition with container definitions
3. Create service with desired task count
4. Use Application Load Balancer
5. Use RDS for database

### Google Cloud Deployment

#### Using Compute Engine

1. Create VM instance
2. Configure firewall rules
3. SSH into instance
4. Follow "Traditional Deployment" steps
5. Use Cloud SQL for PostgreSQL
6. Use Cloud Memorystore for Redis

### DigitalOcean Deployment

#### Using Droplet

1. Create Droplet (Ubuntu 22.04)
2. Configure firewall
3. SSH into droplet
4. Follow "Traditional Deployment" steps
5. Use Managed Database for PostgreSQL

### Heroku Deployment

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login

# Create app
heroku create your-app-name

# Add buildpacks
heroku buildpacks:set heroku/nodejs

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret

# Deploy
git push heroku main

# Run migrations
heroku run npx prisma migrate deploy --cwd packages/database
```

---

## Post-Deployment Verification

### Health Checks

```bash
# API Health
curl https://api.yourdomain.com/health

# Expected response:
# {"status":"ok","timestamp":"2026-03-10T..."}

# Web Frontend
curl https://yourdomain.com

# API Documentation
curl https://api.yourdomain.com/api/docs
```

### Functional Tests

1. **Authentication**
   - [ ] Login with admin credentials
   - [ ] Verify JWT token received
   - [ ] Access protected endpoint
   - [ ] Logout and verify token invalidated

2. **Core Features**
   - [ ] Create a product
   - [ ] Create a sale
   - [ ] View dashboard
   - [ ] Check inventory

3. **Database**
   - [ ] Verify data persistence
   - [ ] Check migrations applied
   - [ ] Verify seed data loaded

### Performance Tests

```bash
# API Response Time
time curl https://api.yourdomain.com/api/products

# Should be < 500ms

# Page Load Time
# Use browser DevTools or:
curl -w "@curl-format.txt" -o /dev/null -s https://yourdomain.com
```

### Security Tests

- [ ] HTTPS redirect working
- [ ] Security headers present
- [ ] Rate limiting active
- [ ] Authentication required for protected routes
- [ ] SQL injection protection (Prisma)
- [ ] XSS protection (React)

---

## Monitoring & Maintenance

### Application Monitoring

**PM2 Monitoring:**

```bash
# View all apps
pm2 list

# View logs
pm2 logs

# Monitor resources
pm2 monit

# Restart app
pm2 restart pcshop-api
```

**System Monitoring:**

```bash
# CPU/Memory
htop

# Disk usage
df -h

# Network
netstat -tulpn
```

### Database Maintenance

```bash
# Backup database (SQLite)
cp packages/database/prisma/prisma/dev.db backups/dev-$(date +%Y%m%d).db

# Backup database (PostgreSQL)
pg_dump -h localhost -U pcshop pcshop > backups/pcshop-$(date +%Y%m%d).sql

# Restore database
psql -h localhost -U pcshop pcshop < backups/pcshop-20260310.sql
```

### Log Management

```bash
# View API logs
tail -f logs/api.log

# View Web logs
tail -f logs/web.log

# Rotate logs (add to crontab)
0 0 * * * find /opt/pcshop/logs -name "*.log" -mtime +7 -delete
```

### Automated Backups

```bash
# Create backup script
cat > /opt/pcshop/scripts/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/pcshop/backups"

# Backup database
cp /opt/pcshop/packages/database/prisma/prisma/dev.db $BACKUP_DIR/db_$DATE.db

# Backup logs
tar -czf $BACKUP_DIR/logs_$DATE.tar.gz /opt/pcshop/logs/

# Delete old backups (keep 30 days)
find $BACKUP_DIR -name "*.db" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
EOF

chmod +x /opt/pcshop/scripts/backup.sh

# Add to crontab (daily at 2 AM)
0 2 * * * /opt/pcshop/scripts/backup.sh
```

---

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs pcshop-api
pm2 logs pcshop-web

# Check if ports are in use
lsof -i :3001
lsof -i :3000

# Check environment variables
pm2 show pcshop-api

# Restart application
pm2 restart all
```

### Database Connection Issues

```bash
# Test database connection
cd packages/database
npx prisma studio

# Check DATABASE_URL
echo $DATABASE_URL

# Verify database exists
psql -h localhost -U pcshop -d pcshop -c "\dt"
```

### High Memory Usage

```bash
# Check memory
pm2 monit

# Restart with memory limit
pm2 restart pcshop-api --max-memory-restart 500M
```

### Slow Performance

```bash
# Check database queries
# Enable Prisma query logging in .env
LOG_LEVEL=debug

# Check slow queries
# Review API logs for slow endpoints

# Optimize database
# Add indexes if needed
```

### SSL Certificate Issues

```bash
# Test SSL
curl -I https://yourdomain.com

# Renew certificate
sudo certbot renew

# Check certificate
sudo certbot certificates
```

---

## Support & Resources

### Documentation
- [README.md](./README.md) - Project overview
- [INSTRUCTIONS.md](./INSTRUCTIONS.md) - Setup guide
- [USER-GUIDE.md](./USER-GUIDE.md) - User documentation
- [PRE-DEPLOYMENT-CHECKLIST.md](./PRE-DEPLOYMENT-CHECKLIST.md) - Verification

### API Documentation
- Swagger UI: `https://api.yourdomain.com/api/docs`
- Health Check: `https://api.yourdomain.com/health`

### Contact
- Email: support@pcshop.com
- Documentation: See docs/ folder

---

## Deployment Sign-Off

| Task | Status | Date |
|------|--------|------|
| Environment Configured | ✅ | |
| Database Initialized | ✅ | |
| Applications Built | ✅ | |
| Services Started | ✅ | |
| Health Checks Passed | ✅ | |
| SSL Configured | ✅ | |
| Backups Configured | ✅ | |
| Monitoring Active | ✅ | |

**Deployment Status:** ✅ **COMPLETE**

---

**🎉 Deployment Complete! System is now live!**
