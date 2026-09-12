module.exports = {
  apps: [
    {
      name: 'live-canvas-backend',
      script: 'dist/index.js',
      cwd: 'C:/Users/musta/Masaüstü/Docker/Live-Canvas/backend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 4005,
        JWT_SECRET: 'your-super-secret-jwt-key-change-in-production',
        FRONTEND_URL: 'http://canvas.mustafabuilds.com'
      },
      error_file: 'C:/nginx/logs/live-canvas-backend-error.log',
      out_file: 'C:/nginx/logs/live-canvas-backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};