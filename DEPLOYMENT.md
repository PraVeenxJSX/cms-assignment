# CMS Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js v18+
- Docker & Docker Compose
- Git

### Quick Start

```bash
# 1. Clone and navigate
git clone <repository-url>
cd cms-assignment

# 2. Copy environment files
cp .env.example .env

# 3. Start with Docker
docker-compose up --build

# 4. Seed admin user (new terminal)
docker exec cms-backend npm run seed

# 5. Access the applications
# Admin: http://localhost:3001
# Public: http://localhost:3000
# API: http://localhost:5000/api/v1/health
```

## Production Deployment

### Pre-Deployment Checklist

- [ ] Update JWT_SECRET with random 32+ char string
- [ ] Change default admin password
- [ ] Set NODE_ENV=production
- [ ] Review CORS settings
- [ ] Set up SSL/HTTPS
- [ ] Configure backups for MongoDB
- [ ] Set up monitoring and logging
- [ ] Plan scaling strategy
- [ ] Review security headers

### Environment Variables

Create `.env` with:

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/cms

# JWT
JWT_SECRET=<generate-secure-random-string>
JWT_EXPIRES_IN=24h

# CORS
ADMIN_FRONTEND_URL=https://admin.yourdomain.com
PUBLIC_FRONTEND_URL=https://www.yourdomain.com

# Optional: Email, Analytics, etc.
```

### Deployment Options

#### Option 1: Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml cms

# Check status
docker stack ps cms

# Scale services
docker service scale cms_backend=3
```

#### Option 2: Kubernetes

Create `k8s/` directory with manifests:

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cms-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: cms-backend
  template:
    metadata:
      labels:
        app: cms-backend
    spec:
      containers:
      - name: cms-backend
        image: cms-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: cms-secrets
              key: mongodb-uri
```

Deploy:
```bash
kubectl apply -f k8s/
```

#### Option 3: Heroku/AWS App Runner

```bash
# Heroku
heroku create cms-app
heroku config:set JWT_SECRET=<secret>
git push heroku main

# AWS App Runner
aws apprunner create-service --source-configuration ...
```

#### Option 4: Traditional VPS (DigitalOcean, Linode, etc.)

```bash
# 1. SSH into server
ssh root@your-ip

# 2. Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# 3. Clone repository
git clone <repo> /opt/cms
cd /opt/cms

# 4. Set environment variables
sudo nano .env  # Edit with production values

# 5. Start services
docker-compose up -d

# 6. Setup SSL with Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d admin.yourdomain.com
sudo certbot certonly --standalone -d yourdomain.com
```

### SSL/HTTPS Configuration

#### Nginx Configuration with SSL

```nginx
# /etc/nginx/sites-available/cms

upstream backend {
    server cms-backend:5000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    location / {
        proxy_pass http://cms-public:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 443 ssl http2;
    server_name admin.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/admin.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://cms-admin:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Database Backup Strategy

#### MongoDB Backup

```bash
# Backup
mongodump --uri "mongodb://user:pass@host:27017/cms" --out /backups/

# Restore
mongorestore --uri "mongodb://user:pass@host:27017" /backups/

# Scheduled backup (cron)
0 2 * * * /usr/local/bin/mongodb-backup.sh
```

#### Backup Script

```bash
#!/bin/bash
# /usr/local/bin/mongodb-backup.sh

BACKUP_DIR="/backups/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)

mongodump --uri "mongodb://user:pass@host:27017/cms" \
          --out "$BACKUP_DIR/$DATE"

# Keep only last 30 days
find "$BACKUP_DIR" -type d -mtime +30 -exec rm -rf {} \;
```

### Monitoring & Logging

#### Structured Logging

```bash
# Install logging packages
npm install winston morgan

# Configure in backend
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

#### Health Check Endpoint

```javascript
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date()
  });
});
```

Monitor with:
```bash
watch -n 5 "curl http://localhost:5000/api/v1/health"
```

### Performance Optimization

#### Enable Gzip Compression

```javascript
// backend/src/server.js
const compression = require('compression');
app.use(compression());
```

#### Database Indexes

```javascript
// Ensure indexes exist
PageSchema.index({ slug: 1 });
PageSchema.index({ isPublished: 1, createdAt: -1 });
```

#### Caching Strategy

```javascript
// Cache public pages
const cache = require('express-cache-middleware');
app.get('/api/v1/content/pages/:slug',
  cache('5 minutes'),  // Cache for 5 minutes
  getPage
);
```

### Scaling Architecture

```
                    ┌─────────────────┐
                    │  DNS/CDN        │
                    └────────┬────────┘
                             │
                    ┌─────────▼────────┐
                    │ Load Balancer   │
                    │ (Nginx/HAProxy) │
                    └────┬────────┬───┘
         ┌──────────────┘        └──────────────┐
         │                                      │
    ┌────▼─────┐                          ┌────▼─────┐
    │ Backend 1 │                          │ Backend 2 │
    │ Backend 3 │                          │ Backend 4 │
    └────┬─────┘                          └────┬─────┘
         │                                      │
         └──────────────┬───────────────────────┘
                        │
              ┌─────────▼──────────┐
              │ MongoDB Replica Set │
              │ (Primary + 2)       │
              └────────────────────┘
```

### CI/CD Pipeline

#### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Docker images
        run: docker-compose build
      
      - name: Push to registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker-compose push
      
      - name: Deploy to production
        run: |
          ssh deploy@prod-server "cd /opt/cms && docker-compose pull && docker-compose up -d"
```

### Rollback Strategy

```bash
# Keep previous version tags
docker tag cms-backend:latest cms-backend:v1.0.0
docker push cms-backend:v1.0.0

# Rollback if needed
docker-compose down
sed -i 's/cms-backend:latest/cms-backend:v1.0.0/g' docker-compose.yml
docker-compose up -d
```

### Security Hardening

#### Network Security

```bash
# Firewall rules
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

#### Application Security

```javascript
// Add security headers
const helmet = require('helmet');
app.use(helmet());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS
const cors = require('cors');
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true
}));
```

### Troubleshooting Production Issues

#### High CPU Usage

```bash
# Check process usage
docker stats

# Find bottleneck
docker logs cms-backend | grep error

# Check MongoDB
mongo --host mongodb --eval "db.currentOp()"
```

#### Database Connection Issues

```bash
# Check MongoDB connectivity
docker exec cms-backend npm test-db-connection

# Verify network
docker network ls
docker network inspect cms-network
```

#### Memory Leaks

```bash
# Enable heap dumps
node --expose-gc src/server.js

# Monitor memory
watch -n 1 "ps aux | grep node"
```

## Recovery Procedures

### Database Recovery

```bash
# Restore from backup
mongorestore --uri "mongodb://user:pass@host/cms" --archive=/backup/cms.archive

# Verify
mongo --uri "mongodb://user:pass@host/cms" --eval "db.pages.count()"
```

### Admin User Recovery

```bash
# Create new admin if locked out
docker exec cms-backend npm run seed

# Or reset password via MongoDB
db.admins.updateOne(
  { email: 'admin@example.com' },
  { $set: { password: '<new-hashed-password>' } }
)
```

### Service Recovery

```bash
# Restart services
docker-compose restart

# Full restart if needed
docker-compose down
docker-compose up -d

# Check health
curl http://localhost:5000/api/v1/health
```
