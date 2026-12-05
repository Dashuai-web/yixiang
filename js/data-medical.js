/* 病历与评估档案 —— 含原值 / 修订对照 */
var MED = [
  {
    id: "M-01", personId: "P01", org: "青川县人民医院", type: "就诊", date: "2025-08-12",
    doctor: "赵敏", batch: "MR-2025-A",
    conclusion: "焦虑状态（F41.1）",
    symptoms: "入睡困难 2 月，注意力下降，白天困倦；否认自伤观念。",
    med: "劳拉西泮片 0.5mg，每晚一次，14 天",
    followup: "—",
    revised: [], clues: [], flag: "normal",
    note: "首诊记录，无修改痕迹。"
  },
  {
    id: "M-02", personId: "P01", org: "青川县人民医院", type: "就诊", date: "2025-09-03",
    doctor: "赵敏", batch: "MR-2025-A",
    conclusion: "焦虑状态，伴现实解体体验",
    symptoms: "仍入睡困难。自述『有时候觉得自己已经死了』，持续约两周。",
    med: "劳拉西泮片 0.5mg 维持；加用舍曲林 50mg 晨服",
    followup: "—",
    revised: [], clues: [], flag: "normal",
    note: "首次出现『已死』表述，但未进入正式诊断。"
  },
  {
    id: "M-03", personId: "P01", org: "青川县人民医院", type: "用药", date: "2025-09-03",
    doctor: "赵敏", batch: "MR-2025-A",
    conclusion: "处方开具",
    symptoms: "—",
    med: "劳拉西泮片 0.5mg  批号 AB-2507-11  数量 28 片；舍曲林片 50mg  批号 SS-2508-02",
    followup: "—",
    revised: [], clues: ["C08"], flag: "normal",
    note: "劳拉西泮批号与 2025 年 7 月批次一致，后续县医院药房记录可交叉核对。"
  },
  {
    id: "M-04", personId: "P01", org: "青川县人民医院", type: "就诊", date: "2025-10-28",
    doctor: "赵敏", batch: "MR-2025-A",
    conclusion: "焦虑状态，否认自伤观念，继续门诊随访",
    symptoms: "患者坚持自己已死亡，称『身体已经不属于我』；家属陪同。",
    med: "维持原方案",
    followup: "—",
    revised: [
      { field: "诊断结论", from: "焦虑状态；存在现实检验障碍，建议精神科会诊，评估自伤风险", to: "焦虑状态，否认自伤观念，继续门诊随访", at: "2025-11-01 02:14:37", account: "NULL-07" },
      { field: "随访建议", from: "建议 48 小时内电话回访，必要时转诊市精神卫生中心", to: "常规随访", at: "2025-11-01 02:15:02", account: "NULL-07" }
    ],
    clues: ["C04", "C05"], flag: "modified",
    note: "修改发生在案发之后、尸体发现之前。"
  },
  {
    id: "M-05", personId: "P01", org: "江安市明理评估档案服务中心", type: "心理评估", date: "2025-09-24",
    doctor: "郑文", batch: "MR-2025-A",
    conclusion: "焦虑状态，伴臆想倾向",
    symptoms: "SCL-90 焦虑因子 2.6；PHQ-9 12 分；访谈中三次提及『我已经死了』。",
    med: "—",
    followup: "建议每月随访一次",
    revised: [], clues: [], flag: "normal",
    note: "评估使用明理标准模板 MR-TPL-2024，与另 11 名学生同批次。"
  },
  {
    id: "M-06", personId: "P01", org: "江安市安和健康科技有限公司", type: "随访", date: "2025-10-15",
    doctor: "刘畅", batch: "AH-2025-09",
    conclusion: "服药依从性一般，情绪尚可",
    symptoms: "电话随访 6 分 12 秒。患者称『最近还好』。",
    med: "—",
    followup: "下次随访 2025-11-15",
    revised: [], clues: ["C07"], flag: "conflict",
    note: "随访记录显示为电话随访，随访人当日行程需核对。"
  },
  {
    id: "M-07", personId: "P01", org: "青川县人民医院", type: "系统日志", date: "2025-11-01",
    doctor: "高远", batch: "—",
    conclusion: "批量修改日志",
    symptoms: "—",
    med: "—",
    followup: "—",
    revised: [
      { field: "涉及档案", from: "M-04 / M-08 / M-10", to: "（三条同日修改）", at: "2025-11-01 02:14:37 — 02:20:11", account: "NULL-07" }
    ],
    clues: ["C06"], flag: "modified",
    note: "同一流程账号在 6 分钟内修改了医院、学校、评估机构三条记录。"
  },
  {
    id: "M-08", personId: "P01", org: "青川县第一中学", type: "校内记录", date: "2025-10-28",
    doctor: "王慧", batch: "MR-2025-A",
    conclusion: "学生情绪波动，已与家长沟通",
    symptoms: "约谈记录：学生称自己『已经死了』，不愿多谈。",
    med: "—",
    followup: "建议家长带其就医",
    revised: [
      { field: "记录内容", from: "学生明确表示自己已死亡，建议家长立即带其就诊，并告知存在自伤风险", to: "学生情绪波动，已与家长沟通", at: "2025-11-01 02:16:05", account: "NULL-07" }
    ],
    clues: ["C13"], flag: "modified",
    note: "校方心理记录被修改，原件仅存于设备镜像。"
  },
  {
    id: "M-09", personId: "P01", org: "江安市安和健康科技有限公司", type: "体检", date: "2025-09-12",
    doctor: "刘畅", batch: "AH-2025-09",
    conclusion: "一般体检未见明显异常",
    symptoms: "身高 178cm，体重 61kg；血压 108/70。",
    med: "—",
    followup: "情绪量表偏高，建议随访",
    revised: [], clues: [], flag: "normal",
    note: "体检由安和健康承接，与县医院数据同批上传。"
  },
  {
    id: "M-10", personId: "P01", org: "江安市明理评估档案服务中心", type: "归档", date: "2025-10-30",
    doctor: "郑文", batch: "MR-2025-A",
    conclusion: "MR-2025-A 批次归档，共 12 人",
    symptoms: "—",
    med: "—",
    followup: "—",
    revised: [
      { field: "批次备注", from: "本批次含 3 例需重点随访对象", to: "本批次均为常规随访", at: "2025-11-01 02:20:11", account: "NULL-07" }
    ],
    clues: ["C11"], flag: "modified",
    note: "同批次 12 名学生中，有 3 人来自县一中高三（7）班。"
  }
];
