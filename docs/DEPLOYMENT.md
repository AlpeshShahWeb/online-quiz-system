# Production Deployment Guide

## Server Requirements

- Ubuntu 22.04 LTS (recommended)
- Node.js 20 LTS
- PostgreSQL 16
- Nginx (reverse proxy)
- SSL certificate (Let's Encrypt)

## Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

## Step 2: Database Setup

```bash
sudo -u postgres psql
CREATE USER olq_user WITH PASSWORD 'strong_password_here';
CREATE DATABASE online_quiz_db OWNER olq_user;
GRANT ALL PRIVILEGES ON DATABASE online_quiz_db TO olq_user;
\q
```

## Step 3: Application Deployment

```bash
# Clone repository
git clone <your-repo-url> /var/www/online-quiz-system
cd /var/www/online-quiz-system

# Install dependencies
npm ci --only=production

# Configure environment
cp .env.example .env
nano .env  # Set production values

# Run migrations
npm run db:migrate
npm run db:seed

# Start with PM2
pm2 start src/app.js --name olq
pm2 save
pm2 startup
```

## Step 4: Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads {
        alias /var/www/online-quiz-system/uploads;
    }
}
```

## Step 5: SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Step 6: Security Checklist

- [ ] Change all default passwords in `.env`
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS only
- [ ] Configure firewall (UFW): allow 22, 80, 443
- [ ] Set up automated PostgreSQL backups
- [ ] Configure log rotation
- [ ] Enable rate limiting (already in app)
- [ ] Review Helmet CSP settings

## Backup Strategy

```bash
# Daily backup cron
0 2 * * * pg_dump -U olq_user online_quiz_db > /backups/olq_$(date +\%Y\%m\%d).sql
```

## Monitoring

```bash
pm2 monit
pm2 logs olq
```

## Docker Production

```bash
docker-compose -f docker-compose.yml up -d
```

For production, use external PostgreSQL and set secrets via environment variables or a secrets manager.
