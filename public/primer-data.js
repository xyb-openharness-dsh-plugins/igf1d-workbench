/* 小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征 · 罕见病 R3 #65）家长代记工作台
 * 疾病概要数据（window.DISEASE_PRIMER）—— 36 号四段固定，顺序不可变。
 * 三层信息边界：本概要整体属第 ② 层（解释），不生成针对个人的判断，治疗全景仅写手段类别与非肿瘤固定出口句。
 */
window.DISEASE_PRIMER = {
  brand: '小素宝 IgfPal',
  name: '原发性胰岛素样生长因子-1 缺乏症',
  en: 'Primary Insulin-like Growth Factor-1 Deficiency（PIGFD / Laron Syndrome / GHIS；OMIM #262500 · ORPHA:633）',
  updated: '2026-11-28',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        '原发性胰岛素样生长因子-1 缺乏症（Primary Insulin-like Growth Factor-1 Deficiency，PIGFD）'
        + '是一类因生长激素受体（GHR）或其下游信号通路（STAT5B、IGF1、IGFALS、PAPPA2 等）致病性变异导致的罕见遗传性生长障碍。'
        + '其核心病理生理特点是「生长激素不敏感（GH 抵抗）」：体内生长激素（GH）基础或激发水平正常甚至显著升高，'
        + '但肝脏等靶器官无法响应 GH 信号合成足够的胰岛素样生长因子-1（IGF-1）与结合蛋白 IGFBP-3，从而出现生后严重的线性生长落后。',
      points: [
        '命名与编号：Primary IGF-1 Deficiency（PIGFD），重度经典型亦称拉龙综合征（Laron syndrome）或生长激素不敏感综合征（GHIS），OMIM #262500，Orphanet 编号 ORPHA:633，收录于中国《第二批罕见病目录》第 65 项。',
        '常见致病基因谱：经典常染色体隐性 Laron 综合征以 GHR 基因纯合或复合杂合变异最常见；下游信号缺陷涉及 STAT5B（部分伴免疫失调与慢性肺部表现）、IGF1 基因缺失或点突变（可伴宫内生长受限与感音神经性听力障碍）以及 IGFALS 基因变异（酸不稳定亚基缺乏）。',
        '临床与实验室识别特征（文献描述，非本台判断）：典型重度 PIGFD 表现为身高标准差评分（Height SDS）常低于 -3.0 SD、基础血清 IGF-1 低于同龄同性别参考下限（常 < -2.0 或 -3.0 SD）且 IGFBP-3 显著偏低，而随机或激发试验血清 GH 水平正常或明显升高；外源性 GH 刺激后 IGF-1 生成试验缺乏预期升高，常规重组人生长激素（rhGH）替代无效。',
        '常见伴随体征与代谢特点：可出现前额突出、鼻梁低平、小颌畸形、相对皮下脂肪增多、高音调声音与青春期延迟；婴幼儿及低龄期在空腹或进食不足时易出现低血糖事件，需要规范进食与血糖监测。',
        '家庭遗传与本台边界：多数 PIGFD 为常染色体隐性遗传（亦有少数 GHR 显性负效应变异），同一基因不同位点临床表现度存在差异；本台只原话照录基因报告与检验数值，不作诊断或分型推断。'
      ],
      sources: [
        {
          org: '国家卫生健康委',
          doc: '86 个罕见病病种诊疗指南（2025 年版）· 原发性胰岛素样生长因子-1 缺乏症（第二批罕见病目录第 65 项）',
          version: '2025-06-17 印发 / 2025-07-10 公开发布',
          original: true,
          kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录对应第 65 项'
        },
        {
          org: 'OMIM',
          doc: 'Laron Syndrome / Growth Hormone Insensitivity Syndrome（OMIM #262500）',
          version: '持续更新条目',
          original: true,
          kind: 'registry',
          url: 'https://www.omim.org/entry/262500',
          page: '在线条目'
        },
        {
          org: 'Orphanet',
          doc: 'Laron syndrome / Severe primary IGF-1 deficiency（ORPHA:633）',
          version: '持续更新条目',
          original: true,
          kind: 'registry',
          url: 'https://www.orpha.net/en/disease/detail/633',
          page: '在线条目'
        },
        {
          org: 'MedlinePlus Genetics (NIH)',
          doc: 'Laron syndrome — Genetics, causes, inheritance and symptoms',
          version: 'NIH 公开页面',
          original: true,
          kind: 'fulltext',
          url: 'https://medlineplus.gov/genetics/condition/laron-syndrome/',
          page: '在线全文'
        }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本台记录的基因原话、IGF-1 生成试验、替卡生餐注同步防低血糖日志、生长追赶与扁桃体睡眠呼吸监测项，均可溯源至下表所列官方指南、登记库或药品监管公开信息。'
        + '未直接取得原件 PDF 的条目均如实标明「未取得原件，据二次来源」并提供可核对链接。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          [
            '国家卫生健康委（医政司）',
            '86 个罕见病病种诊疗指南（2025 年版）· 原发性胰岛素样生长因子-1 缺乏症',
            '2025-06-17 印发 / 2025-07-10 公开发布（国卫办医政函〔2025〕252 号）',
            {
              text: '原件已取得 · 打开官方 PDF ↗',
              kind: 'pdf',
              url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf'
            },
            '国内 PIGFD 诊断路径、高 GH/低 IGF-1 鉴别与长期随访口径依据'
          ],
          [
            'OMIM（Johns Hopkins）',
            'Laron Syndrome / GHIS（#262500）',
            '在线数据库现行条目',
            {
              text: '原件已取得 · 打开登记条目 ↗',
              kind: 'registry',
              url: 'https://www.omim.org/entry/262500'
            },
            'GHR 等致病基因谱、遗传方式与临床表型词典对照'
          ],
          [
            'Orphanet',
            'Laron syndrome（ORPHA:633）',
            '在线罕见病目录现行条目',
            {
              text: '原件已取得 · 打开登记条目 ↗',
              kind: 'registry',
              url: 'https://www.orpha.net/en/disease/detail/633'
            },
            '罕见病编码、定义与多系统伴随特征参考'
          ],
          [
            'MedlinePlus Genetics (NIH)',
            'Laron syndrome 科普与遗传条目',
            'NIH 在线现行页面',
            {
              text: '原件已取得 · 打开全文 ↗',
              kind: 'fulltext',
              url: 'https://medlineplus.gov/genetics/condition/laron-syndrome/'
            },
            '面向家长的通俗疾病机制与遗传方式说明对照'
          ],
          [
            'ClinicalTrials.gov（Eu-IGFD Registry）',
            'Global / European Increlex Patient Registry（NCT00903110）',
            '2008 年登记启动',
            {
              text: '原件已取得 · 打开登记页 ↗',
              kind: 'registry',
              url: 'https://clinicaltrials.gov/study/NCT00903110'
            },
            '长期安全性随访项（低血糖、扁桃体肥大、注射部位脂肪增生、颅内压与骨龄）对照'
          ],
          [
            '美国 FDA（Drugs@FDA）',
            'Increlex（mecasermin）NDA 021839 说明书与上市记录',
            '2005-08-30 首次批准',
            {
              text: '官方公开入口（未取得原始批件 PDF）↗',
              kind: 'hub',
              url: 'https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=021839',
              note: '未取得原始批件 PDF，需在 FDA Drugs@FDA 官方入口检索查看'
            },
            '仅用于「发展趋势」段 FDA 首次批准事实及餐前/餐后 20 分钟内进食防低血糖安全监测条目来源'
          ],
          [
            '欧洲药品管理局（EMA）',
            'Increlex（mecasermin）EPAR 评估概览',
            '2007-08-03 欧盟上市许可',
            {
              text: '官方公开入口（未取得原始批件 PDF）↗',
              kind: 'hub',
              url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/increlex',
              note: '未取得原始批件 PDF，据 EMA EPAR 官方公开入口页'
            },
            '仅用于「发展趋势」段欧盟上市许可日期与上市后安全登记背景'
          ]
        ]
      },
      points: [
        '指南与药品说明书提供的是普遍临床框架，不能替代主诊儿科内分泌医生对个体患儿的评估。',
        '所有引用均标注机构、文件名及版本或登记号；未下载原始批件 PDF 的监管条目均注明「未取得原件，据二次来源」。',
        '本台不做不同指南之间的优劣排序，仅标注其在工作台模块中的对应依据。'
      ],
      sources: [
        {
          org: '国家卫生健康委',
          doc: '86 个罕见病病种诊疗指南（2025 年版）· 原发性胰岛素样生长因子-1 缺乏症',
          version: '2025-06-17 印发',
          original: true,
          kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 65 项'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'Eu-IGFD Global Patient Registry（NCT00903110）',
          version: '2008 年启动登记',
          original: true,
          kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00903110',
          page: '登记页'
        }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      intro:
        '以下按「受累系统与临床管理维度」列出指南与文献中出现的干预与随访手段类别。'
        + '仅提供类别地图，不写具体剂量换算、加减量指征或方案优劣排序；具体诊疗方案须由儿科内分泌及多学科医生决定。',
      groups: [
        {
          label: '靶向激素替代类别（绕过 GH 抵抗）',
          points: [
            '重组人胰岛素样生长因子-1（rhIGF-1）皮下替代类别：针对重度 PIGFD（对常规生长激素不敏感者），指南将其列为直接绕过 GHR 阻滞的替代治疗类别；起始年龄、适用条件与处方方案由儿科内分泌医生确定。',
            '常规重组人生长激素（rhGH）不敏感鉴别提示：在明确经典 GHR 缺陷型重度 PIGFD 时，常规 rhGH 通常缺乏线性生长应答；本台仅记录既往是否曾行生成试验或试治的客观病历原话。',
            '注射部位轮换照护类别：皮下注射需在腹部、大腿外侧、上臂外侧与臀部间规范轮换，以减少局部脂肪增生或硬结。'
          ]
        },
        {
          label: '低血糖防线与餐注同步管理',
          points: [
            '餐食与注射时间窗同步类别：rhIGF-1 具有类胰岛素降糖效应，规范照护要求每次注射须与含碳水化合物正餐或加餐紧密同步（餐前或餐后 20 分钟内）；若患儿因呕吐、发热或拒食无法进食，应按医嘱预案暂停该次注射并联系主诊医生。',
            '指尖血糖监测与应急糖源准备类别：尤其在启治初期、处方调整阶段或夜间/运动前后，家长记录指尖血糖、低血糖症状及口服快速补糖/应急预案执行事实。'
          ]
        },
        {
          label: '耳鼻喉气道、听力与多系统安全性随访',
          points: [
            '扁桃体与腺样体肥大及睡眠呼吸随访类别：替代治疗期间淋巴组织增生较常见，需定期关注打鼾、张口呼吸、夜间呼吸暂停（AHI）及反复渗出性中耳炎，必要时由耳鼻喉科评估。',
            '颅内压、眼底与骨骼安全监测类别：若出现持续头痛、视物模糊或恶心呕吐，需及时由眼科/神经科评估视乳头水肿；髋部或膝部疼痛步态异常时需骨科评估股骨头骨骺滑脱（SCFE）或脊柱侧弯。',
            '心脏与代谢定期评估类别：按随访计划复查超声心动图、骨龄 X 线（BA 与 CA 对照）、血脂及糖代谢指标；STAT5B 相关患儿需额外联合免疫与呼吸科随访。'
          ]
        },
        {
          label: '营养支持、心理社会与遗传咨询',
          points: [
            '均衡膳食与体重比例管理类别：避免盲目高脂高糖过度喂养，在预防低血糖与控制体脂比例之间由临床营养师协助制定方案。',
            '遗传咨询与家庭支持类别：面向父母及同胞的基因携带者验证、再生育遗传咨询及学龄期校园环境适配支持。'
          ]
        }
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      points: [
        '以上手段按受累器官与病情轻重排列（来源：国家卫健委《86 个罕见病病种诊疗指南（2025 年版）》原发性胰岛素样生长因子-1 缺乏症部分；OMIM #262500 与 Orphanet ORPHA:633）；不代表任何一项适合你，选哪一个这一句需要问你的医生。',
        '本段仅列手段类别：不写具体剂量计算、加减量规则或个体处方选择。'
      ],
      sources: [
        {
          org: '国家卫生健康委',
          doc: '86 个罕见病病种诊疗指南（2025 年版）· 原发性胰岛素样生长因子-1 缺乏症',
          version: '2025-06-17 印发',
          original: true,
          kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 65 项'
        },
        {
          org: 'Orphanet',
          doc: 'Laron syndrome（ORPHA:633）',
          version: '现行条目',
          original: true,
          kind: 'registry',
          url: 'https://www.orpha.net/en/disease/detail/633',
          page: '在线条目'
        }
      ]
    },

    /* ---------- ④ 发展趋势（只写已发生的事实，每条带日期或版本号） ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '本段仅记录已发生的政策目录纳入、监管批准与国际长期登记事实，每条带日期或登记号，不作任何预测、推荐或效果对比。',
      points: [
        '2005-08-30：美国 FDA 批准重组人胰岛素样生长因子-1 替卡生（mecasermin，商品名 Increlex，NDA 021839）用于 2 岁及以上重度原发性 IGF-1 缺乏症或 GH 基因缺失伴中和抗体患儿的长期生长障碍治疗（据 Drugs@FDA 公开条目，原始批件 PDF 本台未取得）。',
        '2007-08-03：欧洲药品管理局（EMA）授予 Increlex（mecasermin）欧盟上市许可，并于 2008 年起在欧洲及多国开展长期上市后安全与有效性登记队列 Eu-IGFD Registry（ClinicalTrials.gov 登记号 NCT00903110）。',
        '2023-09-18：国家卫生健康委等部门联合发布《第二批罕见病目录》，将「原发性胰岛素样生长因子-1 缺乏症」正式纳入目录第 65 项（目录合订原件对应见 2025 年诊疗指南目录范围）。',
        '2025-06-17：国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》（国卫办医政函〔2025〕252 号），并于 2025-07-10 在官网公开发布，系统收录原发性胰岛素样生长因子-1 缺乏症（第 65 项）诊疗规范。'
      ],
      sources: [
        {
          org: '国家卫生健康委',
          doc: '86 个罕见病病种诊疗指南（2025 年版）· 原发性胰岛素样生长因子-1 缺乏症',
          version: '2025-06-17 印发 / 2025-07-10 发布',
          original: true,
          kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 65 项'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'Eu-IGFD Registry（NCT00903110）',
          version: '2008 年登记',
          original: true,
          kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00903110',
          page: '登记页'
        },
        {
          org: '美国 FDA（Drugs@FDA）',
          doc: 'Increlex（mecasermin）NDA 021839 公开页',
          version: '2005-08-30',
          original: false,
          secondaryUrl: 'https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=021839',
          note: '未取得原始批件 PDF，据 FDA Drugs@FDA 公开条目'
        },
        {
          org: '欧洲药品管理局（EMA）',
          doc: 'Increlex（mecasermin）EPAR 概览页',
          version: '2007-08-03',
          original: false,
          secondaryUrl: 'https://www.ema.europa.eu/en/medicines/human/EPAR/increlex',
          note: '未取得原始批件 PDF，据 EMA EPAR 公开页'
        }
      ]
    }
  ]
};
