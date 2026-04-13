import dotenv from 'dotenv'

dotenv.config()

const required = (key, fallback = undefined) => {
  const v = process.env[key] ?? fallback
  if (v === undefined || v === '') {
    throw new Error(`Falta variable de entorno obligatoria: ${key}`)
  }
  return v
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: required('MYSQL_USER', 'root'),
    password: process.env.MYSQL_PASSWORD ?? '',
    database: required('MYSQL_DATABASE', 'alumnos_db'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  },
  jwt: {
    secret: required('JWT_SECRET', 'dev_only_change_me_use_long_secret_32chars_min'),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  },
  mockAuth: {
    user: process.env.MOCK_AUTH_USER || 'demo',
    pass: process.env.MOCK_AUTH_PASS || 'demo123'
  }
}
