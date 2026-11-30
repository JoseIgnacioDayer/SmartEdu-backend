import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('FATAL: La variable de entorno JWT_SECRET es obligatoria en producción.');
}

if (isProduction && !process.env.FRONTEND_URL) {
  throw new Error('FATAL: La variable de entorno FRONTEND_URL es obligatoria en producción.');
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  isProduction,
  PORT: Number(process.env.PORT) || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'smartedu_super_secret_key_2026',
  JWT_EXPIRES_IN: isProduction ? '24h' : '7d',
  FRONTEND_URL: process.env.FRONTEND_URL || '*',
  PYTHON_AI_URL: process.env.PYTHON_AI_URL || 'http://localhost:8000',
};