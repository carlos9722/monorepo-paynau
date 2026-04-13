import mysql from 'mysql2/promise'
import { env } from '../config/env.js'

export const pool = mysql.createPool({
  host: env.mysql.host,
  port: env.mysql.port,
  user: env.mysql.user,
  password: env.mysql.password,
  database: env.mysql.database,
  waitForConnections: env.mysql.waitForConnections,
  connectionLimit: env.mysql.connectionLimit,
  queueLimit: env.mysql.queueLimit
})

pool.on('connection', (conn) => {
  conn.query('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci', () => {})
})
