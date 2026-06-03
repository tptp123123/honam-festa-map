// server/db/connection.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'honam_festa',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // JSON 컬럼 자동 파싱
  typeCast: function (field, next) {
    if (field.type === 'JSON') {
      return JSON.parse(field.string("utf8"));
    }
    return next();
  }
});

module.exports = pool;
