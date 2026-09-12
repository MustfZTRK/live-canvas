# Deployment Guide

Live-Canvas'ı production ortamına deploy etmek için rehber.

## 📋 Gereksinimler

- Node.js 18+ 
- npm veya yarn
- Domain (opsiyonel)
- SSL sertifikası (production için önerilen)

## 🚀 Deployment Seçenekleri

### 1. Geleneksel Sunucu (VPS/Dedicated)

#### Backend Deployment

```bash
# 1. Sunucuya bağlan
ssh user@your-server.com

# 2. Repository'yi clone et
git clone https://github.com/your-username/live-canvas.git
cd live-canvas/backend

# 3. Bağımlılıkları yükle
npm install

# 4. Environment variables ayarla
cp .env.example .env
nano .env

# 5. Build et
npm run build

# 6. PM2 ile başlat
npm install -g pm2
pm2 start dist/index.js --name live-canvas-api
pm2 save
pm2 startup
```

#### Frontend Deployment

```bash
cd ../frontend

# 1. Environment variables ayarla
cp .env.example .env
nano .env

# 2. Build et
npm install
npm run build

# 3. Nginx ile serve et
sudo cp -r dist/* /var/www/live-canvas/
```

#### Nginx Configuration

```nginx
# /etc/nginx/sites-available/live-canvas

# Frontend
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/live-canvas;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}

# Backend API
server {
    listen 80;
    server_name api.your-domain.com;
    
    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    # WebSocket support
    location /ws {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 86400;
    }
}
```

```bash
# Nginx'i aktifleştir
sudo ln -s /etc/nginx/sites-available/live-canvas /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### SSL Sertifikası (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d api.your-domain.com
```

---

### 2. Docker Deployment

#### Dockerfile - Backend

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 4000

CMD ["node", "dist/index.js"]
```

#### Dockerfile - Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "4000:4000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - PORT=4000
    volumes:
      - ./data:/app/data
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
```

```bash
# Deploy
docker-compose up -d

# Logs
docker-compose logs -f

# Stop
docker-compose down
```

---

### 3. Cloud Platforms

#### Vercel (Frontend)

```bash
# 1. Vercel CLI yükle
npm i -g vercel

# 2. Frontend dizinine git
cd frontend

# 3. Deploy et
vercel --prod
```

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

#### Railway (Backend)

1. Railway.app'e git
2. "New Project" > "Deploy from GitHub"
3. Repository'yi seç
4. Environment variables ekle
5. Deploy

#### Heroku (Backend)

```bash
# 1. Heroku CLI yükle
npm install -g heroku

# 2. Login
heroku login

# 3. App oluştur
heroku create live-canvas-api

# 4. Environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set NODE_ENV=production

# 5. Deploy
git push heroku main
```

**Procfile:**
```
web: npm start
```

#### Netlify (Frontend)

```bash
# 1. Netlify CLI yükle
npm install -g netlify-cli

# 2. Login
netlify login

# 3. Deploy
cd frontend
netlify deploy --prod
```

**netlify.toml:**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 🔒 Production Checklist

### Güvenlik

- [ ] JWT_SECRET güçlü ve benzersiz
- [ ] HTTPS aktif
- [ ] CORS doğru yapılandırılmış
- [ ] Rate limiting aktif
- [ ] Environment variables güvenli
- [ ] Şifreler hash'lenmiş
- [ ] SQL injection koruması (N/A - JSON storage)
- [ ] XSS koruması

### Performans

- [ ] Gzip compression aktif
- [ ] Static asset caching
- [ ] CDN kullanımı (opsiyonel)
- [ ] Database indexing (N/A - JSON storage)
- [ ] Image optimization
- [ ] Minification aktif
- [ ] Lazy loading

### Monitoring

- [ ] Error logging (Sentry, LogRocket)
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] Analytics (Google Analytics, Plausible)
- [ ] Server monitoring (PM2, New Relic)

### Backup

- [ ] Otomatik data.json backup
- [ ] Database backup stratejisi
- [ ] Disaster recovery planı

---

## 📊 Environment Variables

### Backend (.env)

```bash
# Required
NODE_ENV=production
PORT=4000
JWT_SECRET=your-super-secret-key-min-32-characters

# Optional
CORS_ORIGIN=https://your-domain.com
RATE_LIMIT_MAX=200
RATE_LIMIT_WINDOW_MS=60000
DATA_FILE=data.json
```

### Frontend (.env)

```bash
VITE_API_BASE_URL=https://api.your-domain.com
VITE_WS_URL=wss://api.your-domain.com/ws
VITE_APP_NAME=Live-Canvas
VITE_APP_VERSION=3.0.0
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

**.github/workflows/deploy.yml:**

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd backend
          npm ci
      
      - name: Build
        run: |
          cd backend
          npm run build
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/live-canvas/backend
            git pull
            npm install
            npm run build
            pm2 restart live-canvas-api

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install and Build
        run: |
          cd frontend
          npm ci
          npm run build
      
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod --dir=frontend/dist
        env:
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

---

## 🐛 Troubleshooting

### WebSocket Bağlantı Sorunları

```nginx
# Nginx WebSocket timeout ayarları
proxy_read_timeout 86400;
proxy_send_timeout 86400;
proxy_connect_timeout 86400;
```

### CORS Hataları

```typescript
// backend/src/index.ts
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
```

### Memory Leaks

```bash
# PM2 ile memory limit
pm2 start dist/index.js --name live-canvas-api --max-memory-restart 500M
```

### High CPU Usage

```bash
# PM2 cluster mode
pm2 start dist/index.js --name live-canvas-api -i max
```

---

## 📈 Scaling

### Horizontal Scaling

1. **Load Balancer** ekleyin (Nginx, HAProxy)
2. **Redis** ile session storage
3. **WebSocket** için sticky sessions
4. **Database** migration (PostgreSQL, MongoDB)

### Vertical Scaling

1. Server resources artırın
2. Node.js cluster mode kullanın
3. Caching stratejisi ekleyin

---

## 🎯 Post-Deployment

1. **Smoke Tests** çalıştırın
2. **Monitoring** kontrol edin
3. **Backup** doğrulayın
4. **Performance** test edin
5. **Security scan** yapın

---

## 📞 Support

Deployment sorunları için:
- GitHub Issues
- Documentation
- Community Discord (varsa)

---

**Başarılı deployment'lar! 🚀**
