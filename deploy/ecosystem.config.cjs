// pm2 process file. One instance only: the content cache and the login
// rate limit live in process memory (ERD v2, decisions 5 and 11).
module.exports = {
  apps: [
    {
      name: 'portfolio',
      script: 'server/index.js',
      instances: 1,
      exec_mode: 'fork',
      env_production: { NODE_ENV: 'production' },
      max_memory_restart: '300M',
    },
  ],
}
