# 小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症（PIGFD）家长代记工作台

> 罕见病 R3 #65 · Issue #158 续建 ｜ `API_PREFIX = 'igf1d'` ｜ `PLUGIN_ID = 'igf1d-main'` ｜ `DB_FILE = 'igf1d_workbench.sqlite'`

面向原发性胰岛素样生长因子-1 缺乏症（Primary Insulin-like Growth Factor-1 Deficiency，PIGFD；重度型称 SPIGFD，经典型即 Laron 综合征；`GHR` / `STAT5B` / `IGF1` / `IGFALS` 相关）患儿家长的本机优先个人健康工作台。坚持**家长代记视角**与**只记录事实、不替代医生判断**的三层信息边界，覆盖：
- **基因变异与 GH 抵抗防误治档案**：原样抄录 `GHR` / `STAT5B` / `IGF1` / `IGFALS` / `PAPPA2` 基因检测报告位点、父母携带验证及血清 GHBP 状态，显著标注病历中「外源性单纯重组人生长激素（rhGH）无效」的防误治提示；
- **高 GH 伴极低 IGF-1 / IGFBP-3 与生成试验台账**：并列归档空腹基础高 GH、极低血清 IGF-1 / IGFBP-3 及外源性 rhGH（IGF-1 生成试验）前后化验原值；
- **替卡生（Mecasermin）严格餐后 20 分钟内 BID 注射红线**：照处方抄录重组人 IGF-1 每日两次皮下注射记录，逐针核对正餐碳水完成度与餐后注射分钟间隔（`≤ 20 分钟`）、发热呕吐/禁食当次安全跳过记录（不双倍补打）及 6 区注射部位轮换；
- **指尖血糖防线与低血糖急救日志**：记录晨起空腹、餐前及注射后 2 小时指尖血糖，完整归档 `< 3.9 mmol/L` 症状观察、10–15 g 速效碳水急救与 15 分钟复测回升轨迹；
- **身高 SDS `< -3 SD`、年化生长速率 GV 追赶曲线与多系统独立随访**：区分卧位身长与站位身高可比组，追踪 Height SDS、GV（cm/year）与左手腕骨龄差值（BA-CA），并分轨独立追踪扁桃体/腺样体肥大睡眠呼吸（PSG AHI / 最低血氧）、分泌性中耳炎鼓室图、心超室间隔厚度、脊柱/髋关节及 `STAT5B` 相关免疫与肺功能。

## 原型与生产架构

- **HTML 交互原型**：双击 `prototypes/v0.1/index.html` 即可在本地打开（`file://` 下无 `import`、无 `fetch`、无外链），包含看板 + 核心业务页签、整页设置与四段疾病概要。
- **生产工作台规格（M3–M7）**：见 [专业医学规格 G1-SPEC.md](docs/G1-SPEC.md)、[开发规划 DEV-PLAN.md](docs/DEV-PLAN.md)、[需求 BRIEF.md](docs/BRIEF.md)、[规格 SPEC.md](docs/SPEC.md) 与 [数据契约 SCHEMA.md](docs/SCHEMA.md)；先读 [AGENTS.md](AGENTS.md)。
- **核心数据规模**：25 张 SQLite 表（0 主观判断列）、9 大指标分组共 27 项指标（含 `HYPOGLYCEMIA_MEAL_SYNC_GRADE`、`TONSILLAR_AIRWAY_SLEEP_GRADE`、`GROWTH_CATCHUP_VELOCITY_GRADE` 3 项离散散点 `chartMode: 'dots'`），内置双患儿家长代记 Demo 画像：**陈小素**（4 岁 6 个月 · `GHR` 纯合无义变异 · 替卡生首年追赶与餐后低血糖防线监护）与 **李小瑞**（9 岁 2 个月 · `STAT5B` 复合杂合变异 · 腺样体中耳炎干预后与免疫肺功能 MDT 长期随访）。

## 疾病概要

> 与看板顶栏的「?」同源：数据在 `prototypes/v0.1/primer-data.js`（`window.DISEASE_PRIMER`），四段顺序固定。
> 本段是正文版，四段小标题必须与数据一致；规范见 [docs/36-DISEASE-PRIMER.md](docs/36-DISEASE-PRIMER.md)，项目清单见 [docs/DISEASE-PRIMER.md](docs/DISEASE-PRIMER.md)。
> 概要整体属第 ② 层（解释）：不生成任何针对个人的判断。

### 定义

原发性胰岛素样生长因子-1 缺乏症（Primary Insulin-like Growth Factor-1 Deficiency，PIGFD；重度型称 Severe Primary IGF-1 Deficiency，SPIGFD）是一组因生长激素受体（GHR）或受体后信号转导通路、IGF-1 合成及三元复合物稳态基因致病变异所致的内分泌遗传罕见病；经典型由 Zvi Laron 于 1966 年首次报道，旧称 Laron 综合征或生长激素不敏感综合征（OMIM #262500），中国《第二批罕见病目录》（2023 年）将其收录为第 65 号病种。

分子病因涵盖 GH–IGF-1 轴多个节点：`GHR`（5p13.1-p12）双等位基因变异占经典病例多数（多为常染色体隐性遗传，少数为显性负效应杂合变异）；`STAT5B`（17q21.2）双等位基因变异除重度产后生长受限外常合并免疫失调与慢性淋巴细胞性间质性肺炎；`IGF1`（12q23.2）变异多伴宫内生长受限（SGA/IUGR）、小头畸形与感音神经性耳聋；`IGFALS`（16p13.3）双等位基因变异导致循环三元复合物缺失、血清 IGF-1 与 IGFBP-3 极低而矮小程度相对轻至中度；此外亦报道 `PAPPA2`（1q25.2）变异导致游离活性 IGF-1 释放受阻。

临床与生化识别口径（欧美监管与儿科内分泌学会 SPIGFD 口径）包括：身高标准差积分显著低下（`Height SDS ≤ -3.0 SD`）、基础血清生长激素正常或显著升高、血清基础 IGF-1 极度低下（美国 FDA 口径 `IGF-1 SDS ≤ -3.0 SD`，欧盟 EMA 口径低于年龄性别第 2.5 百分位），且排除营养不良、慢性肝病、甲状腺功能减退或抗 GH 中和抗体等继发性 IGF-1 缺乏原因；外源性 rhGH 的 IGF-1 生成试验常呈无反应或低反应。

### 医学资料规范和指南情况

| 机构 | 文件 | 版本 / 年份 | 原件 | 本台用途 |
|---|---|---|---|---|
| 国家卫生健康委办公厅 | 《86 个罕见病病种诊疗指南（2025 年版）》· 原发性胰岛素样生长因子-1 缺乏症（第二批罕见病目录第 65 项） | 2025-06-17 印发；2025-07-10 发布（国卫办医政函〔2025〕252 号） | 官方合订本已公开（PDF） | 国内罕见病目录第 65 项诊疗、鉴别与多学科随访依据 |
| 美国儿科内分泌学会（PES · Grimberg 等） | Guidelines for Growth Hormone and Insulin-Like Growth Factor-I Treatment in Children and Adolescents（Horm Res Paediatr 2016;86:361-397） | 2016 | 原件已取得（PMC 全文 PMC5189695） | SPIGFD 诊断口径、rhIGF-1 给药安全与不良反应监测依据 |
| 美国 FDA / DailyMed | INCRELEX（mecasermin [rDNA origin] injection）Prescribing Information | 2005 首版；现行修订版 | 原件已取得（DailyMed / FDA 标签全文） | 正餐前后 20 分钟内 BID 皮下注射、禁食停针与低血糖/淋巴增生警示条款 |
| 欧洲药品管理局（EMA） | Increlex EPAR Product Information（EU/1/07/402） | 2007 首批；现行更新版 | 原件已取得（EMA EPAR PDF） | 欧盟 SPIGFD 适应症定义（IGF-1 低于第 2.5 百分位）与安全性随访条款 |
| Hwa V（Growth Horm IGF Res） | STAT5B deficiency: Impacts on human growth and immunity（PMC4879072） | 2016 | 原件已取得（PMC 全文） | `STAT5B` 缺陷合并免疫失调与慢性肺病的独立随访依据 |
| EU-IGFD Registry（Bang 等） | European Increlex Growth Forum Database Registry（NCT00903110） | 2008 启动；2022–2024 队列报告 | 注册登记记录已公开 | 真实世界长期身高追赶与低血糖、扁桃体肥大发生率背景事实 |

### 目前治疗全景概要

按**受累器官与病情轻重**排列，只写手段**类别**（不写个人化剂量推荐、疗程排序或手术指征）：

- **内分泌替代与生长追赶**：重组人胰岛素样生长因子-1（rhIGF-1）皮下注射替代治疗（骨骺未闭合前，属专科处方路径）；针对病因明确无法应答外源性生长激素者，避免单纯使用外源性 rhGH；定期监测身长/站位身高 SDS、年化生长速率与左手腕骨龄。
- **低血糖预防与进食协同**：注射与含碳水化合物正餐/加餐严格时间同步；发热、呕吐、腹泻拒食或检查术前禁食期间的暂停注射措施；家庭指尖血糖监测与速效碳水化合物应急准备；婴幼儿期夜间/清晨空腹低血糖的营养分餐管理。
- **耳鼻喉、睡眠呼吸与听力管理**：扁桃体与腺样体大小的定期耳鼻喉科随访；夜间打鼾或呼吸暂停表现时的多导睡眠呼吸监测（PSG）；声导抗鼓室图与听力评估（筛查分泌性中耳炎）；必要时的耳鼻喉外科评估路径（腺样体/扁桃体手术或鼓膜置管）。
- **颅内压、心血管与代谢随访**：起始与剂量调整期的头痛、视力与眼底视盘评估（排查良性颅内压增高）；定期超声心动图随访心肌与室间隔厚度；皮下注射部位多区轮换（预防局部脂肪增生）；血脂、空腹血糖与胰岛素敏感性的长期随访。
- **骨骼与运动系统监测**：快速生长期全脊柱影像随访（脊柱侧弯筛查）；出现髋关节或膝内侧疼痛跛行时的髋关节影像排查路径（排查股骨头骨骺滑脱）。
- **特定基因亚型免疫与肺部管理**：针对合并免疫缺陷亚型（如 `STAT5B` 相关变异）的免疫球蛋白、淋巴细胞亚群、皮肤湿疹护理、感染预防及肺功能/胸部影像多学科随访。
- **遗传咨询与心理家庭支持**：家系携带者检测与再生育遗传咨询路径；儿童身高与慢病长期注射的学校沟通（校园低血糖应急卡）及家庭心理支持。

> 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

### 发展趋势

只登记已经发生的事实，每条带日期或版本号：

1. **2005-08-30**：美国 FDA 批准重组人 IGF-1 注射液（mecasermin，商品名 Increlex）用于对生长激素治疗不敏感的重度原发性 IGF-1 缺乏症（SPIGFD）或伴抗 GH 中和抗体的 GH 基因缺失患儿长期治疗。
2. **2007-08-03**：欧盟委员会（EMA，编号 EU/1/07/402）在欧盟范围批准 mecasermin 用于重度原发性 IGF-1 缺乏症患儿。
3. **2008-12**：欧洲启动多中心观察性注册研究 EU-IGFD Registry（ClinicalTrials.gov 登记号 NCT00903110），持续登记接受 rhIGF-1 治疗患儿的长期安全性与生长数据，累计入组逾 300 例。
4. **2016-11**：美国儿科内分泌学会（PES）在 *Hormone Research in Paediatrics* 发布儿童青少年生长激素与原发性 IGF-1 缺乏症诊疗指南，单列原发性 IGF-1 缺乏症章节并规范 rhIGF-1 监测要求。
5. **2023-09-18**：中国国家卫生健康委等六部门联合发布《第二批罕见病目录》（国卫医政发〔2023〕26 号），共收录 86 个病种，「原发性胰岛素样生长因子-1 缺乏症」列为第 65 号病种。
6. **2025-06-17 印发 / 2025-07-10 发布**：国家卫生健康委办公厅发布《86 个罕见病病种诊疗指南（2025 年版）》（国卫办医政函〔2025〕252 号），按第二批目录纳入原发性胰岛素样生长因子-1 缺乏症国家诊疗指南。

## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- 本地 SQLite 25 表持久化、双患儿家长代记演示档案（陈小素、李小瑞）、9 大指标分组 3D 翻面卡、一图秀多指标时间轴及临床研究字段核对。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
npm run pack:check
npm pack
```

`npm run check` 只保证"能装"（语法 + 装包合同），第一天就该是绿的。`npm run audit` 管"还是不是家族里的一员"：版本三处一致、`lib/layout.js` 面板参数单一来源、检查链完整、文档与密钥卫生，**只看代码与文件，不看文档自述**。新项目刚生成时 audit 必然有 fail，那是待办清单；交付/发布前必须清零，存在 fail 不得发布（`npm run release:check` 一次跑完两者）。

跑的时间点：**每次改完**跑 `check`；**G2 原型确认后、写业务代码前**先跑一次 `audit`（这时缺的多是 `lib/layout.js`、`VERSION` 这类结构，越早补越便宜）；**交付/装机前**必须跑 `release:check`；**发布或投稿前**把 `npm run audit --json` 的 `xx/xx 通过 · N 失败 · M 待人工` 抄进 `docs/RELEASE.md` 的「家族一致性」一行。`✗` 是结构缺口（补齐，或在 `docs/DEV-REQUIREMENTS-<日期>.md` 写明偏离理由并由用户确认），`!` 是需人工判断的项（逐条给「已人工确认 / 确实没有」）。

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。客户端本身是单文件；引入 TS/组件库后需添加构建步骤并保留单文件导出。

本地安装入口以当前 Desktop/CLI 帮助为准。安装后按 [docs/06-VALIDATION-AND-RELEASE.md](docs/06-VALIDATION-AND-RELEASE.md) 与官方自测完成真实 UI 验收，并填写 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。静态检查不代表已加载。

Logo 来源与使用限制见 assets/README.md。许可证、作者、仓库/发布策略由本项目维护者确认后填写；模板默认为 private/UNLICENSED。

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。

初始化来源记录见 `.dsh-wb-starter.json`。更新社区脚手架不会覆盖本项目；需要升级时先用相同确认配置在临时目录生成，再审阅差异。CLI 用法见 [docs/CLI-GIT.md](docs/CLI-GIT.md)。

## HTML先行与数据演进

业务开发前先交付HTML交互工作台原型、实际预览并由用户确认版本/hash和范围。数据设计先区分领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。
