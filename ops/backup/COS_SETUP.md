# COS 加密备份：填写与运行

需要 Node.js 22+、restic（支持 restore --verify）及四仓运维脚本。配置文件不上传 Git；restic 在本机加密后通过 HTTPS 上传，不需要另外对备份包加密。

## 只需填写的配置

将 storage.env.example 复制为 /etc/compass-kids-backup/storage.env：填写 REGION、BUCKET-APPID、SecretId、SecretKey。仓库前缀应专用于 restic，不混放业务对象。

将 restic-password.example 复制为 /etc/compass-kids-backup/restic-password：替换整行为至少 24 字符的独立随机密码。密码须在服务器之外保留一份；下载恢复时仍需要它。

将 sources.env.example 复制为 /etc/compass-kids-backup/sources.env：填写四仓路径及明确需要备份的私有文件路径。可选输入不存在时删除整行，不能保留示例路径。数据库目录默认沿用现有 /var/backups/compass-kids/mysql，不假定 latest.sql.zst 存在。

目录权限 0700，文件权限 0600；属主为执行备份的专用用户。该用户还需最小范围读取来源文件、写入备份/缓存目录的权限，不要放宽整个 /etc 或客户目录。Windows 恢复主机须单独限制目录 ACL，POSIX mode 不能代替 Windows ACL。

COS 桶必须私有。使用独立备份身份，仅授权仓库前缀；restic 正常运行需要列举、读取、写入和删除锁对象的权限。未提供 forget/prune 命令；不能简单禁止全部删除导致锁无法释放。不要对仓库对象配置按年龄删除的生命周期，去重数据可能长期被多个快照引用。

## 命令

以下在 Server 仓库根目录运行；--env-file 不执行 shell 代码。命令不会打印凭据，但不要开启 shell 跟踪或共享原始 restic 输出，路径和文件名也可能属于隐私。

```bash
# 仅首次、由你明确执行：创建加密仓库，绝不自动 init
node --env-file=/etc/compass-kids-backup/storage.env ops/backup/cos.js init

# 生成本地完整运行（路径按部署修改）
node --env-file=/etc/compass-kids-backup/sources.env ops/backup/backup-all.js --output /var/lib/compass-kids-backup/runs

# 显式选择刚完成的时间戳目录，上传前重新验证四仓
node --env-file=/etc/compass-kids-backup/storage.env --env-file=/etc/compass-kids-backup/sources.env ops/backup/cos.js upload --input /var/lib/compass-kids-backup/runs/时间戳

node --env-file=/etc/compass-kids-backup/storage.env ops/backup/cos.js snapshots
node --env-file=/etc/compass-kids-backup/storage.env ops/backup/cos.js check

# 在另一台机器，准备相同存储配置、解密密码及本机四仓路径后执行
node --env-file=/etc/compass-kids-backup/storage.env --env-file=/etc/compass-kids-backup/sources.env ops/backup/cos.js download --snapshot 明确的快照ID --output /受限目录/新的下载目录
```

download 使用 restic restore --verify，并再次运行四仓验证，成功才写 download-verified.json。之后可用 restore-all.js 将输出中提示的运行目录还原到新的隔离目录；不会导入生产数据库或安装环境。失败下载目录保留排查，不得当成成功恢复。

check --read-data 会读取全量仓库，可能产生 COS 请求和下载费用。uploaded.json 只表示本次上传命令成功，不代表异地恢复演练通过；restic snapshots 提供实际快照 ID。服务尚未在生产安装，定时任务不自动 init、不自动删除历史、不覆盖生产。

## 定时服务

compass-kids-cos-backup.service 调用 cos.js run，一次性导出、验证、加密上传。将单元中的 Server 安装路径改为实际位置，再由管理员安装同名 service/timer；首次手动运行成功后才启用 timer。不要同时启用旧本地四仓 timer，以免重复导出。现有数据库日备份 timer 继续保留。

服务每日 04:00 后运行。配置 COMPASS_KIDS_DATABASE_BACKUP_DIR 后，cos.js run 自动选择最新完整 .sql.zst，拒绝修改时间超过 26 小时的文件，并执行 zstd -t；不会触发 mysqldump 或改变现有数据库 timer。不要通过复制/改时间把旧备份冒充新备份；是否真正可导入仍须隔离恢复演练。直接 upload 仅验证指定快照，不会重新挑选数据库。
