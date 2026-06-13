# Deployment Guide - Parent Advisor Agent

## 🚀 Production Deployment

### Prerequisites for Production

- [ ] Docker & Docker Compose installed
- [ ] Server with minimum 8GB RAM (for Ollama)
- [ ] SSD storage (recommended 100GB+)
- [ ] Ubuntu 20.04 LTS or later (recommended)
- [ ] Domain name & SSL certificate
- [ ] PostgreSQL backups configured
- [ ] Monitoring tools installed (optional)

---

## 📋 Deployment Checklist

### 1. Server Setup

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add current user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

### 2. Clone & Configure Project

```bash
# Clone repository
git clone <your-repo-url> /opt/tutoring-advisor
cd /opt/tutoring-advisor

# Create environment files
cp backend/application.properties.example backend/src/main/resources/application.properties
cp frontend/.env.example frontend/.env

# Edit configuration files
nano backend/src/main/resources/application.properties
nano frontend/.env
```

### 3. Database Setup

```bash
# Start only PostgreSQL container
docker-compose -f docker/docker-compose.yml up -d postgres

# Wait for DB to be ready (check logs)
docker logs tutoring_advisor_db -f

# Create database and tables
docker exec tutoring_advisor_db psql -U postgres -c "CREATE DATABASE tutoring_advisor;"
docker exec tutoring_advisor_db psql -U postgres tutoring_advisor -f /docker-entrypoint-initdb.d/schema.sql

# Backup database
docker exec tutoring_advisor_db pg_dump -U postgres tutoring_advisor > backup_initial.sql
```

### 4. Build & Deploy Services

```bash
# Build all services
docker-compose -f docker/docker-compose.yml build --no-cache

# Start all services
docker-compose -f docker/docker-compose.yml up -d

# Wait for services to start
sleep 30

# Check service status
docker-compose -f docker/docker-compose.yml ps

# Pull Ollama models
docker exec tutoring_advisor_ollama ollama pull qwen3

# Verify all services are healthy
docker-compose -f docker/docker-compose.yml ps

# Check logs for errors
docker-compose -f docker/docker-compose.yml logs -f
```

### 5. Nginx Reverse Proxy Setup

```bash
# Install Nginx
sudo apt-get install nginx -y

# Create Nginx config
sudo nano /etc/nginx/sites-available/tutoring-advisor

# Add this content:
```

```nginx
upstream backend {
    server localhost:8080;
}

upstream frontend {
    server localhost:3000;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS server
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        proxy_request_buffering off;
    }

    # WebSocket support (future)
    location /api/ws/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Enable Nginx config
sudo ln -s /etc/nginx/sites-available/tutoring-advisor /etc/nginx/sites-enabled/

# Test Nginx config
sudo nginx -t

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Setup SSL with Let's Encrypt (Certbot)
sudo apt-get install certbot python3-certbot-nginx -y
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
```

### 6. Monitoring & Maintenance

```bash
# Setup log rotation
sudo nano /etc/logrotate.d/docker-compose

# Add:
/opt/tutoring-advisor/docker/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 root root
    sharedscripts
}

# Database backup script
sudo nano /opt/tutoring-advisor/backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/tutoring-advisor"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
docker exec tutoring_advisor_db pg_dump -U postgres tutoring_advisor | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Keep only last 7 days of backups
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/db_$DATE.sql.gz"
```

```bash
# Make executable
chmod +x /opt/tutoring-advisor/backup.sh

# Schedule daily backup (crontab)
crontab -e

# Add line:
0 2 * * * /opt/tutoring-advisor/backup.sh
```

### 7. Monitoring Setup

```bash
# Install monitoring tools
docker run -d \
  --name prometheus \
  -p 9090:9090 \
  -v /opt/tutoring-advisor/prometheus.yml:/etc/prometheus/prometheus.yml \
  prom/prometheus

# Install Grafana
docker run -d \
  --name grafana \
  -p 3001:3000 \
  -e GF_SECURITY_ADMIN_PASSWORD=admin \
  grafana/grafana
```

### 8. Health Checks

```bash
# Create health check script
sudo nano /opt/tutoring-advisor/health-check.sh
```

```bash
#!/bin/bash

echo "=== System Health Check ==="
echo ""

# Check Docker
echo "1. Docker status:"
docker ps --all
echo ""

# Check services
echo "2. Backend health:"
curl -s http://localhost:8080/api/requests/health | jq .
echo ""

echo "3. Frontend health:"
curl -s http://localhost:3000 | head -20
echo ""

echo "4. Database health:"
docker exec tutoring_advisor_db pg_isready -U postgres
echo ""

echo "5. Ollama health:"
curl -s http://localhost:11434/api/tags | jq .
echo ""

# Check disk space
echo "6. Disk usage:"
df -h
echo ""

# Check memory
echo "7. Memory usage:"
free -h
```

```bash
chmod +x /opt/tutoring-advisor/health-check.sh

# Run health check
./health-check.sh
```

---

## 📊 Performance Tuning

### PostgreSQL Optimization

```sql
-- For production, adjust postgresql.conf
-- shared_buffers = 256MB (25% of RAM)
-- effective_cache_size = 1GB
-- maintenance_work_mem = 64MB
-- checkpoint_completion_target = 0.9
-- wal_buffers = 16MB
-- default_statistics_target = 100
```

### Ollama Optimization

```bash
# Increase context size for better responses
OLLAMA_NUM_PARALLEL=4  # Parallel requests
OLLAMA_NUM_THREAD=8    # CPU threads

# Run Ollama with optimizations
docker run -d \
  -e OLLAMA_NUM_PARALLEL=4 \
  -e OLLAMA_NUM_THREAD=8 \
  -p 11434:11434 \
  --gpus all \
  ollama/ollama
```

### Spring Boot Optimization

```properties
# In application.properties
server.tomcat.threads.max=200
server.tomcat.accept-count=100
spring.jpa.properties.hibernate.jdbc.batch_size=20
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

---

## 🔒 Security Hardening

### 1. Firewall Configuration

```bash
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw deny incoming
sudo ufw allow outgoing
```

### 2. Database Security

```sql
-- Create dedicated database user
CREATE USER tutoring_user WITH PASSWORD 'strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE tutoring_advisor TO tutoring_user;
REVOKE ALL PRIVILEGES ON DATABASE postgres FROM tutoring_user;
```

### 3. Environment Variables

```bash
# Create .env file (not in git)
DATABASE_PASSWORD=secure_password
OLLAMA_API_KEY=optional_key
SPRING_PROFILES_ACTIVE=production
```

### 4. API Security

```
- Enable CORS only for your domain
- Implement rate limiting
- Add API authentication (future)
- Use HTTPS only
- Add request validation
```

---

## 📈 Scaling Strategies

### Horizontal Scaling

```bash
# Run multiple backend instances
docker-compose -f docker/docker-compose.yml up -d --scale backend=3

# Use load balancer (Nginx or HAProxy)
# Update Nginx upstream to include multiple backends
```

### Vertical Scaling

```bash
# Increase resource limits in docker-compose.yml
services:
  backend:
    mem_limit: 4g
    cpus: 4
    
  postgres:
    mem_limit: 2g
    cpus: 2
```

---

## 🚨 Troubleshooting Production Issues

### Out of Memory

```bash
# Check memory usage
docker stats

# Free up space
docker system prune -a

# Increase swap
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Database Connection Issues

```bash
# Increase connection pool
# application.properties
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5

# Check connections
docker exec tutoring_advisor_db psql -U postgres -c "SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;"
```

### Ollama Timeout

```bash
# Increase timeout in application.properties
ai.ollama.timeout=60000

# Check Ollama logs
docker logs tutoring_advisor_ollama -f
```

---

## 📅 Maintenance Schedule

| Task | Frequency | Command |
|------|-----------|---------|
| Database backup | Daily | `backup.sh` |
| Log cleanup | Weekly | `logrotate` |
| Security updates | Monthly | `apt-get upgrade` |
| Health check | Daily | `health-check.sh` |
| Performance review | Weekly | `docker stats` |

---

**Version**: 1.0.0  
**Last Updated**: 2024
