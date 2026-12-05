/* 关系条目 + 时间线 */
var RELS = [
  { id: "R-01", a: "P01", b: "P02", type: "家属", date: "2006-04-17", src: "户籍档案", batch: "—", cross: false },
  { id: "R-02", a: "P01", b: "P03", type: "家属", date: "2006-04-17", src: "户籍档案", batch: "—", cross: false },
  { id: "R-03", a: "P02", b: "P03", type: "家属", date: "2003-11-08", src: "户籍档案", batch: "—", cross: false },
  { id: "R-04", a: "P01", b: "P04", type: "同学", date: "2024-09-01", src: "学籍档案", batch: "MR-2025-A", cross: false },
  { id: "R-05", a: "P01", b: "P05", type: "师生", date: "2024-09-01", src: "学籍档案", batch: "MR-2025-A", cross: false },
  { id: "R-06", a: "P01", b: "P06", type: "就诊", date: "2025-08-12", src: "M-01", batch: "MR-2025-A", cross: false },
  { id: "R-07", a: "P05", b: "P08", type: "同学", date: "2007-09-01", src: "学籍档案（江安师专）", batch: "—", cross: false, note: "王慧与孙立为江安师专 2007 级同班同学。" },
  { id: "R-08", a: "P08", b: "O03", type: "同事", date: "2021-06-01", src: "社保参保记录", batch: "AH-2025-09", cross: true, note: "孙立在安和健康项目二部任职。" },
  { id: "R-09", a: "P08", b: "O04", type: "外包对接", date: "2023-03-15", src: "明理顾问名单", batch: "MR-2025-A", cross: true, note: "孙立同时出现在明理评估的外部顾问名单中。" },
  { id: "R-10", a: "P07", b: "O03", type: "同事", date: "2024-05-10", src: "社保参保记录", batch: "AH-2025-09", cross: false },
  { id: "R-11", a: "P07", b: "O01", type: "外包对接", date: "2025-09-01", src: "派驻记录", batch: "AH-2025-09", cross: true, note: "安和健康派驻县医院随访室，刘畅为驻点人员。" },
  { id: "R-12", a: "P09", b: "P10", type: "外包对接", date: "2025-07-01", src: "数据交接单", batch: "MR-2025-A", cross: true, note: "明理与县医院信息科每月交接随访数据。" },
  { id: "R-13", a: "P04", b: "P05", type: "同学", date: "2024-09-01", src: "学籍档案", batch: "MR-2025-A", cross: false },
  { id: "R-14", a: "P01", b: "O03", type: "随访", date: "2025-10-15", src: "M-06", batch: "AH-2025-09", cross: true }
];

var EVENTS = [
  { id: "E-01", date: "2025-08-12", type: "就医", title: "首诊：焦虑状态", person: "P01", src: "M-01", conflict: false, note: "县医院心理门诊，赵敏。" },
  { id: "E-02", date: "2025-09-03", type: "就医", title: "复诊：首次出现『已死』表述", person: "P01", src: "M-02", conflict: false, note: "未进入正式诊断。" },
  { id: "E-03", date: "2025-09-12", type: "体检", title: "安和健康体检", person: "P01", src: "M-09", conflict: false, note: "情绪量表偏高，建议随访。" },
  { id: "E-04", date: "2025-09-24", type: "评估", title: "心理评估：伴臆想倾向", person: "P01", src: "M-05", conflict: false, note: "明理标准模板，同批次 12 人。" },
  { id: "E-05", date: "2025-10-15", type: "随访", title: "电话随访（刘畅）", person: "P01", src: "M-06", conflict: true, note: "随访人当日在外地参加市级培训，电话随访存疑。" },
  { id: "E-06", date: "2025-10-27", type: "异动", title: "陈冉向班主任反映", person: "P04", src: "M-08", conflict: false, note: "『他说自己已经死了』。" },
  { id: "E-07", date: "2025-10-28", type: "就医", title: "复诊（记录后被修改）", person: "P01", src: "M-04", conflict: true, note: "原结论含『建议精神科会诊，评估自伤风险』。" },
  { id: "E-08", date: "2025-10-28", type: "异动", title: "校方约谈并建档", person: "P05", src: "M-08", conflict: false, note: "班主任王慧填写校内心理记录。" },
  { id: "E-09", date: "2025-10-29", type: "发帖", title: "论坛帖：我已经死了", person: "P01", src: "F-03", conflict: false, note: "帖文后被锁定。" },
  { id: "E-10", date: "2025-10-30", type: "记录修改", title: "MR-2025-A 批次归档", person: "P09", src: "M-10", conflict: false, note: "批次备注后被修改。" },
  { id: "E-11", date: "2025-10-31", type: "异动", title: "22:40 离家（监控）", person: "P01", src: "监控摘要", conflict: true, note: "家长称其当晚在家，与监控不符。" },
  { id: "E-12", date: "2025-11-01", type: "记录修改", title: "02:14 批量修改病历", person: "P10", src: "M-07", conflict: true, note: "同一账号 NULL-07 修改医院、学校、机构三条记录。" },
  { id: "E-13", date: "2025-11-01", type: "异动", title: "03:14:07 发帖账号注销", person: "P01", src: "F-03", conflict: true, note: "与批量修改同一时段。" },
  { id: "E-14", date: "2025-11-03", type: "现场", title: "09:20 发现尸体", person: "P01", src: "现场记录", conflict: false, note: "砖厂取土区，覆土完整。" },
  { id: "E-15", date: "2025-11-04", type: "定性", title: "初步定性：自杀", person: "P01", src: "案件卷宗", conflict: false, note: "依据：本人挖坑、自埋、既往臆想记录。" }
];
