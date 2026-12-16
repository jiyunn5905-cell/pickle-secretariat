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
    authForm: { name: "", pin: "", code: "", sname: "", spin: "", scode: "" }
  };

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
    var g = S.gardenOf(me.id);
    var placed = Object.keys(g.placed || {});
    var plots = [];
    for (var pi = 0; pi < S.CATALOG.plotCount; pi++) plots.push(S.plotView(g, pi, now));
    h.push('<section class="card tight"><div class="card-head"><h2>🌱 내 숲</h2>' +
      '<span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="garden">가기</button></span></div>');
    h.push('<div style="border-radius:14px;overflow:hidden;border:1px solid var(--line)">' +
      A.garden({ house: g.house || 1, items: placed, pet: g.pet, plots: plots, name: "" }) + "</div>");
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
    h.push("</div></section>");

    h.push('<section class="card tight"><div class="card-head"><h2>💡 기록 팁</h2></div>');
    h.push('<ul class="small" style="margin:0;padding-left:18px;display:grid;gap:5px;color:var(--ink-2);font-weight:600">' +
      "<li>하루에 여러 권도 좋아요. 한 권마다 포인트가 쌓여요.</li>" +
      "<li>독서 1권은 내 밭 작물을 <b>2시간</b> 빨리 자라게 해요.</li>" +
      "<li>친구 기록에 👏 🍁 ❤️ 를 누르면 응원왕이 될 수 있어요.</li></ul></section>");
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
  function gardenView(me) {
    var now = Date.now();
    var g = S.gardenOf(me.id);
    var pts = S.points(me.id);
    var placed = Object.keys(g.placed || {});
    var plots = [], views = [];
    for (var i = 0; i < S.CATALOG.plotCount; i++) { var v = S.plotView(g, i, now); views.push(v); }
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');

    h.push('<div class="scene-wrap">');
    h.push(A.garden({ house: g.house || 1, items: placed, pet: g.pet, plots: views, name: me.name }));
    h.push('<div class="scene-badge">🏡 ' + esc((S.CATALOG.house[(g.house || 1) - 1] || {}).name || "작은 오두막") + " Lv." + (g.house || 1) + "</div>");
    h.push('<div class="scene-pts">🍁 ' + pts.toLocaleString() + "P</div>");
    h.push("</div>");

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

    h.push('<section class="card"><div class="card-head"><h2>🎀 마당 꾸미기</h2><span class="sub">' + placed.length + " / " + S.CATALOG.maxPlaced + " 배치</span></div>");
    h.push('<div class="catalog">');
    S.CATALOG.items.forEach(function (it) {
      var own = !!(g.own && g.own[it.id]);
      var on = !!(g.placed && g.placed[it.id]);
      var can = pts >= it.price;
      h.push('<div class="cat' + (own ? " owned" : "") + '"><div class="top"><span class="ic">' + it.icon + "</span>" +
        '<div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + (own ? "보유 중" : it.price + "P") + "</div></div></div>" +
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

  /* ---------- 순위 ---------- */
  function rankView(me) {
    var members = S.liveMembers();
    var rows = members.map(function (m) {
      var s = S.stats(m.id);
      return { m: m, s: s };
    });
    var metric = ui.rankMetric;
    var sorted = rows.slice().sort(function (a, b) {
      if (metric === "en") return b.s.en - a.s.en || b.s.books - a.s.books;
      if (metric === "ko") return b.s.ko - a.s.ko || b.s.books - a.s.books;
      if (metric === "cheer") return b.s.cheer - a.s.cheer || b.s.books - a.s.books;
      return b.s.books - a.s.books || b.s.points - a.s.points;
    });
    var labels = { total: "📚 전체", en: "🇨🇦 영어", ko: "🇰🇷 한국", cheer: "💖 응원" };
    var unit = { total: "권", en: "권", ko: "권", cheer: "번" };
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>🏆 숲마을 순위</h2><span class="sub">' + labels[metric] + (metric === "cheer" ? "왕" : metric === "total" ? " 권수" : "책 왕") + "</span></div>");
    h.push('<div class="seg" style="margin-bottom:12px;display:flex;gap:2px">');
    ["total", "en", "ko", "cheer"].forEach(function (k) {
      h.push('<button aria-pressed="' + (metric === k) + '" data-act="rank:metric" data-metric="' + k + '" style="flex:1;font-size:11.5px;padding:7px 3px;white-space:nowrap">' + labels[k] + "</button>");
    });
    h.push("</div>");
    h.push('<div class="rank-list">');
    sorted.slice(0, 8).forEach(function (r, i) {
      var val = metric === "en" ? r.s.en : metric === "ko" ? r.s.ko : metric === "cheer" ? r.s.cheer : r.s.books;
      var medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1);
      h.push('<div class="rank-row' + (r.m.id === me.id ? " me" : "") + '">' +
        '<span class="pos' + (i < 3 ? " m" : "") + '">' + medal + "</span>" +
        ava(r.m) +
        '<span class="nm">' + esc(r.m.name) + (r.m.id === me.id ? " <span class='tiny muted'>(나)</span>" : "") + "</span>" +
        '<span class="sc">' + val + "<small>" + unit[metric] + "</small></span></div>");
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
          '<div class="thumb">' + A.garden({ house: fg.house || 1, items: Object.keys(fg.placed || {}), pet: fg.pet, plots: fp, name: "" }) + "</div>" +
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
    h.push('<div class="kv"><span class="k">📚 이달의 독서왕</span><span>' + (bTotal ? esc(bTotal.m.name) + " · " + bTotal.v + "권" : "—") + "</span></div>");
    h.push('<div class="kv"><span class="k">🇨🇦 영어책 왕</span><span>' + (bEn ? esc(bEn.m.name) + " · " + bEn.v + "권" : "—") + "</span></div>");
    h.push('<div class="kv"><span class="k">💖 응원왕</span><span>' + (bCheer ? esc(bCheer.m.name) + " · " + bCheer.v + "번" : "—") + "</span></div>");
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

  function visitBody(m) {
    var g = S.gardenOf(m.id);
    var now = Date.now();
    var plots = [];
    for (var i = 0; i < S.CATALOG.plotCount; i++) plots.push(S.plotView(g, i, now));
    var st = S.stats(m.id);
    var gb = S.guestbookOf(m.id);
    var h = [];
    h.push('<div class="scene-wrap">' + A.garden({ house: g.house || 1, items: Object.keys(g.placed || {}), pet: g.pet, plots: plots, name: m.name }) +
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
      h.push('<div class="guide-sec"><h4>🌱 내 숲 꾸미기</h4><ul>' +
        "<li>포인트로 씨앗을 사서 밭에 심어요. 다 자라면 수확해서 포인트를 받아요.</li>" +
        "<li>집을 10단계까지 키우고, 그네·분수·국기 같은 걸 마당에 놓아요.</li>" +
        "<li>비버·진돗개 같은 펫과 함께 다닐 수 있어요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>👋 친구 응원하기</h4><p>친구 독서록에 👏 🍁 ❤️ 를 누르고 한마디 남겨요. 친구 이름을 누르면 그 친구의 숲에 놀러 갈 수 있어요.</p></div>');
    } else if (ui.guideTab === "parent") {
      h.push('<div class="guide-sec"><h4>🚪 가입은 1분</h4><ul>' +
        "<li>처음 가입 탭 → <b>학부모</b> 선택 → 이름과 4자리 PIN → 모임 코드 입력.</li>" +
        "<li>아이가 먼저 가입해 있으면 목록에서 <b>내 자녀</b>를 골라 연결해요.</li>" +
        "<li>학부모도 본인 독서록과 마을 꾸미기에 참여할 수 있어요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>📚 아이 기록 보기</h4><p>독서록 탭에서 아이가 올린 기록을 모두 볼 수 있고, 👏 🍁 ❤️ 와 응원 댓글을 남길 수 있어요. 순위 탭에서 영어책·한국책 순위도 확인해요.</p></div>');
      h.push('<div class="guide-sec"><h4>🍁 포인트와 이벤트</h4><p>한국책 150P, 영어책 200P. 관리자가 2배 이벤트를 켜면 그동안은 2배로 쌓여요. 포인트는 씨앗·집·꾸미기·펫에 써요.</p></div>');
      h.push('<div class="guide-sec"><h4>🛠️ 부관리자</h4><p>총 관리자가 부관리자로 지정하면 공지 작성과 이벤트 발동을 할 수 있어요. (부관리자는 1명)</p></div>');
    } else {
      h.push('<div class="guide-sec"><h4>👑 총 관리자 계정</h4><p>처음 상태에 <b>지윤 / 5905</b> 계정이 들어 있어요. 설정 → PIN 바꾸기에서 꼭 바꿔 주세요.</p></div>');
      h.push('<div class="guide-sec"><h4>⚙️ 마을 운영</h4><ul>' +
        "<li>모임 코드와 이번 달 목표(권)를 바꿀 수 있어요.</li>" +
        "<li>🍁 독서포인트 2배(24시간), ⏩ 작물 6시간 빨리감기를 발동할 수 있어요.</li>" +
        "<li>멤버 목록에서 <b>부관리자 지정</b>(1명), PIN 초기화, 내보내기가 가능해요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>📣 공지</h4><p>설정 탭에서 제목과 내용을 적어 공지를 올리면 홈 화면 맨 위에 보여요.</p></div>');
      h.push('<div class="guide-sec"><h4>⚠️ 초기화</h4><p>설정 맨 아래에서 마을을 초기 상태(총 관리자 + 환영 공지)로 되돌릴 수 있어요. 되돌릴 수 없어요.</p></div>');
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
      restoreFields(fields);
      return;
    }
    var body;
    if (ui.tab === "home") body = homeView(me);
    else if (ui.tab === "feed") body = feedView(me);
    else if (ui.tab === "garden") body = gardenView(me);
    else if (ui.tab === "rank") body = rankView(me);
    else body = settingsView(me);

    root.innerHTML = topbar(me) + navTabs("top") + body + navTabs("bottom");
    document.getElementById("boot").hidden = true;
    window.scrollTo(0, sy);

    restoreFields(fields);

    if (ui.modal) renderModal();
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
    "tab": function (el) { ui.tab = el.dataset.tab; closeModal(); window.scrollTo(0, 0); render(); },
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
      if (inp) inp.value = "";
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
      toast("샀어요! 마당에 놓였어요 🎀", "good");
    },
    "item:place": function (el) {
      var r = S.togglePlace(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast(r.placed ? "마당에 놓았어요 🎀" : "마당에서 치웠어요", "");
    },
    "pet:buy": function (el) {
      var r = S.buyPet(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("새 친구가 생겼어요! 🐾", "good");
    },
    "pet:set": function (el) { S.setPet(el.dataset.id); toast("함께 다녀요 🐾", "good"); },
    "rank:metric": function (el) { ui.rankMetric = el.dataset.metric; render(); },
    "visit:open": function (el) { openModal("visit", { id: el.dataset.id }); },
    "guest:submit": function (el) {
      var id = el.dataset.id;
      var inp = document.getElementById("guestInput");
      var r = S.addGuest(id, inp ? inp.value : "");
      if (!r.ok) { toast(r.msg || "한마디를 적어 주세요", "bad"); return; }
      toast("방명록을 남겼어요 💌", "good");
      renderModal();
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

  // 1분마다 시간 표시 갱신 (입력 중이 아닐 때만)
  setInterval(function () {
    if (!started || !S.me()) return;
    var a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    if (ui.tab === "garden" || ui.tab === "home") render();
  }, 60000);
})();
