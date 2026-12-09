# CK-SERVER：功能历史与双向来源

记录族：`CK-HISTORY-20261208-01`；修订 2；2026-12-08。具体映射和来源版本见本仓 [history/lineage.json](history/lineage.json)，不依赖原工作区文件。正常安装、开发、部署和备份说明仍在 README.md、BACKUP.md 及既有项目文档。

## 归档反向入口

对应冻结归档记录 `CK-ARCHIVE-20261202`，来源单元 `CK-SRC-001`、`CK-SRC-003`、`CK-SRC-006`、`CK-SRC-009`。在归档内按归档编号 → 来源编号 → `CK-SERVER` 查找本成果的当前提交、bundle 和校验记录。归档可迁移，固定编号不变。公开落点为 GitHub `fbrlkx5guIgZ/compass-kids-server` 的 `main`。

## 来自哪里，怎样处理

原件在私有冻结归档保留，工作副本按目录提取、按功能拆分/合组、推断无Git阶段，随后脱敏并补齐工程运行条件。公开成果不是所有原仓的普通 Git merge，也不是全体原始文件的原样复制。早期搬迁日志不完整；现在补证不冒充当时封存。

| 来源编号 | 脱敏来源目录 | 关系 | 提交对应 |
| --- | --- | --- | --- |
| CK-SRC-001 | `backup` | private-structure-evidence-only | 0 条历史对应；0 条阶段对应 |
| CK-SRC-003 | `children-edu-api` | reachable-history-and-recorded-disposition | 1 条历史对应；0 条阶段对应 |
| CK-SRC-006 | `compass-kids-server` | reachable-history-and-recorded-disposition | 1 条历史对应；0 条阶段对应 |
| CK-SRC-009 | `private-projects/children-edu-api` | reachable-history-and-recorded-disposition | 1 条历史对应；0 条阶段对应 |

每条来源在 lineage.json 内绑定后补捕获的源HEAD/refs与旧目录指纹、处理结论、exact_history_matches 和 stage_matches。历史对应按提交 trailer 与源仓可达性核验，可能是共享祖先，不证明独占来源或整个工作树被复制；阶段对应按已有 provenance/处置表推断并限定置信度。没有直接 trailer 对应时，不能自动判为未整理，也不补造逐文件或精确提交归因。当前工作区后期开发、文档与工程修复见时间线，不归因给较早原件。

## 项目内容与演进

学习API/绘本/筛选/认证/注册 → 个性化课程与进度锁 → 课表查询与重排 → 模块化与部署/复制 → 脱敏、自包含及备份接口。

下方列出基线内的全部功能及收尾提交，能从提交行为了解项目内容；lineage.json 同时保存原提交/功能组/重建标签证据。

## 完成与版本先后

功能和自包含审计基线：`e58caf920434ec4bda6e2ada5133aca183dca24a`。此前三个中间说明对象已在本轮按功能合并，不属于当前分支祖先，完整旧新映射见 lineage.json。本修订所属的单一文档提交是当前记录载体，其哈希通过 Git 取得，不在文件内预填包含自己的哈希。来源侧记录实际成果 HEAD、bundle及版本接续关系。

本批历史整理已完成，排除项有据；后续修订不意味着原批次从未完成。比较几份成果先看 record_family、revision、基线和祖先关系：后代可以继续修复，分叉可能互不包含，文件日期、目录版本号和提交数量不单独证明谁取代谁。历史再次改写必须另存旧新提交映射；prototype/superseded 候选只作为历史证据，不假定与本成果线性相接。

## 去向、保存范围与准确核验

目标云端：[https://github.com/fbrlkx5guIgZ/compass-kids-server](https://github.com/fbrlkx5guIgZ/compass-kids-server) 的 `main`；2026-12-09 核验 HEAD：`4c4632a3a093f7d973287409eeeb8203f355196a`。私有归档记录本地位置、成果 bundle、SHA-256 和核验时间；公开文档不存私有绝对路径。

原件私有保留；原始 bundle 保存源Git历史；成果仓库及成果 bundle 保存脱敏重建历史。bundle均不保证覆盖全部未提交/忽略文件、数据库或外部对象。副本是否独立备份、是否可跨机恢复另行核实。

拿到一份成果时，先对照记录族、来源编号及版本，再核验 content_baseline 与映射中的成果提交确实可达。源提交经过重建通常不再是成果的 Git 祖先，不能直接对源哈希做祖先测试便判为未合入。仅同名、代码相似或记录编号一致不能单独证明同一份成果；需要具体提交映射与来源版本证据共同支持。

## 完整性、使用边界与证据限制

功能历史覆盖和去向审计已完成；原始物理副本完整性是另一问题。后补的 refs/HEAD、目录指纹和状态计数不能保证合并当刻每个文件存在；HEAD不覆盖脏工作树/忽略文件，状态计数还包含后来增加的说明。不可读项不因功能覆盖通过而消失。无法证明的物理封存明确为未知，不重新冒充已验收。

原件可能含秘密，保持只读私有；本仓继续开发按正常项目文档进行，运行不得直接使用旧真实配置。已完成本地验证不等于已上线、已公开或已完成真实恢复。

## 基线提交的拓扑顺序

| 顺序 | 完整成果提交 | 功能或行为 |
| --- | --- | --- |
| 1 | `b0f95a5e8aebabc967d37db666e7c8ae962e0ce1` | feat(server): establish the initial learning API |
| 2 | `6a73e3ab7aa77062931059c62d25f09001e52641` | feat(server): add book resources, reading, and collections |
| 3 | `7963a4dc081472c3cb70628851f58ddff58d9431` | feat(server): filter lesson and book responses |
| 4 | `0de06f29114961e23e82101935477ae6b7e1d57e` | feat(server): add HTTPS service support |
| 5 | `cc521d23b232ab902582593d5d7bda6b193e4552` | feat(server): authenticate lesson requests with tokens |
| 6 | `40a3d0fdb86a781232d67a75676d980aa7b73131` | feat(server): validate registration and return API status codes |
| 7 | `009bdb9a6c3f84d34a36422fb6515badb313d2cb` | feat(server): add manual lesson rescheduling |
| 8 | `f17748d5ee976ef64b107006e2f4236bcc49f949` | feat(server): complete login and token issuance |
| 9 | `c3e331e0bcf6d853c55c5ed5fd6e5057b7141a4d` | feat(server): add authenticated profile and password reset |
| 10 | `a269b3bd6cc5e3419b1217b8f0c926d365aa06b4` | fix(server): stabilize token issuance and authentication |
| 11 | `f30f3ac2bbc0aa00fc13c9a404078e76528e98d4` | feat(server): personalize book and lesson responses |
| 12 | `9536008823ffda57bc28e8aed329a730d453a145` | feat(server): return lessons for the authenticated student |
| 13 | `5890ecdf6e6a17d9dc608bcf172690d990c7f202` | feat(server): persist prereview progress and lock state |
| 14 | `2fc271d877174e864deafa8f407edf96304283ea` | feat(server): synchronize prereview locks and lesson completion |
| 15 | `6cc82b55a00bfae135ec71ab316b049d889c5855` | feat(server): return prereview video resources |
| 16 | `64717727f9fb4481bd4f1714904153b9292a572c` | fix(server): reset student lesson state |
| 17 | `77981dba304ebedfeb15133652f7310a37f478a7` | fix(server): normalize student names |
| 18 | `7312b95d9b3e4024b05f3c1841dc536c1241ac88` | fix(server): correct student search |
| 19 | `d01f19509f794de450562b6b40f36574f39e6029` | fix(server): correct checkpoint attempt counts |
| 20 | `6684d93c8649f35afdc5136535a96a6e8cc0898f` | fix(server): hide unfinished preview content |
| 21 | `6f0a9cffb0aecb93fbd963cf755626f9d7e68c54` | fix(server): improve upcoming lesson ordering |
| 22 | `a87e193ccd977e82a76001a899fbb7bc617bab4f` | fix(server): handle lessons without prereview content |
| 23 | `f4632b3a77da27eae68dec83ed50420e9678fb5c` | refactor(server): remove redundant response handling |
| 24 | `d4e56faac56c708dacaa890af8e926085355faf2` | feat(server): add the service homepage |
| 25 | `1abd71505d2f98de89cf5c8a8f55cc6d007de3ea` | fix(server): support the updated client request format |
| 26 | `266825292e6cf7b73055b0f09a069e03e5065466` | feat(server): query academy lesson schedules |
| 27 | `d52acf5abb16707a52b205e6b603e07402cd2fcd` | feat(server): query student lesson schedules |
| 28 | `b6e2a9fc857e34fff4144771a685f84534bc086b` | feat(server): expose next-week student lessons |
| 29 | `5311df40557a0dacd74adcba8798cb7d3a773377` | feat(server): complete authenticated lesson rescheduling |
| 30 | `2fba7a4db3fe3c21e194fc09b2f7430dab987abb` | fix(server): enforce rescheduling permissions |
| 31 | `663566922927e84838a906604b8c064723bea852` | refactor(server): prepare the API for service migration |
| 32 | `901256887bd31ccfb3d69785479b28d1a64742e4` | refactor(server): reorganize service structure and documentation |
| 33 | `78e08f21c798eca4ca7f10b838303274a605fe0d` | chore(server): make the database port configurable |
| 34 | `b169107619a1f91fe24d762ed5ad79fd77707c11` | fix(server): reuse the connection pool for schedule updates |
| 35 | `069a00804332320c74d838d2e75dfbc8c13f857f` | fix(server): correct the registered user id lookup |
| 36 | `d170c80954a97d59f70f812fec65a99e8566e5fa` | refactor(server): consolidate the legacy API implementation |
| 37 | `674fe12c1faa737397716bb74f25418c1a0b912e` | refactor(server): serve HTTP behind the reverse proxy |
| 38 | `1cbd88e852198793207a211a18290ae6616d1125` | build(server): add package metadata and public configuration examples |
| 39 | `5db6374bf90677ebef3431a6e815fa96627c9725` | refactor(server): split database, routes, and user deletion modules |
| 40 | `824897531b63a04e5f87f6d4ec74d3415b66e6fa` | chore(server): restore sanitized configuration and shared utilities |
| 41 | `f35f4d33f459c78433c2cef94c42384b7e050baa` | chore(server): prepare the public runtime configuration |
| 42 | `f47afeb9f61cdf0bc4b81214a9d8162a2ee1ddea` | feat(server): port host deployment and mobile client support |
| 43 | `843084ef73b97539e429141e7d280d3d1485b09e` | ops(server): add host service and automatic failover |
| 44 | `dcf1e41f46b2d0ffab2fee43d6f81f3cc68e9d6d` | ops(server): add MySQL replication and guarded failover |
| 45 | `73314cb219f01ea1914a2f57a094473e4faa605b` | security(server): move operational credentials to environment examples |
| 46 | `e3136b9cac5cb39735fc7e7eb021a74f53e2faa5` | security(server): document private key history purge |
| 47 | `0fbe781ea322acffdab574f71ae6c41e80d28787` | docs(server): clarify server repository scope |
| 48 | `67334854ec64abc33c9803d89bc1274d39d2542b` | docs(server): document the reconstructed public history |
| 49 | `ec2957ae8383d951702835e7398b7586fb694d7f` | build(server): make clean checkouts independently runnable |
| 50 | `bbf4b640d9d43e1181b8f6d14abee5c1933c00b2` | fix(ops): deploy reconstructed root server entrypoint |
| 51 | `1c0e0b80a1994f58ce6d45c8ec45ce06e2805e46` | docs(ops): define backup and recovery procedure |
| 52 | `7a7cf0561d550b467625392f407767a93b14fb9b` | feat(ops): coordinate verified project snapshots |
| 53 | `f8e1316d3d952e479f3075c6b935117ceb1f520b` | fix(ops): mark complete and failed backup runs |
| 54 | `b04d1dbf6165cc9dd8af1cb5fe23bade896dc467` | feat(ops): restore verified snapshots in isolation |
| 55 | `7c88b93805797b2d63214b20edb9f650e4c0eb71` | feat(ops): encrypt backups to COS and verify remote recovery |
| 56 | `e58caf920434ec4bda6e2ada5133aca183dca24a` | feat(backup): include legacy dashboard settings in coordinated snapshots |
