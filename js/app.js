/* 《臆想》· 警务内网 —— 应用脚本 */
var DB = {
  people: [],
  med: [],
  orgs: [],
  rels: [],
  events: [],
  clues: [],
  casefile: {},
  device: [],
  forum: []
};
if (typeof PEOPLE !== "undefined") DB.people = PEOPLE;
if (typeof MED !== "undefined") DB.med = MED;
if (typeof ORGS !== "undefined") DB.orgs = ORGS;
if (typeof RELS !== "undefined") DB.rels = RELS;
if (typeof EVENTS !== "undefined") DB.events = EVENTS;
if (typeof CLUES !== "undefined") DB.clues = CLUES;
if (typeof CASE !== "undefined") DB.casefile = CASE;
if (typeof DEVICE !== "undefined") DB.device = DEVICE;
if (typeof FORUM !== "undefined") DB.forum = FORUM;

var App = (function () {
  var KEY = "yixiang_state_v1";
  var S = null;

  function load() {
    var def = { login: false, officer: "JN-0837", clues: [], marks: [], queries: 0 };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return def;
      var o = JSON.parse(raw) || {};
      return {
        login: !!o.login,
        officer: o.officer || "JN-0837",
        clues: Array.isArray(o.clues) ? o.clues : [],
        marks: Array.isArray(o.marks) ? o.marks : [],
        queries: typeof o.queries === "number" ? o.queries : 0
      };
    } catch (e) { return def; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function init() { if (!S) S = load(); }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function person(id) { for (var i = 0; i < DB.people.length; i++) if (DB.people[i].id === id) return DB.people[i]; return null; }
  function med(id) { for (var i = 0; i < DB.med.length; i++) if (DB.med[i].id === id) return DB.med[i]; return null; }
  function org(id) { for (var i = 0; i < DB.orgs.length; i++) if (DB.orgs[i].id === id) return DB.orgs[i]; return null; }
  function clue(id) { for (var i = 0; i < DB.clues.length; i++) if (DB.clues[i].id === id) return DB.clues[i]; return null; }
  function ev(id) { for (var i = 0; i < DB.events.length; i++) if (DB.events[i].id === id) return DB.events[i]; return null; }

  function hasClue(id) { return S.clues.indexOf(id) >= 0; }
  function addClue(id) {
    if (hasClue(id)) return false;
    S.clues.push(id); save();
    return true;
  }
  function addMark(id) {
    if (S.marks.indexOf(id) >= 0) return false;
    S.marks.push(id); save();
    return true;
  }
  function bumpQuery() { S.queries++; save(); }

  function statusBadge(st) {
    var cls = "tag";
    if (/已故|已注销/.test(st)) cls += " red";
    else if (/失联/.test(st)) cls += " amber";
    else if (/在校|在案/.test(st)) cls += " green";
    return '<span class="' + cls + '">' + esc(st) + '</span>';
  }

  var NAV = [
    ["dashboard.html", "案件台账"],
    ["person.html", "人员查询"],
    ["medical.html", "档案库"],
    ["org.html", "机构库"],
    ["relation.html", "关联网络"],
    ["timeline.html", "时间线"],
    ["device.html", "设备镜像"],
    ["forum.html", "外部线索"],
    ["clues.html", "线索箱"],
    ["verdict.html", "结案提交"]
  ];

  function shell(active) {
    var nav = NAV.map(function (n) {
      return '<a class="' + (n[0] === active ? "on" : "") + '" href="' + n[0] + '">' + n[1] + "</a>";
    }).join("");
    var d = new Date();
    var clock = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    return '<header class="topbar">' +
      '<div class="brand">江安市 · 青川县公安局 · 警务内网</div>' +
      '<div class="meta">警员 ' + esc(S.officer) + ' · ' + clock + ' · 内网 10.32.7.18 · 本次查询 <b id="qcount">' + S.queries + '</b> 次</div>' +
      '</header><div class="layout"><nav class="side">' + nav +
      '<div class="sidefoot"><a href="logout.html">退出登录</a></div></nav><main id="main"></main></div>';
  }

  function start(page) {
    init();
    if (!S.login && page !== "login" && page !== "index") { location.href = "login.html"; return; }
    document.body.innerHTML = shell(page + ".html");
    var fn = Pages[page];
    if (fn) fn(document.getElementById("main"));
  }

  return {
    state: function () { init(); return S; },
    save: save, esc: esc, start: start, shell: shell,
    person: person, med: med, org: org, clue: clue, ev: ev,
    hasClue: hasClue, addClue: addClue, addMark: addMark, hasMark: function (id) { return S.marks.indexOf(id) >= 0; },
    bumpQuery: bumpQuery, statusBadge: statusBadge,
    DB: DB,
    clueCount: function () { init(); return S.clues.length; },
    markCount: function () { init(); return S.marks.length; },
    reset: function () { S = { login: true, officer: "JN-0837", clues: [], marks: [], queries: 0 }; save(); }
  };
})();

/* ==================== 页面 ==================== */
var Pages = {};

Pages.dashboard = function (m) {
  var c = App.DB.casefile;
  var n = App.clueCount();
  var need = 9;
  m.innerHTML =
    '<div class="pagehead"><h2>案件台账</h2><div class="crumb">工作台 / 案件台账</div></div>' +
    '<div class="cards">' +
    '<div class="card big"><div class="k">在办案件</div><div class="v">' + App.esc(c.id) + '</div><div class="s">' + App.esc(c.title) + '</div>' +
    '<a class="btn" href="case.html">打开卷宗</a></div>' +
    '<div class="card"><div class="k">证据进度</div><div class="v">' + n + ' <small>/ ' + need + '</small></div>' +
    '<div class="bar"><i style="width:' + Math.min(100, n / need * 100) + '%"></i></div></div>' +
    '<div class="card"><div class="k">初步定性</div><div class="v" style="font-size:16px;">' + App.esc(c.initial) + '</div>' +
    '<div class="s">待复核</div></div>' +
    '</div>' +
    '<div class="panel"><div class="ptitle">快捷检索</div>' +
    '<form class="search" onsubmit="location.href=\'person.html?q=\'+encodeURIComponent(this.q.value);return false;">' +
    '<input name="q" placeholder="姓名 / 证件号片段 / 学号 / 手机号"><button>检索</button></form>' +
    '<div class="hint">检索行为计入本次查询计数（仅展示，不生成日志）。</div></div>' +
    '<div class="panel"><div class="ptitle">待办提示</div>' +
    '<ul class="todo">' +
    '<li>确认死者身份，补齐证件号与联系方式</li>' +
    '<li>核对 2025-11-01 凌晨的记录修改</li>' +
    '<li>核对 10-15 随访记录的随访人行程</li>' +
    '<li>把跨机构人员关系连接闭合</li>' +
    '</ul></div>';
};

Pages.case = function (m) {
  var c = App.DB.casefile;
  var rows = c.scene.map(function (s, i) {
    var btn = s.c
      ? (App.hasClue(s.c) ? '<span class="ok">已入线索箱</span>' : '<button class="mini" onclick="Pages.markScene(\'' + s.c + '\')">标记疑点</button>')
      : "";
    return '<tr><td>' + s.id + '</td><td>' + App.esc(s.t) + '</td><td>' + App.esc(s.v) + '</td><td>' + btn + '</td></tr>';
  }).join("");
  var mats = c.materials.map(function (x) {
    return '<a class="mat" href="' + x.href + '"><b>' + App.esc(x.t) + '</b><span>' + App.esc(x.d) + '</span></a>';
  }).join("");
  var legacy = c.legacy.map(function (x) { return "<li>" + App.esc(x) + "</li>"; }).join("");
  m.innerHTML =
    '<div class="pagehead"><h2>卷宗 ' + App.esc(c.id) + '</h2><div class="crumb">案件台账 / 卷宗</div></div>' +
    '<div class="panel"><div class="ptitle">现场概况</div>' +
    '<table class="kv"><tr><th>案发地点</th><td>' + App.esc(c.location) + '</td></tr>' +
    '<tr><th>发现时间</th><td>' + App.esc(c.date) + ' 09:20</td></tr>' +
    '<tr><th>初步定性</th><td>' + App.esc(c.initial) + '</td></tr>' +
    '<tr><th>死者</th><td><span class="muted">待确认</span>　<a href="person.html">前往人员库检索</a></td></tr></table>' +
    '<p class="note">' + App.esc(c.summary) + '</p></div>' +
    '<div class="panel"><div class="ptitle">现场记录</div><table class="grid"><tr><th>编号</th><th>项目</th><th>记录</th><th>操作</th></tr>' + rows + '</table></div>' +
    '<div class="panel"><div class="ptitle">可调取材料</div><div class="mats">' + mats + '</div></div>' +
    '<div class="panel" id="legacy"><div class="ptitle">旧相关卷宗（归档）</div><ul class="todo">' + legacy + '</ul>' +
    '<div class="hint">旧案资料仅作背景，不影响本案件判定。</div></div>';
};

Pages.markScene = function (cid) {
  if (App.addClue(cid)) { location.reload(); }
};

Pages.person = function (m) {
  var q = new URLSearchParams(location.search).get("q") || "";
  var st = new URLSearchParams(location.search).get("st") || "";
  var list = App.DB.people.filter(function (p) {
    if (st && p.status !== st) return false;
    if (!q) return true;
    var hay = [p.name, p.idno, p.phone, p.org, p.dept, p.birth].join(" ");
    return hay.indexOf(q) >= 0;
  });
  var sel = new URLSearchParams(location.search).get("id") || (list[0] && list[0].id);
  var rows = list.map(function (p) {
    return '<tr class="' + (p.id === sel ? "sel" : "") + '" onclick="location.href=\'person.html?id=' + p.id + '&q=' + encodeURIComponent(q) + '\'">' +
      '<td>' + App.esc(p.name) + '</td><td>' + App.esc(p.role) + '</td><td>' + App.statusBadge(p.status) + '</td><td>' + App.esc(p.org) + '</td><td>' + App.esc(p.idno) + '</td></tr>';
  }).join("");
  var detail = "";
  var p = sel ? App.person(sel) : null;
  if (p) {
    var missing = p.missing.length ? '<div class="alert">待调取字段：' + p.missing.map(App.esc).join("、") + '</div>' : "";
    var meds = p.medical.map(function (id) { var r = App.med(id); return r ? '<tr><td>' + r.id + '</td><td>' + r.date + '</td><td>' + App.esc(r.org) + '</td><td>' + App.esc(r.type) + '</td><td>' + App.esc(r.conclusion) + '</td></tr>' : ""; }).join("");
    var rels = p.rel.map(function (id) {
      var r = App.DB.rels.filter(function (x) { return x.id === id; })[0];
      if (!r) return "";
      var other = r.a === p.id ? r.b : r.a;
      var on = App.person(other) || App.org(other);
      return '<tr><td>' + r.id + '</td><td>' + App.esc(r.type) + '</td><td>' + App.esc(on ? on.name : other) + '</td><td>' + App.esc(r.date) + '</td><td>' + App.esc(r.src) + '</td></tr>';
    }).join("");
    var evs = p.timeline.map(function (id) { var e = App.ev(id); return e ? '<li><b>' + e.date + '</b>　' + App.esc(e.title) + '　<span class="muted">' + App.esc(e.src) + '</span></li>' : ""; }).join("");
    detail =
      '<div class="panel"><div class="ptitle">' + App.esc(p.name) + ' · ' + App.esc(p.role) + '　' + App.statusBadge(p.status) + '</div>' +
      '<div class="tabs">' + ["基本信息", "就医评估", "学籍工作", "社交痕迹", "关联人员", "个人时间线"].map(function (t, i) {
        return '<span class="' + (i === 0 ? "on" : "") + '" onclick="Pages.tab(this,' + i + ')">' + t + '</span>';
      }).join("") + '</div>' +
      '<div class="tabpane on"><table class="kv">' +
      '<tr><th>姓名</th><td>' + App.esc(p.name) + '</td><th>性别 / 年龄</th><td>' + App.esc(p.sex) + ' / ' + p.age + '</td></tr>' +
      '<tr><th>证件号</th><td>' + App.esc(p.idno) + '</td><th>出生日期</th><td>' + App.esc(p.birth) + '</td></tr>' +
      '<tr><th>户籍</th><td>' + App.esc(p.hukou) + '</td><th>现住址</th><td>' + App.esc(p.addr) + '</td></tr>' +
      '<tr><th>联系电话</th><td>' + App.esc(p.phone) + '</td><th>家属关系</th><td>' + App.esc(p.family) + '</td></tr>' +
      '<tr><th>单位 / 学校</th><td>' + App.esc(p.org) + '</td><th>部门 / 班级</th><td>' + App.esc(p.dept) + '</td></tr>' +
      '<tr><th>档案批次</th><td>' + App.esc(p.batch) + '</td><th>状态标签</th><td>' + p.tags.map(App.esc).join("、") + '</td></tr>' +
      '</table>' + missing + '<p class="note">' + App.esc(p.summary) + '</p></div>' +
      '<div class="tabpane"><table class="grid"><tr><th>档案号</th><th>日期</th><th>机构</th><th>类型</th><th>结论</th></tr>' + (meds || '<tr><td colspan="5" class="muted">暂无记录</td></tr>') + '</table></div>' +
      '<div class="tabpane"><table class="kv"><tr><th>单位 / 学校</th><td>' + App.esc(p.org) + '</td></tr><tr><th>部门</th><td>' + App.esc(p.dept) + '</td></tr><tr><th>档案批次</th><td>' + App.esc(p.batch) + '</td></tr></table></div>' +
      '<div class="tabpane"><table class="grid"><tr><th>类型</th><th>名称</th><th>备注</th></tr>' +
      (p.device.map(function (id) { var d = App.DB.device.filter(function (x) { return x.id === id; })[0]; return d ? '<tr><td>' + d.type + '</td><td>' + App.esc(d.name) + '</td><td>' + d.items.length + ' 条</td></tr>' : ""; }).join("") || '<tr><td colspan="3" class="muted">暂无</td></tr>') +
      (p.forum.map(function (id) { var f = App.DB.forum.filter(function (x) { return x.id === id; })[0]; return f ? '<tr><td>论坛帖</td><td>' + App.esc(f.title) + '</td><td>' + App.esc(f.status) + '</td></tr>' : ""; }).join("")) +
      '</table></div>' +
      '<div class="tabpane"><table class="grid"><tr><th>编号</th><th>关系</th><th>对象</th><th>日期</th><th>来源</th></tr>' + (rels || '<tr><td colspan="5" class="muted">暂无</td></tr>') + '</table></div>' +
      '<div class="tabpane"><ul class="tl">' + (evs || '<li class="muted">暂无</li>') + '</ul></div>' +
      '</div>';
  }
  m.innerHTML =
    '<div class="pagehead"><h2>人员查询</h2><div class="crumb">工作台 / 人员库</div></div>' +
    '<div class="panel"><form class="search" onsubmit="location.href=\'person.html?q=\'+encodeURIComponent(this.q.value);return false;">' +
    '<input name="q" value="' + App.esc(q) + '" placeholder="姓名 / 证件号片段 / 手机号 / 单位"><button>检索</button></form>' +
    '<div class="filters">状态：' + ["", "在案", "在校", "在案", "已故", "已注销"].filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (s) {
      return '<a class="' + (s === st ? "on" : "") + '" href="person.html?st=' + encodeURIComponent(s) + '">' + (s || "全部") + '</a>';
    }).join("") + '</div></div>' +
    '<div class="panel"><table class="grid"><tr><th>姓名</th><th>角色</th><th>状态</th><th>单位</th><th>证件号</th></tr>' + (rows || '<tr><td colspan="5" class="muted">无结果</td></tr>') + '</table></div>' +
    detail;
};

Pages.tab = function (el, i) {
  var tabs = el.parentNode.querySelectorAll("span");
  for (var k = 0; k < tabs.length; k++) tabs[k].className = "";
  el.className = "on";
  var panes = el.parentNode.parentNode.querySelectorAll(".tabpane");
  for (var j = 0; j < panes.length; j++) panes[j].className = "tabpane";
  panes[i].className = "tabpane on";
};

Pages.medical = function (m) {
  var q = new URLSearchParams(location.search).get("q") || "";
  var list = App.DB.med.filter(function (r) {
    if (!q) return true;
    return [r.id, r.type, r.org, r.conclusion, r.personId].join(" ").indexOf(q) >= 0;
  });
  var sel = new URLSearchParams(location.search).get("id") || (list[0] && list[0].id);
  var rows = list.map(function (r) {
    var p = App.person(r.personId);
    var mark = r.revised.length ? '<span class="flag">有修订</span>' : "";
    return '<tr class="' + (r.id === sel ? "sel" : "") + '" onclick="location.href=\'medical.html?id=' + r.id + '\'">' +
      '<td>' + r.id + '</td><td>' + (p ? App.esc(p.name) : "") + '</td><td>' + App.esc(r.org) + '</td><td>' + App.esc(r.type) + '</td><td>' + r.date + '</td><td>' + App.esc(r.conclusion) + ' ' + mark + '</td></tr>';
  }).join("");
  var detail = "";
  var r = sel ? App.med(sel) : null;
  if (r) {
    var rev = "";
    if (r.revised.length) {
      rev = '<div class="ptitle sub">原值 / 修订对照</div><table class="grid cmp"><tr><th>字段</th><th>原值</th><th>修订值</th><th>修订时间</th><th>流程账号</th></tr>' +
        r.revised.map(function (x) {
          return '<tr><td>' + App.esc(x.field) + '</td><td class="old">' + App.esc(x.from) + '</td><td class="new">' + App.esc(x.to) + '</td><td>' + App.esc(x.at) + '</td><td>' + App.esc(x.account) + '</td></tr>';
        }).join("") + '</table>';
    }
    var btns = r.clues.map(function (cid) {
      var c = App.clue(cid);
      if (!c) return "";
      return App.hasClue(cid)
        ? '<span class="ok">✓ ' + App.esc(c.t) + '</span>'
        : '<button class="mini" onclick="Pages.markClue(\'' + cid + '\')">标记疑点：' + App.esc(c.t) + '</button>';
    }).join(" ");
    detail = '<div class="panel"><div class="ptitle">' + r.id + ' · ' + App.esc(r.type) + '　' + App.esc(r.org) + '　' + r.date + '</div>' +
      '<table class="kv"><tr><th>档案编号</th><td>' + r.id + '</td><th>人员</th><td>' + (App.person(r.personId) ? App.esc(App.person(r.personId).name) : "") + '</td></tr>' +
      '<tr><th>机构</th><td>' + App.esc(r.org) + '</td><th>经办</th><td>' + App.esc(r.doctor) + '</td></tr>' +
      '<tr><th>记录类型</th><td>' + App.esc(r.type) + '</td><th>批次</th><td>' + App.esc(r.batch) + '</td></tr></table>' +
      '<div class="ptitle sub">结论</div><p>' + App.esc(r.conclusion) + '</p>' +
      '<div class="ptitle sub">症状 / 详情</div><p>' + App.esc(r.symptoms) + '</p>' +
      '<div class="ptitle sub">用药</div><p>' + App.esc(r.med) + '</p>' +
      '<div class="ptitle sub">随访</div><p>' + App.esc(r.followup) + '</p>' +
      rev +
      '<div class="ptitle sub">备注</div><p class="note">' + App.esc(r.note) + '</p>' +
      (btns ? '<div class="actions">' + btns + '</div>' : "") +
      '</div>';
  }
  m.innerHTML =
    '<div class="pagehead"><h2>档案库</h2><div class="crumb">工作台 / 病历与评估</div></div>' +
    '<div class="panel"><form class="search" onsubmit="location.href=\'medical.html?q=\'+encodeURIComponent(this.q.value);return false;">' +
    '<input name="q" value="' + App.esc(q) + '" placeholder="档案编号 / 机构 / 结论关键词"><button>检索</button></form></div>' +
    '<div class="panel"><table class="grid"><tr><th>编号</th><th>人员</th><th>机构</th><th>类型</th><th>日期</th><th>结论</th></tr>' + (rows || '<tr><td colspan="6" class="muted">无结果</td></tr>') + '</table></div>' +
    detail;
};

Pages.markClue = function (cid) { if (App.addClue(cid)) location.reload(); };

Pages.org = function (m) {
  var sel = new URLSearchParams(location.search).get("id") || (App.DB.orgs[0] && App.DB.orgs[0].id);
  var rows = App.DB.orgs.map(function (o) {
    return '<tr class="' + (o.id === sel ? "sel" : "") + '" onclick="location.href=\'org.html?id=' + o.id + '\'">' +
      '<td>' + o.id + '</td><td>' + App.esc(o.name) + '</td><td>' + App.esc(o.type) + '</td><td>' + App.esc(o.batch) + '</td></tr>';
  }).join("");
  var o = sel ? App.org(sel) : null;
  var detail = "";
  if (o) {
    var ppl = o.people.map(function (id) { var p = App.person(id); return p ? '<tr><td>' + App.esc(p.name) + '</td><td>' + App.esc(p.role) + '</td><td>' + App.statusBadge(p.status) + '</td></tr>' : ""; }).join("");
    detail = '<div class="panel"><div class="ptitle">' + App.esc(o.name) + '　<span class="muted">' + App.esc(o.type) + '</span></div>' +
      '<table class="kv"><tr><th>地址</th><td>' + App.esc(o.addr) + '</td></tr>' +
      '<tr><th>负责人</th><td>' + App.esc(o.head) + '</td></tr><tr><th>联系方式</th><td>' + App.esc(o.contact) + '</td></tr>' +
      '<tr><th>关联批次</th><td>' + App.esc(o.batch) + '</td></tr></table>' +
      '<p class="note">' + App.esc(o.summary) + '</p>' +
      '<div class="ptitle sub">人员名单</div><table class="grid"><tr><th>姓名</th><th>角色</th><th>状态</th></tr>' + (ppl || '<tr><td colspan="3" class="muted">—</td></tr>') + '</table>' +
      '<div class="ptitle sub">往来记录</div><ul class="todo">' + o.visits.map(function (v) { return "<li>" + App.esc(v) + "</li>"; }).join("") + '</ul>' +
      '<div class="ptitle sub">相关案件</div><ul class="todo">' + o.cases.map(function (v) { return "<li>" + App.esc(v) + "</li>"; }).join("") + '</ul>' +
      '</div>';
  }
  m.innerHTML = '<div class="pagehead"><h2>机构库</h2><div class="crumb">工作台 / 机构档案</div></div>' +
    '<div class="panel"><table class="grid"><tr><th>编号</th><th>机构</th><th>类型</th><th>批次</th></tr>' + rows + '</table></div>' + detail;
};

Pages.relation = function (m) {
  var type = new URLSearchParams(location.search).get("type") || "";
  var list = App.DB.rels.filter(function (r) { return !type || r.type === type; });
  var rows = list.map(function (r) {
    var A = App.person(r.a) || App.org(r.a);
    var B = App.person(r.b) || App.org(r.b);
    var cross = r.cross ? '<span class="flag">跨机构</span>' : "";
    var btn = r.cross
      ? (App.hasClue(r.id === "R-07" ? "C10" : r.id === "R-09" ? "C09" : "") ? '<span class="ok">已入箱</span>' : "")
      : "";
    if (r.id === "R-09" && !App.hasClue("C09")) btn = '<button class="mini" onclick="Pages.markClue(\'C09\')">标记跨机构</button>';
    if (r.id === "R-07" && !App.hasClue("C10")) btn = '<button class="mini" onclick="Pages.markClue(\'C10\')">标记关联</button>';
    return '<tr><td>' + r.id + '</td><td>' + App.esc(A ? A.name : r.a) + '</td><td>' + App.esc(r.type) + '</td><td>' + App.esc(B ? B.name : r.b) + '</td><td>' + App.esc(r.date) + '</td><td>' + cross + '</td><td>' + btn + '</td></tr>';
  }).join("");
  var crossAll = App.DB.rels.filter(function (r) { return r.cross; });
  var crossMarked = crossAll.filter(function (r) { return (r.id === "R-07" && App.hasClue("C10")) || (r.id === "R-09" && App.hasClue("C09")); }).length;
  m.innerHTML = '<div class="pagehead"><h2>关联网络</h2><div class="crumb">工作台 / 人—机构关系</div></div>' +
    '<div class="panel"><div class="filters">类型：' +
    ["", "家属", "同学", "同事", "就诊", "随访", "外包对接"].map(function (t) {
      return '<a class="' + (t === type ? "on" : "") + '" href="relation.html?type=' + encodeURIComponent(t) + '">' + (t || "全部") + '</a>';
    }).join("") + '</div>' +
    '<table class="grid"><tr><th>编号</th><th>A</th><th>关系</th><th>B</th><th>日期</th><th>标记</th><th>操作</th></tr>' + rows + '</table>' +
    '<p class="note">跨机构关系 ' + crossAll.length + ' 条，已标记 ' + crossMarked + ' 条。闭合度：' + (crossMarked >= 2 ? '<span class="ok">已闭合</span>' : '<span class="muted">未闭合</span>') + '</p></div>';
};

Pages.timeline = function (m) {
  var type = new URLSearchParams(location.search).get("type") || "";
  var list = App.DB.events.filter(function (e) { return !type || e.type === type; });
  var items = list.map(function (e) {
    var flag = e.conflict ? '<span class="flag">矛盾</span>' : "";
    var btn = e.conflict
      ? (App.hasMark(e.id) ? '<span class="ok">已标记</span>' : '<button class="mini" onclick="Pages.markEvent(\'' + e.id + '\')">标记矛盾</button>')
      : "";
    if (e.id === "E-11" && !App.hasClue("C14")) btn += ' <button class="mini" onclick="Pages.markClue(\'C14\')">加入线索箱</button>';
    return '<li class="' + (e.conflict ? "conf" : "") + '"><div class="d">' + e.date + '</div>' +
      '<div class="t">' + App.esc(e.title) + ' ' + flag + ' <span class="muted">' + App.esc(e.type) + '</span></div>' +
      '<div class="n">' + App.esc(e.note) + '　<span class="muted">来源：' + App.esc(e.src) + '</span> ' + btn + '</div></li>';
  }).join("");
  m.innerHTML = '<div class="pagehead"><h2>时间线</h2><div class="crumb">工作台 / 事件还原</div></div>' +
    '<div class="panel"><div class="filters">类型：' +
    ["", "就医", "评估", "体检", "随访", "发帖", "异动", "记录修改", "现场", "定性"].map(function (t) {
      return '<a class="' + (t === type ? "on" : "") + '" href="timeline.html?type=' + encodeURIComponent(t) + '">' + (t || "全部") + '</a>';
    }).join("") + '</div><ul class="tl">' + items + '</ul>' +
    '<p class="note">已标记矛盾 ' + App.markCount() + ' 处。矛盾点需自行解释，系统不给结论。</p></div>';
};

Pages.markEvent = function (id) { if (App.addMark(id)) location.reload(); };

Pages.device = function (m) {
  var html = App.DB.device.map(function (d) {
    return '<div class="panel"><div class="ptitle">' + App.esc(d.type) + '　' + App.esc(d.name) + '</div><ul class="todo">' +
      d.items.map(function (i) { return "<li>" + App.esc(i) + "</li>"; }).join("") + '</ul></div>';
  }).join("");
  m.innerHTML = '<div class="pagehead"><h2>设备镜像</h2><div class="crumb">工作台 / 设备与外部线索</div></div>' + html;
};

Pages.forum = function (m) {
  var sel = new URLSearchParams(location.search).get("id") || "";
  var rows = App.DB.forum.map(function (f) {
    return '<tr class="' + (f.id === sel ? "sel" : "") + '" onclick="location.href=\'forum.html?id=' + f.id + '\'">' +
      '<td>' + f.id + '</td><td>' + App.esc(f.title) + '</td><td>' + App.esc(f.author) + '</td><td>' + f.date + '</td><td>' + App.statusBadge(f.status) + '</td></tr>';
  }).join("");
  var detail = "";
  var f = sel ? App.DB.forum.filter(function (x) { return x.id === sel; })[0] : null;
  if (f) {
    detail = '<div class="panel"><div class="ptitle">' + App.esc(f.title) + '</div>' +
      '<table class="kv"><tr><th>作者</th><td>' + App.esc(f.author) + '</td><th>日期</th><td>' + f.date + '</td></tr>' +
      '<tr><th>状态</th><td>' + App.statusBadge(f.status) + '</td><th>回复</th><td>' + f.replies + '</td></tr>' +
      (f.account ? '<tr><th>账号</th><td colspan="3">' + App.esc(f.account) + '</td></tr>' : "") + '</table>' +
      '<p>' + App.esc(f.summary) + '</p>' +
      (f.detail ? '<pre class="pre">' + App.esc(f.detail) + '</pre>' : "") +
      (f.id === "F-03" ? (App.hasClue("C12") ? '<div class="actions"><span class="ok">✓ 已加入线索箱</span></div>' : '<div class="actions"><button class="mini" onclick="Pages.markClue(\'C12\')">标记：账号注销时间</button></div>') : "") +
      '</div>';
  }
  m.innerHTML = '<div class="pagehead"><h2>外部线索</h2><div class="crumb">工作台 / 论坛缓存</div></div>' +
    '<div class="panel"><table class="grid"><tr><th>编号</th><th>标题</th><th>作者</th><th>日期</th><th>状态</th></tr>' + rows + '</table></div>' + detail;
};

Pages.clues = function (m) {
  var cats = ["现场矛盾", "病历疑点", "用药随访", "人员机构", "记录修改", "外部旁证"];
  var got = App.state().clues;
  var blocks = cats.map(function (c) {
    var items = App.DB.clues.filter(function (x) { return x.cat === c; });
    var rows = items.map(function (x) {
      var has = got.indexOf(x.id) >= 0;
      return '<tr class="' + (has ? "got" : "") + '"><td>' + x.id + '</td><td>' + App.esc(x.t) + '</td>' +
        '<td>' + (has ? '<a href="' + x.page + '">' + App.esc(x.src) + '</a>' : '<span class="muted">未收集</span>') + '</td>' +
        '<td>' + (has ? "✓" : "") + '</td></tr>';
    }).join("");
    return '<div class="panel"><div class="ptitle">' + c + '　<span class="muted">' + items.filter(function (x) { return got.indexOf(x.id) >= 0; }).length + ' / ' + items.length + '</span></div>' +
      '<table class="grid"><tr><th>编号</th><th>证据</th><th>来源</th><th>状态</th></tr>' + rows + '</table></div>';
  }).join("");
  m.innerHTML = '<div class="pagehead"><h2>线索箱</h2><div class="crumb">工作台 / 证据汇总</div></div>' +
    '<div class="panel"><div class="ptitle">总进度</div><div class="v">' + got.length + ' <small>/ ' + App.DB.clues.length + '</small></div>' +
    '<div class="bar"><i style="width:' + (got.length / App.DB.clues.length * 100) + '%"></i></div>' +
    '<p class="note">证据按编号回溯原始档案。结案前请确认：病历修改、随访行程、跨机构人员三类证据是否齐全。</p></div>' + blocks;
};

Pages.verdict = function (m) {
  var got = App.state().clues;
  var has = function (id) { return got.indexOf(id) >= 0; };
  var core = has("C04") && has("C07") && has("C09");
  var enough = got.length >= 9;
  var marks = App.markCount();
  var ready = core && enough && marks >= 2;
  var list = ["C04", "C07", "C09"].map(function (id) {
    var c = App.clue(id);
    return '<li>' + (has(id) ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>') + ' ' + App.esc(c.t) + '</li>';
  }).join("");
  m.innerHTML = '<div class="pagehead"><h2>结案提交</h2><div class="crumb">工作台 / 复核</div></div>' +
    '<div class="panel"><div class="ptitle">证据进度</div>' +
    '<div class="v">' + got.length + ' <small>/ 9</small>　矛盾标记 ' + marks + ' <small>/ 2</small></div>' +
    '<ul class="todo">' + list + '</ul>' +
    '<div class="hint">' + (ready ? "证据链完整，可提交独立复核。" : "证据链尚不完整，提交按钮不可用。") + '</div></div>' +
    '<div class="panel"><div class="ptitle">收尾方式</div><div class="actions">' +
    '<button class="btn ' + (ready ? "" : "disabled") + '" ' + (ready ? 'onclick="Pages.ending(\'good\')"' : "disabled") + '>提交独立复核</button>' +
    '<button class="btn ghost" onclick="Pages.ending(\'keep\')">维持原案</button>' +
    '<button class="btn ghost" onclick="Pages.ending(\'public\')">公开材料</button>' +
    '<button class="btn ghost" onclick="Pages.ending(\'exit\')">退出调查</button>' +
    '</div></div><div id="endbox"></div>';
};

Pages.ending = function (k) {
  var T = {
    good: "<h3>独立复核</h3><p>你把病历原件、修订日志、随访记录与跨机构人员名单整理成三册，送交市局法制部门与第三方评估机构。</p><p>两周后，M-04 的修订被认定无效，周砚的诊断结论恢复为「存在现实检验障碍，建议精神科会诊」。</p><p>MR-2025-A 批次被整体暂缓，安和健康与明理评估的顾问名单被要求说明。王慧被停职配合调查。</p><p class='dim'>承者簿、0471 这些旧名字，没有出现在任何一份新文件里。它们只是旧卷宗里的一行字。</p>",
    keep: "<h3>维持原案</h3><p>你在结案报告上签字：自杀，情绪与精神因素。</p><p>卷宗被归档、脱敏，周砚的名字变成「周某」，档案批次号被抹去。</p><p>一个月后，县一中又有三名学生进入随访名单。</p>",
    public: "<h3>公开材料</h3><p>你把部分截图发到了本地论坛。</p><p>两天后，帖子被删除，你的账号被标记为「异常输入源」。</p><p>第三天，你收到一份《警务人员心理关怀随访通知》。</p>",
    exit: "<h3>退出调查</h3><p>你把卷宗退回，申请回避。</p><p>系统提示：本次调查已终止，相关人员信息转入常规随访名单。</p><p>周一，你收到一条短信：<b>欢迎加入 AH-2025-09 批次。</b></p>"
  };
  var box = document.getElementById("endbox");
  if (box) box.innerHTML = '<div class="panel end">' + (T[k] || "") + '<div class="actions"><a class="btn" href="dashboard.html">返回工作台</a><button class="btn ghost" onclick="App.reset();location.href=\'dashboard.html\'">重置本局</button></div></div>';
  window.scrollTo(0, document.body.scrollHeight);
};
