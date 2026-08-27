const mysql = require("mysql2/promise");

const sslEnabled = process.env.DB_SSL === "true";
const ssl = sslEnabled
  ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
  : undefined;

const url = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
const pool = mysql.createPool({
  host: url ? url.hostname : process.env.DB_HOST,
  port: url ? Number(url.port || 3306) : Number(process.env.DB_PORT),
  user: url ? decodeURIComponent(url.username) : process.env.DB_USER,
  password: url ? decodeURIComponent(url.password) : process.env.DB_PASSWORD,
  database: url ? url.pathname.slice(1) : process.env.DB_NAME,
  ssl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
