# DEV-REQUIREMENTS-2026-11-28 · 小素宝 IgfPal 生产级交付强约束清单

每条硬约束均须通过自动化命令或实渲截图肉眼核验：

1. **核心身份与路由同源（0 跨病种残留）**
   - `API_PREFIX = 'igf1d'`、`PLUGIN_ID = 'igf1d-main'`、`DB_FILE = 'igf1d_workbench.sqlite'`、`window.IGF1D_APP`。
   - 全仓清理 M0 遗留的 `mld / MLD / ARSA / PSAP / Loes / GMFC` 及参考仓 `alagille / vte` 残留。
   - 验证命令：`node scripts/check-route-prefix.mjs && node scripts/check-derivative-leftovers.mjs .`

2. **前置双门禁与静态合规**
   - `package.json` 的 `check` 首两项固定为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2）。
   - 患者可见文案零禁词、随包文件零占位符、疾病概要四段链接与非肿瘤固定出口齐全。
   - 验证命令：`npm run check`（25/25 PASS）与 `npm run audit`

3. **25 张 SQLite 表与 0 主观判断列**
   - `schema/0001_initial.sql` 与 `schema/schema.sql` 逐字节一致，登记 SHA-256 至 `schema/freeze-contract.md`。
   - 严禁出现 `diagnosis / severity / risk_level / judgment / conclusion / verdict` 列；私密记录经 `filterPublicRecords()` 三出口隔离。
   - 验证命令：`node scripts/check-schema-words.mjs . && npm test`（16/16 PASS）

4. **9 大指标分组（27 项指标）与 3 项强制离散散点（`dots`）**
   - 必含 `HYPOGLYCEMIA_MEAL_SYNC_GRADE`、`TONSILLAR_AIRWAY_SLEEP_GRADE`、`GROWTH_CATCHUP_VELOCITY_GRADE` 三项 `chartMode: 'dots'`（只画离散圆点，不连折线）。
   - 双患儿家长代记 Demo 画像：**陈小素**（`profile-a`，4岁6月女，`GHR` 纯合变异，陈妈妈代记）与 **李小瑞**（`profile-b`，9岁2月男，`STAT5B` 复合杂合变异，李爸爸代记）。

5. **实渲截图与肉眼视觉验收**
   - 3D 指标翻转卡背面 `backface-visibility: hidden` 无穿透镜像；一图秀治疗泳道与多指标轴右侧内边距充足（`padR >= 168`）防末端标签裁切。
   - 验证产物：`docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 经 `read_file` 亲自审阅通过。
