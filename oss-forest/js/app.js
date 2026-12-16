/* ===========================================================
   OSS 숲마을 v3 · app.js
   3D 입체 숲 · 동물 캐릭터 · 10종 마켓 · 호수 낚시 · 세계사 만화
   =========================================================== */
(function () {
  "use strict";

  var S = window.Store, A = window.Art, C = window.Catalog, K = window.Clay;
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
    placeMode: false,
    placeSelected: "",
    dragging: false,
    pendingRender: false,
    avatarDraft: null,
    marketCat: "seed",
    marketOwned: false,
    worldEl: null,
    worldKey: "",
    fishing: null,
    fishTimer: null,
    quizPick: null,
    quizWrong: false,
    travelId: null,
    hotspot: null,
    videoPick: ""
  };
  var isTouch = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

  var MISSIONS = [
    "주인공에게 한마디 해 보기", "가장 기억에 남는 영어 문장 1개 적기", "결말을 내 마음대로 바꿔 보기",
    "내가 주인공이라면 어떻게 했을까?", "이 책을 한 문장으로 소개하기", "가장 마음에 든 장면 그려 보기 (말로 설명)",
    "새로 알게 된 단어 3개 적기", "주인공에게 물어보고 싶은 질문 1개", "책 속 장소에 간다면 뭘 하고 놀까?",
    "친구에게 이 책을 추천하는 말", "오늘 읽은 부분에서 웃긴 장면", "주인공과 나의 닮은 점 하나",
    "이 책의 제목을 바꾼다면?", "가장 무서웠거나 긴장된 순간", "내가 가장 좋아하는 등장인물과 이유",
    "이야기가 계속된다면 다음 장면", "책에서 배운 점 하나", "주인공에게 선물을 준다면 무엇?",
    "그림이 마음에 든 페이지 설명", "오늘 읽은 책을 색으로 표현하면?", "주인공의 하루를 내 하루와 비교",
    "이 책을 읽고 떠오른 노래나 영화", "가족에게 들려줄 3줄 요약", "다음에 읽고 싶은 책 한 권"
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
    }, 2600);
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
    if (!m) return "";
    var av = S.avatarOf(m);
    return '<span class="ava-img" title="' + esc(m.name) + '">' + K.animal(av, 32) + "</span>";
  }
  function clayIcon(it, size) { return K.icon(it, size || 52); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtClock(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000);
    return pad2(Math.floor(s / 3600)) + ":" + pad2(Math.floor((s % 3600) / 60)) + ":" + pad2(s % 60);
  }
  function fmtMin(mins) {
    mins = Math.max(0, Math.floor(mins || 0));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h > 0) return h + "시간" + (m > 0 ? " " + m + "분" : "");
    return m + "분";
  }
  function speciesName(id) { return C.species(id).name; }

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
    h.push('<div><div class="auth-title">OSS 숲마을</div><div class="auth-sub">3D 입체 숲에서 함께 읽고, 여행하고, 낚시해요</div></div>');
    h.push("</div>");
    h.push('<div class="auth-note">초대코드 <b>' + esc(code) + '</b> 로 들어와요.<br>이름과 4자리 PIN만 정하면 바로 시작!</div>');
    h.push('<div class="auth-tabs" role="tablist">');
    h.push('<button type="button" role="tab" aria-selected="' + (ui.authTab === "login") + '" data-act="auth:tab" data-tab="login">로그인</button>');
    h.push('<button type="button" role="tab" aria-selected="' + (ui.authTab === "signup") + '" data-act="auth:tab" data-tab="signup">처음 가입</button>');
    h.push("</div>");

    if (ui.authTab === "login") {
      h.push('<div class="field"><label for="authName">이름</label>');
      h.push('<input class="input" id="authName" placeholder="예) 지윤, 서연" autocomplete="off" maxlength="12" value="' + esc(ui.authForm.name) + '"></div>');
      h.push('<div class="field"><label for="authPin">4자리 PIN</label>');
      h.push('<input class="input" id="authPin" placeholder="••••" inputmode="numeric" maxlength="4" type="password" autocomplete="off" value="' + esc(ui.authForm.pin) + '"></div>');
      h.push('<div class="field"><label for="authCode">모임 코드</label>');
      h.push('<input class="input" id="authCode" value="' + esc(ui.authForm.code || code) + '" maxlength="12" autocomplete="off"></div>');
      h.push('<div class="err" id="authErr"></div>');
      h.push('<button class="btn block" data-act="auth:login">숲마을 들어가기 🌳</button>');
      h.push('<p class="tiny muted" style="text-align:center;margin-top:12px">처음이면 <b>처음 가입</b> 탭에서 이름과 PIN을 만들어요.</p>');
    } else {
      h.push('<div class="field"><label>나는</label><div class="role-grid">');
      h.push('<button class="role-card" aria-pressed="' + (ui.signupRole === "kid") + '" data-act="auth:role" data-role="kid"><strong>🌱 아이</strong><span>책 읽고 숲 꾸미기</span></button>');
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
      h.push('<div class="field"><label>처음 만날 동물 친구</label><div class="species-mini">');
      C.SPECIES.forEach(function (sp) {
        var on = (ui.signupSpecies || "rabbit") === sp.id;
        h.push('<button type="button" class="sp-mini" aria-pressed="' + on + '" data-act="auth:species" data-id="' + sp.id + '">' + K.animal({ species: sp.id, color: "#2D6A4F" }, 34) + "<span>" + sp.name + "</span></button>");
      });
      h.push("</div></div>");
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
      role: role, kids: ui.signupKids
    });
    if (!r.ok) { setErr(r.msg); return; }
    S.session.set(r.id);
    S.setAvatar({ species: ui.signupSpecies || "rabbit" });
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
    { id: "village", label: "산책", icon: "🏘️" },
    { id: "market", label: "마켓", icon: "🛒" },
    { id: "travel", label: "여행", icon: "✈️" }
  ];
  var MORE_TABS = [
    { id: "lake", label: "호수", icon: "🎣" },
    { id: "cafe", label: "카페", icon: "☕" },
    { id: "rank", label: "순위", icon: "🏆" },
    { id: "settings", label: "설정", icon: "⚙️" }
  ];

  function syncBadge() {
    var s = S._failures ? "offline" : (S._pushTimer ? "saving" : "live");
    var label = s === "offline" ? "오프라인" : s === "saving" ? "저장 중" : "실시간";
    return '<div class="sync-badge" data-s="' + s + '" title="같은 마을 친구들과 실시간으로 이어져 있어요"><span class="dot"></span><span>' + label + "</span></div>";
  }

  function topbar(me) {
    var av = S.avatarOf(me);
    var h = [];
    h.push('<div class="topbar">');
    h.push('<div class="brand">');
    h.push('<div class="brand-mark"><svg viewBox="0 0 64 64"><path d="M32 6l20 15-8.5 31H20.5L12 21z" fill="#fff" opacity=".16"/><path d="M32 15l10 8-4 19h-12l-4-19z" fill="#DFF6E7"/><path d="M32 26l3.5 3.5-1.8 8h-3.4l-1.8-8z" fill="#2D6A4F"/></svg></div>');
    h.push('<div class="brand-text"><div class="brand-title">OSS 숲마을</div><div class="brand-sub">3D 숲 · 마켓 · 낚시 · 세계사 여행</div></div>');
    h.push("</div>");
    h.push('<div class="topbar-right">');
    h.push(syncBadge());
    h.push('<button class="chip-who" data-act="tab" data-tab="settings">' + K.animal(av, 30) + '<span class="nm">' + esc(me.name) + "</span></button>");
    h.push("</div></div>");
    return h.join("");
  }

  function navTabs(where) {
    var h = [];
    var all = TABS.concat(MORE_TABS);
    if (where === "top") {
      h.push('<nav class="tabs" aria-label="숲마을 메뉴">');
      all.forEach(function (t) {
        h.push('<button data-act="tab" data-tab="' + t.id + '" aria-current="' + navOn(t.id) + '"><span>' + t.icon + "</span>" + t.label + "</button>");
      });
      h.push("</nav>");
    } else {
      h.push('<nav class="bottomnav" aria-label="숲마을 메뉴"><div class="bottomnav-inner">');
      TABS.forEach(function (t) {
        h.push('<button class="navbtn" data-act="tab" data-tab="' + t.id + '" aria-current="' + navOn(t.id) + '"><span class="ic">' + t.icon + '</span><span class="lb">' + t.label + "</span></button>");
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
    var tr = S.travelInfo();
    var fi = S.fishInfo();
    var g = S.gardenOf(me.id);
    var av = S.avatarOf(me);

    var h = [];
    h.push('<main class="view" id="view">');
    h.push('<div class="home-grid"><div class="col">');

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

    h.push('<div class="stat-row four">');
    h.push('<div class="stat"><div class="k">📚 이번 달</div><div class="v">' + ms.count + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🌍 마을 전체</div><div class="v">' + S.totalBooks() + '<small>권</small></div></div>');
    h.push('<div class="stat"><div class="k">🍁 내 포인트</div><div class="v">' + myPts.toLocaleString() + '<small>P</small></div></div>');
    h.push('<div class="stat"><div class="k">✈️ 함께 모은</div><div class="v">' + tr.points.toLocaleString() + '<small>P</small></div></div>');
    h.push("</div>");

    if (dbl) {
      h.push('<div class="card tight" style="background:linear-gradient(120deg,#FDF1E4,#FBE9E6);border-color:#F3D3C8">' +
        '<div class="row"><span style="font-size:20px">🍁</span>' +
        '<div class="grow"><div style="font-weight:900;font-size:13.5px">독서포인트 2배 이벤트 중!</div>' +
        '<div class="tiny muted">한국책 300P · 영어책 400P · ' + remain(dbl.to - now) + "</div></div>" +
        '<button class="btn sm maple" data-act="tab" data-tab="feed">기록하기</button></div></div>');
    }

    // 3D 바로가기
    h.push('<section class="card"><div class="card-head"><h2>🌳 3D 숲마을 바로가기</h2><span class="sub">' + speciesName(av.species) + " " + esc(me.name) + "</span></div>");
    h.push('<div class="quick-grid">');
    h.push(quickCard("garden", "🌱", "내 숲", "3D 마당 걷기 · 작물 · 소품", "Lv." + (g.house || 1) + " " + (C.HOUSE[(g.house || 1) - 1] || {}).name));
    h.push(quickCard("village", "🏘️", "모두의 마을", "친구 집 방문 · 스터디카페", S.liveMembers().length + "가구"));
    h.push(quickCard("lake", "🎣", "힐링캠프 호수", "찌 던지고 물고기 낚기", "오늘 " + fi.left + "번 남음"));
    h.push(quickCard("market", "🛒", "10종 마켓", "의상 · 모자 · 소품 · 도구", "80% 환불 가능"));
    h.push(quickCard("travel", "✈️", "세계사 여행", "함께 모아 떠나는 8개국", tr.unlocked + "개국 열림"));
    h.push(quickCard("cafe", "☕", "스터디카페", "15분에 50P · 함께 독서", "지금 " + readingNow(now) + "명"));
    h.push("</div></section>");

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
    h.push("</div>");

    h.push('<div class="col">');
    // 오늘의 숲 카드
    h.push('<section class="card tight"><div class="card-head"><h2>🌱 내 숲</h2>' +
      '<span class="sub"><button class="btn xs ghost" data-act="tab" data-tab="garden">가기</button></span></div>');
    h.push('<div class="home-yard">' + A.garden({ house: g.house || 1, items: S.gardenItems(g), pet: g.pet, plots: plotsOf(g), name: "" }) + "</div>");
    h.push('<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">' +
      '<span class="pill mint">🏡 ' + esc((C.HOUSE[(g.house || 1) - 1] || {}).name || "작은 오두막") + "</span>" +
      '<span class="pill">📚 내 기록 ' + myStats.books + "권</span>" +
      '<span class="pill">💖 응원 ' + myStats.cheer + "번</span></div>");
    h.push("</section>");

    h.push('<section class="card tight"><div class="card-head"><h2>✈️ 우리의 여권</h2><span class="sub">' + tr.stamps + " / 8 도장</span></div>");
    h.push('<div class="passport-row">');
    C.COUNTRIES.slice(0, 4).forEach(function (c) {
      var row = tr.rows.filter(function (r) { return r.country.id === c.id; })[0];
      h.push('<span class="passport-chip' + (row.stamp ? " on" : row.unlocked ? " open" : "") + '">' + K.flag(c.id, 20) + " " + esc(c.name) + (row.stamp ? " ✓" : "") + "</span>");
    });
    h.push("</div>");
    h.push('<button class="btn ghost block" style="margin-top:8px" data-act="tab" data-tab="travel">세계사 만화 보러 가기 ✈️</button></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🐾 내 친구</h2></div>');
    h.push('<div class="row" style="gap:10px;align-items:center">' + K.animal(av, 56) +
      '<div class="grow"><div style="font-weight:900">' + speciesName(av.species) + " " + esc(me.name) + "</div>" +
      '<div class="tiny muted">' + esc(hatName(av.hat)) + (av.costume ? " · " + esc((C.item(av.costume) || {}).name || "") : "") + (g.pet ? " · 🐾 " + esc((C.PETS.filter(function (p) { return p.id === g.pet; })[0] || {}).name || "") : "") + "</div></div>" +
      '<button class="btn xs ghost" data-act="avatar:open">🎨 꾸미기</button></div>');
    h.push("</section>");

    h.push('<section class="card tight"><div class="card-head"><h2>📖 숲마을 가이드</h2></div>');
    h.push('<p class="small muted" style="margin-bottom:10px">3D 숲·마켓·낚시·여행까지, 아이·학부모·관리자용으로 나눠 담았어요.</p>');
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
    h.push("</div></div></main>");
    return h.join("");
  }

  function quickCard(tab, icon, title, sub, badge) {
    return '<button class="quick" data-act="tab" data-tab="' + tab + '"><span class="q-ic">' + icon + '</span>' +
      '<span class="q-tx"><b>' + title + '</b><span>' + esc(sub) + '</span></span>' +
      '<span class="q-badge">' + esc(badge) + "</span></button>";
  }
  function readingNow(now) {
    var n = 0;
    S.CATALOG.seats.forEach(function (sd) { var sv = S.seatState(sd.id, now); if (sv && !sv.empty) n++; });
    return n;
  }
  function hatName(id) {
    if (!id) return "맨 머리";
    var it = C.item(id);
    return it ? it.name : "모자";
  }
  function plotsOf(g) {
    var out = [];
    for (var i = 0; i < S.plotCountOf(g); i++) out.push(S.plotView(g, i, Date.now()));
    return out;
  }

  /* ---------- 독서록 ---------- */
  function feedView(me) {
    var d = ui.draft;
    var dbl = S.activeDouble();
    var logs = S.liveLogs().slice(0, ui.feedLimit);
    var readBonus = S.readBonus();
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');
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
    if (readBonus) h.push('<p class="tiny" style="margin:-4px 0 10px;color:var(--forest);font-weight:800">📚 마당 독서용품 보너스 +' + readBonus + "P</p>");
    h.push('<button class="btn block" data-act="log:submit">' + (d.lang === "en" ? "🇨🇦 영어책 기록하고 +" + (dbl ? 400 : 200) + (readBonus ? "+" + readBonus : "") + "P" : "🇰🇷 한국책 기록하고 +" + (dbl ? 300 : 150) + (readBonus ? "+" + readBonus : "") + "P") + "</button>");
    h.push("</section>");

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
      "<li>독서용품을 사면 기록할 때 보너스 포인트가 붙어요.</li>" +
      "<li>☕ 스터디카페는 <b>15분에 50P</b>! 함께 읽으면 시간이 쌓여요.</li></ul></section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  function logCard(l) {
    var rs = S.reactionSummary(l.id);
    var cmts = S.commentsOf(l.id);
    var open = !!ui.openCmts[l.id];
    var mine = S.me();
    var canDel = mine && (mine.id === l.memberId || mine.role === "admin" || mine.role === "sub");
    var m = S.memberById(l.memberId);
    var h = [];
    h.push('<article class="log">');
    h.push('<div class="log-head">' + ava(m || { name: l.name, color: "#8A9187" }) +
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
      h.push('<div class="log-thought mission">🎲 <b>' + esc(l.mission) + "</b>" + (l.missionAnswer ? "<br>" + esc(l.missionAnswer) : "") + "</div>");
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
    toast((r.doubled ? "🍁 2배 이벤트! " : "") + "+" + r.points + "P 적립!" + (r.bonus ? " (독서용품 +" + r.bonus + "P)" : "") + " 작물이 2시간 자랐어요 🌱", "good");
  }

  /* ---------- 3D 스테이지 공통 ---------- */
  function stageHtml(kind, extraClass) {
    return '<div class="world-stage ' + (extraClass || "") + '" id="' + kind + 'Stage" data-world="' + kind + '"></div>';
  }
  function joystickHtml() {
    return '<div class="joystick" data-no-move><div class="joy-base" data-joy-base role="application" aria-label="캐릭터 이동 조이스틱"><div class="joy-knob" data-joy-knob></div></div><span class="joy-label">조이스틱</span></div>';
  }
  function hudChip(text, cls) { return '<span class="hud-chip ' + (cls || "") + '">' + text + "</span>"; }

  function navOn(id) { return ui.tab === id || (ui.tab === "travelmap" && id === "travel"); }

  function worldHint(kind) {
    if (kind === "lake") return "찌를 던지고 ❗가 뜨면 재빨리 당겨요!";
    if (kind === "travel") return isTouch ? "조이스틱·바닥 탭으로 걸어요. 빛나는 스팟에 다가가면 버튼이 떠요!" : "WASD·방향키로 걷고 드래그로 둘러봐요. 빛나는 스팟을 클릭해도 열려요!";
    if (kind === "village") return isTouch ? "한 손가락으로 돌리고, 조이스틱·탭으로 걸어요. 집과 호수를 눌러 보세요!" : "드래그로 돌리고, WASD·방향키로 걸어요. 집과 호수를 클릭!";
    return isTouch ? "조이스틱·바닥 탭으로 걸어요 · 두 손가락으로 줌" : "WASD·방향키로 걷고 드래그로 둘러봐요 · 휠로 줌";
  }

  /* ---------- 내 숲 ---------- */
  function gardenView(me) {
    var now = Date.now();
    var g = S.gardenOf(me.id);
    var pts = S.points(me.id);
    var items = S.gardenItems(g);
    var views = plotsOf(g);
    var av = S.avatarOf(me);
    var emotes = C.ITEMS.filter(function (i) { return i.kind === "emote" && g.own && g.own[i.id]; });
    var h = [];
    h.push('<main class="view"><div class="world-wrap">');
    h.push(stageHtml("garden"));
    h.push('<div class="world-hud">' + hudChip("🏡 " + esc((C.HOUSE[(g.house || 1) - 1] || {}).name || "작은 오두막") + " Lv." + (g.house || 1)) +
      hudChip("🍁 " + pts.toLocaleString() + "P", "gold") +
      (g.pet ? hudChip("🐾 " + esc((C.PETS.filter(function (p) { return p.id === g.pet; })[0] || {}).name || "")) : "") + "</div>");
    h.push('<div class="world-side">');
    h.push('<button class="wbtn ' + (ui.placeMode ? "on" : "") + '" data-act="place:toggle" title="소품 배치">🛠️</button>');
    h.push('<button class="wbtn" data-act="avatar:open" title="캐릭터 꾸미기">🎨</button>');
    h.push('<button class="wbtn" data-act="world:center" title="시점 초기화">🎯</button>');
    h.push("</div>");
    h.push(joystickHtml());
    h.push('<div class="world-hint">' + worldHint("garden") + "</div>");
    if (ui.placeMode) h.push('<div class="place-banner">🛠️ 배치 모드 — 소품을 끌거나, 고른 소품을 바닥에 놓아요</div>');
    h.push("</div>");

    h.push('<div class="emote-bar">');
    h.push('<span class="eb-label">🎵 동작</span>');
    if (!emotes.length) {
      h.push('<span class="tiny muted">마켓 🎵 동작에서 사면 여기에 생겨요</span>');
      h.push('<button class="btn xs ghost" data-act="tab" data-tab="market">동작 사러 가기</button>');
    } else {
      emotes.forEach(function (e) {
        h.push('<button class="emote-btn" data-act="emote:play" data-id="' + e.id + '">' + K.icon(e, 30) + "<span>" + esc(e.name) + "</span></button>");
      });
    }
    h.push("</div>");

    if (ui.placeMode) h.push(placeTray(g, items, pts));

    h.push('<div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>🌾 내 밭</h2><span class="sub">' +
      '<button class="btn xs mint" data-act="harvest:all">모두 수확하기</button></span></div>');
    h.push('<div class="plots">');
    views.forEach(function (v) {
      h.push('<div class="plot' + (v.empty ? " empty-plot" : "") + '">');
      h.push('<div class="plot-art">' + (v.empty ? '<span class="plt-mark">🌱</span>' : K.icon(v.seed, 54)) + "</div>");
      h.push('<div class="plot-name">' + (v.empty ? "빈 밭" : esc(v.seed.name)) + "</div>");
      h.push('<div class="plot-time ' + (v.ready ? "ready" : "") + '">' + (v.empty ? "＋ 씨앗 심기" : (v.ready ? "다 자랐어요!" : remain(v.remainMs))) + "</div>");
      if (v.empty) h.push('<button class="btn xs mint" data-act="plot:open" data-plot="' + v.idx + '">심기</button>');
      else if (v.ready) h.push('<button class="btn xs maple" data-act="plot:harvest" data-plot="' + v.idx + '">수확 +' + Math.round(v.seed.reward * S.harvestMul()) + "P</button>");
      else h.push('<button class="btn xs ghost" data-act="plot:tap" data-plot="' + v.idx + '">' + Math.round(v.ratio * 100) + "%</button>");
      h.push("</div>");
    });
    h.push("</div>");
    h.push('<p class="tiny muted" style="margin-top:9px">📖 독서록을 쓰면 자라고 있는 작물이 <b>2시간</b>씩 빨리 자라요' + (S.growthBoostHours() ? " · 농부 도구 +" + S.growthBoostHours() + "시간" : "") + ". 수확 보너스 ×" + S.harvestMul().toFixed(2) + "</p>");
    h.push("</section>");

    var lv = g.house || 1;
    var nxt = lv < 10 ? C.HOUSE[lv] : null;
    h.push('<section class="card"><div class="card-head"><h2>🏡 집 키우기</h2><span class="sub">Lv.' + lv + " / 10</span></div>");
    h.push('<div class="house-lv"><div class="badge">Lv.' + lv + "</div>");
    h.push('<div class="grow"><div style="font-weight:900;font-size:14px">' + esc(C.HOUSE[lv - 1].name) + "</div>");
    h.push('<div class="tiny muted">' + (nxt ? "다음 단계 " + esc(nxt.name) + " · " + nxt.cost.toLocaleString() + "P" : "최고 단계예요! 🎉") + "</div>");
    h.push('<div class="bar"><i style="width:' + (lv * 10) + '%"></i></div></div></div>');
    if (nxt) {
      var canUp = pts >= nxt.cost;
      h.push('<button class="btn block ' + (canUp ? "" : "ghost") + '" style="margin-top:12px" data-act="house:upgrade"' + (canUp ? "" : " disabled") + ">" +
        (canUp ? "🏡 「" + esc(nxt.name) + "」 단계로 올리기 · " + nxt.cost.toLocaleString() + "P" : "🏡 「" + esc(nxt.name) + "」 · 포인트 " + (nxt.cost - pts).toLocaleString() + "P 더 필요해요") + "</button>");
    }
    h.push("</section>");

    h.push('<section class="card tight"><div class="card-head"><h2>🎨 마당 테마</h2><span class="sub">' + esc(C.theme(g.theme).name) + "</span></div>");
    h.push('<div class="theme-row">');
    C.THEMES.forEach(function (t) {
      var own = t.price === 0 || (g.own && g.own["theme_" + t.id]);
      var on = (g.theme || "meadow") === t.id;
      h.push('<button class="theme-chip' + (on ? " on" : "") + '" data-act="theme:set" data-id="' + t.id + '" aria-pressed="' + on + '">' +
        '<span class="th-swatch" style="background:' + t.grass + '"></span>' + esc(t.name) +
        (on ? " ✓" : own ? "" : '<span class="tiny">' + t.price + "P</span>") + "</button>");
    });
    h.push("</div></section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    var decorOwned = Object.keys(g.own || {}).filter(function (id) { var it = C.item(id); return it && it.kind === "decor"; });
    var placedMap = {};
    items.forEach(function (it) { placedMap[it.id] = it; });
    h.push('<section class="card"><div class="card-head"><h2>🛠️ 마당 소품</h2><span class="sub">' + items.length + " / " + S.CATALOG.maxPlaced + " 배치</span></div>");
    h.push('<p class="tiny muted" style="margin:-4px 0 10px">소품을 누르면 마당에 놓고, 배치 모드에서 <b>끌어서</b> 자리를 옮겨요.</p>');
    if (!decorOwned.length) {
      h.push('<div class="empty" style="padding:14px 10px"><span class="big">🎀</span>아직 가진 소품이 없어요.<br>마켓에서 포인트로 사 보세요!</div>');
    } else {
      h.push('<div class="owned-grid">');
      decorOwned.forEach(function (id) {
        var it = C.item(id), p = placedMap[id];
        h.push('<div class="owned-card">' + K.icon(it, 44) +
          '<div class="oc-b"><b>' + esc(it.name) + "</b><span>" + (p ? "마당에 있음" : "보관 중") + "</span></div>" +
          '<button class="btn xs ' + (p ? "ghost" : "mint") + '" data-act="item:place" data-id="' + id + '">' + (p ? "치우기" : "놓기") + "</button></div>");
      });
      h.push("</div>");
    }
    h.push("</section>");

    h.push('<section class="card"><div class="card-head"><h2>🐾 함께 다닐 펫</h2></div>');
    h.push('<div class="catalog compact">');
    C.PETS.forEach(function (pt) {
      var own = !!(g.pets && g.pets[pt.id]);
      var on = g.pet === pt.id;
      var can = pts >= pt.price;
      h.push('<div class="cat' + (own ? " owned" : "") + '"><div class="top"><span class="ic">' + pt.icon + "</span>" +
        '<div><div class="nm">' + esc(pt.name) + '</div><div class="pr">' + (own ? "우리 친구" : pt.price + "P") + "</div></div></div>" +
        '<div class="ds">' + esc(pt.note) + "</div>");
      if (!own) h.push('<button class="btn xs ' + (can ? "" : "ghost") + '" data-act="pet:buy" data-id="' + pt.id + '"' + (can ? "" : " disabled") + ">입양</button>");
      else if (on) h.push('<button class="btn xs mint" data-act="pet:set" data-id="' + pt.id + '">✓ 함께 걷는 중</button>');
      else h.push('<button class="btn xs ghost" data-act="pet:set" data-id="' + pt.id + '">데리고 다니기</button>');
      h.push("</div>");
    });
    h.push("</div></section>");

    h.push('<section class="card tight"><div class="card-head"><h2>🎨 내 캐릭터</h2></div>');
    h.push('<div class="row" style="gap:10px;align-items:center">' + K.animal(av, 64) +
      '<div class="grow"><div style="font-weight:900">' + speciesName(av.species) + "</div>" +
      '<div class="tiny muted">' + esc(hatName(av.hat)) + " · " + esc((C.item(av.costume) || {}).name || "맨몸") + " · " + esc((C.item(av.accessory) || {}).name || "액세서리 없음") + "</div></div>" +
      '<button class="btn sm" data-act="avatar:open">꾸미기</button></div></section>');
    h.push("</div></div></main>");
    return h.join("");
  }

  function placeTray(g, items, pts) {
    var owned = Object.keys(g.own || {}).filter(function (id) { var it = C.item(id); return it && it.kind === "decor"; });
    var byId = {};
    items.forEach(function (it) { byId[it.id] = it; });
    var h = [];
    h.push('<section class="card tight place-tray"><div class="card-head"><h2>🛠️ 소품 배치</h2><span class="sub">' + items.length + " / " + S.CATALOG.maxPlaced + " 놓임</span></div>");
    h.push('<p class="tiny muted" style="margin-bottom:9px">마당의 소품을 <b>끌어서</b> 옮기거나, 소품을 <b>고른 뒤 바닥을 탭</b>해서 놓아요. 위치는 자동 저장!');
    if (!owned.length) {
      h.push('<div class="empty" style="padding:14px 10px"><span class="big">🎀</span>아직 가진 소품이 없어요.</div>');
    } else {
      h.push('<div class="place-grid">');
      owned.forEach(function (id) {
        var it = C.item(id), p = byId[id], sel = ui.placeSelected === id;
        h.push('<div class="place-chip' + (sel ? " selected" : "") + (p ? " on" : "") + '">' +
          '<button class="pc-main" data-act="place:select" data-id="' + id + '" aria-pressed="' + sel + '">' +
          K.icon(it, 34) + '<span class="pc-nm">' + esc(it.name) + "</span>" +
          '<span class="pc-st">' + (p ? "📍 마당" : "보관 중") + "</span></button>" +
          (p ? '<button class="btn xs ghost" data-act="place:remove" data-id="' + id + '">치우기</button>'
            : '<button class="btn xs mint" data-act="place:auto" data-id="' + id + '"' + (items.length >= S.CATALOG.maxPlaced ? " disabled" : "") + ">놓기</button>") +
          "</div>");
      });
      h.push("</div>");
    }
    if (ui.placeSelected) {
      var it2 = C.item(ui.placeSelected);
      h.push('<p class="tiny" style="margin-top:9px;color:var(--forest);font-weight:800">👉 「' + esc(it2 ? it2.name : "") + "」 선택됨 — 3D 마당의 원하는 곳을 탭하세요!</p>");
    }
    h.push("</section>");
    return h.join("");
  }

  /* ---------- 마을 산책 ---------- */
  function villageView(me) {
    var now = Date.now();
    var members = S.liveMembers().slice().sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    if (members[0] && members[0].id !== me.id) {
      var idx = members.map(function (m) { return m.id; }).indexOf(me.id);
      if (idx > 0) { var me0 = members.splice(idx, 1)[0]; members.unshift(me0); }
    }
    var h = [];
    h.push('<main class="view"><div class="world-wrap">');
    h.push(stageHtml("village"));
    h.push('<div class="world-hud">' + hudChip("🏘️ 모두의 마을 · " + members.length + "가구") + hudChip("☕ 스터디카페", "mint") + hudChip("🎣 힐링캠프 호수", "blue") + "</div>");
    h.push('<div class="world-side">');
    h.push('<button class="wbtn" data-act="world:center" title="시점 초기화">🎯</button>');
    h.push("</div>");
    h.push(joystickHtml());
    h.push('<div class="world-hint">' + worldHint("village") + "</div>");
    h.push("</div>");

    h.push('<div class="row wrap" style="gap:8px;margin:12px 0">');
    h.push('<button class="btn sm maple" data-act="village:cafe">☕ 스터디카페</button>');
    h.push('<button class="btn sm blue" data-act="tab" data-tab="lake">🎣 호수 낚시</button>');
    members.forEach(function (m) {
      h.push('<button class="btn sm ghost" data-act="village:house" data-id="' + m.id + '">' + (m.id === me.id ? "🏡 " : "🚪 ") + esc(m.name) + (m.id === me.id ? " (내 집)" : "네 집") + "</button>");
    });
    h.push("</div>");

    h.push('<div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>☕ 마을 한가운데, OSS 스터디카페</h2></div>');
    var readers = [];
    S.CATALOG.seats.forEach(function (sd) { var sv = S.seatState(sd.id, now); if (sv && !sv.empty) readers.push({ def: sd, v: sv }); });
    if (!readers.length) h.push('<p class="small muted" style="margin-bottom:10px">지금은 독서 중인 친구가 없어요. 첫 번째로 앉아 볼까요?</p>');
    else {
      h.push('<div class="list" style="margin-bottom:10px">');
      readers.slice(0, 4).forEach(function (r) {
        h.push('<div class="list-item"><span style="font-size:18px">' + r.def.icon + '</span><span class="grow"><b class="small">' + esc(r.v.name) + '</b> <span class="tiny muted">· ' + esc(r.def.name) + "</span><br>" +
          '<span class="tiny muted">' + (r.v.book ? "📖 " + esc(r.v.book) + " · " : "") + Math.floor((now - r.v.startedAt) / 60000) + "분째" + (r.v.mine ? ' · <b class="tiny">나</b>' : "") + "</span></span></div>");
      });
      h.push("</div>");
    }
    h.push('<button class="btn block" data-act="tab" data-tab="cafe">☕ 스터디카페 들어가기 (15분 50P)</button></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🧭 3D 마을 산책 안내</h2></div><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:5px;color:var(--ink-2);font-weight:600">' +
      "<li>캐릭터를 움직여 <b>친구네 집</b>을 누르면 그 친구 숲으로 들어가요.</li>" +
      "<li>가운데 <b>☕ 스터디카페</b>를 누르면 독서방으로!</li>" +
      "<li>아래쪽 <b>🎣 힐링캠프 호수</b>를 누르면 바로 낚시터로 들어가요.</li>" +
      "<li>마우스 <b>드래그</b>로 마을을 빙글빙글 돌려 볼 수 있어요.</li></ul></section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card tight"><div class="card-head"><h2>🏡 이웃 집</h2><span class="sub">' + (members.length - 1) + "곳</span></div>");
    h.push('<div class="neighbor-list">');
    members.forEach(function (m) {
      var gg = S.gardenOf(m.id);
      var av = S.avatarOf(m);
      h.push('<button class="neighbor" data-act="village:house" data-id="' + m.id + '">' + K.animal(av, 40) +
        '<span class="nb-tx"><b>' + esc(m.name) + (m.id === me.id ? " (나)" : "") + "</b><span>Lv." + (gg.house || 1) + " · " + S.stats(m.id).books + "권</span></span>" +
        '<span class="nb-go">→</span></button>');
    });
    h.push("</div></section>");

    h.push('<section class="card tight"><div class="card-head"><h2>✈️ 다음 여행</h2></div>');
    var tr = S.travelInfo();
    if (tr.next) {
      h.push('<p class="small">' + K.flag(tr.next.country.id, 22) + " <b>" + esc(tr.next.country.name) + "</b>까지 <b>" + tr.next.remain.toLocaleString() + "P</b> 남았어요.</p>");
      h.push('<div class="bar" style="margin-top:8px"><i style="width:' + Math.min(100, Math.round(tr.points / tr.next.country.milestone * 100)) + '%"></i></div>');
    } else {
      h.push('<p class="small">모든 나라를 열었어요! 🎉</p>');
    }
    h.push('<button class="btn ghost block" style="margin-top:10px" data-act="tab" data-tab="travel">세계사 만화 보기</button></section>');
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 친구 숲 ---------- */
  function visitView(me) {
    var m = S.memberById(ui.visitId);
    if (!m || m.id === me.id) { ui.tab = "village"; return villageView(me); }
    var now = Date.now();
    var g = S.gardenOf(m.id);
    var st = S.stats(m.id);
    var gb = S.guestbookOf(m.id);
    var h = [];
    h.push('<main class="view"><div class="visit-head"><button class="btn sm ghost" data-act="tab" data-tab="village">← 마을 산책</button>' +
      '<div class="grow"><b style="font-size:16px">🏡 ' + esc(m.name) + '의 숲</b> ' + rolePill(m.role) + "</div>" +
      '<div class="row" style="gap:6px"><button class="btn sm ghost" data-act="tab" data-tab="garden">내 숲 가기</button></div></div>');
    h.push('<div class="world-wrap">');
    h.push(stageHtml("visit"));
    h.push('<div class="world-hud">' + hudChip("🏡 " + esc((C.HOUSE[(g.house || 1) - 1] || {}).name || "") + " Lv." + (g.house || 1)) +
      hudChip("📚 " + st.books + "권") + hudChip("⏱️ " + fmtMin(st.time)) + "</div>");
    h.push('<div class="world-side"><button class="wbtn" data-act="world:center" title="시점 초기화">🎯</button></div>');
    h.push(joystickHtml());
    h.push('<div class="world-hint">' + worldHint("garden") + "</div>");
    h.push("</div>");

    h.push('<div class="two-col" style="margin-top:14px"><div class="col" style="display:grid;gap:16px">');
    h.push('<div class="stat-row">');
    h.push('<div class="stat"><div class="k">📚 읽은 책</div><div class="v">' + st.books + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">⏱️ 독서 시간</div><div class="v" style="font-size:15px">' + fmtMin(st.time) + "</div></div>");
    h.push('<div class="stat"><div class="k">🏡 집</div><div class="v" style="font-size:15px">Lv.' + (g.house || 1) + "</div></div>");
    h.push("</div>");
    h.push('<section class="card tight"><div class="card-head"><h2>🎀 ' + esc(m.name) + "의 마당 소품</h2><span class=\"sub\">" + S.gardenItems(g).length + "개</span></div>");
    if (!S.gardenItems(g).length) h.push('<p class="small muted">아직 마당에 놓은 소품이 없어요.</p>');
    else h.push('<div class="owned-grid small">' + S.gardenItems(g).map(function (it) {
      var d = C.item(it.id) || {};
      return '<div class="owned-card plain">' + K.icon(d, 34) + '<div class="oc-b"><b>' + esc(d.name || it.id) + "</b></div></div>";
    }).join("") + "</div>");
    h.push("</section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>💬 실시간 한줄 대화 · 방명록</h2><span class="sub">' + gb.length + "개</span></div>");
    h.push('<div class="chat-list">');
    if (!gb.length) h.push('<div class="empty" style="padding:16px 10px"><span class="big">💌</span>아직 남긴 말이 없어요.<br>' + esc(m.name) + "에게 첫 한마디를 남겨 보세요!</div>");
    else {
      gb.slice().reverse().forEach(function (e) {
        var from = S.memberById(e.fromId);
        h.push('<div class="chat-row' + (e.fromId === me.id ? " me" : "") + '">' + K.animal(from ? S.avatarOf(from) : {}, 26) +
          '<div class="chat-bubble"><b>' + esc(e.fromName) + "</b> " + esc(e.text) + ' <span class="tiny muted">' + ago(e.ts) + "</span></div></div>");
      });
    }
    h.push("</div>");
    h.push('<div class="cmt-form" style="margin-top:10px"><input class="input" id="visitChatInput" maxlength="120" placeholder="' + esc(m.name) + '에게 응원 한마디 (최대 120자)" data-enter="guest:submit" data-id="' + m.id + '">' +
      '<button class="btn sm" data-act="guest:submit" data-id="' + m.id + '">남기기</button></div>');
    h.push("</section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- ☕ 스터디카페 ---------- */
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
      '<div class="grow"><b style="font-size:16px">☕ OSS 스터디카페</b> <span class="pill mint">15분에 50P</span></div>' +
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
        h.push('<span class="seat-vis">' + K.animal(S.avatarOf(mm), 34) + "</span>");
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
      h.push('<p class="tiny muted" style="margin-top:8px">15분 +50P · 30분 +100P · 45분 +150P · 60분 +200P · 하루 최대 300P' + (dbl ? " (지금 2배 이벤트! 🍁)" : "") + "</p>");
      h.push("</section>");
    } else {
      h.push('<section class="card tight"><div class="row"><span style="font-size:24px">🪑</span><div class="grow"><b style="font-size:13.5px">빈 자리를 눌러 독서를 시작하세요!</b>' +
        '<div class="tiny muted">앉는 순간부터 타이머가 시작되고, 일어설 때 읽은 시간이 쌓여요. 15분 넘게 읽으면 50P!</div></div></div></section>');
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
        h.push('<div class="chat-row' + (c.memberId === me.id ? " me" : "") + '">' + K.animal(from ? S.avatarOf(from) : {}, 26) +
          '<div class="chat-bubble' + (c.stamp && !c.text ? " stamp" : "") + '">' + (c.stamp ? '<span class="stamp-emoji small">' + esc(c.stamp) + "</span> " : "") +
          "<b>" + esc(c.name) + "</b> " + esc(c.text) + ' <span class="tiny muted">' + ago(c.ts) + "</span></div></div>");
      });
    }
    h.push("</div>");
    h.push('<div class="cmt-form" style="margin-top:10px"><input class="input" id="cafeChatInput" maxlength="80" placeholder="함께 읽는 친구에게 한마디" data-enter="cafe:chat-submit">' +
      '<button class="btn sm" data-act="cafe:chat-submit">보내기</button></div></section>');

    h.push('<section class="card tight"><div class="card-head"><h2>🎁 스터디카페 보상 안내</h2><span class="sub">15분 = 50P</span></div>');
    h.push('<div class="tier-list">');
    S.CATALOG.studyTiers.slice().sort(function (a, b) { return a.min - b.min; }).forEach(function (t) {
      h.push('<div class="tier-row"><span>⏱️ ' + t.min + "분 이상</span><b>+" + t.base + "P</b></div>");
    });
    h.push("</div>");
    h.push('<p class="tiny muted" style="margin:8px 0 4px">일어서기를 누르면 경과 시간이 <b>누적 독서 시간</b>에 기록돼요. 하루 보상은 기본 <b>300P</b>까지, 🍁 2배 이벤트 중에는 2배(최대 600P)예요.</p>');
    h.push('<div class="kv"><span class="k">⏱️ 내 누적 독서 시간</span><span>' + fmtMin(st.minutes) + "</span></div>");
    h.push('<div class="kv"><span class="k">🎁 오늘 받은 보너스</span><span>' + st.todayPoints + "P / " + capNow + "P</span></div>");
    h.push('<div class="kv"><span class="k">📖 독서 세션</span><span>' + st.sessions + "번</span></div>");
    h.push('<p class="tiny muted" style="margin-top:6px">한 명당 한 자리예요. 다른 자리를 누르면 옮겨 앉고 타이머는 이어져요.</p>');
    h.push("</section>");
    h.push("</div></div></main>");
    return h.join("");
  }

  /* ---------- 🛒 마켓 ---------- */
  function marketView(me) {
    var g = S.gardenOf(me.id);
    var pts = S.points(me.id);
    var cat = ui.marketCat;
    var list = C.ofCategory(cat);
    var h = [];
    h.push('<main class="view">');
    h.push('<section class="market-head">');
    h.push('<div><div class="mh-title">🛒 숲마을 마켓</div><div class="mh-sub">10가지 카테고리 · 산 아이템은 <b>80% 환불</b>할 수 있어요</div></div>');
    h.push('<div class="wallet">🍁 <b>' + pts.toLocaleString() + "</b> P</div>");
    h.push("</section>");

    h.push('<div class="cat-tabs" role="tablist">');
    C.CATEGORIES.forEach(function (c) {
      h.push('<button role="tab" aria-selected="' + (cat === c.id) + '" data-act="market:cat" data-id="' + c.id + '">' +
        '<span class="ct-ic">' + c.icon + "</span><span>" + c.name + "</span></button>");
    });
    h.push("</div>");
    h.push('<p class="cat-desc">' + esc(C.category(cat).desc) + "</p>");

    if (cat === "seed") {
      h.push('<div class="market-grid">');
      C.SEEDS.forEach(function (sd) {
        var can = pts >= sd.price;
        h.push('<article class="mcard">');
        h.push('<div class="mc-art">' + K.icon(sd, 72) + "</div>");
        h.push('<div class="mc-name">' + esc(sd.name) + "</div>");
        h.push('<div class="mc-note">' + esc(sd.note) + "</div>");
        h.push('<div class="mc-meta"><span class="mc-price">' + sd.price + "P</span><span class=\"mc-tag\">" + sd.hours + "시간 · +" + Math.round(sd.reward * S.harvestMul()) + "P</span></div>");
        h.push('<button class="btn sm mint block" data-act="seed:plant" data-seed="' + sd.id + '"' + (can ? "" : " disabled") + ">심기</button>");
        h.push("</article>");
      });
      h.push("</div>");
    } else if (cat === "land") {
      h.push('<div class="house-ladder">');
      C.HOUSE.forEach(function (hse) {
        var cur = (g.house || 1);
        var state = hse.lv <= cur ? "done" : hse.lv === cur + 1 ? "next" : "locked";
        h.push('<div class="hl-row ' + state + '"><span class="hl-lv">Lv.' + hse.lv + "</span><span class=\"hl-nm\">" + esc(hse.name) + "</span>" +
          '<span class="hl-cost">' + (hse.cost ? hse.cost.toLocaleString() + "P" : "기본") + "</span>" +
          (hse.lv === cur + 1 && cur < 10 ? '<button class="btn xs" data-act="house:upgrade">올리기</button>' : "") +
          "</div>");
      });
      h.push("</div>");
      h.push('<div class="market-grid" style="margin-top:14px">');
      list.forEach(function (it) { h.push(marketCard(it, g, pts)); });
      h.push("</div>");
    } else {
      h.push('<div class="market-grid">');
      list.forEach(function (it) { h.push(marketCard(it, g, pts)); });
      h.push("</div>");
    }
    h.push('<p class="tiny muted" style="margin-top:14px">🛒 산 아이템은 보유 목록에서 <b>80% 환불</b>(수수료 20%)할 수 있어요. 장착한 옷·모자도 환불하면 자동으로 벗겨져요.</p>');
    h.push("</main>");
    return h.join("");
  }

  function marketCard(it, g, pts) {
    var own = !!(g.own && g.own[it.id]);
    var equipped = "";
    if (it.kind === "wear") {
      var av = S.avatarOf(S.me());
      equipped = av[it.slot] === it.id;
    }
    var can = pts >= it.price;
    var refund = Math.round(it.price * 0.8);
    var h = [];
    h.push('<article class="mcard' + (own ? " owned" : "") + '">');
    if (own) h.push('<span class="mc-own">보유</span>');
    h.push('<div class="mc-art">' + K.icon(it, 72) + "</div>");
    h.push('<div class="mc-name">' + esc(it.name) + "</div>");
    h.push('<div class="mc-note">' + esc(it.note) + "</div>");
    h.push('<div class="mc-meta"><span class="mc-price">' + (own ? "보유 중" : it.price.toLocaleString() + "P") + "</span>" +
      (it.kind === "wear" ? '<span class="mc-tag">' + ({ costume: "의상", hat: "모자", accessory: "액세서리" }[it.slot] || "장착") + "</span>" : "") +
      (it.kind === "emote" ? '<span class="mc-tag">동작</span>' : "") +
      "</div>");
    if (!own) {
      h.push('<button class="btn sm ' + (can ? "" : "ghost") + ' block" data-act="market:buy" data-id="' + it.id + '"' + (can ? "" : " disabled") + ">" +
        (can ? "구매하기" : (it.price - pts).toLocaleString() + "P 더 필요") + "</button>");
    } else {
      h.push('<div class="mc-actions">');
      if (it.kind === "wear") {
        h.push('<button class="btn xs ' + (equipped ? "ghost" : "mint") + '" data-act="market:equip" data-id="' + it.id + '">' + (equipped ? "벗기" : "장착") + "</button>");
      } else if (it.kind === "decor") {
        h.push('<button class="btn xs mint" data-act="item:place" data-id="' + it.id + '">' + (g.placedItems.some(function (p) { return p.id === it.id; }) ? "마당에서 치우기" : "마당에 놓기") + "</button>");
      } else if (it.kind === "theme") {
        h.push('<button class="btn xs mint" data-act="theme:set" data-id="' + (it.theme || "") + '">적용</button>');
      } else if (it.kind === "emote") {
        h.push('<button class="btn xs mint" data-act="emote:play" data-id="' + it.id + '">동작 실행</button>');
      }
      h.push('<button class="btn xs ghost refund" data-act="market:refund" data-id="' + it.id + '">환불 +' + refund + "P</button>");
      h.push("</div>");
    }
    h.push("</article>");
    return h.join("");
  }

  /* ---------- 🎣 호수 낚시 ---------- */
  function lakeView(me) {
    var fi = S.fishInfo();
    var fstate = ui.fishing || { phase: "idle" };
    var h = [];
    h.push('<main class="view">');
    h.push('<div class="visit-head"><button class="btn sm ghost" data-act="tab" data-tab="village">← 마을 산책</button>' +
      '<div class="grow"><b style="font-size:16px">🎣 힐링캠프 호수</b> <span class="pill blue">찌 던지기 미니게임</span></div>' +
      '<div class="row" style="gap:6px"><span class="pill ' + (fi.rod ? "gold" : "") + '">' + (fi.rod ? (C.item(fi.rod) || {}).name : "맨손 낚시") + "</span></div></div>");
    h.push('<div class="world-wrap lake-wrap">');
    h.push(stageHtml("lake"));
    h.push('<div class="world-hud lake-hud">' + hudChip("🎣 오늘 " + fi.casts + " / " + fi.max + "회") + hudChip("💰 판매 " + fi.sold + " / " + fi.cap + "P", fi.sold >= fi.cap ? "gold" : "") + "</div>");
    h.push('<div class="lake-panel">' + fishPanelHtml(fi, fstate) + "</div>");
    h.push(joystickHtml());
    h.push("</div>");

    h.push('<div class="two-col" style="margin-top:14px"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>📖 물고기 도감</h2><span class="sub">' + Object.keys(fi.caught).length + " / " + C.FISH.length + "종</span></div>");
    h.push('<div class="dex-grid">');
    C.FISH.forEach(function (f) {
      var n = fi.caught[f.id] || 0;
      h.push('<div class="dex-card' + (n ? " got" : "") + '">');
      h.push('<div class="dx-ic">' + (n ? f.icon : "❔") + "</div>");
      h.push('<div class="dx-nm">' + (n ? esc(f.name) : "???") + "</div>");
      h.push('<div class="dx-r" style="color:' + C.RARITY_COLOR[f.rarity] + '">' + C.RARITY_LABEL[f.rarity] + "</div>");
      h.push('<div class="dx-n">' + (n ? n + "마리 · " + f.value + "P" : "아직 못 만났어요") + "</div>");
      if (n) h.push('<button class="btn xs ghost" data-act="fish:sell" data-id="' + f.id + '">1마리 팔기</button>');
      h.push("</div>");
    });
    h.push("</div></section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card tight"><div class="card-head"><h2>🎣 낚시 규칙</h2></div><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:6px;color:var(--ink-2);font-weight:600">' +
      "<li>하루 <b>" + fi.max + "번</b> 찌를 던질 수 있어요. (오늘 " + fi.casts + "번 사용)</li>" +
      "<li>❗가 뜨면 <b>2.6초</b> 안에 당겨야 물고기를 잡아요.</li>" +
      "<li>판매는 하루 <b>" + fi.cap + "P</b>까지 · 오늘 " + fi.sold + "P 팔았어요.</li>" +
      "<li>🐟 <b>대나무 낚싯대</b>를 사면 희귀어 확률이 올라가요. 황금 낚싯대는 더 많이!</li>" +
      "<li>독서가 먼저! 낚시는 하루 한도를 지켜요.</li></ul>" +
      '<button class="btn ghost block" style="margin-top:10px" data-act="tab" data-tab="market">낚싯대 사러 마켓 가기</button></section>');
    h.push('<section class="card tight"><div class="card-head"><h2>🏕️ 힐링캠프</h2></div>');
    h.push('<p class="small muted">캠핑 소품을 마당에 놓으면 호숫가 기분을 집에서도 낼 수 있어요. 텐트·캠프파이어·캠핑 의자!</p>');
    h.push('<button class="btn ghost block" style="margin-top:8px" data-act="market:go" data-id="camping">캠핑 용품 보기</button></section>');
    h.push("</div></div></main>");
    return h.join("");
  }

  function fishPanelHtml(fi, fstate) {
    var h = [];
    fstate = fstate || { phase: "idle" };
    if (fstate.phase === "idle") {
      h.push('<button class="btn big-cast" data-act="fish:cast"' + (fi.left <= 0 ? " disabled" : "") + ">🎣 " + (fi.left <= 0 ? "오늘은 다 낚았어요" : "찌 던지기") + "</button>");
      h.push('<p class="tiny muted" style="margin-top:6px">찌를 던지고 <b>❗ 입질</b>이 오면 2.6초 안에 당겨요!</p>');
    } else if (fstate.phase === "wait") {
      h.push('<div class="cast-status"><span class="ripple"></span>물결을 보며 기다리는 중…</div>');
    } else if (fstate.phase === "bite") {
      h.push('<button class="btn big-cast bite" data-act="fish:pull">❗ 입질 왔다! 당기기!</button>');
    } else if (fstate.phase === "done") {
      var c = fstate.caught;
      if (c) {
        h.push('<div class="catch-card" style="border-color:' + C.RARITY_COLOR[c.rarity] + '">' +
          '<div class="cc-icon" style="font-size:30px">' + c.icon + "</div>" +
          '<div class="cc-body"><b>' + esc(c.name) + "</b><span>" + C.RARITY_LABEL[c.rarity] + " · " + c.value + "P</span></div></div>");
      } else {
        h.push('<div class="catch-card miss"><div class="cc-icon" style="font-size:28px">💨</div><div class="cc-body"><b>놓쳤어요!</b><span>다음엔 조금 더 빨리 당겨 봐요</span></div></div>');
      }
      h.push('<div class="row" style="gap:8px;margin-top:10px">');
      h.push('<button class="btn grow" data-act="fish:cast"' + (fi.left <= 0 ? " disabled" : "") + ">다시 던지기 (" + fi.left + "회)</button>");
      if (fi.total > 0) h.push('<button class="btn maple grow" data-act="fish:sellall">💰 어시장에 팔기</button>');
      h.push("</div>");
    }
    return h.join("");
  }

  function refreshFishPanel() {
    var el = document.querySelector(".lake-panel");
    if (el && ui.fishing) el.innerHTML = fishPanelHtml(S.fishInfo(), ui.fishing);
  }

  /* ---------- ✈️ 세계사 여행 ---------- */
  function travelView(me) {
    var tr = S.travelInfo();
    var h = [];
    h.push('<main class="view">');
    h.push('<section class="travel-hero">');
    h.push('<div class="th-left"><div class="th-kicker">✈️ 모두의 힘을 모아 떠나는 세계 여행</div>');
    h.push('<h1>우리 마을이 모은 <b>' + tr.points.toLocaleString() + 'P</b></h1>');
    h.push('<p class="small">열린 나라는 <b>3D 여행 맵</b>에서 캐릭터로 걸어 다니며 📖 만화 극장 · 🎬 세계사 영상관 · 🏆 퀴즈를 찾아 즐겨요. 퀴즈를 풀면 여권 도장 + <b>30P</b>!</p></div>');
    h.push('<div class="th-right"><div class="passport-cover"><div class="pc-mark">🌍</div><div class="pc-title">숲마을 여권</div><div class="pc-stamp">' + tr.stamps + ' / 8</div></div></div>');
    h.push("</section>");

    if (tr.next) {
      var pct = Math.min(100, Math.round(tr.points / tr.next.country.milestone * 100));
      h.push('<div class="card tight"><div class="row"><b class="small">다음 여행지 ' + K.flag(tr.next.country.id, 22) + " " + esc(tr.next.country.name) + "</b>" +
        '<span class="tiny muted" style="margin-left:auto">' + tr.next.remain.toLocaleString() + "P 남음</span></div>" +
        '<div class="bar" style="margin-top:8px"><i style="width:' + pct + '%"></i></div>' +
        '<p class="tiny muted" style="margin-top:6px">책을 읽고, 작물을 수확하고, 낚시로 물고기를 팔면 함께 모은 P가 늘어나요.</p></div>');
    }

    h.push('<div class="country-grid">');
    C.COUNTRIES.forEach(function (c) {
      var row = tr.rows.filter(function (r) { return r.country.id === c.id; })[0];
      h.push('<article class="country-card' + (row.unlocked ? "" : " locked") + (row.stamp ? " stamped" : "") + '">');
      h.push('<div class="cc-flag" style="background:linear-gradient(135deg,' + c.bg[0] + ',' + c.bg[1] + ')"><span class="cc-flag-img">' + K.flag(c.id, 52) + "</span>");
      if (row.stamp) h.push('<span class="cc-stamp">도장 ✓</span>');
      if (!row.unlocked) h.push('<span class="cc-lock">🔒</span>');
      h.push("</div>");
      h.push('<div class="cc-body"><div class="cc-title">' + esc(c.name) + ' <span class="tiny muted">' + esc(c.cities) + "</span></div>");
      h.push('<div class="cc-theme">' + esc(c.theme) + "</div>");
      h.push('<div class="cc-foot">' + (row.unlocked
        ? (row.stamp ? '<span class="pill mint">여권 도장 ✓</span>' : '<span class="pill gold">퀴즈 풀고 도장 받기</span>')
        : '<span class="tiny muted">' + c.milestone.toLocaleString() + 'P 필요</span>') + ' · <span class="tiny muted">영상 ' + (c.videos || []).length + '편</span></div>');
      h.push('<button class="btn sm ' + (row.unlocked ? "maple" : "ghost") + ' block" data-act="travel:map" data-id="' + c.id + '"' + (row.unlocked ? "" : " disabled") + ">" +
        (row.unlocked ? "✈️ 3D 여행 떠나기" : (c.milestone - tr.points).toLocaleString() + "P 더 모으면 열려요") + "</button>");
      h.push('<div class="cc-mini">' +
        '<button class="btn xs ghost" data-act="travel:open" data-id="' + c.id + '"' + (row.unlocked ? "" : " disabled") + '>📖 만화</button>' +
        '<button class="btn xs ghost" data-act="travel:video" data-id="' + c.id + '"' + (row.unlocked ? "" : " disabled") + '>🎬 영상관</button>' +
        '<button class="btn xs ghost" data-act="travel:quiz-open" data-id="' + c.id + '"' + (row.unlocked ? "" : " disabled") + '>🏆 퀴즈</button>' +
        "</div>");
      h.push("</div></article>");
    });
    h.push("</div>");
    h.push('<p class="tiny muted" style="margin-top:14px">📚 여행 순서: 캐나다 → 미국 → 멕시코 → 영국 → 프랑스 → 이탈리아 → 이집트 → 대한민국 · 🎬 영상은 유튜브·EBS 실제 영상만 담았어요(로그인 없이 재생).</p>');
    h.push("</main>");
    return h.join("");
  }

  /* ---------- 3D 여행 맵 ---------- */
  function spotPopHtml(id) {
    var def = {
      comic: { icon: "📖", name: "만화 극장", desc: "이 나라 학습만화 6컷을 펼쳐요" },
      video: { icon: "🎬", name: "세계사 영상관", desc: "유튜브·EBS 영상을 바로 재생해요" },
      quiz: { icon: "🏆", name: "퀴즈 & 여권 도장", desc: "정답을 맞히면 여권 도장 + 30P" }
    }[id];
    if (!def) return "";
    return '<div class="spot-card"><div class="spot-ico">' + def.icon + "</div>" +
      '<div class="spot-tx"><b>' + def.name + "</b><span>" + def.desc + "</span></div>" +
      '<button class="btn sm" data-act="travel:spot" data-spot="' + id + '">바로 열기</button>' +
      '<button class="spot-x" data-act="spot:close" aria-label="닫기">✕</button></div>';
  }

  function showSpotPop(id) {
    ui.hotspot = id || null;
    var el = document.getElementById("spotPop");
    if (!el) return;
    if (!id) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    el.innerHTML = spotPopHtml(id);
  }

  function openTravelSpot(id) {
    ui.quizPick = null; ui.quizWrong = false;
    if (id === "comic") openModal("comic", { id: ui.travelId });
    else if (id === "video") { ui.videoPick = ""; openModal("video", { id: ui.travelId }); }
    else if (id === "quiz") openModal("quiz", { id: ui.travelId });
  }

  function travelMapView(me) {
    var c = C.country(ui.travelId) || C.COUNTRIES[0];
    var tr = S.travelInfo();
    var row = tr.rows.filter(function (r) { return r.country.id === c.id; })[0] || { unlocked: true, stamp: false };
    var h = [];
    h.push('<main class="view"><div class="world-wrap travel-wrap">');
    h.push(stageHtml("travel"));
    h.push('<div class="world-hud">' +
      '<span class="hud-chip">' + K.flag(c.id, 18) + " " + esc(c.name) + ' 3D 여행</span>' +
      '<span class="hud-chip mint">' + esc(c.cities) + "</span>" +
      (row.stamp ? '<span class="hud-chip gold">여권 도장 ✓</span>' : '<span class="hud-chip gold">퀴즈 풀고 도장</span>') + "</div>");
    h.push('<div class="world-side">' +
      '<button class="wbtn" data-act="travel:back" title="여행 목록">✈️</button>' +
      '<button class="wbtn" data-act="world:center" title="시점 초기화">🎯</button></div>');
    h.push('<div class="travel-quick">' +
      '<button class="tq" data-act="travel:spot" data-spot="comic"><b>📖</b><span>만화</span></button>' +
      '<button class="tq" data-act="travel:spot" data-spot="video"><b>🎬</b><span>영상</span></button>' +
      '<button class="tq" data-act="travel:spot" data-spot="quiz"><b>🏆</b><span>퀴즈</span></button>' +
      "</div>");
    h.push('<div class="spot-pop" id="spotPop" hidden></div>');
    h.push(joystickHtml());
    h.push('<div class="world-hint">' + worldHint("travel") + "</div>");
    h.push("</div>");

    h.push('<div class="two-col" style="margin-top:14px"><div class="col" style="display:grid;gap:14px">');
    h.push('<section class="card"><div class="card-head"><h2>' + K.flag(c.id, 24) + " " + esc(c.name) + "</h2><span class=\"sub\">" + esc(c.cities) + "</span></div>" +
      '<p class="small">' + esc(c.intro) + '</p><p class="tiny muted" style="margin-top:6px">' + esc(c.theme) + "</p></section>");
    h.push('<section class="card tight"><div class="card-head"><h2>🎯 맵 안의 체험 스팟 3곳</h2></div><div class="spot-guide">' +
      '<div class="sg-row"><span>📖</span><div><b>만화 극장</b><span>6컷 학습만화 · 표정·효과음 가득</span></div><button class="btn xs" data-act="travel:spot" data-spot="comic">열기</button></div>' +
      '<div class="sg-row"><span>🎬</span><div><b>세계사 영상관</b><span>로그인 없이 바로 보는 실제 영상</span></div><button class="btn xs" data-act="travel:spot" data-spot="video">열기</button></div>' +
      '<div class="sg-row"><span>🏆</span><div><b>퀴즈 & 여권 도장</b><span>정답이면 +30P · 스탬프</span></div><button class="btn xs" data-act="travel:spot" data-spot="quiz">열기</button></div>' +
      "</div></section>");
    h.push("</div>");

    h.push('<div class="col" style="display:grid;gap:14px">');
    h.push('<section class="card tight"><div class="card-head"><h2>🎬 이 나라 영상</h2><span class="sub">' + (c.videos || []).length + "편</span></div><div class=\"vid-list\">");
    (c.videos || []).forEach(function (v, i) {
      h.push('<button class="vid-row" data-act="travel:video-pick" data-id="' + c.id + '" data-vid="' + v.id + '">' +
        '<span class="vid-num">' + (i + 1) + "</span>" +
        '<span class="vid-tx"><b>' + esc(v.title) + "</b><span>" + esc(v.ch) + " · " + esc(v.len) + "</span></span>" +
        '<span class="vid-go">▶</span></button>');
    });
    h.push("</div></section>");
    h.push('<section class="card tight"><div class="card-head"><h2>🏅 여권 도장</h2></div>' +
      '<p class="small">' + (row.stamp ? "이 나라 도장을 받았어요! 다른 나라도 도전해 보세요." : "만화를 읽고 퀴즈를 맞히면 이 나라 도장이 찍혀요.") + "</p>" +
      '<button class="btn ghost block" style="margin-top:8px" data-act="travel:back">✈️ 다른 나라 고르기</button></section>');
    h.push("</div></div></main>");
    return h.join("");
  }

  function comicBody(cid) {
    var c = C.country(cid);
    if (!c) return "";
    var me = S.me();
    var tr = S.state.travel || { stamps: {}, quiz: {} };
    var done = !!(tr.quiz[cid] && tr.quiz[cid][me.id]);
    var h = [];
    h.push('<div class="comic-head" style="background:linear-gradient(135deg,' + c.bg[0] + ',' + c.bg[1] + ')">' +
      '<div class="ch-flag">' + K.flag(c.id, 46) + '</div><div><div class="ch-title">' + esc(c.name) + " · " + esc(c.cities) + "</div>" +
      '<div class="ch-sub">' + esc(c.theme) + "</div></div></div>");
    h.push('<p class="small" style="margin:10px 0 10px">' + esc(c.intro) + "</p>");
    h.push(window.Comic ? Comic.strip(c) : "");
    h.push('<div class="fact-box"><h4>📌 ' + esc(c.name) + " 한눈에</h4><ul>" + c.facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>");
    if (done) {
      h.push('<div class="quiz-done">✓ 여권 도장을 받았어요! (+30P)<br><span class="tiny muted">정답: ' + esc(c.quiz.options[c.quiz.answer]) + "</span></div>");
      h.push('<button class="btn block" style="margin-top:10px" data-act="travel:video" data-id="' + c.id + '">🎬 ' + esc(c.name) + " 세계사 영상 보기</button>");
    } else {
      h.push(quizBoxHtml(c));
    }
    h.push('<div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost grow" data-act="modal:close">닫기</button>' +
      '<button class="btn grow" data-act="travel:next" data-cid="' + c.id + '">다음 나라 보기</button></div>');
    return h.join("");
  }

  function quizBoxHtml(c) {
    var h = [];
    h.push('<div class="quiz-box"><h4>🎯 세계사 퀴즈</h4><p class="small" style="font-weight:800;margin-bottom:8px">' + esc(c.quiz.q) + "</p>");
    c.quiz.options.forEach(function (o, i) {
      var picked = ui.quizPick === i;
      h.push('<button class="quiz-opt' + (picked ? " picked" : "") + (ui.quizWrong && picked ? " wrong" : "") + '" data-act="travel:answer" data-cid="' + c.id + '" data-i="' + i + '">' + esc(o) + "</button>");
    });
    if (ui.quizWrong) h.push('<p class="tiny" style="color:var(--maple);font-weight:800;margin-top:6px">다시 생각해 보세요! 만화를 한 번 더 읽어 봐요.</p>');
    h.push("</div>");
    return h.join("");
  }

  function quizBody(cid) {
    var c = C.country(cid);
    if (!c) return "";
    var me = S.me();
    var tr = S.state.travel || { stamps: {}, quiz: {} };
    var done = !!(tr.quiz[cid] && tr.quiz[cid][me.id]);
    var stamps = Object.keys(tr.stamps[cid] || {}).length;
    var h = [];
    h.push('<div class="quiz-hero"><div class="qh-flag">' + K.flag(c.id, 56) + "</div><div><b>" + esc(c.name) + " 여권 도장</b><span>" + esc(c.theme) + "</span></div>");
    h.push('<span class="pill gold">' + stamps + "명 도장</span></div>");
    if (done) {
      h.push('<div class="quiz-done" style="margin-top:12px">✓ 이미 이 나라 도장을 받았어요! (+30P)<br><span class="tiny muted">정답: ' + esc(c.quiz.options[c.quiz.answer]) + "</span></div>");
      h.push('<button class="btn block" style="margin-top:10px" data-act="travel:open" data-id="' + c.id + '">📖 만화 다시 읽기</button>');
    } else {
      h.push(quizBoxHtml(c));
      h.push('<p class="tiny muted" style="margin-top:8px">모르면 📖 만화를 먼저 읽어 봐요. 정답을 맞히면 여권 도장과 30P를 받아요.</p>');
      h.push('<button class="btn ghost block" style="margin-top:8px" data-act="travel:open" data-id="' + c.id + '">📖 만화 보러 가기</button>');
    }
    h.push('<button class="btn ghost block" style="margin-top:8px" data-act="modal:close">닫기</button>');
    return h.join("");
  }

  function videoBody(cid) {
    var c = C.country(cid);
    if (!c) return "";
    var vids = c.videos || [];
    var pick = ui.videoPick || (vids[0] && vids[0].id) || "";
    var active = vids.filter(function (v) { return v.id === pick; })[0] || vids[0];
    var h = [];
    h.push('<div class="video-hall">');
    if (active) {
      h.push('<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + active.id + '?rel=0" title="' + esc(active.title) + '" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>');
      h.push('<div class="video-meta"><b>' + esc(active.title) + "</b>" +
        '<span class="tiny muted">' + esc(active.ch) + " · " + esc(active.len) + "</span>" +
        '<p class="small">' + esc(active.why || "") + "</p></div>");
      h.push('<a class="btn ghost block" href="https://www.youtube.com/watch?v=' + active.id + '" target="_blank" rel="noopener">▶️ 유튜브 새 창에서 바로 보기</a>');
      h.push('<p class="tiny muted" style="margin-top:6px">영상 소유자가 외부 재생을 막아 두었다면 위 버튼으로 유튜브에서 바로 볼 수 있어요. 로그인은 필요 없어요.</p>');
    }
    h.push('<div class="sec-title" style="margin-top:14px">' + K.flag(c.id, 20) + " " + esc(c.name) + " 영상 목록</div>");
    h.push('<div class="vid-list">');
    vids.forEach(function (v, i) {
      h.push('<button class="vid-row' + (active && v.id === active.id ? " on" : "") + '" data-act="travel:embed" data-vid="' + v.id + '">' +
        '<span class="vid-num">' + (i + 1) + "</span>" +
        '<span class="vid-tx"><b>' + esc(v.title) + "</b><span>" + esc(v.ch) + " · " + esc(v.len) + "</span></span>" +
        '<span class="vid-go">▶</span></button>');
    });
    h.push("</div>");
    h.push('<a class="btn ghost block" style="margin-top:10px" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(c.name + " 세계사 어린이 EBS") + '" target="_blank" rel="noopener">🔎 유튜브에서 ' + esc(c.name) + " 영상 더 찾기</a>");
    h.push('<div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost grow" data-act="modal:close">닫기</button>' +
      '<button class="btn grow" data-act="travel:open" data-id="' + c.id + '">📖 만화 보기</button></div>');
    h.push("</div>");
    return h.join("");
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
        '<span class="pos' + (i < 3 ? " m" : "") + '">' + medal + "</span>" + ava(r.m) +
        '<span class="nm">' + esc(r.m.name) + (r.m.id === me.id ? " <span class='tiny muted'>(나)</span>" : "") + "</span>" +
        '<span class="sc">' + sc + "</span></div>");
    });
    if (!sorted.length) h.push('<div class="empty"><span class="big">🏅</span>아직 순위가 없어요.</div>');
    h.push("</div></section>");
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
    h.push("</section></div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>👋 친구네 숲 놀러가기</h2><span class="sub">' + (members.length - 1) + "명</span></div>");
    var friends = members.filter(function (m) { return m.id !== me.id; });
    if (!friends.length) h.push('<div class="empty"><span class="big">🌱</span>친구를 초대해 보세요!<br>모임 코드를 알려 주면 함께 읽을 수 있어요.</div>');
    else {
      h.push('<div class="friend-grid">');
      friends.forEach(function (f) {
        var fg = S.gardenOf(f.id);
        h.push('<button class="friend" data-act="visit:open" data-id="' + f.id + '">' +
          '<div class="thumb">' + A.garden({ house: fg.house || 1, items: S.gardenItems(fg), pet: fg.pet, plots: plotsOf(fg), name: "" }) + "</div>" +
          '<div class="fb"><div class="fn">' + esc(f.name) + rolePill(f.role) + "</div>" +
          '<div class="fs">' + S.stats(f.id).books + "권 · " + esc((C.HOUSE[(fg.house || 1) - 1] || {}).name || "") + "</div></div></button>");
      });
      h.push("</div>");
    }
    h.push("</section></div></div></main>");
    return h.join("");
  }

  /* ---------- 설정 ---------- */
  function settingsView(me) {
    var pts = S.points(me.id);
    var st = S.stats(me.id);
    var members = S.liveMembers();
    var isAdmin = me.role === "admin";
    var isStaff = isAdmin || me.role === "sub";
    var av = S.avatarOf(me);
    var h = [];
    h.push('<main class="view"><div class="two-col"><div class="col" style="display:grid;gap:16px">');
    h.push('<section class="card"><div class="card-head"><h2>👤 내 정보</h2>' + rolePill(me.role) + "</div>");
    h.push('<div class="row" style="margin-bottom:12px">' + K.animal(av, 56) +
      '<div><div style="font-weight:900;font-size:16px">' + speciesName(av.species) + " " + esc(me.name) + "</div>" +
      '<div class="tiny muted">' + esc((S.state.config && S.state.config.code) || "") + " 마을 · " + roleLabel(me.role) + "</div></div></div>");
    h.push('<div class="kv"><span class="k">🍁 포인트</span><span>' + pts.toLocaleString() + "P</span></div>");
    h.push('<div class="kv"><span class="k">📚 읽은 책</span><span>' + st.books + "권 (🇨🇦 " + st.en + " / 🇰🇷 " + st.ko + ")</span></div>");
    h.push('<div class="kv"><span class="k">💖 보낸 응원</span><span>' + st.cheer + "번</span></div>");
    h.push('<div class="kv"><span class="k">⏱️ 독서 시간</span><span>' + fmtMin(st.time) + "</span></div>");
    h.push('<div class="kv"><span class="k">✈️ 여권 도장</span><span>' + S.travelInfo().stamps + " / 8</span></div>");
    h.push('<div class="kv"><span class="k">🎣 낚시 도감</span><span>' + Object.keys(S.fishInfo().caught).length + " / " + C.FISH.length + "종</span></div>");
    h.push('<button class="btn block" style="margin-top:10px" data-act="avatar:open">🎨 캐릭터 꾸미기</button>');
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
    h.push("</section></div>");

    h.push('<div class="col" style="display:grid;gap:16px">');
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
    h.push('<section class="card"><div class="card-head"><h2>👥 마을 친구 ' + members.length + "명</h2>" + (isAdmin ? '<span class="sub">부관리자는 1명</span>' : "") + "</div>");
    members.forEach(function (m) {
      h.push('<div class="member-row">' + ava(m) +
        '<div class="grow" style="min-width:0"><div style="font-weight:800;font-size:13px">' + esc(m.name) + (m.id === me.id ? ' <span class="tiny muted">(나)</span>' : "") + "</div>" +
        '<div class="tiny muted">' + roleLabel(m.role) + " · " + S.stats(m.id).books + "권 · " + speciesName(S.avatarOf(m).species) + "</div></div>");
      if (isAdmin && m.id !== me.id) {
        if (m.role === "sub") h.push('<button class="btn xs ghost" data-act="admin:role" data-id="' + m.id + '" data-role="parent">해제</button>');
        else h.push('<button class="btn xs ghost" data-act="admin:role" data-id="' + m.id + '" data-role="sub">부관리자</button>');
        h.push('<button class="btn xs ghost" data-act="admin:pin" data-id="' + m.id + '">PIN</button>');
        h.push('<button class="btn xs ghost" style="color:var(--maple-dark)" data-act="admin:kick" data-id="' + m.id + '">내보내기</button>');
      }
      h.push("</div>");
    });
    h.push("</section>");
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
    if (t === "guide") { title = "📖 숲마을 가이드"; body = guideBody(); }
    else if (t === "notice") {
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
    } else if (t === "comic") {
      var c = C.country(d.id);
      title = "📖 " + (c ? c.name + " 학습만화" : "학습만화");
      body = comicBody(d.id);
    } else if (t === "video") {
      var cv = C.country(d.id);
      title = "🎬 " + (cv ? cv.name + " 세계사 영상관" : "세계사 영상관");
      body = videoBody(d.id);
    } else if (t === "quiz") {
      var cq = C.country(d.id);
      title = "🏆 " + (cq ? cq.name + " 퀴즈 & 여권 도장" : "퀴즈");
      body = quizBody(d.id);
    } else if (t === "studyDone") {
      title = "☕ 독서 완료!";
      body = studyDoneBody(d);
    } else if (t === "confirm") {
      title = d.title || "확인";
      body = '<div class="guide-sec"><p>' + esc(d.msg || "") + "</p></div>" +
        '<div class="row" style="gap:8px"><button class="btn ghost grow" data-act="modal:close">취소</button>' +
        '<button class="btn maple grow" data-act="confirm:yes">' + esc(d.ok || "확인") + "</button></div>";
    }
    var h = '<div class="modal-mask" data-act="modal:mask"><div class="modal' + ((t === "comic" || t === "video" || t === "quiz") ? " modal-wide" : "") + '" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3>' + title + '</h3><button class="x" data-act="modal:close" aria-label="닫기">✕</button></div>' +
      '<div class="modal-body">' + body + "</div></div></div>";
    modalRoot.innerHTML = h;
  }

  function seedPicker(plotIdx) {
    var pts = S.points(S.me().id);
    var h = ['<p class="small muted">심으면 바로 자라기 시작해요. 독서록을 쓰면 2시간씩 빨라져요.</p><div class="catalog">'];
    C.SEEDS.forEach(function (sd) {
      var can = pts >= sd.price;
      h.push('<div class="cat" aria-disabled="' + (!can) + '"><div class="top"><span class="ic">' + K.icon(sd, 40) + "</span>" +
        '<div><div class="nm">' + esc(sd.name) + '</div><div class="pr">' + sd.price + "P · " + sd.hours + "시간</div></div></div>" +
        '<div class="ds">수확 +' + Math.round(sd.reward * S.harvestMul()) + "P</div>" +
        '<button class="btn xs ' + (can ? "mint" : "ghost") + '" data-act="seed:plant" data-seed="' + sd.id + '" data-plot="' + plotIdx + '"' + (can ? "" : " disabled") + ">여기에 심기</button></div>");
    });
    h.push("</div>");
    return h.join("");
  }

  function avatarBody() {
    var me = S.me();
    var av = ui.avatarDraft || S.avatarOf(me);
    var g = S.gardenOf(me.id);
    var owned = function (slot) {
      return C.ITEMS.filter(function (i) { return i.kind === "wear" && i.slot === slot && g.own && g.own[i.id]; });
    };
    var h = [];
    h.push('<div class="avatar-preview">' + K.animal(av, 118) +
      '<div class="av-info"><b>' + speciesName(av.species) + "</b><span>" + esc(hatName(av.hat)) + "</span><span>" +
      esc((C.item(av.costume) || {}).name || "맨몸") + "</span><span>" + esc((C.item(av.accessory) || {}).name || "액세서리 없음") + "</span></div></div>");
    h.push('<p class="tiny muted" style="text-align:center;margin-bottom:10px">이 모습으로 3D 숲·마을·호수에 나와요!</p>');
    h.push('<div class="sec-title">동물 친구 (8종)</div><div class="species-grid">');
    C.SPECIES.forEach(function (sp) {
      h.push('<button class="sp-card" aria-pressed="' + (av.species === sp.id) + '" data-act="avatar:species" data-id="' + sp.id + '">' +
        K.animal({ species: sp.id, color: av.color }, 52) + "<b>" + sp.name + "</b><span>" + esc(sp.note) + "</span></button>");
    });
    h.push("</div>");
    h.push('<div class="sec-title">옷 색깔</div><div class="color-grid">');
    C.COLORS.forEach(function (c) {
      h.push('<button class="color-dot" style="background:' + c + '" aria-pressed="' + (av.color === c) + '" data-act="avatar:color" data-id="' + c + '" aria-label="색 ' + c + '"></button>');
    });
    h.push("</div>");
    [["costume", "특별 의상", "👗", "아직 산 특별 의상이 없어요."], ["hat", "모자", "👒", "아직 산 모자가 없어요."], ["accessory", "액세서리", "🧣", "아직 산 액세서리가 없어요."]].forEach(function (sec) {
      var slot = sec[0];
      var items = owned(slot);
      h.push('<div class="sec-title">' + sec[2] + " " + sec[1] + "</div>");
      if (!items.length) {
        h.push('<p class="tiny muted" style="margin-bottom:8px">' + sec[3] + ' <button class="btn xs ghost" data-act="market:go" data-slot="' + slot + '">마켓에서 사기</button></p>');
        return;
      }
      h.push('<div class="wear-grid">');
      h.push('<button class="wear-card" aria-pressed="' + (!av[slot]) + '" data-act="avatar:wear" data-slot="' + slot + '" data-id=""><span class="wr-ic">🚫</span><b>안 입기</b></button>');
      items.forEach(function (it) {
        h.push('<button class="wear-card" aria-pressed="' + (av[slot] === it.id) + '" data-act="avatar:wear" data-slot="' + slot + '" data-id="' + it.id + '">' +
          K.icon(it, 44) + "<b>" + esc(it.name) + "</b></button>");
      });
      h.push("</div>");
    });
    h.push('<button class="btn block" style="margin-top:14px" data-act="avatar:save">이 모습으로 저장하기</button>');
    return h.join("");
  }

  function studyDoneBody(d) {
    var h = [];
    h.push('<div class="study-done">');
    h.push('<div class="done-time">⏱️ ' + fmtMin(d.minutes || 0) + "</div>");
    if ((d.minutes || 0) < 1) {
      h.push('<p class="small muted" style="text-align:center">1분이 안 돼서 기록이 없어요.<br>다음엔 조금 더 읽어 봐요!</p>');
    } else {
      h.push('<p class="small" style="text-align:center;font-weight:700">독서 시간이 누적 기록에 저장됐어요!</p>');
      if (d.points > 0) {
        h.push('<div class="done-pts">+' + d.points + "P" + (d.doubled ? " · 🍁 2배 이벤트 적용!" : "") + "</div>");
        if (d.capped) h.push('<p class="tiny muted" style="text-align:center">오늘 보상 상한(기본 300P)에 닿아 +' + d.allowedBase + "P만 받았어요.</p>");
      } else if (d.rawBase > 0 && d.allowedBase === 0) {
        h.push('<p class="tiny muted" style="text-align:center">오늘 보상 상한(300P)을 모두 받았어요. 내일 또 받아요!</p>');
      } else {
        h.push('<p class="tiny muted" style="text-align:center">15분 이상 읽으면 50P를 받아요 (지금까지 ' + (d.minutes || 0) + "분). 읽은 시간은 차곡차곡 쌓였어요.</p>");
      }
      h.push('<div class="kv"><span class="k">🎁 오늘 보상 한도 사용</span><span>' + d.usedAfter + "P / 300P</span></div>");
    }
    if (d.book) h.push('<div class="kv"><span class="k">📖 읽은 책</span><span>' + esc(d.book) + "</span></div>");
    h.push("</div>");
    h.push('<div class="row" style="gap:8px">');
    h.push('<button class="btn ghost grow" data-act="modal:close">닫기</button>');
    h.push('<button class="btn grow" data-act="study:to-log">📖 방금 읽은 책 독서록으로 남기기</button>');
    h.push("</div>");
    return h.join("");
  }

  function visitBody(m) {
    var g = S.gardenOf(m.id);
    var st = S.stats(m.id);
    var gb = S.guestbookOf(m.id);
    var h = [];
    h.push('<div class="home-yard">' + A.garden({ house: g.house || 1, items: S.gardenItems(g), pet: g.pet, plots: plotsOf(g), name: m.name }) + "</div>");
    h.push('<div class="stat-row">');
    h.push('<div class="stat"><div class="k">📚 읽은 책</div><div class="v">' + st.books + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">🇨🇦 영어</div><div class="v">' + st.en + "<small>권</small></div></div>");
    h.push('<div class="stat"><div class="k">🇰🇷 한국</div><div class="v">' + st.ko + "<small>권</small></div></div>");
    h.push("</div>");
    h.push('<div class="guide-sec"><h4>✍️ 방명록</h4>');
    if (!gb.length) h.push('<p class="tiny muted">아직 방명록이 없어요. 첫 응원을 남겨 보세요!</p>');
    else gb.slice(0, 6).forEach(function (e) {
      h.push('<div class="kv"><span class="k">' + esc(e.fromName) + "</span><span style='text-align:right;max-width:62%'>" + esc(e.text) + "</span></div>");
    });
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
      h.push('<div class="guide-sec"><h4>🌳 숲마을은 어떤 곳?</h4><p>영어책과 한국책을 함께 읽고, 3D 숲마을을 키우는 곳이에요. 책을 한 권 읽을 때마다 내 밭이 자라고 포인트가 쌓여요.</p></div>');
      h.push('<div class="guide-sec"><h4>✍️ 독서록 쓰기</h4><ul>' +
        "<li>아래 <span class='kbd'>독서록</span> 탭에서 🇰🇷 한국책 / 🇨🇦 영어책을 고르고 제목을 적어요.</li>" +
        "<li>한국책 +150P, 영어책 +200P! 이벤트 때는 2배예요.</li>" +
        "<li>마당에 독서용품을 사 두면 기록할 때 보너스 P가 붙어요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🚶 3D 내 숲에서 걷기</h4><ul>' +
        "<li><span class='kbd'>내 숲</span> 탭에서 동물 캐릭터가 3D 마당을 걸어 다녀요.</li>" +
        "<li><b>PC</b>: 방향키·WASD / <b>모바일</b>: 왼쪽 아래 <b>조이스틱</b> 또는 <b>바닥 탭</b>.</li>" +
        "<li>마우스 드래그로 숲을 빙글빙글 돌리고, 휠·두 손가락으로 줌!</li>" +
        "<li>입양한 펫은 내 캐릭터를 졸졸 따라다녀요 🐾</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🛠️ 소품 위치 옮기기</h4><ul>' +
        "<li><span class='kbd'>🛠️</span> 버튼을 누르면 배치 모드가 돼요.</li>" +
        "<li>3D 소품을 <b>끌어서</b> 원하는 자리로 옮겨요. 위치는 자동 저장!</li>" +
        "<li>아래 목록에서 소품을 고른 뒤 <b>바닥을 탭</b>해도 놓여요. (최대 14개)</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🎨 동물 캐릭터 꾸미기</h4><ul>' +
        "<li>토끼·곰·여우·다람쥐·부엉이·강아지·고양이·비버 <b>8종</b> 중에서 골라요.</li>" +
        "<li>마켓에서 산 <b>의상·모자·액세서리</b>를 입으면 3D 캐릭터에 그대로 나타나요.</li>" +
        "<li>🎵 동작을 사면 내 숲에서 버튼을 눌러 점프·춤·하트 뿅을 해요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🏘️ 3D 모두의 마을 산책</h4><ul>' +
        "<li><span class='kbd'>산책</span> 탭에서 친구 집들이 모인 3D 마을을 걸어 다녀요.</li>" +
        "<li>친구 집을 누르면 그 친구 숲으로 들어가 방명록을 남길 수 있어요.</li>" +
        "<li>가운데 <b>☕ 스터디카페</b>, 아래쪽 <b>🎣 힐링캠프 호수</b>를 누르면 바로 들어가요!</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🛒 마켓 &amp; 환불</h4><ul>' +
        "<li>10가지 카테고리: 씨앗·집과 땅·농부 도구·독서용품·특별 의상·동작·장식·캠핑·모자·액세서리.</li>" +
        "<li>산 아이템은 <b>80% 환불</b>할 수 있어요(수수료 20%).</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🎣 힐링캠프 호수 낚시</h4><ul>' +
        "<li><b>찌 던지기</b> → 물결을 기다리고 → <b>❗ 입질</b>이 뜨면 2.6초 안에 당겨요!</li>" +
        "<li>물고기는 10종. 도감을 채우고 <b>어시장에 팔기</b>로 포인트를 받아요.</li>" +
        "<li>하루 10번까지, 판매는 800P까지! 낚싯대를 사면 희귀어가 잘 걸려요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>✈️ 세계사 여행 만화</h4><ul>' +
        "<li>모두가 모은 P가 마일스톤을 넘으면 나라가 열려요.</li>" +
        "<li>4~6컷 만화를 읽고 OX·객관식 퀴즈를 맞히면 <b>여권 도장 + 30P</b>!</li></ul></div>");
      h.push('<div class="guide-sec"><h4>☕ 스터디카페 (15분 50P)</h4><ul>' +
        "<li>빈 자리에 앉으면 바로 타이머가 시작돼요.</li>" +
        "<li><b>15분 50P · 30분 100P · 45분 150P · 60분 200P</b> (하루 300P까지, 2배 이벤트 시 2배)</li></ul></div>");
      h.push('<div class="guide-sec"><h4>👋 친구 응원하기</h4><p>친구 독서록에 👏 🍁 ❤️ 를 누르고 한마디 남겨요. <b>순위</b> 탭에서는 전체·영어·한국·응원·독서시간 왕을 볼 수 있어요.</p></div>');
    } else if (ui.guideTab === "parent") {
      h.push('<div class="guide-sec"><h4>🚪 가입은 1분</h4><ul>' +
        "<li>처음 가입 탭 → <b>학부모</b> 선택 → 이름과 4자리 PIN → 모임 코드 입력.</li>" +
        "<li>아이가 먼저 가입해 있으면 목록에서 <b>내 자녀</b>를 골라 연결해요.</li>" +
        "<li>가입할 때 처음 만날 동물 친구를 고를 수 있어요(나중에 변경 가능).</li></ul></div>");
      h.push('<div class="guide-sec"><h4>📚 아이 기록 보기</h4><p>독서록 탭에서 아이가 올린 기록을 모두 볼 수 있고, 👏 🍁 ❤️ 와 응원 댓글을 남길 수 있어요. 순위 탭에서 영어책·한국책·독서시간 순위도 확인해요.</p></div>');
      h.push('<div class="guide-sec"><h4>🍁 포인트와 이벤트</h4><p>한국책 150P, 영어책 200P. 독서용품 보너스는 최대 +25P. 관리자가 2배 이벤트를 켜면 2배로 쌓여요. 포인트는 씨앗·집·의상·소품·낚싯대에 써요.</p></div>');
      h.push('<div class="guide-sec"><h4>🎮 3D 숲과 화면 사용</h4><p>3D 화면은 드래그로 회전, 휠/두 손가락으로 줌, 조이스틱·키보드로 이동해요. 태블릿·PC에서 가장 쾌적하고, 오래된 기기에서는 자동으로 가볍게 그려요.</p></div>');
      h.push('<div class="guide-sec"><h4>☕ 스터디카페와 독서 시간</h4><ul>' +
        "<li>빈 자리에 앉으면 즉시 타이머가 시작되고, 일어서면 누적 독서 시간이 기록돼요.</li>" +
        "<li>보상: <b>15분 +50P · 30분 +100P · 45분 +150P · 60분 +200P</b> (하루 최대 300P, 2배 이벤트 시 2배).</li>" +
        "<li>15분이 안 되면 포인트는 없지만 읽은 시간은 누적돼요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🎣 낚시와 독서의 균형</h4><p>낚시는 하루 10회·판매 800P로 제한해 두어 독서가 먼저가 되도록 했어요. 아이가 낚시만 하려 한다면 하루 한도를 함께 확인해 주세요.</p></div>');
      h.push('<div class="guide-sec"><h4>✈️ 세계사 만화</h4><p>8개국 만화는 초등 사회·세계사와 연결돼 있어요. 함께 읽고 퀴즈를 풀면 여권 도장이 쌓여요.</p></div>');
    } else {
      h.push('<div class="guide-sec"><h4>👑 총 관리자 계정</h4><p>처음 상태에 <b>지윤 / 5905</b> 계정이 들어 있어요. 설정 → PIN 바꾸기에서 꼭 바꿔 주세요.</p></div>');
      h.push('<div class="guide-sec"><h4>⚙️ 마을 운영</h4><ul>' +
        "<li>모임 코드와 이번 달 목표(권)를 바꿀 수 있어요.</li>" +
        "<li>🍁 독서포인트 2배(24시간), ⏩ 작물 6시간 빨리감기를 발동할 수 있어요.</li>" +
        "<li>멤버 목록에서 <b>부관리자 지정</b>(1명), PIN 초기화, 내보내기가 가능해요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>☕ 스터디카페 운영 (15분 50P)</h4><ul>' +
        "<li>보상 기준: <b>15분 50P · 30분 100P · 45분 150P · 60분 200P</b>. 하루 기본 상한 300P(2배 이벤트 중 600P).</li>" +
        "<li>착석 정보는 <span class='kbd'>studyCafe/seats</span>, 응원은 <span class='kbd'>studyCafe/chat</span>에 실시간 저장돼요.</li>" +
        "<li>포인트 내역은 <span class='kbd'>ledger</span>에 <b>kind: study</b>로 남아요.</li></ul></div>");
      h.push('<div class="guide-sec"><h4>🧩 v3 데이터 구조</h4><ul>' +
        "<li>캐릭터: <span class='kbd'>members[id].avatar = {species, hat, costume, accessory, color}</span></li>" +
        "<li>마당: <span class='kbd'>gardens[id] = {house, theme, own, placedItems[{id,x,y}], plots, pets, fish}</span></li>" +
        "<li>낚시 기록: <span class='kbd'>gardens[id].fish.caught</span>, 하루 한도 <span class='kbd'>fishDay</span></li>" +
        "<li>여행 도장: <span class='kbd'>travel.stamps[국가][멤버]</span>, 퀴즈 <span class='kbd'>travel.quiz</span></li></ul></div>");
      h.push('<div class="guide-sec"><h4>⚠️ 초기화</h4><p>설정 맨 아래에서 마을을 초기 상태로 되돌릴 수 있어요. 되돌릴 수 없어요.</p></div>');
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
      if (window.World3D) window.World3D.unmount();
      ui.worldEl = null;
      restoreFields(fields);
      return;
    }
    if (ui.tab === "visit" && (!ui.visitId || !S.memberById(ui.visitId) || ui.visitId === me.id)) ui.tab = "village";
    if (ui.tab === "travelmap") {
      var trc = C.country(ui.travelId);
      var trRow = trc ? S.travelInfo().rows.filter(function (r) { return r.country.id === trc.id; })[0] : null;
      if (!trc || !trRow || !trRow.unlocked) ui.tab = "travel";
    }
    var body;
    if (ui.tab === "home") body = homeView(me);
    else if (ui.tab === "village") body = villageView(me);
    else if (ui.tab === "feed") body = feedView(me);
    else if (ui.tab === "garden") body = gardenView(me);
    else if (ui.tab === "market") body = marketView(me);
    else if (ui.tab === "lake") body = lakeView(me);
    else if (ui.tab === "travel") body = travelView(me);
    else if (ui.tab === "travelmap") body = travelMapView(me);
    else if (ui.tab === "rank") body = rankView(me);
    else if (ui.tab === "cafe") body = cafeView(me);
    else if (ui.tab === "visit") body = visitView(me);
    else body = settingsView(me);

    root.innerHTML = topbar(me) + navTabs("top") + body + navTabs("bottom");
    document.getElementById("boot").hidden = true;
    window.scrollTo(0, sy);
    restoreFields(fields);
    mountWorld(me);
    if (ui.modal) renderModal();
  }

  function restoreFields(fields) {
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      var n = document.getElementById(f.id);
      if (!n) continue;
      if (n.value !== f.v) n.value = f.v;
      if (f.focused) { try { n.focus(); n.setSelectionRange(f.s, f.e); } catch (err) { } }
    }
  }

  /* ---------- 3D 월드 마운트 ---------- */
  function avatarForView(owner) {
    var av = S.avatarOf(owner);
    return { species: av.species, hat: av.hat, costume: av.costume, accessory: av.accessory, color: av.color };
  }

  function gardenOpts(owner, key, interactive) {
    var g = S.gardenOf(owner.id);
    var plots = [];
    for (var i = 0; i < S.plotCountOf(g); i++) {
      var v = S.plotView(g, i);
      plots.push(v.empty ? { empty: true } : { empty: false, seedId: v.seed.id, stage: v.stage, ready: v.ready });
    }
    return {
      kind: "garden", key: key, theme: g.theme || "meadow", house: g.house || 1,
      plots: plots, items: S.gardenItems(g), pet: g.pet || "",
      avatar: avatarForView(owner),
      placeMode: !!ui.placeMode && interactive, selected: ui.placeSelected,
      flag: (S.avatarOf(owner).hat === "hat_ca") ? "ca" : "kr",
      onWalk: function (x, z) { if (window.World3D && window.World3D.walkTo) window.World3D.walkTo(x, z); },
      onFloor: function (x, y) {
        if (!ui.placeSelected) { toast("먼저 아래에서 옮길 소품을 고르세요", ""); return; }
        var r = S.placeOwnedItem(ui.placeSelected, x, y);
        if (!r.ok) { toast(r.msg || "옮길 수 없어요", "bad"); return; }
        var it = C.item(ui.placeSelected) || {};
        toast("📍 " + (it.name || "소품") + " 위치를 저장했어요", "good");
      },
      onItemMove: function (id, x, y) {
        var r = S.placeOwnedItem(id, x, y);
        if (r.ok) {
          var it = C.item(id) || {};
          toast("📍 " + (it.name || "소품") + " 위치를 저장했어요", "good");
        } else toast(r.msg || "옮길 수 없어요", "bad");
      },
      onSelectItem: function (id) {
        if (!ui.placeMode) return;
        ui.placeSelected = (ui.placeSelected === id) ? "" : id;
        if (window.World3D && window.World3D.setPlaceMode) window.World3D.setPlaceMode(ui.placeMode, ui.placeSelected);
        render();
      }
    };
  }

  function villageOpts(me) {
    var members = S.liveMembers().slice().sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    if (members.length && members[0].id !== me.id) {
      var idx = members.map(function (m) { return m.id; }).indexOf(me.id);
      if (idx > 0) { var m0 = members.splice(idx, 1)[0]; members.unshift(m0); }
    }
    return {
      kind: "village", key: "village", theme: "meadow",
      members: members.map(function (m) {
        var g = S.gardenOf(m.id);
        return {
          id: m.id, name: m.name, house: g.house || 1, color: S.avatarOf(m).color,
          species: S.avatarOf(m).species, isMe: m.id === me.id,
          flag: S.avatarOf(m).hat === "hat_ca" ? "ca" : "kr",
          theme: g.theme || "meadow", pet: g.pet || "",
          items: S.gardenItems(g),
          plots: (function () {
            var arr = [];
            for (var pi = 0; pi < S.plotCountOf(g); pi++) {
              var v = S.plotView(g, pi);
              arr.push(v.empty ? { empty: true } : { seedId: v.seed.id, stage: v.stage, ready: v.ready });
            }
            return arr;
          })()
        };
      }),
      avatar: avatarForView(me), pet: S.gardenOf(me.id).pet || "",
      onHouse: function (id) { openVisit(id); },
      onCafe: function () { goTab("cafe"); },
      onLake: function () { goTab("lake"); },
      onWalk: function (x, z) { if (window.World3D && window.World3D.walkTo) window.World3D.walkTo(x, z); }
    };
  }

  function lakeOpts(me) {
    var g = S.gardenOf(me.id);
    return {
      kind: "lake", key: "lake", theme: g.theme || "meadow",
      avatar: avatarForView(me), pet: "", rod: S.bestRod(),
      onCastTap: function () { if ((!ui.fishing || ui.fishing.phase === "idle" || ui.fishing.phase === "done")) startFishing(); }
    };
  }

  function travelOpts(me) {
    var c = C.country(ui.travelId) || C.COUNTRIES[0];
    return {
      kind: "travel", key: "travel:" + c.id, country: c.id, theme: "meadow",
      avatar: avatarForView(me), pet: S.gardenOf(me.id).pet || "",
      onWalk: function (x, z) { if (window.World3D && window.World3D.walkTo) window.World3D.walkTo(x, z); },
      onSpot: function (id) { openTravelSpot(id); },
      onHotspot: function (id) { showSpotPop(id); }
    };
  }

  function mountWorld(me) {
    var kind = (ui.tab === "garden") ? "garden" : (ui.tab === "visit") ? "visit" : (ui.tab === "village") ? "village" : (ui.tab === "lake") ? "lake" : (ui.tab === "travelmap") ? "travel" : "";
    if (!kind) {
      if (window.World3D) window.World3D.unmount();
      ui.worldEl = null; ui.worldKey = "";
      return;
    }
    var placeholder = document.getElementById(kind + "Stage");
    if (!placeholder) return;
    var key = kind === "visit" ? (ui.visitId || "") : kind;
    if (ui.worldEl && ui.worldKey === key) {
      placeholder.parentNode.replaceChild(ui.worldEl, placeholder);
    } else {
      ui.worldEl = document.createElement("div");
      ui.worldEl.className = "world-stage";
      ui.worldEl.id = kind + "Stage";
      ui.worldKey = key;
      placeholder.parentNode.replaceChild(ui.worldEl, placeholder);
    }
    if (!window.World3D || !window.World3D.ready) {
      ui.worldEl.innerHTML = '<div class="world-loading">3D 숲을 준비하고 있어요…</div>';
      return;
    }
    var opts;
    if (kind === "garden") opts = gardenOpts(me, "me", true);
    else if (kind === "visit") {
      var m = S.memberById(ui.visitId);
      if (!m) return;
      opts = gardenOpts(m, "visit:" + m.id, false);
    } else if (kind === "village") opts = villageOpts(me);
    else if (kind === "travel") opts = travelOpts(me);
    else opts = lakeOpts(me);
    window.World3D.mount(ui.worldEl, opts);
    bindJoystick(ui.worldEl.parentNode);
    if (kind === "travel") showSpotPop(ui.hotspot);
  }

  function bindJoystick(scope) {
    if (!scope) return;
    var base = scope.querySelector("[data-joy-base]");
    var knob = scope.querySelector("[data-joy-knob]");
    if (!base || !knob || base._bound) return;
    base._bound = true;
    var R = 40, active = false, id = null;
    function set(dx, dy) {
      var d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = "translate(" + dx + "px," + dy + "px)";
      if (window.World3D) window.World3D.setStick(dx / R, dy / R);
    }
    base.addEventListener("pointerdown", function (e) {
      active = true; id = e.pointerId;
      base.setPointerCapture(e.pointerId);
      var r = base.getBoundingClientRect();
      set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
      e.preventDefault();
    });
    base.addEventListener("pointermove", function (e) {
      if (!active) return;
      var r = base.getBoundingClientRect();
      set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
    });
    function end() {
      active = false; knob.style.transform = "translate(0,0)";
      if (window.World3D) window.World3D.setStick(0, 0);
    }
    base.addEventListener("pointerup", end);
    base.addEventListener("pointercancel", end);
    base.addEventListener("pointerleave", function () { if (active) end(); });
  }

  /* ---------- 낚시 흐름 ---------- */
  function startFishing() {
    if (ui.fishing && (ui.fishing.phase === "wait" || ui.fishing.phase === "bite")) return;
    var r = S.startCast();
    if (!r.ok) { toast(r.msg || "지금은 낚시할 수 없어요", "bad"); return; }
    var token = Date.now();
    ui.fishing = { phase: "wait", token: token };
    if (window.World3D) window.World3D.prepareCast();
    render();
    clearTimeout(ui.fishTimer);
    ui.fishTimer = setTimeout(function () {
      if (!ui.fishing || ui.fishing.token !== token || ui.fishing.phase !== "wait") return;
      ui.fishing.phase = "bite";
      if (window.World3D) window.World3D.setBite(true);
      refreshFishPanel();
      ui.fishTimer = setTimeout(function () {
        if (!ui.fishing || ui.fishing.token !== token || ui.fishing.phase !== "bite") return;
        landFish(false);
      }, C.FISHING.promptOpenMs);
    }, r.waitMs);
  }

  function landFish(hit) {
    clearTimeout(ui.fishTimer);
    var r = S.landFish(hit);
    if (!r.ok) { toast(r.msg || "낚시에 실패했어요", "bad"); return; }
    if (window.World3D) { if (r.caught) window.World3D.catchEffect(); else window.World3D.resetBobber(); }
    ui.fishing = { phase: "done", caught: r.caught || null };
    render();
    if (r.caught) toast("🎣 " + r.caught.name + " 획득! (" + C.RARITY_LABEL[r.caught.rarity] + ")", "good");
    else toast("놓쳤어요! 다음엔 조금 더 빨리!", "");
  }

  /* ---------- 이동 ---------- */
  function goTab(tab) {
    if (tab !== "garden") { ui.placeMode = false; ui.placeSelected = ""; }
    if (tab !== "travelmap") ui.hotspot = null;
    ui.tab = tab; closeModal(); window.scrollTo(0, 0); render();
  }
  function openVisit(id) {
    if (!S.memberById(id)) return;
    if (S.me() && S.me().id === id) ui.tab = "garden";
    else { ui.visitId = id; ui.tab = "visit"; }
    ui.placeMode = false; ui.placeSelected = "";
    closeModal(); window.scrollTo(0, 0); render();
  }

  /* ---------- 동작 ---------- */
  var ACTIONS = {
    "tab": function (el) { goTab(el.dataset.tab); },
    "auth:tab": function (el) { ui.authTab = el.dataset.tab; render(); },
    "auth:role": function (el) { ui.signupRole = el.dataset.role; render(); },
    "auth:kid": function (el) {
      var id = el.dataset.id, i = ui.signupKids.indexOf(id);
      if (i >= 0) ui.signupKids.splice(i, 1); else ui.signupKids.push(id);
      render();
    },
    "auth:species": function (el) { ui.signupSpecies = el.dataset.id; render(); },
    "auth:login": authLogin,
    "auth:signup": authSignup,
    "modal:close": closeModal,
    "modal:mask": function (el, e) { if (e.target === el) closeModal(); },
    "guide:open": function () { openModal("guide"); },
    "guide:tab": function (el) { ui.guideTab = el.dataset.tab; renderModal(); },
    "notice:open": function (el) { openModal("notice", { id: el.dataset.id }); },
    "notice:del": function (el) { S.deleteNotice(el.dataset.id); closeModal(); render(); toast("공지를 지웠어요"); },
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
      toast("응원을 남겼어요 💖", "good");
      render();
    },
    "log:del": function (el) {
      openModal("confirm", { title: "독서록 지우기", msg: "이 독서록을 지울까요? 포인트도 함께 사라져요.", ok: "지우기", act: "log:del-yes", id: el.dataset.id });
    },
    "log:del-yes": function () { S.deleteLog(ui.modal.data.id); closeModal(); render(); toast("독서록을 지웠어요"); },
    "react": function (el) { S.react(el.dataset.id, el.dataset.type); },
    "feed:more": function () { ui.feedLimit += 20; render(); },
    "plot:open": function (el) { openModal("plant", { plot: parseInt(el.dataset.plot, 10) || 0 }); },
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
      var g = S.gardenOf(S.me().id);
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
      render();
    },
    "item:buy": function (el) { buyItem(el.dataset.id); },
    "item:place": function (el) {
      var r = S.togglePlace(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast(r.placed ? "마당에 놓았어요 🎀 배치 모드에서 끌어 옮겨요" : "마당에서 치웠어요", "");
      render();
    },
    "pet:buy": function (el) {
      var r = S.buyPet(el.dataset.id);
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("새 친구가 생겼어요! 🐾", "good");
    },
    "pet:set": function (el) { S.setPet(el.dataset.id); toast("함께 다녀요 🐾", "good"); render(); },
    "rank:metric": function (el) { ui.rankMetric = el.dataset.metric; render(); },
    "visit:open": function (el) { openVisit(el.dataset.id); },
    "guest:submit": function (el) {
      var id = el.dataset.id;
      var inp = document.getElementById("visitChatInput") || document.getElementById("guestInput");
      var r = S.addGuest(id, inp ? inp.value : "");
      if (!r.ok) { toast(r.msg || "한마디를 적어 주세요", "bad"); return; }
      toast("한마디를 남겼어요 💌", "good");
      render();
    },
    "place:toggle": function () {
      ui.placeMode = !ui.placeMode;
      ui.placeSelected = "";
      if (window.World3D && window.World3D.setPlaceMode) window.World3D.setPlaceMode(ui.placeMode, "");
      render();
      toast(ui.placeMode ? "🛠️ 배치 모드! 소품을 끌거나 고른 뒤 바닥을 탭하세요" : "배치를 마쳤어요 🎀", ui.placeMode ? "" : "good");
    },
    "place:select": function (el) {
      var id = el.dataset.id;
      ui.placeSelected = (ui.placeSelected === id) ? "" : id;
      if (window.World3D && window.World3D.setPlaceMode) window.World3D.setPlaceMode(ui.placeMode, ui.placeSelected);
      render();
    },
    "place:remove": function (el) { S.removeOwnedItem(el.dataset.id); if (ui.placeSelected === el.dataset.id) ui.placeSelected = ""; toast("소품을 마당에서 치웠어요", ""); render(); },
    "place:auto": function (el) {
      var r = S.autoPlace(el.dataset.id);
      if (!r.ok) { toast(r.msg || "놓을 수 없어요", "bad"); return; }
      toast("마당에 놓았어요! 끌어서 위치를 옮겨 보세요 🎀", "good");
      render();
    },
    "avatar:open": function () {
      ui.avatarDraft = S.avatarOf(S.me());
      openModal("avatar");
    },
    "avatar:species": function (el) {
      if (!ui.avatarDraft) ui.avatarDraft = S.avatarOf(S.me());
      ui.avatarDraft.species = el.dataset.id; renderModal();
    },
    "avatar:color": function (el) {
      if (!ui.avatarDraft) ui.avatarDraft = S.avatarOf(S.me());
      ui.avatarDraft.color = el.dataset.id; renderModal();
    },
    "avatar:wear": function (el) {
      if (!ui.avatarDraft) ui.avatarDraft = S.avatarOf(S.me());
      ui.avatarDraft[el.dataset.slot] = el.dataset.id || "";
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
    "emote:play": function (el) {
      var it = C.item(el.dataset.id);
      if (!it) return;
      if (!S.owns(it.id)) { toast("먼저 마켓에서 구매해 주세요", "bad"); return; }
      if (window.World3D && window.World3D.emote) window.World3D.emote(it.id);
      if (ui.tab !== "garden") goTab("garden");
      toast("🎵 " + it.name + "!", "good");
    },
    "theme:set": function (el) {
      var tid = el.dataset.id;
      if (!tid) return;
      var t = C.theme(tid);
      var g = S.gardenOf(S.me().id);
      var owned = tid === "meadow" || (g.own && g.own["theme_" + tid]);
      if (!owned) { ui.marketCat = "land"; goTab("market"); toast("마켓에서 테마를 먼저 사 주세요", ""); return; }
      S.mutate(function (st) { var gg = S.ensureGarden(S.me().id); gg.theme = tid; gg.updatedAt = Date.now(); });
      toast("마당 테마를 「" + t.name + "」로 바꿨어요 🎨", "good");
      render();
    },
    "world:center": function () {
      if (window.World3D && window.World3D.resetView) window.World3D.resetView();
      toast("시점과 자리를 처음으로 돌렸어요", "");
      render();
    },
    "village:house": function (el) { openVisit(el.dataset.id); },
    "village:cafe": function () { goTab("cafe"); },
    "market:cat": function (el) { ui.marketCat = el.dataset.id; render(); window.scrollTo(0, 0); },
    "market:go": function (el) {
      if (el.dataset.id) ui.marketCat = el.dataset.id;
      if (el.dataset.slot) {
        ui.marketCat = { costume: "costume", hat: "hat", accessory: "accessory" }[el.dataset.slot] || "costume";
      }
      goTab("market");
    },
    "market:buy": function (el) { buyItem(el.dataset.id); },
    "market:equip": function (el) {
      var it = C.item(el.dataset.id);
      if (!it) return;
      var cur = S.avatarOf(S.me())[it.slot];
      var r = S.equip(it.slot, cur === it.id ? "" : it.id);
      if (!r.ok) { toast(r.msg || "장착할 수 없어요", "bad"); return; }
      toast(cur === it.id ? "벗었어요" : "장착! 3D 캐릭터에 바로 보여요 ✨", "good");
      render();
    },
    "market:refund": function (el) {
      var it = C.item(el.dataset.id);
      if (!it) return;
      var amount = S.refundAmount(it.id);
      openModal("confirm", {
        title: "환불하기", msg: "「" + it.name + "」을(를) 환불하면 " + amount.toLocaleString() + "P를 돌려받아요 (구입가의 80%, 수수료 20%). 계속할까요?",
        ok: "환불 +" + amount + "P", act: "market:refund-yes", id: it.id
      });
    },
    "market:refund-yes": function () {
      var r = S.refund(ui.modal.data.id);
      closeModal();
      if (!r.ok) { toast(r.msg || "환불할 수 없어요", "bad"); return; }
      render();
      toast("💸 " + r.name + " 환불 완료 +" + r.amount + "P", "good");
    },
    "fish:cast": function () { startFishing(); },
    "fish:pull": function () { landFish(true); },
    "fish:sell": function (el) {
      var r = S.sellFish(el.dataset.id, 1);
      if (!r.ok) { toast(r.msg || "팔 수 없어요", "bad"); return; }
      render();
      toast("💰 " + r.fish.name + " ×" + r.n + " 판매 +" + r.amount + "P", "good");
    },
    "fish:sellall": function () {
      var r = S.sellAllFish();
      if (!r.ok) { toast("팔 물고기가 없어요", ""); return; }
      ui.fishing = null;
      render();
      toast("💰 물고기 " + r.n + "마리 판매 +" + r.amount + "P", "good");
    },
    "travel:open": function (el) { ui.quizPick = null; ui.quizWrong = false; openModal("comic", { id: el.dataset.id }); },
    "travel:map": function (el) {
      ui.travelId = el.dataset.id; ui.hotspot = null; ui.videoPick = "";
      goTab("travelmap");
    },
    "travel:back": function () { ui.hotspot = null; goTab("travel"); },
    "travel:spot": function (el) { openTravelSpot(el.dataset.spot); },
    "spot:close": function () { showSpotPop(null); },
    "travel:video": function (el) { ui.travelId = el.dataset.id; ui.videoPick = ""; openModal("video", { id: el.dataset.id }); },
    "travel:video-pick": function (el) { ui.travelId = el.dataset.id; ui.videoPick = el.dataset.vid || ""; openModal("video", { id: el.dataset.id }); },
    "travel:quiz-open": function (el) { ui.quizPick = null; ui.quizWrong = false; openModal("quiz", { id: el.dataset.id }); },
    "travel:embed": function (el) { ui.videoPick = el.dataset.vid; renderModal(); },
    "travel:answer": function (el) {
      var cid = el.dataset.cid, i = parseInt(el.dataset.i, 10);
      var c = C.country(cid);
      ui.quizPick = i;
      if (i !== c.quiz.answer) { ui.quizWrong = true; renderModal(); return; }
      var r = S.completeCountry(cid, true);
      ui.quizWrong = false;
      renderModal();
      if (r.ok && r.bonus) toast("🎉 정답! 여권 도장 + 30P", "good");
      render();
    },
    "travel:next": function (el) {
      var cid = el.dataset.cid;
      var i = C.COUNTRIES.map(function (c) { return c.id; }).indexOf(cid);
      var next = C.COUNTRIES.slice(i + 1).filter(function (c) { return S.travelInfo().rows.filter(function (r) { return r.country.id === c.id; })[0].unlocked; })[0];
      if (!next) { closeModal(); toast("지금 열린 나라는 여기까지예요 ✈️", ""); return; }
      ui.quizPick = null; ui.quizWrong = false;
      openModal("comic", { id: next.id });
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
      toast(r.moved ? "자리를 옮겼어요. 타이머는 계속돼요 ⏱️" : "🪑 앉았어요! 지금부터 독서 타이머가 시작돼요", "good");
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
      toast(book ? "📖 독서록에 책 제목을 채워 두었어요!" : "📖 독서록에 오늘 읽은 책을 남겨 보세요", "good");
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
      toast("공지를 올렸어요 📣", "good");
      render();
    },
    "admin:code": function () {
      var r = S.setConfig({ code: (document.getElementById("cfgCode") || {}).value });
      if (!r.ok) { toast(r.msg, "bad"); return; }
      toast("모임 코드를 바꿨어요", "good"); render();
    },
    "admin:goal": function () {
      var r = S.setConfig({ goal: (document.getElementById("cfgGoal") || {}).value });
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
      openModal("confirm", { title: m.name + " PIN 초기화", msg: m.name + "의 PIN을 0000으로 바꿀까요?", ok: "0000으로", act: "admin:pin-yes", id: m.id });
    },
    "admin:pin-yes": function () { S.resetPin(ui.modal.data.id, "0000"); closeModal(); render(); toast("PIN을 0000으로 바꿨어요"); },
    "admin:kick": function (el) {
      var m = S.memberById(el.dataset.id);
      if (!m) return;
      openModal("confirm", { title: m.name + " 내보내기", msg: m.name + "을(를) 마을에서 내보낼까요? 기록은 남지만 목록에서 사라져요.", ok: "내보내기", act: "admin:kick-yes", id: m.id });
    },
    "admin:kick-yes": function () { S.kick(ui.modal.data.id); closeModal(); render(); toast("내보냈어요"); },
    "admin:reset": function () {
      var w = (document.getElementById("resetWord") || {}).value || "";
      if (w.trim() !== "초기화") { toast("확인 문구가 맞지 않아요", "bad"); return; }
      openModal("confirm", { title: "마을 초기화", msg: "정말 초기화할까요? 모든 독서록과 마을 기록이 지워져요.", ok: "초기화", act: "admin:reset-yes", id: "" });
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
      ui.authTab = "login"; ui.tab = "home"; ui.visitId = null;
      ui.placeMode = false; ui.placeSelected = ""; ui.avatarDraft = null;
      closeModal();
      if (window.World3D) window.World3D.unmount();
      ui.worldEl = null; ui.worldKey = "";
      render(); toast("로그아웃했어요");
    }
  };

  function buyItem(id) {
    var r = S.buy(id);
    if (!r.ok) { toast(r.msg || "구매하지 못했어요", "bad"); return; }
    if (r.applied) toast("테마를 적용했어요 🎨", "good");
    else if (r.slot) toast("구매 완료! 캐릭터에 장착했어요 ✨", "good");
    else if (r.placed) toast("구매 완료! 마당에 놓았어요 🎀", "good");
    else toast("구매 완료! 🛍️", "good");
    render();
  }

  function firstEmptyPlot() {
    var g = S.gardenOf(S.me().id);
    for (var i = 0; i < S.plotCountOf(g); i++) {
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
    if (e.key === "Escape") { if (ui.modal) closeModal(); return; }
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
    if (tmp.firstChild) b.replaceWith(tmp.firstChild);
  };
  S.toast = toast;

  window.addEventListener("world3d:ready", function () {
    if (started && S.me()) render();
  });

  function boot() {
    var h = String(location.hash || "").replace("#", "");
    var ALL = TABS.concat(MORE_TABS).map(function (t) { return t.id; });
    if (h && ALL.indexOf(h) >= 0) ui.tab = h;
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

  setInterval(function () {
    if (!started || !S.me()) return;
    if (document.visibilityState === "hidden") return;
    if (!S.mySeat()) return;
    var a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    S.heartbeatSeat();
  }, 30000);

  setInterval(function () {
    if (!started || !S.me()) return;
    var a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    if (ui.dragging || ui.modal) return;
    if (ui.tab === "home" || ui.tab === "cafe") render();
  }, 60000);
})();
