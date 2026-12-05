// db.js
const { createPool } = require('mysql2/promise');
const config = require('./config'); // 导入运行配置或公开示例配置

// 创建MySQL连接池
const pool = createPool({
    host: process.env.DB_HOST || config.mysql.host,
    port: Number(process.env.DB_PORT || config.mysql.port),
    user: process.env.DB_USER || config.mysql.user,
    password: process.env.DB_PASSWORD || config.mysql.password,
    database: process.env.DB_NAME || config.mysql.database,
});

module.exports = pool;
