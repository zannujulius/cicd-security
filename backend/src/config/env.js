const isProd = process.env.NODE_ENV === 'production';

const config = {
  env: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL || 'postgres://localhost:5432/shopdb',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  cookieName: 'token',
  // Set COOKIE_SECURE=true when serving over HTTPS
  cookieSecure: process.env.COOKIE_SECURE === 'true',
};

// Called by the API server at startup (not on import, so jobs that only need
// the database, like migrations, don't require API secrets).
export function assertProductionConfig() {
  if (isProd && config.jwtSecret === 'dev-only-secret-change-me') {
    throw new Error('JWT_SECRET must be set in production');
  }
}

export default config;
