// middleware/deleteUser.js
const pool = require('./db'); // 导入共享的数据库连接池

// 添加列的函数
const addDeletedColumn = async () => {
    await pool.query("ALTER TABLE users ADD COLUMN is_deleted TINYINT(1) DEFAULT 0");
};

const deleteUser = async (req, res, next) => {
    let idToDelete = ''
    // 查询admin权限
    const userId = req.auth.id; // 假设用户ID存储在req.user中
    const [[isAdmin]] = await pool.query("SELECT admin FROM users WHERE id = ?", [userId]);
    // 管理员可以删除任何用户，普通用户只能删除自己
    if (!isAdmin.admin) { // 如果不是管理员
        idToDelete = userId; // 普通用户只能删除自己
    } else if (isAdmin.admin) { // 如果是管理员
        const {name} = req.body; // 从请求体中获取要删除的用户名
        if (!name) {
            return res.status(400).json({ message: '缺少用户名参数' });
        }
        const [[user]] = await pool.query("SELECT id FROM users WHERE name = ?", [name]);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        } else if (user.is_deleted) {
            return res.status(403).json({ message: '用户已注销' });
        } else if (user.id === userId) {
            return res.status(403).json({ message: '管理员不能删除自己' });
        } else {
            idToDelete = user.id; // 管理员可以删除指定用户
        }
    }

    try {
        // 尝试将用户标记为已删除
        await pool.query("UPDATE users SET is_deleted = 1 WHERE id = ?", [idToDelete]);
        res.json({ message: '用户已成功删除' });
    } catch (error) {
        // 如果捕获到列不存在的错误，调用添加列的函数
        if (error.code === 'ER_BAD_FIELD_ERROR') {
            await addDeletedColumn();
            // 重新尝试将用户标记为已删除
            await pool.query("UPDATE users SET is_deleted = 1 WHERE id = ?", [idToDelete]);
            return res.json({ message: '用户已成功删除' });
        }

        console.error('数据库操作错误:', error);
        return res.status(500).json({ message: '服务器内部错误' });
    }
};

module.exports = deleteUser;
