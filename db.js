// db.js
const { createPool } = require('mysql2/promise');
const config = require('./config.json'); // 导入配置文件

// 创建MySQL连接池
const pool = createPool({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
    database: config.mysql.database,
});

module.exports = pool;
