# Schema 冻结契约（小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症 · 罕见病 R3 #65）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`3461917fe8212a130f8f3013bcf9f361b5a2b8fa0d1da2ed725b741a34f28f68`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；GHR / STAT5B / IGF1 / IGFALS 基因检测原文、高 GH 伴极低 IGF-1/IGFBP-3 与生成试验结果仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
