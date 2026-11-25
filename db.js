// db.js
const { createPool } = require('mysql2/promise');
const config = require('./config.json'); // 导入配置文件

// 创建MySQL连接池
const pool = createPool({
    host: process.env.DB_HOST || config.mysql.host,
    port: Number(process.env.DB_PORT || config.mysql.port),
    user: process.env.DB_USER || config.mysql.user,
    password: process.env.DB_PASSWORD || config.mysql.password,
    database: process.env.DB_NAME || config.mysql.database,
});

module.exports = pool;
