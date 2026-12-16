/* ===========================================================
   OSS 숲마을 · app.js
   화면 · 모달 · 이벤트
   =========================================================== */
(function () {
  "use strict";

  var S = window.Store, A = window.Art;
  var root = document.getElementById("app");
  var modalRoot = document.getElementById("modalRoot");
  var toastRoot = document.getElementById("toastRoot");
  var started = false;

  var ui = {
    tab: "home",
    authTab: "login",
    signupRole: "",
    signupKids: [],
    draft: { lang: "ko", title: "", pages: "", finished: false, thought: "", missionAnswer: "", mission: "" },
    openCmts: {},
    rankMetric: "total",
    guideTab: "kid",
    modal: null,
    feedLimit: 20,
    authForm: { name: "", pin: "", code: "", sname: "", spin: "", scode: "" },
    visitId: null,
    pos: {
      garden: { x: 330, y: 334 },
      visit: { x: 330, y: 334 },
      village: { x: 330, y: 356 }
    },
    petPos: {
      garden: { x: 298, y: 342 },
      visit: { x: 298, y: 342 },
      village: { x: 298, y: 362 }
    },
    placeMode: false,
    placeSelected: "",
    dragging: false,
    pendingRender: false,
    avatarDraft: null
  };
  var isTouch = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

  var MISSIONS = [
    "주인공에게 한마디 해 보기",
    "가장 기억에 남는 영어 문장 1개 적기",
    "결말을 내 마음대로 바꿔 보기",
    "내가 주인공이라면 어떻게 했을까?",
    "이 책을 한 문장으로 소개하기",
    "가장 마음에 든 장면 그려 보기 (말로 설명)",
    "새로 알게 된 단어 3개 적기",
    "주인공에게 물어보고 싶은 질문 1개",
    "책 속 장소에 간다면 뭘 하고 놀까?",
    "친구에게 이 책을 추천하는 말",
    "오늘 읽은 부분에서 웃긴 장면",
    "주인공과 나의 닮은 점 하나",
    "이 책의 제목을 바꾼다면?",
    "가장 무서웠거나 긴장된 순간",
    "내가 가장 좋아하는 등장인물과 이유",
    "이야기가 계속된다면 다음 장면",
    "책에서 배운 점 하나",
    "주인공에게 선물을 준다면 무엇?",
    "그림이 마음에 든 페이지 설명",
    "오늘 읽은 책을 색으로 표현하면?",
    "주인공의 하루를 내 하루와 비교",
    "이 책을 읽고 떠오른 노래나 영화",
    "가족에게 들려줄 3줄 요약",
    "다음에 읽고 싶은 책 한 권"
  ];

  /* ---------- 공통 ---------- */
  function esc(s) { return A.esc(s); }
  function $(s) { return document.querySelector(s); }
  function ago(ts) {
    var d = Date.now() - (ts || 0);
    if (d < 60000) return "방금";
    if (d < 3600000) return Math.floor(d / 60000) + "분 전";
    if (d < 86400000) return Math.floor(d / 3600000) + "시간 전";
    if (d < 604800000) return Math.floor(d / 86400000) + "일 전";
    var t = new Date(ts);
    return (t.getMonth() + 1) + "/" + t.getDate();
  }
  function remain(ms) {
    if (ms <= 0) return "다 자랐어요!";
    var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    if (h > 0) return h + "시간 " + m + "분 남음";
    return Math.max(1, m) + "분 남음";
  }
  function toast(msg, kind) {
    var el = document.createElement("div");
    el.className = "toast" + (kind ? " " + kind : "");
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity .3s"; el.style.opacity = "0";
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, 2400);
  }
  function roleLabel(r) {
    return r === "admin" ? "총 관리자" : r === "sub" ? "부관리자" : r === "parent" ? "학부모" : "아이";
  }
  function rolePill(r) {
    var cls = r === "admin" ? "gold" : r === "sub" ? "mint" : r === "parent" ? "ko" : "en";
    return '<span class="pill ' + cls + '">' + roleLabel(r) + "</span>";
  }
  function initial(name) { return String(name || "?").slice(0, 1); }
  function ava(m) {
    return '<span class="ava" style="background:' + (m.color || "#2D6A4F") + '">' + esc(initial(m.name)) + "</span>";
  }
  function cropTile(seedId, stage) {
    return '<svg viewBox="-30 -54 60 62" width="58" height="60" aria-hidden="true">' + A.crop(seedId, stage) + "</svg>";
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtClock(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return pad2(h) + ":" + pad2(m) + ":" + pad2(ss);
  }
  function fmtMin(mins) {
    mins = Math.max(0, Math.floor(mins || 0));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h > 0) return h + "시간" + (m > 0 ? " " + m + "분" : "");
    return m + "분";
  }
  function charSvg(av, size) {
    av = av || {};
    return '<svg class="char-svg" viewBox="-24 -88 48 92" width="' + size + '" height="' + Math.round(size * 92 / 48) + '" aria-hidden="true">' +
      A.character({ color: av.color, hat: av.hat }) + "</svg>";
  }
  function charSvgOf(member, size) {
    if (!member) return charSvg({ color: "#2D6A4F", hat: "none" }, size);
    return charSvg(S.avatarOf(member), size);
  }
  function joystickHtml() {
    return '<div class="joystick" data-no-move aria-hidden="true"><div class="joy-base"><span class="joy-arrow up">▲</span><span class="joy-arrow down">▼</span><span class="joy-arrow left">◀</span><span class="joy-arrow right">▶</span><div class="joy-knob"></div></div><span class="joy-label">조이스틱</span></div>';
  }
  function tapMarkHtml() {
    return "";
  }

  /* ---------- 로그인/가입 ---------- */
  function authView() {
    var st = S.state;
    var code = st.config ? st.config.code : "OSS2026";
    var kids = S.liveMembers().filter(function (m) { return m.role === "kid" || m.role === "parent"; });
    var h = [];
    h.push('<div class="auth"><div class="auth-card">');
    h.push('<div class="auth-flags">🇨🇦 🇰🇷</div>');
    h.push('<div class="auth-hero">');
    h.push('<div class="mark"><svg viewBox="0 0 64 64"><path d="M32 4l22 16-9 34H19L10 20z" fill="#fff" opacity=".18"/><path d="M32 14l11 9-4.5 21h-13L21 25z" fill="#DFF6E7"/><path d="M32 26l4 4-2 9h-4l-2-9z" fill="#2D6A4F"/></svg></div>');
    h.push('<div><div class="auth-title">OSS 숲마을</div><div class="auth-sub">영어책 🇨🇦 · 한국책 🇰🇷 함께 읽는 우리 마을</div></div>');
    h.push("</div>");
    h.push('<div class="auth-note">초대코드 <b>' + esc(code) + '</b> 로 들어와요.<br>이름과 4자리 PIN만 정하면 바로 시작!</div>');
    h.push('<div class="auth-tabs" role="tablist">');
    h.push('<button type="button" role="tab" aria-selected="' + (ui.authTab === "login") + '" data-act="auth:tab" data-tab="login">로그인</button>');
    h.push('<button type="button" role="tab" aria-selected="' + (ui.authTab === "signup") + '" data-act="auth:tab" data-tab="signup">처음 가입</button>');
    h.push("</div>");

    if (ui.authTab === "login") {
      h.push('<div class="field"><label for="authName">이름</label>');
      h.push('<input class="input" id="authName" placeholder="예) 지윤, 서준" autocomplete="off" maxlength="12" value="' + esc(ui.authForm.name) + '"></div>');
      h.push('<div class="field"><label for="authPin">4자리 PIN</label>');
      h.push('<input class="input" id="authPin" placeholder="••••" inputmode="numeric" maxlength="4" type="password" autocomplete="off" value="' + esc(ui.authForm.pin) + '"></div>');
      h.push('<div class="field"><label for="authCode">모임 코드</label>');
      h.push('<input class="input" id="authCode" value="' + esc(ui.authForm.code || code) + '" maxlength="12" autocomplete="off"></div>');
      h.push('<div class="err" id="authErr"></div>');
      h.push('<button class="btn block" data-act="auth:login">숲마을 들어가기 🌳</button>');
      h.push('<p class="tiny muted" style="text-align:center;margin-top:12px">처음이면 <b>처음 가입</b> 탭에서 이름과 PIN을 만들어요.</p>');
    } else {
      h.push('<div class="field"><label>나는</label><div class="role-grid">');
      h.push('<button class="role-card" aria-pressed="' + (ui.signupRole === "kid") + '" data-act="auth:role" data-role="kid"><strong>🌱 아이</strong><span>책 읽고 마을 꾸미기</span></button>');
      h.push('<button class="role-card" aria-pressed="' + (ui.signupRole === "parent") + '" data-act="auth:role" data-role="parent"><strong>🏡 학부모</strong><span>자녀와 함께 참여</span></button>');
      h.push("</div></div>");

      if (ui.signupRole === "parent" && kids.length) {
        h.push('<div class="field"><label>내 자녀 (여러 명 선택 가능)</label><div class="kidpick">');
        kids.forEach(function (k) {
          var on = ui.signupKids.indexOf(k.id) >= 0;
          h.push('<button type="button" aria-pressed="' + on + '" data-act="auth:kid" data-id="' + k.id + '">' + esc(k.name) + " · " + roleLabel(k.role) + "</button>");
        });
        h.push("</div></div>");
      } else if (ui.signupRole === "parent") {
        h.push('<p class="tiny muted" style="margin:-4px 0 10px">아직 아이가 가입하지 않았다면 나중에 다시 연결할 수 있어요.</p>');
      }

      h.push('<div class="field"><label for="signupName">이름</label>');
      h.push('<input class="input" id="signupName" placeholder="숲마을에서 부를 이름" autocomplete="off" maxlength="12" value="' + esc(ui.authForm.sname) + '"></div>');
      h.push('<div class="field"><label for="signupPin">4자리 PIN</label>');
      h.push('<input class="input" id="signupPin" placeholder="••••" inputmode="numeric" maxlength="4" type="password" autocomplete="off" value="' + esc(ui.authForm.spin) + '"></div>');
      h.push('<div class="field"><label for="signupCode">모임 코드</label>');
      h.push('<input class="input" id="signupCode" value="' + esc(ui.authForm.scode || code) + '" maxlength="12" autocomplete="off"></div>');
      h.push('<div class="err" id="authErr"></div>');
      h.push('<button class="btn mint block" data-act="auth:signup">가입하고 시작하기</button>');
    }
    h.push("</div></div>");
    return h.join("");
  }

  function authLogin() {
    var r = S.login({
      name: (document.getElementById("authName") || {}).value,
      pin: (document.getElementById("authPin") || {}).value,
      code: (document.getElementById("authCode") || {}).value
    });
    if (!r.ok) { setErr(r.msg); return; }
    ui.authForm = { name: "", pin: "", code: "", sname: "", spin: "", scode: "" };
    ui.tab = "home";
    render();
    toast("환영해요, " + S.me().name + "님! 🌳", "good");
  }
  function authSignup() {
    var role = ui.signupRole;
    if (!role) { setErr("아이 / 학부모 중에서 골라 주세요"); return; }
    var r = S.signup({
      name: (document.getElementById("signupName") || {}).value,
      pin: (document.getElementById("signupPin") || {}).value,
      code: (document.getElementById("signupCode") || {}).value,
      role: role,
      kids: ui.signupKids
    });
    if (!r.ok) { setErr(r.msg); return; }
    S.session.set(r.id);
    ui.authForm = { name: "", pin: "", code: "", sname: "", spin: "", scode: "" };
    ui.signupRole = ""; ui.signupKids = [];
    ui.tab = "home";
    render();
    toast("가입 완료! 숲마을에 오신 것을 환영해요 🌱", "good");
  }
  function setErr(msg) {
    var el = document.getElementById("authErr");
    if (el) el.textContent = msg || "";
  }

  /* ---------- 상단 ---------- */
  var TABS = [
    { id: "home", label: "마을", icon: "🏡" },
    { id: "village", label: "산책", icon: "🏘️" },
    { id: "feed", label: "독서록", icon: "📖" },
    { id: "garden", label: "내 숲", icon: "🌱" },
    { id: "rank", label: "순위", icon: "🏆" },
    { id: "settings", label: "설정", icon: "⚙️" }
  ];

  function syncBadge() {
    var s = S._failures ? "offline" : (S._pushTimer ? "saving" : "live");
    var label = s === "offline" ? "오프라인" : s === "saving" ? "저장 중" : "실시간";
    return '<div class="sync-badge" data-s="' + s + '" title="같은 마을 친구들과 실시간으로 이어져 있어요"><span class="dot"></span><span>' + label + "</span></div>";
  }

  function topbar(me) {
    var h = [];
    h.push('<div class="topbar">');
    h.push('<div class="brand">');
    h.push('<div class="brand-mark"><svg viewBox="0 0 64 64"><path d="M32 6l20 15-8.5 31H20.5L12 21z" fill="#fff" opacity=".16"/><path d="M32 15l10 8-4 19h-12l-4-19z" fill="#DFF6E7"/><path d="M32 26l3.5 3.5-1.8 8h-3.4l-1.8-8z" fill="#2D6A4F"/></svg></div>');
    h.push('<div class="brand-text"><div class="brand-title">OSS 숲마을</div><div class="brand-sub">🇨🇦 영어책 · 🇰🇷 한국책 함께 읽는 마을</div></div>');
    h.push("</div>");
    h.push('<div class="topbar-right">');
    h.push(syncBadge());
    h.push('<button class="chip-who" data-act="tab" data-tab="settings">' +
      '<span class="ava" style="background:' + (me.color || "#2D6A4F") + '">' + esc(initial(me.name)) + "</span>" +
      '<span class="nm">' + esc(me.name) + "</span></button>");
    h.push("</div></div>");
    return h.join("");
  }

  function navTabs(where) {
    var h = [];
    if (where === "top") {
      h.push('<nav class="tabs" aria-label="숲마을 메뉴">');
      TABS.forEach(function (t) {
        h.push('<button data-act="tab" data-tab="' + t.id + '" aria-current="' + (ui.tab === t.id) + '"><span>' + t.icon + "</span>" + t.label + "</button>");
      });
      h.push("</nav>");
    } else {
      h.push('<nav class="bottomnav" aria-label="숲마을 메뉴"><div class="bottomnav-inner">');
      TABS.forEach(function (t) {
        h.push('<button class="navbtn" data-act="tab" data-tab="' + t.id + '" aria-current="' + (ui.tab === t.id) + '"><span class="ic">' + t.icon + '</span><span class="lb">' + t.label + "</span></button>");
      });
      h.push("</div></nav>");
    }
    return h.join("");
  }

  /* ---------- 홈 ---------- */
  function homeView(me) {
    var now = Date.now();
    var ms = S.monthStats(now);
    var goal = S.state.config.goal || 100;
    var stage = S.villageStage(now);
    var stageName = S.CATALOG.stageNames[stage - 1];
    var pct = Math.min(100, Math.round(ms.count / goal * 100));
    var nextName = S.CATALOG.stageNames[Math.min(9, stage)] || stageName;
    var myPts = S.points(me.id);
    var myStats = S.stats(me.id);
    var dbl = S.activeDouble(now);
    var notices = S.notices();
    var recent = S.liveLogs().slice(0, 3);

    var h = [];
    h.push('<main class="view" id="view">');
    h.push('<div class="home-grid"><div class="col">');

    // 히어로
    h.push('<section class="hero"><div class="hero-art">' + A.village(stage) + "</div>");
    h.push('<div class="hero-body">');
    h.push('<div class="hero-kicker">🍁 우리 마을 ' + stage + "단계 · " + stageName + "</div>");
    h.push("<h1>" + (ms.count >= goal ? "목표 달성! 마을이 반짝여요 ✨" : "이번 달, 함께 " + goal + "권을 읽어요") + "</h1>");
    h.push('<p class="desc">' + (ms.count >= goal
      ? "이번 달 " + ms.count + "권을 읽었어요. 다음 달도 우리 숲은 자랍니다."
      : "지금 " + ms.count + "권 · " + Math.max(0, goal - ms.count) + "권 더 읽으면 " + nextName + "!") + "</p>");
    h.push('<div class="prog"><div class="prog-top"><b>' + ms.count + "</b> / " + goal + '권 <span class="muted small" style="margin-left:auto">' + pct + "%</span></div>");
    h.push('<div class="prog-bar"><div class="prog-fill" style="width:' + pct + '%"></div></div>');
    h.push('<div class="prog-stages">');
    for (var i = 1; i <= 10; i++) h.push('<span class="' + (i <= stage ? "on" : "") + '">' + i + "</span>");
    h.push("</div></div></div></section>");

    // 통계
    h.push('<div class="stat-row">');
    h.push('<div class="stat"><div class="k">📚 이번 달</div><div class="v">' + ms.count + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🌍 마을 전체</div><div class="v">' + S.totalBooks() + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🍁 내 포인트</div><div class="v">' + myPts.toLocaleString() + '<small>P</small></div></div>');
    h.push("</div>");

    // 이벤트
    if (dbl) {
      h.push('<div class="card tight" style="background:linear-gradient(120deg,#FDF1E4,#FBE9E6);border-color:#F3D3C8">' +
        '<div class="row"><span style="font-size:20px">🍁</span>' +
        '<div class="grow"><div style="font-weight:900;font-size:13.5px">독서포인트 2배 이벤트 중!</div>' +
        '<div class="tiny muted">한국책 300P · 영어책 400P · ' + remain(dbl.to - now) + "</div></div>" +
        '<button class="btn sm maple" data-act="tab" data-tab="feed">기록하기</button></div></div>');
    }

    // 공지
    h.push('<section class="card"><div class="card-head"><h2>📣 마을 소식</h2>');
    if (me.role === "admin" || me.role === "sub") h.push('<span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="settings">공지 쓰기</button></span>');
    h.push("</div>");
    if (!notices.length) {
      h.push('<div class="empty"><span class="big">📭</span>아직 공지가 없어요.</div>');
    } else {
      h.push('<div class="list">');
      notices.slice(0, 3).forEach(function (n) {
        h.push('<button class="list-item" data-act="notice:open" data-id="' + n.id + '" style="text-align:left">' +
          '<span style="font-size:17px">' + (n.pinned ? "📌" : "📣") + "</span>" +
          '<span class="grow" style="min-width:0"><span style="display:block;font-weight:800;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(n.title) + "</span>" +
          '<span class="tiny muted">' + esc(n.authorName || "") + " · " + ago(n.ts) + "</span></span>" +
          '<span style="color:#B4BAB0">›</span></button>');
      });
      h.push("</div>");
    }
    h.push("</section>");

    // 최근 독서록
    h.push('<section class="card"><div class="card-head"><h2>📖 최근 독서록</h2><span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="feed">전체 보기</button></span></div>');
    if (!recent.length) {
      h.push('<div class="empty"><span class="big">🌱</span>첫 독서록의 주인공이 되어 보세요!</div>');
    } else {
      h.push('<div class="list">');
      recent.forEach(function (l) {
        h.push('<button class="list-item" data-act="tab" data-tab="feed" style="text-align:left">' +
          '<span class="pill ' + l.lang + '">' + (l.lang === "en" ? "🇨🇦" : "🇰🇷") + "</span>" +
          '<span class="grow" style="min-width:0"><span style="display:block;font-weight:800;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(l.title) + "</span>" +
          '<span class="tiny muted">' + esc(l.name) + " · " + ago(l.ts) + "</span></span>" +
          '<span class="pill mint">+' + l.points + "P</span></button>");
      });
      h.push("</div>");
    }
    h.push("</section>");
    h.push("</div>"); // col

    // 오른쪽 열
    h.push('<div class="col">');
    var readingNow = 0;
    S.CATALOG.seats.forEach(function (sd) { var sv = S.seatState(sd.id, now); if (!sv.empty) readingNow++; });
    h.push('<section class="card tight" style="background:linear-gradient(125deg,#EAF7EF,#FDF3EE);border-color:#D9EFE1">' +
      '<div class="row"><span style="font-size:24px">🏘️</span><div class="grow"><div style="font-weight:900;font-size:14px">마을 산책 &amp; ☕ 스터디카페</div>' +
      '<div class="tiny muted">친구 집에 놀러 가고, 스터디카페에서 함께 책을 읽어요' + (readingNow ? ' · 지금 ' + readingNow + '명 독서 중!' : '') + '</div></div></div>' +
      '<div class="row" style="margin-top:10px;gap:6px"><button class="btn sm grow" data-act="tab" data-tab="village">🏘️ 마을 산책</button>' +
      '<button class="btn sm maple grow" data-act="tab" data-tab="cafe">☕ 스터디카페</button></div></section>');
    var g = S.gardenOf(me.id);
    var placedItems = S.gardenItems(g);
    var plots = [];
    for (var pi = 0; pi < S.CATALOG.plotCount; pi++) plots.push(S.plotView(g, pi, now));
    h.push('<section class="card tight"><div class="card-head"><h2>🌱 내 숲</h2>' +
      '<span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="garden">가기</button></span></div>');
    h.push('<div style="border-radius:14px;overflow:hidden;border:1px solid var(--line)">' +
      A.garden({ house: g.house || 1, items: placedItems, pet: g.pet, plots: plots, name: "" }) + "</div>");
    h.push('<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">' +
      '<span class="pill mint">🏡 ' + esc((S.CATALOG.house[(g.house || 1) - 1] || {}).name || "작은 오두막") + "</span>" +
      '<span class="pill">📚 내 기록 ' + myStats.books + "권</span>" +
      '<span class="pill">💖 응원 ' + myStats.cheer + "번</span></div>");
    h.push("</section>");

    h.push('<section class="card tight"><div class="card-head"><h2>📖 숲마을 가이드</h2></div>');
    h.push('<p class="small muted" style="margin-bottom:10px">가입부터 마을 꾸미기까지, 아이·학부모·관리자용으로 나눠 담았어요.</p>');
    h.push('<button class="btn ghost block" data-act="guide:open">가이드 열기 📖</button></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>👋 친구 숲 구경</h2><span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="rank">전체</button></span></div>');
    var friends = S.liveMembers().filter(function (m) { return m.id !== me.id; }).slice(0, 4);
    if (!friends.length) {
      h.push('<p class="small muted">친구들이 들어오면 여기에서 서로의 숲을 구경할 수 있어요.</p>');
    } else {
      h.push('<div class="row wrap" style="gap:6px">');
      friends.forEach(function (f) {
        h.push('<button class="btn xs ghost" data-act="visit:open" data-id="' + f.id + '">' + esc(f.name) + "</button>");
      });
      h.push("</div>");
    }
    h.push("</section>");
    h.push("</div></div>");
    h.push("</main>");
    return h.join("");
  }

  /* ---------- 독서록 ---------- */
  function feedView(me) {
    var d = ui.draft;
    var dbl = S.activeDouble();
    var logs = S.liveLogs().slice(0, ui.feedLimit);
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');

    // 작성
    h.push('<section class="card"><div class="card-head"><h2>✍️ 오늘의 독서록</h2>' +
      '<span class="sub">' + (dbl ? '<span class="pill gold">🍁 2배 이벤트</span>' : '<span class="pill mint">+150P / +200P</span>') + "</span></div>");
    h.push('<div class="seg" style="margin-bottom:12px" role="group" aria-label="책 언어">');
    h.push('<button class="ko" aria-pressed="' + (d.lang === "ko") + '" data-act="log:lang" data-lang="ko">🇰🇷 한국책</button>');
    h.push('<button class="en" aria-pressed="' + (d.lang === "en") + '" data-act="log:lang" data-lang="en">🇨🇦 영어책</button>');
    h.push("</div>");

    h.push('<div class="field"><label for="logTitle">책 제목 <span class="muted tiny">(필수)</span></label>' +
      '<input class="input" id="logTitle" placeholder="예) Charlotte\'s Web / 마당을 나온 암탉" maxlength="60" value="' + esc(d.title) + '"></div>');

    h.push('<div class="row" style="gap:8px;align-items:flex-start">');
    h.push('<div class="field grow"><label for="logPages">읽은 쪽수</label><input class="input" id="logPages" inputmode="numeric" placeholder="예) 32" maxlength="12" value="' + esc(d.pages) + '"></div>');
    h.push('<div class="field" style="width:130px"><label>완독</label>' +
      '<button class="btn ' + (d.finished ? "mint" : "ghost") + ' block" data-act="log:finished" aria-pressed="' + d.finished + '">' + (d.finished ? "✓ 완독!" : "완독 체크") + "</button></div>");
    h.push("</div>");

    h.push('<div class="field"><label for="logThought">한 줄 생각 <span class="muted tiny">(선택)</span></label>' +
      '<textarea class="textarea" id="logThought" placeholder="오늘 읽은 책에서 마음에 남은 것" maxlength="400">' + esc(d.thought) + "</textarea></div>");

    // 미션
    h.push('<div style="border:1px dashed #CFE7D8;border-radius:14px;padding:11px 12px;background:#F7FCF9;margin-bottom:12px">');
    h.push('<div class="row" style="margin-bottom:6px"><span class="small" style="font-weight:900;color:var(--forest)">🎲 오늘의 미션</span>' +
      '<button class="btn xs ghost" style="margin-left:auto" data-act="log:dice">' + (d.mission ? "다시 뽑기" : "주사위 던지기") + "</button></div>");
    if (d.mission) {
      h.push('<div class="small" style="font-weight:800;margin-bottom:7px">“' + esc(d.mission) + '”</div>');
      h.push('<input class="input" id="logMissionAnswer" placeholder="한 줄로 답해 보기 (선택)" maxlength="200" value="' + esc(d.missionAnswer) + '">');
    } else {
      h.push('<p class="tiny muted">하고 싶을 때만! 가볍게 답할 수 있는 미션이 나와요.</p>');
    }
    h.push("</div>");

    h.push('<button class="btn block" data-act="log:submit">' + (d.lang === "en" ? "🇨🇦 영어책 기록하고 +" + (dbl ? 400 : 200) + "P" : "🇰🇷 한국책 기록하고 +" + (dbl ? 300 : 150) + "P") + "</button>");
    h.push("</section>");

    // 피드
    h.push('<section class="card"><div class="card-head"><h2>🌳 친구들 독서록</h2><span class="sub">' + logs.length + "개</span></div>");
    if (!logs.length) {
      h.push('<div class="empty"><span class="big">📖</span>아직 올라온 독서록이 없어요.<br>첫 번째 기록을 남겨 보세요!</div>');
    } else {
      h.push('<div class="list" style="gap:10px">');
      logs.forEach(function (l) { h.push(logCard(l)); });
      h.push("</div>");
      if (S.liveLogs().length > ui.feedLimit) {
        h.push('<div style="text-align:center;margin-top:12px"><button class="btn ghost sm" data-act="feed:more">더 보기</button></div>');
      }
    }
    h.push("</section>");
    h.push("</div>");

    // 오른쪽: 내 기록 요약
    var st = S.stats(me.id);
    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>🍁 나의 기록</h2></div>');
    h.push('<div class="stat-row" style="grid-template-columns:repeat(2,1fr)">');
    h.push('<div class="stat"><div class="k">📚 읽은 책</div><div class="v">' + st.books + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🍁 포인트</div><div class="v">' + st.points.toLocaleString() + '<small>P</small></div></div>');
    h.push('<div class="stat"><div class="k">🇨🇦 영어</div><div class="v">' + st.en + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🇰🇷 한국</div><div class="v">' + st.ko + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">⏱️ 독서 시간</div><div class="v" style="font-size:15px">' + fmtMin(st.time) + '</div></div>');
    h.push('<div class="stat"><div class="k">☕ 스터디카페</div><div class="v">' + S.studyStats(me.id).sessions + '<small>회</small></div></div>');
    h.push("</div></section>");

    h.push('<section class="card tight"><div class="card-head"><h2>💡 기록 팁</h2></div>');
    h.push('<ul class="small" style="margin:0;padding-left:18px;display:grid;gap:5px;color:var(--ink-2);font-weight:600">' +
      "<li>하루에 여러 권도 좋아요. 한 권마다 포인트가 쌓여요.</li>" +
      "<li>독서 1권은 내 밭 작물을 <b>2시간</b> 빨리 자라게 해요.</li>" +
      "<li>친구 기록에 👏 🍁 ❤️ 를 누르면 응원왕이 될 수 있어요.</li>" +
      "<li>☕ 스터디카페에서 읽으면 <b>독서 시간</b>이 쌓이고 포인트도 받아요!</li></ul></section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  function logCard(l) {
    var rs = S.reactionSummary(l.id);
    var cmts = S.commentsOf(l.id);
    var open = !!ui.openCmts[l.id];
    var mine = S.me();
    var canDel = mine && (mine.id === l.memberId || mine.role === "admin" || mine.role === "sub");
    var h = [];
    h.push('<article class="log">');
    h.push('<div class="log-head">' + ava({ name: l.name, color: colorOf(l.memberId) }) +
      '<span class="who">' + esc(l.name) + "</span>" +
      '<span class="pill ' + (l.lang === "en" ? "en" : "ko") + '">' + (l.lang === "en" ? "🇨🇦 영어책" : "🇰🇷 한국책") + "</span>" +
      '<span class="when">' + ago(l.ts) + "</span></div>");
    h.push('<div class="log-book">' + esc(l.title) + "</div>");
    h.push('<div class="log-meta">');
    if (l.pages) h.push('<span class="pill">📄 ' + esc(l.pages) + "쪽</span>");
    if (l.finished) h.push('<span class="pill gold">✓ 완독</span>');
    h.push('<span class="pill mint">+' + l.points + "P</span>");
    if (canDel) h.push('<button class="btn xs ghost" style="margin-left:auto;color:#9AA096" data-act="log:del" data-id="' + l.id + '">지우기</button>');
    h.push("</div>");
    if (l.thought) h.push('<div class="log-thought">' + esc(l.thought) + "</div>");
    if (l.mission) {
      h.push('<div class="log-thought mission">🎲 <b>' + esc(l.mission) + "</b>" +
        (l.missionAnswer ? "<br>" + esc(l.missionAnswer) : "") + "</div>");
    }
    h.push('<div class="reacts">');
    [["clap", "👏 박수"], ["maple", "🍁 단풍"], ["heart", "❤️ 좋아요"]].forEach(function (r) {
      var n = rs[r[0]] || 0;
      h.push('<button class="react" data-act="react" data-id="' + l.id + '" data-type="' + r[0] + '" aria-pressed="' + (rs.mine === r[0]) + '">' +
        r[1] + (n ? ' <span class="n">' + n + "</span>" : "") + "</button>");
    });
    h.push('<button class="cmt-toggle" data-act="log:cmt" data-id="' + l.id + '">💬 ' + (cmts.length ? cmts.length + "개" : "응원 한마디") + "</button>");
    h.push("</div>");
    if (open) {
      h.push('<div class="cmts">');
      cmts.forEach(function (c) {
        h.push('<div class="cmt"><b>' + esc(c.name) + "</b> " + esc(c.text) + ' <span class="muted tiny">' + ago(c.ts) + "</span></div>");
      });
      h.push('<div class="cmt-form"><input class="input" id="cmt-' + l.id + '" placeholder="응원 한마디 (최대 100자)" maxlength="100" data-enter="log:cmt-submit" data-id="' + l.id + '">' +
        '<button class="btn sm" data-act="log:cmt-submit" data-id="' + l.id + '">보내기</button></div>');
      h.push("</div>");
    }
    h.push("</article>");
    return h.join("");
  }
  function colorOf(id) {
    var m = S.memberById(id);
    return m ? m.color : "#8A9187";
  }
  function submitLog() {
    var d = ui.draft;
    d.title = (document.getElementById("logTitle") || {}).value || "";
    d.pages = (document.getElementById("logPages") || {}).value || "";
    d.thought = (document.getElementById("logThought") || {}).value || "";
    var ma = document.getElementById("logMissionAnswer");
    if (ma) d.missionAnswer = ma.value;
    var r = S.addLog({
      lang: d.lang, title: d.title, pages: d.pages, finished: d.finished,
      thought: d.thought, mission: d.mission, missionAnswer: d.missionAnswer
    });
    if (!r.ok) { toast(r.msg, "bad"); return; }
    ["logTitle", "logPages", "logThought", "logMissionAnswer"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.value = "";
    });
    ui.draft = { lang: d.lang, title: "", pages: "", finished: false, thought: "", missionAnswer: "", mission: "" };
    render();
    toast((r.doubled ? "🍁 2배 이벤트! " : "") + "+" + r.points + "P 적립! 작물이 2시간 자랐어요 🌱", "good");
  }

  /* ---------- 내 숲 ---------- */
  function placeTray(g, items, pts) {
    var owned = Object.keys(g.own || {}).filter(function (id) { return !!S.itemById(id); });
    var byId = {};
    items.forEach(function (it) { byId[it.id] = it; });
    var h = [];
    h.push('<section class="card tight place-tray"><div class="card-head"><h2>🛠️ 소품 배치</h2><span class="sub">' + items.length + ' / ' + S.CATALOG.maxPlaced + ' 놓임</span></div>');
    h.push('<p class="tiny muted" style="margin-bottom:9px">마당에 있는 소품을 <b>직접 끌어서</b> 옮기거나, 아래에서 소품을 <b>고른 뒤 마당을 탭</b>해서 원하는 자리에 놓아요. 위치는 자동 저장되어 친구가 놀러 왔을 때도 똑같이 보여요.</p>');
    if (!owned.length) {
      h.push('<div class="empty" style="padding:14px 10px"><span class="big">🎀</span>아직 가진 소품이 없어요.<br>아래 상점에서 포인트로 먼저 사 보세요!</div>');
    } else {
      h.push('<div class="place-grid">');
      owned.forEach(function (id) {
        var it = S.itemById(id); var p = byId[id]; var sel = ui.placeSelected === id;
        h.push('<div class="place-chip' + (sel ? " selected" : "") + (p ? " on" : "") + '">' +
          '<button class="pc-main" data-act="place:select" data-id="' + id + '" aria-pressed="' + sel + '">' +
          '<span class="pc-ic">' + it.icon + '</span><span class="pc-nm">' + esc(it.name) + '</span>' +
          '<span class="pc-st">' + (p ? '📍 ' + p.x + ', ' + p.y : '아직 안 놓음') + '</span></button>' +
          (p
            ? '<button class="btn xs ghost" data-act="place:remove" data-id="' + id + '">치우기</button>'
            : '<button class="btn xs mint" data-act="place:auto" data-id="' + id + '"' + (items.length >= S.CATALOG.maxPlaced ? ' disabled' : '') + '>놓기</button>') +
          '</div>');
      });
      h.push('</div>');
    }
    if (ui.placeSelected) {
      var selIt = S.itemById(ui.placeSelected);
      h.push('<p class="tiny" style="margin-top:9px;color:var(--forest);font-weight:800">👉 「' + esc(selIt ? selIt.icon + ' ' + selIt.name : '') + '」 선택됨 — 마당의 원하는 곳을 탭하세요!</p>');
    }
    h.push('</section>');
    return h.join("");
  }

  function gardenView(me) {
    var now = Date.now();
    var g = S.gardenOf(me.id);
    var pts = S.points(me.id);
    var items = S.gardenItems(g);
    var views = [];
    for (var i = 0; i < S.CATALOG.plotCount; i++) views.push(S.plotView(g, i, now));
    var av = S.avatarOf(me);
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');

    h.push('<div class="scene-wrap">');
    h.push('<div class="yard-stage' + (ui.placeMode ? " place-mode" : "") + '" id="gardenStage">');
    h.push(A.garden({
      house: g.house || 1, items: items, pet: g.pet, plots: views, name: me.name,
      actor: { x: ui.pos.garden.x, y: ui.pos.garden.y, color: av.color, hat: av.hat },
      petPos: ui.petPos.garden, interactive: true, placeMode: ui.placeMode, selected: ui.placeSelected
    }));
    h.push(joystickHtml());
    h.push(tapMarkHtml());
    h.push('</div>');
    h.push('<div class="scene-badge">🏡 ' + esc((S.CATALOG.house[(g.house || 1) - 1] || {}).name || "작은 오두막") + " Lv." + (g.house || 1) + "</div>");
    h.push('<div class="scene-pts">🍁 ' + pts.toLocaleString() + "P</div>");
    if (ui.placeMode) h.push('<div class="place-banner">🛠️ 소품 배치 모드 — 소품을 끌거나, 고른 뒤 원하는 곳을 탭!</div>');
    h.push("</div>");

    h.push('<div class="yard-bar">');
    h.push('<button class="btn sm ' + (ui.placeMode ? "maple" : "ghost") + '" data-act="place:toggle">' + (ui.placeMode ? "✅ 배치 완료" : "🛠️ 소품 배치하기") + '</button>');
    h.push('<button class="btn sm ghost" data-act="avatar:open">🎨 캐릭터 꾸미기</button>');
    h.push('<span class="yard-tip">' + (ui.placeMode
      ? "소품을 직접 끌거나, 소품을 고른 뒤 마당을 탭하세요"
      : (isTouch ? "조이스틱이나 마당을 탭해 걸어 다녀요 · 펫이 따라와요 🐾" : "방향키·WASD 또는 마당을 클릭해 걸어 다녀요 · 펫이 따라와요 🐾")) + "</span>");
    h.push("</div>");

    if (ui.placeMode) h.push(placeTray(g, items, pts));

    // 밭
    h.push('<section class="card"><div class="card-head"><h2>🌾 내 밭</h2><span class="sub">' +
      '<button class="btn xs mint" data-act="harvest:all">모두 수확하기</button></span></div>');
    h.push('<div class="plots">');
    views.forEach(function (v) {
      h.push('<div class="plot' + (v.empty ? " empty-plot" : "") + '">');
      h.push('<div class="plot-art">' + (v.empty ? '<span class="plt-mark">🌱</span>' : cropTile(v.seed.id, v.stage)) + "</div>");
      h.push('<div class="plot-name">' + (v.empty ? "빈 밭" : esc(v.seed.icon + " " + v.seed.name)) + "</div>");
      h.push('<div class="plot-time ' + (v.ready ? "ready" : "") + '">' + (v.empty ? "＋ 씨앗 심기" : (v.ready ? "다 자랐어요!" : remain(v.remainMs))) + "</div>");
      if (v.empty) {
        h.push('<button class="btn xs mint" data-act="plot:open" data-plot="' + v.idx + '">심기</button>');
      } else if (v.ready) {
        h.push('<button class="btn xs maple" data-act="plot:harvest" data-plot="' + v.idx + '">수확 +' + v.seed.reward + "P</button>");
      } else {
        h.push('<button class="btn xs ghost" data-act="plot:tap" data-plot="' + v.idx + '">' + Math.round(v.ratio * 100) + "%</button>");
      }
      h.push("</div>");
    });
    h.push("</div>");
    h.push('<p class="tiny muted" style="margin-top:9px">📖 독서록을 쓰면 자라고 있는 작물이 <b>2시간</b>씩 빨리 자라요.</p>');
    h.push("</section>");

    // 집
    var lv = g.house || 1;
    var nxt = lv < 10 ? S.CATALOG.house[lv] : null;
    h.push('<section class="card"><div class="card-head"><h2>🏡 집 키우기</h2><span class="sub">Lv.' + lv + " / 10</span></div>");
    h.push('<div class="house-lv">');
    h.push('<div class="badge">Lv.' + lv + "</div>");
    h.push('<div class="grow"><div style="font-weight:900;font-size:14px">' + esc(S.CATALOG.house[lv - 1].name) + "</div>");
    h.push('<div class="tiny muted">' + (nxt ? "다음 단계 " + esc(nxt.name) + " · " + nxt.cost.toLocaleString() + "P" : "최고 단계예요! 🎉") + "</div>");
    h.push('<div class="bar"><i style="width:' + (lv * 10) + '%"></i></div></div>');
    h.push("</div>");
    if (nxt) {
      var canUp = pts >= nxt.cost;
      h.push('<button class="btn block ' + (canUp ? "" : "ghost") + '" style="margin-top:12px" data-act="house:upgrade"' + (canUp ? "" : " disabled") + ">" +
        (canUp ? "🏡 「" + esc(nxt.name) + "」 단계로 올리기 · " + nxt.cost.toLocaleString() + "P" : "🏡 「" + esc(nxt.name) + "」 · 포인트 " + (nxt.cost - pts).toLocaleString() + "P 더 필요해요") + "</button>");
    }
    h.push("</section>");

    h.push("</div>");

    // 오른쪽: 마켓
    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>🛒 씨앗 상점</h2><span class="sub">바로 심어요</span></div>');
    h.push('<div class="catalog">');
    S.CATALOG.seeds.forEach(function (sd) {
      var can = pts >= sd.price;
      h.push('<div class="cat" aria-disabled="' + (!can) + '"><div class="top"><span class="ic">' + sd.icon + "</span>" +
        '<div><div class="nm">' + esc(sd.name) + '</div><div class="pr">' + sd.price + "P · " + sd.hours + "시간</div></div></div>" +
        '<div class="ds">수확하면 +' + sd.reward + "P</div>" +
        '<button class="btn xs ' + (can ? "mint" : "ghost") + '" data-act="seed:plant" data-seed="' + sd.id + '"' + (can ? "" : " disabled") + ">심기</button></div>");
    });
    h.push("</div></section>");

    var placedMap = {};
    items.forEach(function (it) { placedMap[it.id] = it; });
    h.push('<section class="card"><div class="card-head"><h2>🎀 마당 꾸미기</h2><span class="sub">' + items.length + " / " + S.CATALOG.maxPlaced + " 배치</span></div>");
    h.push('<p class="tiny muted" style="margin:-4px 0 10px">위 <b>🛠️ 소품 배치하기</b>에서 소품을 원하는 자리로 끌어 옮겨요.</p>');
    h.push('<div class="catalog">');
    S.CATALOG.items.forEach(function (it) {
      var own = !!(g.own && g.own[it.id]);
      var on = !!placedMap[it.id];
      var can = pts >= it.price;
      h.push('<div class="cat' + (own ? " owned" : "") + '"><div class="top"><span class="ic">' + it.icon + "</span>" +
        '<div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + (own ? (on ? "마당에 있음" : "보유 중") : it.price + "P") + "</div></div></div>" +
        '<div class="ds">' + esc(it.note) + "</div>");
      if (!own) {
        h.push('<button class="btn xs ' + (can ? "" : "ghost") + '" data-act="item:buy" data-id="' + it.id + '"' + (can ? "" : " disabled") + ">구매</button>");
      } else {
        h.push('<button class="btn xs ' + (on ? "mint" : "ghost") + '" data-act="item:place" data-id="' + it.id + '">' + (on ? "✓ 마당에 있음" : "마당에 놓기") + "</button>");
      }
      h.push("</div>");
    });
    h.push("</div></section>");

    h.push('<section class="card"><div class="card-head"><h2>🐾 함께 다닐 펫</h2></div>');
    h.push('<div class="catalog">');
    S.CATALOG.pets.forEach(function (pt) {
      var own = !!(g.pets && g.pets[pt.id]);
      var on = g.pet === pt.id;
      var can = pts >= pt.price;
      h.push('<div class="cat' + (own ? " owned" : "") + '"><div class="top"><span class="ic">' + pt.icon + "</span>" +
        '<div><div class="nm">' + esc(pt.name) + '</div><div class="pr">' + (own ? "우리 친구" : pt.price + "P") + "</div></div></div>" +
        '<div class="ds">' + esc(pt.note) + "</div>");
      if (!own) {
        h.push('<button class="btn xs ' + (can ? "" : "ghost") + '" data-act="pet:buy" data-id="' + pt.id + '"' + (can ? "" : " disabled") + ">입양</button>");
      } else {
        h.push('<button class="btn xs ' + (on ? "mint" : "ghost") + '" data-act="pet:set" data-id="' + pt.id + '">' + (on ? "✓ 함께 걷는 중" : "데리고 다니기") + "</button>");
      }
      h.push("</div>");
    });
    h.push("</div></section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 마을 산책 (모두의 마을) ---------- */
  function villageHouseMembers(me) {
    var members = S.liveMembers().slice().sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    var list = [];
    list.push(me);
    members.forEach(function (m) { if (m.id !== me.id) list.push(m); });
    return list;
  }

  function villageTargets(me, members) {
    var t = [{ kind: "cafe", id: "cafe", act: "village:enter", x: 330, y: 322, r: 66, label: "☕ OSS 스터디카페 들어가기" }];
    members.slice(0, A.villageSlots.length).forEach(function (m, idx) {
      var slot = idx === 0 ? A.villageSlots[0] : A.villageSlots[idx];
      t.push({ kind: "house", id: m.id, act: "village:enter", x: slot.x, y: slot.y - 8, r: 58, label: "🚪 " + esc(m.name) + "네 집 들어가기" });
    });
    return t;
  }

  function villageView(me) {
    var now = Date.now();
    var members = villageHouseMembers(me);
    var av = S.avatarOf(me);
    var houses = members.slice(0, A.villageSlots.length).map(function (m) {
      var g = S.gardenOf(m.id);
      var a = S.avatarOf(m);
      return { id: m.id, name: m.name, house: g.house || 1, color: a.color, isMe: m.id === me.id };
    });
    var extra = members.slice(A.villageSlots.length);
    var h = [];
    h.push('<main class="view"><div class="two-col village-layout"><div class="col" style="display:grid;gap:16px">');
    h.push('<div class="scene-wrap village-wrap">');
    h.push('<div class="yard-stage village-stage" id="villageStage">');
    h.push(A.villageScene({
      houses: houses,
      actor: { x: ui.pos.village.x, y: ui.pos.village.y, color: av.color, hat: av.hat }
    }));
    h.push('<button class="yard-prompt" type="button" hidden></button>');
    h.push(joystickHtml());
    h.push(tapMarkHtml());
    h.push('</div>');
    h.push('<div class="scene-badge">🏘️ 모두의 마을 · ' + members.length + '가구</div>');
    h.push('</div>');
    h.push('<div class="yard-bar"><span class="yard-tip">' + (isTouch
      ? "조이스틱·탭으로 마을을 걸어 다녀요. 집이나 카페 앞에 서면 들어가기 버튼이 떠요!"
      : "방향키·WASD 또는 클릭으로 마을을 걸어 다녀요. 집이나 카페 앞에 서면 들어가기 버튼이 떠요!") + "</span></div>");

    h.push('<section class="card tight"><div class="card-head"><h2>🏠 이웃 집 목록</h2><span class="sub">집을 눌러도 바로 들어가요</span></div><div class="row wrap" style="gap:6px">');
    h.push('<button class="btn sm maple" data-act="village:cafe">☕ OSS 스터디카페</button>');
    members.slice(0, A.villageSlots.length).forEach(function (m) {
      h.push('<button class="btn sm ghost" data-act="village:house" data-id="' + m.id + '">' + (m.id === me.id ? "🏡 " : "🚪 ") + esc(m.name) + (m.id === me.id ? " (내 집)" : "네 집") + "</button>");
    });
    h.push("</div>");
    if (extra.length) {
      h.push('<div class="tiny muted" style="margin-top:8px">지도에 다 못 놓은 친구: ' + extra.map(function (m) { return '<button class="btn xs ghost" data-act="village:house" data-id="' + m.id + '">' + esc(m.name) + "</button>"; }).join(" ") + "</div>");
    }
    h.push("</section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>☕ 마을 한가운데, OSS 스터디카페</h2></div>');
    var readers = [];
    S.CATALOG.seats.forEach(function (sd) { var sv = S.seatState(sd.id, now); if (sv && !sv.empty) readers.push({ def: sd, v: sv }); });
    if (!readers.length) h.push('<p class="small muted" style="margin-bottom:10px">지금은 독서 중인 친구가 없어요. 첫 번째로 앉아 볼까요?</p>');
    else {
      h.push('<div class="list" style="margin-bottom:10px">');
      readers.slice(0, 4).forEach(function (r) {
        h.push('<div class="list-item"><span style="font-size:18px">' + r.def.icon + '</span><span class="grow"><b class="small">' + esc(r.v.name) + '</b> <span class="tiny muted">· ' + esc(r.def.name) + "</span><br>" +
          '<span class="tiny muted">' + (r.v.book ? "📖 " + esc(r.v.book) + " · " : "") + '<span data-since-start="' + r.v.startedAt + '">' + Math.floor((now - r.v.startedAt) / 60000) + "분째</span>" + (r.v.mine ? ' · <b class="tiny">나</b>' : "") + "</span></span></div>");
      });
      h.push("</div>");
    }
    h.push('<button class="btn block" data-act="tab" data-tab="cafe">☕ 스터디카페 들어가기</button></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🧭 마을 산책 안내</h2></div><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:5px;color:var(--ink-2);font-weight:600">' +
      "<li>내 캐릭터를 움직여 <b>친구네 집</b> 앞에 가면 <b>🚪 들어가기</b> 버튼이 떠요.</li>" +
      "<li>친구 숲에 들어가면 친구가 배치한 소품·작물·펫을 구경하고 <b>한줄 대화·방명록</b>을 남길 수 있어요.</li>" +
      "<li>가운데 <b>☕ OSS 스터디카페</b>에서 빈 자리에 앉으면 독서 타이머가 시작되고 포인트를 받아요.</li>" +
      "<li>집을 직접 클릭해도 바로 들어갈 수 있어요.</li></ul></section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 친구네 집 놀러가기 ---------- */
  function visitView(me) {
    var m = S.memberById(ui.visitId);
    if (!m || m.id === me.id) { ui.tab = "village"; return villageView(me); }
    var now = Date.now();
    var g = S.gardenOf(m.id);
    var items = S.gardenItems(g);
    var plots = [];
    for (var i = 0; i < S.CATALOG.plotCount; i++) plots.push(S.plotView(g, i, now));
    var st = S.stats(m.id);
    var av = S.avatarOf(me);
    var gb = S.guestbookOf(m.id);
    var myG = S.gardenOf(me.id);
    var myPet = myG.pet || "";
    var h = [];
    h.push('<main class="view"><div class="visit-head"><button class="btn sm ghost" data-act="tab" data-tab="village">← 마을 산책</button>' +
      '<div class="grow"><b style="font-size:16px">🏡 ' + esc(m.name) + '의 숲</b> ' + rolePill(m.role) + "</div>" +
      '<div class="row" style="gap:6px"><button class="btn sm ghost" data-act="tab" data-tab="garden">내 숲 가기</button></div></div>');
    h.push('<div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<div class="scene-wrap">');
    h.push('<div class="yard-stage" id="visitStage">');
    h.push(A.garden({
      house: g.house || 1, items: items, pet: g.pet, plots: plots, name: m.name,
      actor: { x: ui.pos.visit.x, y: ui.pos.visit.y, color: av.color, hat: av.hat },
      petPos: myPet ? ui.petPos.visit : null, interactive: true
    }));
    h.push(joystickHtml());
    h.push(tapMarkHtml());
    h.push("</div>");
    h.push('<div class="scene-badge">🏡 ' + esc((S.CATALOG.house[(g.house || 1) - 1] || {}).name || "작은 오두막") + " Lv." + (g.house || 1) + "</div>");
    h.push('<div class="scene-pts">📚 ' + st.books + "권 · ⏱️ " + fmtMin(st.time) + "</div>");
    h.push("</div>");
    h.push('<div class="yard-bar"><span class="yard-tip">' + (isTouch ? "조이스틱·탭으로 친구 마당을 걸어 다니며 구경해요" : "방향키·WASD 또는 클릭으로 친구 마당을 걸어 다니며 구경해요") + "</span></div>");
    h.push('<div class="stat-row">');
    h.push('<div class="stat"><div class="k">📚 읽은 책</div><div class="v">' + st.books + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">⏱️ 독서 시간</div><div class="v" style="font-size:15px">' + fmtMin(st.time) + "</div></div>");
    h.push('<div class="stat"><div class="k">🏡 집</div><div class="v" style="font-size:15px">Lv.' + (g.house || 1) + "</div></div>");
    h.push("</div>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>💬 실시간 한줄 대화 · 방명록</h2><span class="sub">' + gb.length + "개</span></div>");
    h.push('<div class="chat-list" id="visitChat">');
    if (!gb.length) h.push('<div class="empty" style="padding:16px 10px"><span class="big">💌</span>아직 남긴 말이 없어요.<br>' + esc(m.name) + "에게 첫 한마디를 남겨 보세요!</div>");
    else {
      gb.slice().reverse().forEach(function (e) {
        var from = S.memberById(e.fromId);
        var av2 = from ? S.avatarOf(from) : { color: "#8A9187" };
        h.push('<div class="chat-row' + (e.fromId === me.id ? " me" : "") + '">' +
          '<span class="mini-ava" style="background:' + av2.color + '">' + esc(initial(e.fromName)) + "</span>" +
          '<div class="chat-bubble"><b>' + esc(e.fromName) + "</b> " + esc(e.text) + ' <span class="tiny muted">' + ago(e.ts) + "</span></div></div>");
      });
    }
    h.push("</div>");
    h.push('<div class="cmt-form" style="margin-top:10px"><input class="input" id="visitChatInput" maxlength="120" placeholder="' + esc(m.name) + '에게 응원 한마디 (최대 120자)" data-enter="guest:submit" data-id="' + m.id + '">' +
      '<button class="btn sm" data-act="guest:submit" data-id="' + m.id + '">남기기</button></div>');
    h.push('<p class="tiny muted" style="margin-top:6px">친구가 남긴 말도 실시간으로 나타나요 ✨</p></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🎀 ' + esc(m.name) + "의 마당 소품</h2><span class=\"sub\">" + items.length + "개</span></div>");
    if (!items.length) h.push('<p class="small muted">아직 마당에 놓은 소품이 없어요.</p>');
    else h.push('<div class="row wrap" style="gap:6px">' + items.map(function (it) { var d = S.itemById(it.id) || {}; return '<span class="pill">' + (d.icon || "🎀") + " " + esc(d.name || it.id) + "</span>"; }).join("") + "</div>");
    h.push('<p class="tiny muted" style="margin-top:8px">📖 독서록 ' + st.books + "권 · ⏱️ 독서 시간 " + fmtMin(st.time) + (g.pet ? " · 🐾 " + esc((S.petById(g.pet) || {}).name || g.pet) : "") + "</p></section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- ☕ OSS 스터디카페 ---------- */
  function cafeView(me) {
    var now = Date.now();
    var seats = S.CATALOG.seats;
    var states = seats.map(function (def) { return S.seatState(def.id, now); });
    var mine = null;
    states.forEach(function (v) { if (v && !v.empty && v.mine) mine = v; });
    var st = S.studyStats(me.id);
    var dbl = S.activeDouble(now);
    var chat = S.cafeChat(40);
    var capNow = dbl ? S.CATALOG.studyDayCap * 2 : S.CATALOG.studyDayCap;
    var h = [];
    h.push('<main class="view"><div class="visit-head"><button class="btn sm ghost" data-act="tab" data-tab="village">← 마을 산책</button>' +
      '<div class="grow"><b style="font-size:16px">☕ OSS 스터디카페</b> <span class="pill mint">함께 읽는 독서방</span></div>' +
      (dbl ? '<span class="pill gold">🍁 2배 이벤트 중</span>' : "") + "</div>");
    h.push('<div class="two-col cafe-layout"><div class="col" style="display:grid;gap:16px">');

    h.push('<section class="card cafe-card" style="padding:0;overflow:hidden">');
    h.push('<div class="cafe-decor">' + A.cafeDecor() + "</div>");
    h.push('<div class="cafe-seats">');
    states.forEach(function (v) {
      if (!v) return;
      var def = v.def;
      var cls = "seat" + (v.empty ? " empty" : " taken") + (v.mine ? " mine" : "");
      h.push('<button class="' + cls + '" data-act="cafe:seat" data-seat="' + def.id + '">');
      h.push('<span class="seat-top"><span class="seat-ic">' + def.icon + '</span><span class="seat-nm">' + esc(def.name) + "</span></span>");
      if (v.empty) {
        h.push('<span class="seat-vis seat-free">🪑</span>');
        h.push('<span class="seat-st"><span class="nm">빈 자리</span><span class="tiny muted">눌러서 앉기</span></span>');
        if (v.staleOf) h.push('<span class="seat-book tiny muted">' + esc(v.staleOf.name) + "님 잠시 자리 비움</span>");
      } else {
        var mm = S.memberById(v.memberId) || { name: v.name, color: "#2D6A4F" };
        h.push('<span class="seat-vis">' + charSvgOf(mm, 32) + "</span>");
        h.push('<span class="seat-st"><span class="nm">' + esc(v.name) + (v.mine ? ' <small>(나)</small>' : "") + "</span>" +
          (v.mine
            ? '<span class="seat-timer" data-timer-start="' + v.startedAt + '">' + fmtClock(now - v.startedAt) + "</span>"
            : '<span class="seat-timer small"><span data-since-start="' + v.startedAt + '">' + Math.floor((now - v.startedAt) / 60000) + "분째</span></span>") +
          "</span>");
        h.push('<span class="seat-book">' + (v.book ? "📖 " + esc(v.book) : '<span class="muted">책 제목 없음</span>') + "</span>");
      }
      h.push("</button>");
    });
    h.push("</div></section>");

    if (mine) {
      var mins = Math.floor((now - mine.startedAt) / 60000);
      var nextTier = S.nextStudyTier(mins);
      var prevMin = 0;
      S.CATALOG.studyTiers.slice().sort(function (a, b) { return a.min - b.min; }).forEach(function (t) { if (mins >= t.min) prevMin = t.min; });
      var pct = nextTier ? Math.min(100, Math.round((mins - prevMin) / Math.max(1, nextTier.min - prevMin) * 100)) : 100;
      h.push('<section class="card study-mine">');
      h.push('<div class="card-head"><h2>⏱️ 내 독서 타이머</h2><span class="sub">' + mine.def.icon + " " + esc(mine.def.name) + "</span></div>");
      h.push('<div class="study-timer" data-timer-start="' + mine.startedAt + '">' + fmtClock(now - mine.startedAt) + "</div>");
      h.push('<div class="row" style="margin-top:10px;gap:8px;align-items:flex-end">');
      h.push('<div class="field grow" style="margin:0"><label for="cafeBook">읽는 책 제목 (선택)</label>' +
        '<input class="input" id="cafeBook" maxlength="80" placeholder="예) Charlotte\'s Web / 마당을 나온 암탉" value="' + esc(mine.book || "") + '" data-enter="cafe:book"></div>');
      h.push('<button class="btn sm ghost" data-act="cafe:book">저장</button>');
      h.push("</div>");
      h.push('<div class="study-prog"><div class="row"><span class="tiny" style="font-weight:800">' + (nextTier ? "다음 보상: " + nextTier.min + "분 → +" + nextTier.base + "P" : "모든 보상 도달! 🎉") + "</span>" +
        '<span class="tiny muted" style="margin-left:auto">지금 ' + fmtMin(mins) + " 읽음</span></div>" +
        '<div class="bar"><i style="width:' + pct + '%"></i></div></div>');
      h.push('<button class="btn maple block" style="margin-top:12px" data-act="cafe:stand">☕ 일어서기 · 독서 마치기</button>');
      h.push('<p class="tiny muted" style="margin-top:8px">10분 +50P · 20분 +100P · 30분 +150P · 60분 +250P · 하루 최대 300P' + (dbl ? " (지금 2배 이벤트! 🍁)" : "") + "</p>");
      h.push("</section>");
    } else {
      h.push('<section class="card tight"><div class="row"><span style="font-size:24px">🪑</span><div class="grow"><b style="font-size:13.5px">빈 자리를 눌러 독서를 시작하세요!</b>' +
        '<div class="tiny muted">앉는 순간부터 타이머가 시작되고, 일어설 때 읽은 시간이 쌓여요. 10분 넘게 읽으면 포인트도 받아요.</div></div></div></section>');
    }
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>💬 응원 스탬프 · 한줄 대화</h2><span class="sub">' + chat.length + "개</span></div>");
    h.push('<div class="cafe-stamps">');
    [["☕", "☕ 커피 한 모금"], ["🔥", "🔥 힘내요"], ["👏", "👏 잘 읽고 있어요"]].forEach(function (s) {
      h.push('<button class="stamp-btn" data-act="cafe:stamp" data-stamp="' + s[0] + '">' + s[1] + "</button>");
    });
    h.push("</div>");
    h.push('<div class="chat-list cafe-chat">');
    if (!chat.length) h.push('<div class="empty" style="padding:14px 10px"><span class="big">☕</span>아직 응원이 없어요.<br>함께 읽는 친구에게 첫 응원을 보내 보세요!</div>');
    else {
      chat.slice(-30).forEach(function (c) {
        var from = S.memberById(c.memberId);
        var av2 = from ? S.avatarOf(from) : { color: "#8A9187" };
        if (c.stamp && !c.text) {
          h.push('<div class="chat-row' + (c.memberId === me.id ? " me" : "") + '"><span class="mini-ava" style="background:' + av2.color + '">' + esc(initial(c.name)) + "</span>" +
            '<div class="chat-bubble stamp"><b>' + esc(c.name) + '</b> <span class="stamp-emoji">' + esc(c.stamp) + '</span> <span class="tiny muted">' + ago(c.ts) + "</span></div></div>");
        } else {
          h.push('<div class="chat-row' + (c.memberId === me.id ? " me" : "") + '"><span class="mini-ava" style="background:' + av2.color + '">' + esc(initial(c.name)) + "</span>" +
            '<div class="chat-bubble">' + (c.stamp ? '<span class="stamp-emoji small">' + esc(c.stamp) + "</span> " : "") + "<b>" + esc(c.name) + "</b> " + esc(c.text) + ' <span class="tiny muted">' + ago(c.ts) + "</span></div></div>");
        }
      });
    }
    h.push("</div>");
    h.push('<div class="cmt-form" style="margin-top:10px"><input class="input" id="cafeChatInput" maxlength="80" placeholder="함께 읽는 친구에게 한마디 (최대 80자)" data-enter="cafe:chat-submit">' +
      '<button class="btn sm" data-act="cafe:chat-submit">보내기</button></div></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🎁 스터디카페 보상 안내</h2></div>');
    h.push('<div class="tier-list">');
    S.CATALOG.studyTiers.slice().sort(function (a, b) { return a.min - b.min; }).forEach(function (t) {
      h.push('<div class="tier-row"><span>⏱️ ' + t.min + "분 이상</span><b>+" + t.base + "P</b></div>");
    });
    h.push("</div>");
    h.push('<p class="tiny muted" style="margin:8px 0 4px">일어서기(독서 마치기)를 누르면 경과 시간이 <b>누적 독서 시간</b>에 기록돼요. 하루 보상은 기본 <b>300P</b>까지, 🍁 2배 이벤트 중에는 2배(최대 600P)로 받아요.</p>');
    h.push('<div class="kv"><span class="k">⏱️ 내 누적 독서 시간</span><span>' + fmtMin(st.minutes) + "</span></div>");
    h.push('<div class="kv"><span class="k">🎁 오늘 받은 보너스</span><span>' + st.todayPoints + "P / " + capNow + "P</span></div>");
    h.push('<div class="kv"><span class="k">📖 독서 세션</span><span>' + st.sessions + "번</span></div>");
    h.push('<p class="tiny muted" style="margin-top:6px">내 캐릭터 한 명당 한 자리예요. 다른 자리를 누르면 옮겨 앉고 타이머는 이어져요. 앱을 5분 넘게 보고 있지 않으면 자리가 다른 친구에게 양보될 수 있어요.</p>');
    h.push("</section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 장면 마운트 · 이동 ---------- */
  function gardenStageTap(x, y) {
    if (!ui.placeSelected) { toast("먼저 옮길 소품을 고르세요 (아래 소품 목록)", ""); return; }
    var r = S.placeOwnedItem(ui.placeSelected, x, y);
    if (!r.ok) { toast(r.msg || "옮길 수 없어요", "bad"); return; }
    var it = S.itemById(ui.placeSelected) || {};
    toast("📍 " + (it.name || "소품") + " 위치를 저장했어요 (" + r.x + ", " + r.y + ")", "good");
  }

  function openVisit(id) {
    if (!S.memberById(id)) return;
    if (S.me() && S.me().id === id) { ui.tab = "garden"; }
    else { ui.visitId = id; ui.tab = "visit"; }
    ui.placeMode = false; ui.placeSelected = "";
    closeModal(); window.scrollTo(0, 0); render();
  }

  function mountScene() {
    if (!window.Scene) return;
    var me = S.me(); if (!me) { window.Scene.unmount(); return; }
    var blocked = function () { return !!ui.modal; };
    if (ui.tab === "garden") {
      var g = S.gardenOf(me.id);
      window.Scene.mount(document.getElementById("gardenStage"), {
        kind: "garden",
        bounds: { x1: 26, x2: 634, y1: 224, y2: 346, s0: 0.86, s1: 1.05 },
        pos: ui.pos.garden, petPos: ui.petPos.garden, pet: g.pet || "",
        speed: 150, placeMode: ui.placeMode, blocked: blocked,
        onStageTap: gardenStageTap,
        onItemMove: function (id, x, y) {
          var r = S.placeOwnedItem(id, x, y);
          if (r.ok) { var it = S.itemById(id) || {}; toast("📍 " + (it.name || "소품") + " 위치를 저장했어요 (" + r.x + ", " + r.y + ")", "good"); }
          else toast(r.msg || "옮길 수 없어요", "bad");
        },
        onItemSelect: function (id) { ui.placeSelected = (ui.placeSelected === id) ? "" : id; render(); },
        onDragStart: function () { ui.dragging = true; },
        onDragEnd: function () { ui.dragging = false; if (ui.pendingRender) { ui.pendingRender = false; render(); } }
      });
    } else if (ui.tab === "visit" && ui.visitId) {
      var myG = S.gardenOf(me.id);
      window.Scene.mount(document.getElementById("visitStage"), {
        kind: "visit",
        bounds: { x1: 26, x2: 634, y1: 224, y2: 346, s0: 0.86, s1: 1.05 },
        pos: ui.pos.visit, petPos: ui.petPos.visit, pet: myG.pet || "",
        speed: 150, blocked: blocked
      });
    } else if (ui.tab === "village") {
      window.Scene.mount(document.getElementById("villageStage"), {
        kind: "village",
        bounds: { x1: 30, x2: 630, y1: 150, y2: 408, s0: 0.80, s1: 1.02 },
        pos: ui.pos.village, petPos: null, pet: "",
        speed: 165, blocked: blocked,
        targets: villageTargets(me, villageHouseMembers(me))
      });
    } else {
      window.Scene.unmount();
    }
  }

  /* ---------- 순위 ---------- */
  function rankView(me) {
    var members = S.liveMembers();
    var rows = members.map(function (m) { return { m: m, s: S.stats(m.id) }; });
    var metric = ui.rankMetric;
    var sorted = rows.slice().sort(function (a, b) {
      if (metric === "en") return b.s.en - a.s.en || b.s.books - a.s.books;
      if (metric === "ko") return b.s.ko - a.s.ko || b.s.books - a.s.books;
      if (metric === "cheer") return b.s.cheer - a.s.cheer || b.s.books - a.s.books;
      if (metric === "time") return (b.s.time || 0) - (a.s.time || 0) || b.s.books - a.s.books;
      return b.s.books - a.s.books || b.s.points - a.s.points;
    });
    var labels = { total: "📚 전체", en: "🇨🇦 영어", ko: "🇰🇷 한국", cheer: "💖 응원", time: "⏱️ 시간" };
    var titles = { total: "📚 전체 권수", en: "🇨🇦 영어책 왕", ko: "🇰🇷 한국책 왕", cheer: "💖 응원왕", time: "⏱️ 독서시간 왕" };
    var unit = { total: "권", en: "권", ko: "권", cheer: "번", time: "" };
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>🏆 숲마을 순위</h2><span class="sub">' + titles[metric] + "</span></div>");
    h.push('<div class="seg rank-seg">');
    ["total", "en", "ko", "cheer", "time"].forEach(function (k) {
      h.push('<button aria-pressed="' + (metric === k) + '" data-act="rank:metric" data-metric="' + k + '">' + labels[k] + "</button>");
    });
    h.push("</div>");
    h.push('<div class="rank-list">');
    sorted.slice(0, 8).forEach(function (r, i) {
      var val = metric === "en" ? r.s.en : metric === "ko" ? r.s.ko : metric === "cheer" ? r.s.cheer : metric === "time" ? (r.s.time || 0) : r.s.books;
      var medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1);
      var sc = metric === "time" ? fmtMin(val) : (val + "<small>" + unit[metric] + "</small>");
      h.push('<div class="rank-row' + (r.m.id === me.id ? " me" : "") + '">' +
        '<span class="pos' + (i < 3 ? " m" : "") + '">' + medal + "</span>" +
        ava(r.m) +
        '<span class="nm">' + esc(r.m.name) + (r.m.id === me.id ? " <span class='tiny muted'>(나)</span>" : "") + "</span>" +
        '<span class="sc">' + sc + "</span></div>");
    });
    if (!sorted.length) h.push('<div class="empty"><span class="big">🏅</span>아직 순위가 없어요.</div>');
    h.push("</div></section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>👋 친구네 숲 놀러가기</h2><span class="sub">' + (members.length - 1) + "명</span></div>");
    var friends = members.filter(function (m) { return m.id !== me.id; });
    if (!friends.length) {
      h.push('<div class="empty"><span class="big">🌱</span>친구를 초대해 보세요!<br>모임 코드를 알려 주면 함께 읽을 수 있어요.</div>');
    } else {
      h.push('<div class="friend-grid">');
      friends.forEach(function (f) {
        var fg = S.gardenOf(f.id);
        var fp = [];
        for (var i = 0; i < S.CATALOG.plotCount; i++) fp.push(S.plotView(fg, i, Date.now()));
        h.push('<button class="friend" data-act="visit:open" data-id="' + f.id + '">' +
          '<div class="thumb">' + A.garden({ house: fg.house || 1, items: S.gardenItems(fg), pet: fg.pet, plots: fp, name: "" }) + "</div>" +
          '<div class="fb"><div class="fn">' + esc(f.name) + rolePill(f.role) + "</div>" +
          '<div class="fs">' + S.stats(f.id).books + "권 · " + esc((S.CATALOG.house[(fg.house || 1) - 1] || {}).name || "") + "</div></div></button>");
      });
      h.push("</div>");
    }
    h.push("</section>");

    h.push('<section class="card tight"><div class="card-head"><h2>🏅 이번 달 상</h2></div>');
    var ms = S.monthStats();
    var best = function (fn) {
      var arr = members.map(function (m) { return { m: m, v: fn(m) }; }).sort(function (a, b) { return b.v - a.v; });
      return arr[0] && arr[0].v > 0 ? arr[0] : null;
    };
    var bTotal = best(function (m) { return ms.byMember[m.id] || 0; });
    var bEn = best(function (m) { return S.stats(m.id).en; });
    var bCheer = best(function (m) { return S.stats(m.id).cheer; });
    var bTime = best(function (m) { return S.studyMinutes(m.id, ms.from); });
    h.push('<div class="kv"><span class="k">📚 이달의 독서왕</span><span>' + (bTotal ? esc(bTotal.m.name) + " · " + bTotal.v + "권" : "—") + "</span></div>");
    h.push('<div class="kv"><span class="k">🇨🇦 영어책 왕</span><span>' + (bEn ? esc(bEn.m.name) + " · " + bEn.v + "권" : "—") + "</span></div>");
    h.push('<div class="kv"><span class="k">💖 응원왕</span><span>' + (bCheer ? esc(bCheer.m.name) + " · " + bCheer.v + "번" : "—") + "</span></div>");
    h.push('<div class="kv"><span class="k">⏱️ 독서시간 왕</span><span>' + (bTime ? esc(bTime.m.name) + " · " + fmtMin(bTime.v) : "—") + "</span></div>");
    h.push("</section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 설정 ---------- */
  function settingsView(me) {
    var pts = S.points(me.id);
    var st = S.stats(me.id);
    var members = S.liveMembers();
    var isAdmin = me.role === "admin";
    var isStaff = isAdmin || me.role === "sub";
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');

    h.push('<section class="card"><div class="card-head"><h2>👤 내 정보</h2>' + rolePill(me.role) + "</div>");
    h.push('<div class="row" style="margin-bottom:12px">' + ava(me) +
      '<div><div style="font-weight:900;font-size:16px">' + esc(me.name) + "</div>" +
      '<div class="tiny muted">' + esc((S.state.config && S.state.config.code) || "") + " 마을 · " + roleLabel(me.role) + "</div></div></div>");
    h.push('<div class="kv"><span class="k">🍁 포인트</span><span>' + pts.toLocaleString() + "P</span></div>");
    h.push('<div class="kv"><span class="k">📚 읽은 책</span><span>' + st.books + "권 (🇨🇦 " + st.en + " / 🇰🇷 " + st.ko + ")</span></div>");
    h.push('<div class="kv"><span class="k">💖 보낸 응원</span><span>' + st.cheer + "번</span></div>");
    h.push('<div class="kv"><span class="k">⏱️ 독서 시간</span><span>' + fmtMin(st.time) + "</span></div>");
    var av = S.avatarOf(me);
    var hatName = "기본";
    S.CATALOG.hats.forEach(function (hh) { if (hh.id === av.hat) hatName = hh.name; });
    h.push('<div class="row" style="margin-top:4px;gap:10px">' + charSvg(av, 40) + '<div class="grow"><div class="tiny muted">내 캐릭터</div><div class="small" style="font-weight:800">' + esc(hatName) + '</div></div><button class="btn xs ghost" data-act="avatar:open">🎨 꾸미기</button></div>');
    h.push("</section>");

    h.push('<section class="card"><div class="card-head"><h2>🔑 PIN 바꾸기</h2></div>');
    h.push('<div class="row" style="gap:8px;align-items:flex-end">');
    h.push('<div class="field grow" style="margin:0"><label for="pinOld">지금 PIN</label><input class="input" id="pinOld" inputmode="numeric" maxlength="4" type="password" placeholder="••••"></div>');
    h.push('<div class="field grow" style="margin:0"><label for="pinNew">새 PIN</label><input class="input" id="pinNew" inputmode="numeric" maxlength="4" type="password" placeholder="••••"></div>');
    h.push('<button class="btn sm" data-act="pin:change">변경</button>');
    h.push("</div></section>");

    h.push('<section class="card"><div class="card-head"><h2>📖 도움말</h2></div>');
    h.push('<button class="btn ghost block" data-act="guide:open">숲마을 가이드 열기</button>');
    h.push('<button class="btn ghost block" style="margin-top:8px" data-act="settings:logout">로그아웃</button>');
    h.push("</section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    // 공지 작성
    if (isStaff) {
      h.push('<section class="card"><div class="card-head"><h2>📣 공지 쓰기</h2><span class="sub">' + roleLabel(me.role) + "</span></div>");
      h.push('<div class="field"><label for="noticeTitle">제목</label><input class="input" id="noticeTitle" maxlength="60" placeholder="예) 이번 주 함께 읽을 책"></div>');
      h.push('<div class="field"><label for="noticeBody">내용</label><textarea class="textarea" id="noticeBody" maxlength="800" placeholder="마을 친구들에게 전할 말"></textarea></div>');
      h.push('<button class="btn block" data-act="notice:write">공지 올리기</button></section>');
    }

    if (isAdmin) {
      h.push('<section class="card"><div class="card-head"><h2>⚙️ 마을 운영</h2><span class="sub">총 관리자</span></div>');
      h.push('<div class="row" style="gap:8px;align-items:flex-end;margin-bottom:10px">');
      h.push('<div class="field grow" style="margin:0"><label for="cfgCode">모임 코드</label><input class="input" id="cfgCode" maxlength="12" value="' + esc(S.state.config.code) + '"></div>');
      h.push('<button class="btn sm" data-act="admin:code">저장</button></div>');
      h.push('<div class="row" style="gap:8px;align-items:flex-end;margin-bottom:12px">');
      h.push('<div class="field grow" style="margin:0"><label for="cfgGoal">이번 달 목표 (권)</label><input class="input" id="cfgGoal" inputmode="numeric" maxlength="4" value="' + (S.state.config.goal || 100) + '"></div>');
      h.push('<button class="btn sm" data-act="admin:goal">저장</button></div>');
      h.push('<div class="sec-title">이벤트 발동</div>');
      h.push('<div class="row wrap" style="gap:6px">');
      h.push('<button class="btn sm maple" data-act="admin:double">🍁 독서포인트 2배 (24시간)</button>');
      h.push('<button class="btn sm mint" data-act="admin:boost">⏩ 작물 6시간 빨리감기</button>');
      h.push("</div>");
      var dbl = S.activeDouble();
      if (dbl) h.push('<p class="tiny muted" style="margin-top:8px">2배 이벤트 진행 중 · ' + remain(dbl.to - Date.now()) + "</p>");
      h.push("</section>");
    }

    // 멤버 관리
    h.push('<section class="card"><div class="card-head"><h2>👥 마을 친구 ' + members.length + "명</h2>" +
      (isAdmin ? '<span class="sub">부관리자는 1명</span>' : "") + "</div>");
    h.push('<div>');
    members.forEach(function (m) {
      h.push('<div class="member-row">' + ava(m) +
        '<div class="grow" style="min-width:0"><div style="font-weight:800;font-size:13px">' + esc(m.name) +
        (m.id === me.id ? ' <span class="tiny muted">(나)</span>' : "") + "</div>" +
        '<div class="tiny muted">' + roleLabel(m.role) + " · " + S.stats(m.id).books + "권" +
        (m.role === "parent" && m.kids && m.kids.length ? " · 자녀 " + m.kids.map(function (k) { var kk = S.memberById(k); return kk ? kk.name : ""; }).filter(Boolean).join(", ") : "") +
        "</div></div>");
      if (isAdmin && m.id !== me.id) {
        if (m.role === "sub") h.push('<button class="btn xs ghost" data-act="admin:role" data-id="' + m.id + '" data-role="parent">해제</button>');
        else h.push('<button class="btn xs ghost" data-act="admin:role" data-id="' + m.id + '" data-role="sub">부관리자</button>');
        h.push('<button class="btn xs ghost" data-act="admin:pin" data-id="' + m.id + '">PIN</button>');
        h.push('<button class="btn xs ghost" style="color:var(--maple-dark)" data-act="admin:kick" data-id="' + m.id + '">내보내기</button>');
      }
      h.push("</div>");
    });
    h.push("</div></section>");

    if (isAdmin) {
      h.push('<section class="card" style="border-color:#F3CFCB;background:#FFFBF9"><div class="card-head"><h2 class="danger">⚠️ 마을 초기화</h2></div>');
      h.push('<p class="small muted" style="margin-bottom:10px">모든 독서록·마을·멤버가 지워지고 <b>총 관리자 계정과 환영 공지만</b> 남아요. 되돌릴 수 없어요.</p>');
      h.push('<div class="field"><label for="resetWord">확인을 위해 <b>초기화</b> 라고 적어 주세요</label><input class="input" id="resetWord" placeholder="초기화"></div>');
      h.push('<button class="btn maple block" data-act="admin:reset">마을 초기화 실행</button></section>');
    }
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 모달 ---------- */
  function openModal(type, data) {
    ui.modal = { type: type, data: data || {} };
    renderModal();
  }
  function closeModal() { ui.modal = null; modalRoot.innerHTML = ""; }

  function renderModal() {
    if (!ui.modal) { modalRoot.innerHTML = ""; return; }
    var t = ui.modal.type, d = ui.modal.data || {};
    var body = "", title = "";
    if (t === "guide") {
      title = "📖 숲마을 가이드";
      body = guideBody();
    } else if (t === "notice") {
      var n = S.state.notices[d.id];
      if (!n) { closeModal(); return; }
      title = "📣 마을 소식";
      body = '<div class="guide-sec"><h4>' + esc(n.title) + '</h4><p class="tiny muted" style="margin-bottom:6px">' + esc(n.authorName || "") + " · " + ago(n.ts) + "</p>" +
        '<p style="white-space:pre-wrap">' + esc(n.body) + "</p></div>" +
        ((S.me() && (S.me().role === "admin" || S.me().role === "sub")) ? '<button class="btn ghost block" data-act="notice:del" data-id="' + n.id + '">이 공지 지우기</button>' : "");
    } else if (t === "plant") {
      title = "🌱 씨앗 고르기 · " + (d.plot + 1) + "번 밭";
      body = seedPicker(d.plot);
    } else if (t === "visit") {
      var m = S.memberById(d.id);
      if (!m) { closeModal(); return; }
      title = "🏡 " + m.name + "의 숲";
      body = visitBody(m);
    } else if (t === "avatar") {
      title = "🎨 내 캐릭터 꾸미기";
      body = avatarBody();
    } else if (t === "studyDone") {
      title = "☕ 독서 완료!";
      body = studyDoneBody(d);
    } else if (t === "confirm") {
      title = d.title || "확인";
      body = '<div class="guide-sec"><p>' + esc(d.msg || "") + "</p></div>" +
        '<div class="row" style="gap:8px"><button class="btn ghost grow" data-act="modal:close">취소</button>' +
        '<button class="btn maple grow" data-act="confirm:yes">' + esc(d.ok || "확인") + "</button></div>";
    }
    var h = '<div class="modal-mask" data-act="modal:mask"><div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3>' + title + '</h3><button class="x" data-act="modal:close" aria-label="닫기">✕</button></div>' +
      '<div class="modal-body">' + body + "</div></div></div>";
    modalRoot.innerHTML = h;
  }

  function seedPicker(plotIdx) {
    var pts = S.points(S.me().id);
    var h = ['<p class="small muted">심으면 바로 자라기 시작해요. 독서록을 쓰면 2시간씩 빨라져요.</p><div class="catalog">'];
    S.CATALOG.seeds.forEach(function (sd) {
      var can = pts >= sd.price;
      h.push('<div class="cat" aria-disabled="' + (!can) + '"><div class="top"><span class="ic">' + sd.icon + "</span>" +
        '<div><div class="nm">' + esc(sd.name) + '</div><div class="pr">' + sd.price + "P · " + sd.hours + "시간</div></div></div>" +
        '<div class="ds">수확 +' + sd.reward + "P</div>" +
        '<button class="btn xs ' + (can ? "mint" : "ghost") + '" data-act="seed:plant" data-seed="' + sd.id + '" data-plot="' + plotIdx + '"' + (can ? "" : " disabled") + ">여기에 심기</button></div>");
    });
    h.push("</div>");
    return h.join("");
  }

  function avatarBody() {
    var me = S.me();
    var av = ui.avatarDraft || S.avatarOf(me);
    var h = [];
    h.push('<div class="avatar-preview">' + charSvg(av, 96) + '<div class="tiny muted">내 숲 · 마을 산책 · 스터디카페에 이 모습으로 나와요!</div></div>');
    h.push('<div class="sec-title">모자 테마</div><div class="hat-grid">');
    S.CATALOG.hats.forEach(function (hh) {
      h.push('<button class="role-card hat-card" aria-pressed="' + (av.hat === hh.id) + '" data-act="avatar:hat" data-id="' + hh.id + '"><strong>' + hh.icon + ' ' + esc(hh.name) + '</strong><span>' + esc(hh.note) + '</span></button>');
    });
    h.push('</div><div class="sec-title">옷 색깔</div><div class="color-grid">');
    S.CATALOG.colors.forEach(function (c) {
      h.push('<button class="color-dot" style="background:' + c + '" aria-pressed="' + (av.color === c) + '" data-act="avatar:color" data-id="' + c + '" aria-label="색 ' + c + '"></button>');
    });
    h.push('</div><button class="btn block" data-act="avatar:save">이 모습으로 저장하기</button>');
    return h.join("");
  }

  function studyDoneBody(d) {
    var h = [];
    h.push('<div class="study-done">');
    h.push('<div class="done-time">⏱️ ' + fmtMin(d.minutes || 0) + '</div>');
    if ((d.minutes || 0) < 1) {
      h.push('<p class="small muted" style="text-align:center">1분이 안 돼서 기록이 없어요.<br>다음엔 조금 더 읽어 봐요!</p>');
    } else {
      h.push('<p class="small" style="text-align:center;font-weight:700">독서 시간이 누적 기록에 저장됐어요!</p>');
      if (d.points > 0) {
        h.push('<div class="done-pts">+' + d.points + 'P' + (d.doubled ? ' · 🍁 2배 이벤트 적용!' : '') + '</div>');
        if (d.capped) h.push('<p class="tiny muted" style="text-align:center">오늘 보상 상한(기본 300P)에 닿아 +' + d.allowedBase + 'P만 받았어요.</p>');
      } else if (d.rawBase > 0 && d.allowedBase === 0) {
        h.push('<p class="tiny muted" style="text-align:center">오늘 보상 상한(300P)을 모두 받았어요. 내일 또 받아요!</p>');
      } else {
        h.push('<p class="tiny muted" style="text-align:center">10분 이상 읽으면 포인트를 받아요 (지금까지 ' + (d.minutes || 0) + '분). 읽은 시간은 차곡차곡 쌓였어요.</p>');
      }
      h.push('<div class="kv"><span class="k">🎁 오늘 보상 한도 사용</span><span>' + d.usedAfter + 'P / 300P</span></div>');
    }
    if (d.book) h.push('<div class="kv"><span class="k">📖 읽은 책</span><span>' + esc(d.book) + '</span></div>');
    h.push('</div>');
    h.push('<div class="row" style="gap:8px">');
    h.push('<button class="btn ghost grow" data-act="modal:close">닫기</button>');
    h.push('<button class="btn grow" data-act="study:to-log">📖 방금 읽은 책 독서록으로 남기기</button>');
    h.push('</div>');
    return h.join("");
  }

  function visitBody(m) {
    var g = S.gardenOf(m.id);
    var now = Date.now();
    var plots = [];
    for (var i = 0; i < S.CATALOG.plotCount; i++) plots.push(S.plotView(g, i, now));
    var st = S.stats(m.id);
    var gb = S.guestbookOf(m.id);
    var h = [];
    h.push('<div class="scene-wrap">' + A.garden({ house: g.house || 1, items: S.gardenItems(g), pet: g.pet, plots: plots, name: m.name }) +
      '<div class="scene-badge">🏡 ' + esc((S.CATALOG.house[(g.house || 1) - 1] || {}).name || "") + " Lv." + (g.house || 1) + "</div></div>");
    h.push('<div class="stat-row">');
    h.push('<div class="stat"><div class="k">📚 읽은 책</div><div class="v">' + st.books + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">🇨🇦 영어</div><div class="v">' + st.en + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">🇰🇷 한국</div><div class="v">' + st.ko + "<small>권</small></div></div>");
    h.push("</div>");
    h.push('<div class="guide-sec"><h4>✍️ 방명록</h4>');
    if (!gb.length) h.push('<p class="tiny muted">아직 방명록이 없어요. 첫 응원을 남겨 보세요!</p>');
    else {
      gb.slice(0, 6).forEach(function (e) {
        h.push('<div class="kv"><span class="k">' + esc(e.fromName) + "</span><span style='text-align:right;max-width:62%'>" + esc(e.text) + "</span></div>");
      });
    }
    h.push("</div>");
    if (m.id !== S.me().id) {
      h.push('<div class="cmt-form"><input class="input" id="guestInput" maxlength="120" placeholder="응원 한마디 남기기" data-enter="guest:submit" data-id="' + m.id + '">' +
        '<button class="btn sm" data-act="guest:submit" data-id="' + m.id + '">남기기</button></div>');
    }
    return h.join("");
  }

  function guideBody() {
    var tabs = [["kid", "🌱 아이용"], ["parent", "🏡 학부모용"], ["admin", "⚙️ 관리자용"]];
    var h = ['<div class="guide-tabs">'];
    tabs.forEach(function (t) {
      h.push('<button aria-selected="' + (ui.guideTab === t[0]) + '" data-act="guide:tab" data-tab="' + t[0] + '">' + t[1] + "</button>");
    });
    h.push("</div>");
    if (ui.guideTab === "kid") {
      h.push('<div class="guide-sec"><h4>🌳 숲마을은 어떤 곳?</h4><p>영어책과 한국책을 함께 읽고, 우리 마을을 키우는 곳이에요. 책을 한 권 읽을 때마다 마을 도서관이 자라고 내 밭에도 물이 와요.</p></div>');
      h.push('<div class="guide-sec"><h4>✍️ 독서록 쓰기</h4><ul>' +
        "<li>아래 <span class='kbd'>독서록</span> 탭에서 🇰🇷 한국책 / 🇨🇦 영어책을 고르고 제목을 적어요.</li>" +
        "<li>한국책 +150P, 영어책 +200P! 이벤트 때는 2배예요.</li>" +
        "<li>한 줄 생각과 🎲 오늘의 미션은 하고 싶을 때만!</li></ul></div>");

      h.push('<div class="guide-sec"><h4>🚶 내 숲에서 캐릭터 걷기</h4><ul>' +
        "<li><span class='kbd'>내 숲</span> 탭에서 내 캐릭터가 마당을 걸어 다녀요.</li>" +
        "<li><b>PC</b>: 방향키 ← ↑ ↓ → 또는 <span class='kbd'>W</span><span class='kbd'>A</span><span class='kbd'>S</span><span class='kbd'>D</span> / <b>모바일</b>: 왼쪽 아래 <b>조이스틱</b>을 밀거나 <b>마당을 탭</b>하면 그곳으로 걸어가요.</li>" +
        "<li>입양한 펫은 내 캐릭터를 졸졸 따라다녀요 🐾</li>" +
        "<li><b>🎨 캐릭터 꾸미기</b>에서 🇨🇦 캐나다 메이플 비니 / 🇰🇷 한국 태극 갓 같은 모자와 옷 색깔을 바꿀 수 있어요.</li></ul></div>");

      h.push('<div class="guide-sec"><h4>🛠️ 소품 위치 옮기기</h4><ul>' +
        "<li><span class='kbd'>🛠️ 소품 배치하기</span>를 누르면 마당의 소품에 점선 틀이 생겨요.</li>" +
        "<li><b>끌기</b>: 소품을 손가락(마우스)으로 잡고 원하는 자리로 끌어다 놓아요.</li>" +
        "<li><b>탭</b>: 아래 목록에서 소품을 고른 뒤, 마당에서 놓고 싶은 곳을 탭해요.</li>" +
        "<li>위치는 자동 저장돼서 친구가 놀러 왔을 때도 똑같이 보여요! (마당에는 최대 8개)</li></ul></div>");

      h.push('<div class="guide-sec"><h4>🏘️ 마을 산책 · 친구 집 놀러가기</h4><ul>' +
        "<li><span class='kbd'>산책</span> 탭에서 우리 마을 친구들의 집이 모인 마을 광장을 걸어 다녀요.</li>" +
        "<li>친구네 집 앞에 가면 <b>🚪 OO네 집 들어가기</b> 버튼이 떠요. 집을 직접 눌러도 들어가요.</li>" +
        "<li>친구 숲에서는 친구가 배치한 소품·작물·펫을 구경하고 <b>한줄 대화·방명록</b>을 남길 수 있어요. 친구가 남긴 말도 실시간으로 보여요!</li></ul></div>");

      h.push('<div class="guide-sec"><h4>☕ OSS 스터디카페에서 독서하기</h4><ul>' +
        "<li>마을 한가운데 <b>☕ OSS 스터디카페</b>에 들어가 빈 자리(창가석·단풍 테이블·메이플 소파·태극 책상 등 8석)를 누르면 내 캐릭터가 앉고 <b>그 순간부터 독서 타이머</b>가 시작돼요! (초·분·시로 계속 올라가요)</li>" +
        "<li>읽는 책 제목은 선택! 적어 두면 다른 친구도 내가 무슨 책을 읽는지 볼 수 있어요.</li>" +
        "<li><b>☕ 일어서기</b>를 누르면 읽은 시간이 <b>누적 독서 시간</b>에 저장되고 보상 포인트를 받아요:</li></ul>" +
        '<div class="tier-list" style="margin-top:8px">' +
        '<div class="tier-row"><span>⏱️ 10분 이상</span><b>+50P</b></div>' +
        '<div class="tier-row"><span>⏱️ 20분 이상</span><b>+100P</b></div>' +
        '<div class="tier-row"><span>⏱️ 30분 이상</span><b>+150P</b></div>' +
        '<div class="tier-row"><span>⏱️ 60분 이상</span><b>+250P</b></div>' +
        '</div>' +
        '<ul style="margin-top:8px"><li>하루에 받을 수 있는 보상은 기본 <b>300P</b>까지! 🍁 2배 이벤트 중에는 보상이 2배(최대 600P)예요.</li>' +
        "<li>함께 읽는 친구에게 ☕ 🔥 👏 <b>응원 스탬프</b>나 한줄 대화를 보내요.</li>" +
        "<li>일어서면 <b>📖 방금 읽은 책 바로 독서록으로 남기기</b> 버튼이 떠요.</li>" +
        "<li>다른 자리를 누르면 옮겨 앉을 수 있고 타이머는 이어져요. 한 명당 한 자리!</li></ul></div>");

      h.push('<div class="guide-sec"><h4>👋 친구 응원하기</h4><p>친구 독서록에 👏 🍁 ❤️ 를 누르고 한마디 남겨요. <b>순위</b> 탭에서는 📚 전체·🇨🇦 영어·🇰🇷 한국·💖 응원·⏱️ 독서시간 왕을 볼 수 있어요.</p></div>');
    } else if (ui.guideTab === "parent") {
      h.push('<div class="guide-sec"><h4>🚪 가입은 1분</h4><ul>' +
        "<li>처음 가입 탭 → <b>학부모</b> 선택 → 이름과 4자리 PIN → 모임 코드 입력.</li>" +
        "<li>아이가 먼저 가입해 있으면 목록에서 <b>내 자녀</b>를 골라 연결해요.</li>" +
        "<li>학부모도 본인 독서록과 마을 꾸미기에 참여할 수 있어요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>📚 아이 기록 보기</h4><p>독서록 탭에서 아이가 올린 기록을 모두 볼 수 있고, 👏 🍁 ❤️ 와 응원 댓글을 남길 수 있어요. 순위 탭에서 영어책·한국책·독서시간 순위도 확인해요.</p></div>');
      h.push('<div class="guide-sec"><h4>🍁 포인트와 이벤트</h4><p>한국책 150P, 영어책 200P. 관리자가 2배 이벤트를 켜면 그동안은 2배로 쌓여요. 포인트는 씨앗·집·꾸미기·펫에 써요.</p></div>');
      h.push('<div class="guide-sec"><h4>🏘️ 마을 산책과 친구 집</h4><p>아이가 <b>산책</b> 탭에서 마을을 걸어 다니며 친구 집에 놀러 가고 방명록(한줄 대화)을 남길 수 있어요. 아이가 남긴 말은 모두에게 실시간으로 보이니 함께 살펴봐 주세요.</p></div>');
      h.push('<div class="guide-sec"><h4>☕ 스터디카페와 독서 시간</h4><ul>' +
        "<li>스터디카페 빈 자리에 앉으면 즉시 독서 타이머가 시작되고, 일어서면 누적 독서 시간이 기록돼요.</li>" +
        "<li>보상: 10분 +50P · 20분 +100P · 30분 +150P · 60분 +250P (하루 최대 300P, 2배 이벤트 시 2배).</li>" +
        "<li>10분이 안 되면 포인트는 없지만 읽은 시간은 누적돼요. 아이가 스스로 집중 시간을 늘려 가도록 응원해 주세요!</li>" +
        "<li>5분 넘게 앱을 보고 있지 않으면 그 자리는 다른 친구에게 양보될 수 있어요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🛠️ 소품 배치와 캐릭터 꾸미기</h4><p>아이가 내 숲에서 캐릭터를 걸어 다니게 하고, 소품을 원하는 자리로 끌어 옮기고, 🇨🇦/🇰🇷 테마 모자와 색으로 캐릭터를 꾸밀 수 있어요. 위치는 자동 저장됩니다.</p></div>');
      h.push('<div class="guide-sec"><h4>🛠️ 부관리자</h4><p>총 관리자가 부관리자로 지정하면 공지 작성과 이벤트 발동을 할 수 있어요. (부관리자는 1명)</p></div>');
    } else {
      h.push('<div class="guide-sec"><h4>👑 총 관리자 계정</h4><p>처음 상태에 <b>지윤 / 5905</b> 계정이 들어 있어요. 설정 → PIN 바꾸기에서 꼭 바꿔 주세요.</p></div>');
      h.push('<div class="guide-sec"><h4>⚙️ 마을 운영</h4><ul>' +
        "<li>모임 코드와 이번 달 목표(권)를 바꿀 수 있어요.</li>" +
        "<li>🍁 독서포인트 2배(24시간), ⏩ 작물 6시간 빨리감기를 발동할 수 있어요.</li>" +
        "<li>2배 이벤트를 켜면 독서록 포인트뿐 아니라 <b>스터디카페 보상</b>도 2배(최대 600P)로 지급돼요.</li>" +
        "<li>멤버 목록에서 <b>부관리자 지정</b>(1명), PIN 초기화, 내보내기가 가능해요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>📣 공지</h4><p>설정 탭에서 제목과 내용을 적어 공지를 올리면 홈 화면 맨 위에 보여요.</p></div>');
      h.push('<div class="guide-sec"><h4>☕ 스터디카페 운영</h4><ul>' +
        "<li>좌석 8석(창가석 A/B, 단풍 테이블 A/B, 메이플 소파, 태극 책상, 책장 옆 자리, 스탠드 자리)이 마을 광장 가운데에 있어요.</li>" +
        "<li>착석 정보·시작 시각·책 제목은 Firebase <span class=\"kbd\">studyCafe/seats</span>, 응원·대화는 <span class=\"kbd\">studyCafe/chat</span>에 실시간 저장돼요.</li>" +
        "<li>보상 기준: 10분 50P · 20분 100P · 30분 150P · 60분 250P. 하루 기본 상한 300P(2배 이벤트 중 600P).</li>" +
        "<li>앱이 열려 있는 동안 60초마다 착석 신호를 보내고, 5분 넘게 신호가 없으면 그 자리는 빈 자리로 회복돼요.</li>" +
        "<li>포인트 내역은 <span class=\"kbd\">ledger</span>에 <b>kind: study</b>로 남아 순위의 ⏱️ 독서시간 왕에 반영돼요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🛠️ 마당 소품 좌표</h4><p>멤버 마당의 소품 위치는 <span class="kbd">gardens[memberId].placedItems</span>에 <span class="kbd">[{id, x, y}]</span>로 저장돼요. 다른 친구가 놀러 오면 같은 배치를 그대로 봅니다.</p></div>');
      h.push('<div class="guide-sec"><h4>⚠️ 초기화</h4><p>설정 맨 아래에서 마을을 초기 상태(총 관리자 + 환영 공지)로 되돌릴 수 있어요. 스터디카페 좌석·대화도 함께 지워지며 되돌릴 수 없어요.</p></div>');
    }
    return h.join("");
  }

  /* ---------- 렌더 ---------- */
  function captureDraft() {
    var t = document.getElementById("logTitle"); if (t) ui.draft.title = t.value;
    var p = document.getElementById("logPages"); if (p) ui.draft.pages = p.value;
    var th = document.getElementById("logThought"); if (th) ui.draft.thought = th.value;
    var ma = document.getElementById("logMissionAnswer"); if (ma) ui.draft.missionAnswer = ma.value;
  }

  function render() {
    if (!started) return;
    if (ui.dragging) { ui.pendingRender = true; return; }
    root.hidden = false;
    var me = S.me();
    var sy = window.scrollY;
    var fields = [];
    var nodes = root.querySelectorAll("input, textarea");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id) continue;
      fields.push({ id: el.id, v: el.value, s: el.selectionStart, e: el.selectionEnd, focused: el === document.activeElement });
    }
    if (me && ui.tab === "feed") captureDraft();

    if (!me) {
      root.innerHTML = authView();
      modalRoot.innerHTML = "";
      ui.modal = null;
      document.getElementById("boot").hidden = true;
      if (window.Scene) window.Scene.unmount();
      restoreFields(fields);
      return;
    }
    if (ui.tab === "visit" && (!ui.visitId || !S.memberById(ui.visitId) || ui.visitId === me.id)) ui.tab = "village";
    var body;
    if (ui.tab === "home") body = homeView(me);
    else if (ui.tab === "village") body = villageView(me);
    else if (ui.tab === "feed") body = feedView(me);
    else if (ui.tab === "garden") body = gardenView(me);
    else if (ui.tab === "rank") body = rankView(me);
    else if (ui.tab === "cafe") body = cafeView(me);
    else if (ui.tab === "visit") body = visitView(me);
    else body = settingsView(me);

    root.innerHTML = topbar(me) + navTabs("top") + body + navTabs("bottom");
    document.getElementById("boot").hidden = true;
    window.scrollTo(0, sy);

    restoreFields(fields);

    if (ui.modal) renderModal();
    mountScene();
  }

  function restoreFields(fields) {
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      var n = document.getElementById(f.id);
      if (!n) continue;
      if (n.value !== f.v) n.value = f.v;
      if (f.focused) {
        try { n.focus(); n.setSelectionRange(f.s, f.e); } catch (err) { }
      }
    }
  }

  /* ---------- 동작 ---------- */
  var ACTIONS = {
    "tab": function (el) {
      var t = el.dataset.tab;
      if (t !== "garden") { ui.placeMode = false; ui.placeSelected = ""; }
      ui.tab = t; closeModal(); window.scrollTo(0, 0); render();
    },
    "auth:tab": function (el) { ui.authTab = el.dataset.tab; render(); },
    "auth:role": function (el) { ui.signupRole = el.dataset.role; render(); },
    "auth:kid": function (el) {
      var id = el.dataset.id, i = ui.signupKids.indexOf(id);
      if (i >= 0) ui.signupKids.splice(i, 1); else ui.signupKids.push(id);
      render();
    },
    "auth:login": authLogin,
    "auth:signup": authSignup,
    "modal:close": closeModal,
    "modal:mask": function (el, e) { if (e.target === el) closeModal(); },
    "guide:open": function () { openModal("guide"); },
    "guide:tab": function (el) { ui.guideTab = el.dataset.tab; renderModal(); },
    "notice:open": function (el) { openModal("notice", { id: el.dataset.id }); },
    "notice:del": function (el) {
      S.deleteNotice(el.dataset.id); closeModal(); render(); toast("공지를 지웠어요");
    },
    "log:lang": function (el) { ui.draft.lang = el.dataset.lang; render(); },
    "log:finished": function () { ui.draft.finished = !ui.draft.finished; render(); },
    "log:dice": function () {
      var pool = MISSIONS.filter(function (m) { return m !== ui.draft.mission; });
      ui.draft.mission = pool[Math.floor(Math.random() * pool.length)];
      render();
    },
    "log:submit": submitLog,
    "log:cmt": function (el) {
      var id = el.dataset.id;
      ui.openCmts[id] = !ui.openCmts[id];
      render();
      var inp = document.getElementById("cmt-" + id);
      if (inp && ui.openCmts[id]) inp.focus();
    },
    "log:cmt-submit": function (el) {
      var id = el.dataset.id;
      var inp = document.getElementById("cmt-" + id);
      var r = S.addComment(id, inp ? inp.value : "");
      if (!r.ok) { toast(r.msg || "한마디를 적어 주세요", "bad"); return; }
      var freshC = document.getElementById("cmt-" + id);
      if (freshC) freshC.value = "";
      toast("응원을 남겼어요 💖", "good");
      render();
    },
    "log:del": function (el) {
      var id = el.dataset.id;
      ui.pendingConfirm = { title: "독서록 지우기", msg: "이 독서록을 지울까요? 포인트도 함께 사라져요.", ok: "지우기", act: "log:del-yes", id: id };
      openModal("confirm", ui.pendingConfirm);
    },
    "log:del-yes": function () {
      S.deleteLog(ui.modal.data.id); closeModal(); render(); toast("독서록을 지웠어요");
    },
    "react": function (el) { S.react(el.dataset.id, el.dataset.type); },
    "feed:more": function () { ui.feedLimit += 20; render(); },
    "plot:open": function (el) { 
      var idx = parseInt(el.dataset.plot, 10) || 0;
      openModal("plant", { plot: idx });
    },
    "plot:tap": function (el) {
      var g = S.gardenOf(S.me().id);
      var v = S.plotView(g, parseInt(el.dataset.plot, 10));
      if (v.empty) { openModal("plant", { plot: v.idx }); return; }
      if (v.ready) { doHarvest(v.idx); return; }
      toast(v.seed.name + " · " + remain(v.remainMs), "");
    },
    "plot:harvest": function (el) { doHarvest(parseInt(el.dataset.plot, 10)); },
    "harvest:all": function () {
      var r = S.harvestAll();
      if (!r.ok) { toast(r.msg || "수확할 작물이 없어요", ""); return; }
      toast(r.n + "개 수확! +" + r.points + "P 🌾", "good");
    },
    "seed:plant": function (el) {
      var seedId = el.dataset.seed;
      var plotIdx = el.dataset.plot !== undefined ? parseInt(el.dataset.plot, 10) : firstEmptyPlot();
      if (plotIdx < 0) { toast("빈 밭이 없어요. 먼저 수확해 주세요", "bad"); return; }
      var r = S.plant(plotIdx, seedId);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      closeModal(); render();
      toast("씨앗을 심었어요 🌱 다 자라면 수확해요!", "good");
    },
    "house:upgrade": function () {
      var r = S.upgradeHouse();
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("집이 「" + r.name + "」 단계가 됐어요! 🏡", "good");
    },
    "item:buy": function (el) {
      var r = S.buyItem(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast(r.placed ? "샀어요! 마당에 놓였어요 🎀" : "샀어요! 마당이 가득 차 보관 중이에요 — 🛠️ 소품 배치하기에서 놓아요", "good");
    },
    "item:place": function (el) {
      var r = S.togglePlace(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast(r.placed ? "마당에 놓았어요 🎀 🛠️ 소품 배치하기에서 위치를 옮길 수 있어요" : "마당에서 치웠어요", "");
    },
    "pet:buy": function (el) {
      var r = S.buyPet(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("새 친구가 생겼어요! 🐾", "good");
    },
    "pet:set": function (el) { S.setPet(el.dataset.id); toast("함께 다녀요 🐾", "good"); },
    "rank:metric": function (el) { ui.rankMetric = el.dataset.metric; render(); },
    "visit:open": function (el) { openVisit(el.dataset.id); },
    "guest:submit": function (el) {
      var id = el.dataset.id;
      var inp = document.getElementById("visitChatInput") || document.getElementById("guestInput");
      var r = S.addGuest(id, inp ? inp.value : "");
      if (!r.ok) { toast(r.msg || "한마디를 적어 주세요", "bad"); return; }
      var fresh = document.getElementById("visitChatInput") || document.getElementById("guestInput");
      if (fresh) fresh.value = "";
      toast("한마디를 남겼어요 💌", "good");
      render();
    },
    "place:toggle": function () {
      ui.placeMode = !ui.placeMode;
      ui.placeSelected = "";
      render();
      toast(ui.placeMode ? "🛠️ 소품 배치 모드! 소품을 끌거나 고른 뒤 마당을 탭하세요" : "배치를 마쳤어요 🎀", ui.placeMode ? "" : "good");
    },
    "place:select": function (el) {
      var id = el.dataset.id;
      ui.placeSelected = (ui.placeSelected === id) ? "" : id;
      render();
    },
    "place:remove": function (el) {
      var id = el.dataset.id;
      S.removeOwnedItem(id);
      if (ui.placeSelected === id) ui.placeSelected = "";
      toast("소품을 마당에서 치웠어요", "");
      render();
    },
    "place:auto": function (el) {
      var r = S.autoPlace(el.dataset.id);
      if (!r.ok) { toast(r.msg || "놓을 수 없어요", "bad"); return; }
      toast("마당에 놓았어요! 끌어서 위치를 옮겨 보세요 🎀", "good");
    },
    "avatar:open": function () {
      ui.avatarDraft = S.avatarOf(S.me());
      openModal("avatar");
    },
    "avatar:hat": function (el) {
      if (!ui.avatarDraft) ui.avatarDraft = S.avatarOf(S.me());
      ui.avatarDraft.hat = el.dataset.id;
      renderModal();
    },
    "avatar:color": function (el) {
      if (!ui.avatarDraft) ui.avatarDraft = S.avatarOf(S.me());
      ui.avatarDraft.color = el.dataset.id;
      renderModal();
    },
    "avatar:save": function () {
      var av = ui.avatarDraft || S.avatarOf(S.me());
      var r = S.setAvatar(av);
      if (!r.ok) { toast(r.msg || "저장하지 못했어요", "bad"); return; }
      ui.avatarDraft = null;
      closeModal();
      render();
      toast("캐릭터를 꾸몄어요! 🎨", "good");
    },
    "village:house": function (el) { openVisit(el.dataset.id); },
    "village:cafe": function () { ui.tab = "cafe"; ui.placeMode = false; closeModal(); window.scrollTo(0, 0); render(); },
    "village:enter": function (el) {
      var kind = el.dataset.kind, id = el.dataset.target;
      if (kind === "cafe") { ui.tab = "cafe"; ui.placeMode = false; closeModal(); window.scrollTo(0, 0); render(); }
      else if (kind === "house" && id) { openVisit(id); }
    },
    "cafe:seat": function (el) {
      var seatId = el.dataset.seat;
      var v = S.seatState(seatId, Date.now());
      if (!v) return;
      if (!v.empty) {
        if (v.mine) toast("이미 이 자리에 앉아 있어요 ⏱️", "");
        else toast(v.name + "님이 읽고 있어요. 다른 빈 자리를 골라 주세요", "");
        return;
      }
      var r = S.sitAt(seatId);
      if (!r.ok) { toast(r.msg || "앉을 수 없어요", "bad"); return; }
      toast(r.moved ? "자리를 옮겼어요. 타이머는 계속돼요 ⏱️" : "🪑 앉았어요! 지금부터 독서 타이머가 시작돼요 ⏱️", "good");
      setTimeout(function () {
        var panel = document.querySelector(".study-mine");
        if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
    },
    "cafe:stand": function () {
      var r = S.standUp();
      if (!r.ok) { toast(r.msg || "앉아 있는 자리가 없어요", "bad"); return; }
      openModal("studyDone", r);
    },
    "cafe:book": function () {
      var inp = document.getElementById("cafeBook");
      if (!inp) return;
      var r = S.updateSeatBook(inp.value);
      if (!r.ok) { toast("앉아 있을 때만 책 제목을 적을 수 있어요", ""); return; }
      toast("읽는 책 제목을 저장했어요 📖", "good");
    },
    "cafe:stamp": function (el) {
      var r = S.cafeChatSend("", el.dataset.stamp || "👏");
      if (!r.ok) { toast(r.msg || "보내지 못했어요", "bad"); return; }
      toast("응원을 보냈어요 " + (el.dataset.stamp || "👏"), "good");
    },
    "cafe:chat-submit": function () {
      var inp = document.getElementById("cafeChatInput");
      var r = S.cafeChatSend(inp ? inp.value : "", "");
      if (!r.ok) { toast(r.msg || "한마디를 적어 주세요", "bad"); return; }
      var fresh = document.getElementById("cafeChatInput");
      if (fresh) fresh.value = "";
      toast("한마디를 보냈어요 💬", "good");
      render();
    },
    "study:to-log": function () {
      var d = ui.modal && ui.modal.data;
      var book = (d && d.book) || "";
      ui.draft = { lang: "ko", title: book, pages: "", finished: false, thought: "", missionAnswer: "", mission: "" };
      closeModal();
      ui.tab = "feed";
      window.scrollTo(0, 0);
      render();
      toast(book ? "📖 독서록에 책 제목을 채워 두었어요! 감상을 적어 보세요" : "📖 독서록에 오늘 읽은 책을 남겨 보세요", "good");
    },
    "pin:change": function () {
      var o = (document.getElementById("pinOld") || {}).value;
      var n = (document.getElementById("pinNew") || {}).value;
      var r = S.changeMyPin(o, n);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("PIN을 바꿨어요 🔑", "good");
      render();
    },
    "notice:write": function () {
      var t = (document.getElementById("noticeTitle") || {}).value;
      var b = (document.getElementById("noticeBody") || {}).value;
      var r = S.addNotice(t, b);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      var a = document.getElementById("noticeTitle"); if (a) a.value = "";
      var c = document.getElementById("noticeBody"); if (c) c.value = "";
      toast("공지를 올렸어요 📣", "good");
      render();
    },
    "admin:code": function () {
      var v = (document.getElementById("cfgCode") || {}).value;
      var r = S.setConfig({ code: v });
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("모임 코드를 바꿨어요", "good"); render();
    },
    "admin:goal": function () {
      var v = (document.getElementById("cfgGoal") || {}).value;
      var r = S.setConfig({ goal: v });
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("목표를 바꿨어요", "good"); render();
    },
    "admin:double": function () {
      var r = S.triggerDouble(24);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("🍁 독서포인트 2배 이벤트를 켰어요!", "good"); render();
    },
    "admin:boost": function () {
      var r = S.triggerBoost();
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("⏩ 모든 작물이 6시간 빨리 자랐어요!", "good"); render();
    },
    "admin:role": function (el) {
      var r = S.setRole(el.dataset.id, el.dataset.role);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast(el.dataset.role === "sub" ? "부관리자로 지정했어요" : "부관리자를 해제했어요", "good");
      render();
    },
    "admin:pin": function (el) {
      var m = S.memberById(el.dataset.id);
      if (!m) return;
      ui.pendingConfirm = { title: m.name + " PIN 초기화", msg: m.name + "의 PIN을 0000으로 바꿀까요? 본인에게 알려 주세요.", ok: "0000으로", act: "admin:pin-yes", id: m.id };
      openModal("confirm", ui.pendingConfirm);
    },
    "admin:pin-yes": function () {
      S.resetPin(ui.modal.data.id, "0000"); closeModal(); render(); toast("PIN을 0000으로 바꿨어요");
    },
    "admin:kick": function (el) {
      var m = S.memberById(el.dataset.id);
      if (!m) return;
      ui.pendingConfirm = { title: m.name + " 내보내기", msg: m.name + "을(를) 마을에서 내보낼까요? 기록은 남지만 목록에서 사라져요.", ok: "내보내기", act: "admin:kick-yes", id: m.id };
      openModal("confirm", ui.pendingConfirm);
    },
    "admin:kick-yes": function () {
      S.kick(ui.modal.data.id); closeModal(); render(); toast("내보냈어요");
    },
    "admin:reset": function () {
      var w = (document.getElementById("resetWord") || {}).value || "";
      if (w.trim() !== "초기화") { toast("확인 문구가 맞지 않아요", "bad"); return; }
      ui.pendingConfirm = { title: "마을 초기화", msg: "정말 초기화할까요? 모든 독서록과 마을 기록이 지워지고, 총 관리자 계정과 환영 공지만 남아요.", ok: "초기화", act: "admin:reset-yes", id: "" };
      openModal("confirm", ui.pendingConfirm);
    },
    "admin:reset-yes": function () {
      closeModal();
      S.resetAll().then(function (r) {
        if (r && r.ok) {
          if (window.Store.session) window.Store.session.clear();
          try { localStorage.removeItem("ossForest.cache"); } catch (e) { }
          setTimeout(function () { location.reload(); }, 400);
        }
      });
    },
    "confirm:yes": function () {
      var d = ui.modal && ui.modal.data;
      if (!d || !d.act) { closeModal(); return; }
      var fn = ACTIONS[d.act];
      if (fn) fn({ dataset: { id: d.id } }, null);
      else closeModal();
    },
    "settings:logout": function () {
      S.logout();
      ui.authForm = { name: "", pin: "", code: "", sname: "", spin: "", scode: "" };
      ui.authTab = "login"; ui.tab = "home";
      ui.visitId = null; ui.placeMode = false; ui.placeSelected = ""; ui.avatarDraft = null;
      closeModal();
      if (window.Scene) window.Scene.unmount();
      render(); toast("로그아웃했어요");
    }
  };

  function firstEmptyPlot() {
    var g = S.gardenOf(S.me().id);
    for (var i = 0; i < S.CATALOG.plotCount; i++) {
      var v = S.plotView(g, i);
      if (v.empty) return i;
    }
    return -1;
  }
  function doHarvest(idx) {
    var r = S.harvest(idx);
    if (!r.ok) { toast(r.msg || "아직이에요", ""); return; }
    render();
    toast(r.name + " 수확! +" + r.points + "P 🌾", "good");
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    if (el.tagName === "A") return;
    var fn = ACTIONS[el.dataset.act];
    if (!fn) return;
    e.preventDefault();
    fn(el, e);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (ui.modal) { closeModal(); } return; }
    if (e.key !== "Enter") return;
    var el = e.target;
    if (!el || !el.dataset) return;
    if (el.dataset.enter) {
      e.preventDefault();
      var fn = ACTIONS[el.dataset.enter];
      if (fn) fn({ dataset: { id: el.dataset.id } }, e);
      return;
    }
    if (el.id === "authName" || el.id === "authPin" || el.id === "authCode") {
      e.preventDefault();
      if (ui.authTab === "login") authLogin(); else authSignup();
    } else if (el.id === "signupName" || el.id === "signupPin" || el.id === "signupCode") {
      e.preventDefault(); authSignup();
    } else if (el.id === "logTitle") {
      e.preventDefault(); submitLog();
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      S._typingAt = Date.now();
      var id = e.target.id, v = e.target.value;
      if (id === "authName") ui.authForm.name = v;
      else if (id === "authPin") ui.authForm.pin = v;
      else if (id === "authCode") ui.authForm.code = v;
      else if (id === "signupName") ui.authForm.sname = v;
      else if (id === "signupPin") ui.authForm.spin = v;
      else if (id === "signupCode") ui.authForm.scode = v;
    }
  });

  /* ---------- 시작 ---------- */
  S.onOut = function () { render(); };
  S.onSync = function () {
    var b = document.querySelector(".sync-badge");
    if (!b) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = syncBadge();
    b.replaceWith(tmp.firstChild);
  };
  S.toast = toast;

  function boot() {
    S.init().then(function () {
      started = true;
      render();
    }).catch(function (err) {
      started = true;
      render();
      if (S.me()) toast("연결이 느려요. 저장된 기록으로 열었어요", "");
      else toast("숲마을 데이터를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.", "bad");
      if (window.console) console.warn("init 실패", err);
    });
  }
  boot();

  // 1초마다 타이머·"N분째" 표시만 갱신 (전체 재렌더 없이)
  setInterval(function () {
    if (!started || !S.me()) return;
    var now = Date.now();
    var timers = document.querySelectorAll("[data-timer-start]");
    for (var i = 0; i < timers.length; i++) {
      var st = Number(timers[i].getAttribute("data-timer-start"));
      if (st) timers[i].textContent = fmtClock(now - st);
    }
    var since = document.querySelectorAll("[data-since-start]");
    for (var j = 0; j < since.length; j++) {
      var s2 = Number(since[j].getAttribute("data-since-start"));
      if (s2) since[j].textContent = Math.max(0, Math.floor((now - s2) / 60000)) + "분째";
    }
  }, 1000);

  // 스터디카페 착석 신호 (앱이 열려 있는 동안 30초마다 확인 → 약 60초 간격으로 저장)
  setInterval(function () {
    if (!started || !S.me()) return;
    if (document.visibilityState === "hidden") return;
    if (!S.mySeat()) return;
    var a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    S.heartbeatSeat();
  }, 30000);

  // 1분마다 시간 표시 갱신 (입력 중이 아닐 때만)
  setInterval(function () {
    if (!started || !S.me()) return;
    var a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    if (ui.dragging || ui.modal) return;
    if (ui.tab === "garden" || ui.tab === "home" || ui.tab === "visit") render();
  }, 60000);
})();
