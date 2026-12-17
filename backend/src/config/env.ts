import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Variavel de ambiente obrigatoria ausente: ${name}`);
  }
  return value;
}

/** Recusa segredo ausente, curto ou copiado do exemplo. */
function strongSecret(name: string): string {
  const value = required(name);
  if (value.length < 32 || value.startsWith('troque')) {
    throw new Error(`${name} fraco: use 32+ caracteres aleatorios`);
  }
  return value;
}

const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:3000,http://localhost:8443')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: required(
    'DATABASE_URL',
    'postgresql://naturau:naturau@localhost:5432/naturau_pet?schema=public'
  ),
  jwtSecret: strongSecret('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  corsOrigins,
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 10),
  isDev: process.env.NODE_ENV === 'development'
};
