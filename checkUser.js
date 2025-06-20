// middleware/checkUser.js
const pool = require('./db'); // 导入共享的连接池

const checkUser = async (req, res, next) => {
    try {
        const userId = req.auth.id; // 假设用户ID存储在req.auth中

        // 查询用户是否存在
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: '用户不存在或已注销' });
        }

        // 假设用户表中有一个字段表示用户是否已注销
        const user = rows[0];
        if (user.is_deleted) { // 假设is_deleted字段表示用户是否已注销
            return res.status(403).json({ message: '用户已注销' });
        }

        // 如果用户存在且未注销，继续执行下一个中间件
        next();
    } catch (error) {
        console.error('数据库查询错误:', error);
        return res.status(500).json({ message: '服务器内部错误' });
    }
};

module.exports = checkUser;
