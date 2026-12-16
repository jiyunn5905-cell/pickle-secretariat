/* ===========================================================
   OSS 숲마을 · store.js
   상태 · Firebase 실시간 동기화 · 마을 규칙
   =========================================================== */
(function (global) {
  "use strict";

  var DB = "https://jyjy-5703d-default-rtdb.firebaseio.com/oss-forest";
  var DB_JSON = DB + ".json";
  var K_CACHE = "ossForest.cache";
  var K_SESSION = "ossForest.session";
  var K_CLIENT = "ossForest.clientId";

  /* ---------- 카탈로그 ---------- */
  var SEEDS = [
    { id: "carrot", name: "당근", icon: "🥕", price: 60, hours: 6, reward: 130, note: "가장 빨리 자라요" },
    { id: "clover", name: "클로버", icon: "🍀", price: 70, hours: 7, reward: 150, note: "행운을 부르는 풀" },
    { id: "strawberry", name: "딸기", icon: "🍓", price: 80, hours: 8, reward: 170, note: "새콤달콤" },
    { id: "blueberry", name: "블루베리", icon: "🫐", price: 90, hours: 9, reward: 190, note: "캐나다 숲의 보석" },
    { id: "apple", name: "사과", icon: "🍎", price: 100, hours: 10, reward: 210, note: "매일 하나씩" },
    { id: "rose", name: "무궁화", icon: "🌺", price: 110, hours: 10, reward: 230, note: "우리나라 꽃" },
    { id: "maple", name: "메이플 묘목", icon: "🍁", price: 120, hours: 12, reward: 260, note: "캐나다의 가을" },
    { id: "sunflower", name: "해바라기", icon: "🌻", price: 130, hours: 12, reward: 280, note: "키가 쑥쑥" },
    { id: "pumpkin", name: "호박", icon: "🎃", price: 140, hours: 14, reward: 300, note: "가을 수확" },
    { id: "cherry", name: "벚나무", icon: "🌸", price: 160, hours: 16, reward: 340, note: "봄이 오면" }
  ];
  var ITEMS = [
    { id: "mailbox", name: "우체통", icon: "📮", price: 120, note: "친구 편지를 받아요" },
    { id: "birdhouse", name: "새집", icon: "🪶", price: 130, note: "새가 놀러와요" },
    { id: "lamp", name: "가로등", icon: "🏮", price: 140, note: "밤에도 환해요" },
    { id: "flag_ca", name: "캐나다 국기", icon: "🇨🇦", price: 150, note: "단풍잎 깃발" },
    { id: "flag_kr", name: "태극기", icon: "🇰🇷", price: 150, note: "우리 깃발" },
    { id: "bench", name: "나무 벤치", icon: "🪑", price: 160, note: "앉아서 책 읽기" },
    { id: "table", name: "티 테이블", icon: "☕", price: 170, note: "마당 티타임" },
    { id: "campfire", name: "캠프파이어", icon: "🔥", price: 180, note: "캐나다 캠핑의 밤" },
    { id: "flowerbed", name: "꽃밭", icon: "🌷", price: 190, note: "사계절 꽃" },
    { id: "swing", name: "그네", icon: "🛝", price: 200, note: "흔들흔들" },
    { id: "bookcase", name: "야외 책장", icon: "📚", price: 220, note: "마당 작은 도서관" },
    { id: "lantern", name: "등불", icon: "✨", price: 110, note: "은은한 불빛" },
    { id: "hammock", name: "해먹", icon: "🌴", price: 260, note: "누워서 읽기" },
    { id: "fountain", name: "분수", icon: "⛲", price: 350, note: "마당의 자랑" }
  ];
  var PETS = [
    { id: "rabbit", name: "토끼", icon: "🐇", price: 200, note: "깡총깡총" },
    { id: "cat", name: "고양이", icon: "🐈", price: 240, note: "햇살 좋은 자리" },
    { id: "jindo", name: "진돗개", icon: "🐕", price: 280, note: "충직한 친구" },
    { id: "beaver", name: "비버", icon: "🦫", price: 300, note: "캐나다의 상징" },
    { id: "owl", name: "부엉이", icon: "🦉", price: 320, note: "밤의 책벌레" },
    { id: "moose", name: "무스", icon: "🫎", price: 400, note: "숲의 대장" }
  ];
  var HOUSE = [
    { lv: 1, name: "작은 오두막", cost: 0 },
    { lv: 2, name: "굴뚝 있는 집", cost: 300 },
    { lv: 3, name: "꽃집", cost: 450 },
    { lv: 4, name: "현관 있는 집", cost: 650 },
    { lv: 5, name: "2층 집", cost: 900 },
    { lv: 6, name: "발코니 하우스", cost: 1200 },
    { lv: 7, name: "정원 하우스", cost: 1600 },
    { lv: 8, name: "탑이 있는 집", cost: 2100 },
    { lv: 9, name: "단풍 저택", cost: 2800 },
    { lv: 10, name: "숲마을 성", cost: 3600 }
  ];
  var STAGE_NAMES = [
    "빈 터", "텐트 서재", "묘목 마당", "단풍 정자", "작은 오두막 도서관",
    "우정 도서관", "2층 도서관", "시계탑 도서관", "숲속 대도서관", "별빛 도서관"
  ];
  var PLOT_COUNT = 4;
  var MAX_PLACED = 8;
  var COLORS = ["#2D6A4F", "#D62828", "#1D4ED8", "#B5651D", "#7B4FA0", "#0F766E", "#C2410C", "#3F6212", "#9333EA", "#B45309"];
  var HATS = [
    { id: "none", name: "꾸밈 없음", icon: "🙂", note: "기본 머리 그대로" },
    { id: "ca", name: "캐나다 메이플 비니", icon: "🇨🇦", note: "빨간 비니에 단풍잎 배지" },
    { id: "kr", name: "한국 태극 갓", icon: "🇰🇷", note: "갓에 태극 문양" }
  ];
  var SEATS = [
    { id: "s1", name: "창가석 A", icon: "🪟", note: "햇살 드는 창가" },
    { id: "s2", name: "창가석 B", icon: "🪟", note: "단풍 나무가 보여요" },
    { id: "s3", name: "단풍 테이블 A", icon: "🍁", note: "마주 앉는 책상" },
    { id: "s4", name: "단풍 테이블 B", icon: "🍁", note: "마주 앉는 책상" },
    { id: "s5", name: "메이플 소파", icon: "🛋️", note: "폭신한 소파" },
    { id: "s6", name: "태극 책상", icon: "🇰🇷", note: "태극 문양 책상" },
    { id: "s7", name: "책장 옆 자리", icon: "📚", note: "책 향기가 솔솔" },
    { id: "s8", name: "스탠드 자리", icon: "💡", note: "은은한 조명 아래" }
  ];
  var STUDY_TIERS = [
    { min: 60, base: 250 },
    { min: 30, base: 150 },
    { min: 20, base: 100 },
    { min: 10, base: 50 }
  ];
  var STUDY_DAY_CAP = 300;
  var SEAT_STALE = 5 * 60 * 1000;
  var ITEM_SPOTS = [
    [112, 336], [192, 342], [272, 344], [352, 346], [432, 342], [512, 338], [592, 334],
    [120, 268], [200, 262], [440, 262], [520, 266], [600, 268], [348, 302], [428, 302]
  ];

  function seedById(id) { for (var i = 0; i < SEEDS.length; i++) if (SEEDS[i].id === id) return SEEDS[i]; return null; }
  function itemById(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function petById(id) { for (var i = 0; i < PETS.length; i++) if (PETS[i].id === id) return PETS[i]; return null; }
  function seatById(id) { for (var i = 0; i < SEATS.length; i++) if (SEATS[i].id === id) return SEATS[i]; return null; }
  function hatValid(id) { for (var i = 0; i < HATS.length; i++) if (HATS[i].id === id) return id; return "none"; }
  function colorValid(c) { return /^#[0-9A-Fa-f]{6}$/.test(String(c || "")) ? String(c) : ""; }
  function normAvatar(a, fallback) {
    a = isObj(a) ? a : {};
    return { hat: hatValid(a.hat), color: colorValid(a.color) || colorValid(fallback) || "#2D6A4F" };
  }

  /* ---------- 기본값 ---------- */
  function defaultState() {
    return {
      v: 1, rev: 0, updatedAt: 0,
      config: { code: "OSS2026", goal: 100, updatedAt: 0 },
      members: {}, notices: {}, logs: {}, reactions: {}, comments: {},
      gardens: {}, guestbook: {}, ledger: {}, boostEvents: {}, doubleEvents: {},
      studyCafe: { seats: {}, chat: {} }
    };
  }
  function seedState() {
    var st = defaultState();
    var now = Date.now();
    st.members["m_admin"] = {
      id: "m_admin", name: "지윤", role: "admin", pin: "5905", color: "#2D6A4F",
      kids: [], parents: [], createdAt: now, updatedAt: now
    };
    st.notices["n_welcome"] = {
      id: "n_welcome", title: "OSS 숲마을에 오신 것을 환영해요!",
      body: "우리 마을이 문을 열었어요. 초대코드 OSS2026 으로 들어와 이름과 4자리 PIN을 정하면 바로 시작할 수 있어요.\n영어책도 한국책도 한 권 한 권이 마을을 키웁니다. 같이 읽고, 같이 응원해요!",
      authorId: "m_admin", authorName: "지윤", ts: now, pinned: true
    };
    st.gardens["m_admin"] = newGarden();
    st.updatedAt = now;
    return st;
  }
  function newGarden() {
    return { house: 1, own: {}, placedItems: [], pets: {}, pet: "", plots: {}, updatedAt: Date.now() };
  }
  function normGarden(g) {
    if (!isObj(g)) return newGarden();
    if (!Array.isArray(g.placedItems)) {
      var out = [];
      var pl = isObj(g.placed) ? g.placed : {};
      var slots = [[78, 318], [148, 326], [372, 322], [452, 330], [528, 320], [604, 330], [140, 258], [604, 258]];
      Object.keys(pl).slice(0, MAX_PLACED).forEach(function (id, i) {
        if (!itemById(id)) return;
        var sp = slots[i] || slots[0];
        out.push({ id: id, x: sp[0], y: sp[1] });
      });
      g.placedItems = out;
    } else {
      var clean = [];
      g.placedItems.forEach(function (it) {
        if (!isObj(it) || !itemById(it.id)) return;
        if (typeof it.x !== "number" || typeof it.y !== "number" || !isFinite(it.x) || !isFinite(it.y)) return;
        if (clean.length < MAX_PLACED) clean.push({ id: it.id, x: clamp(Math.round(it.x), 24, 636), y: clamp(Math.round(it.y), 218, 348) });
      });
      g.placedItems = clean;
    }
    if (!isObj(g.own)) g.own = {};
    if (!isObj(g.pets)) g.pets = {};
    if (!isObj(g.plots)) g.plots = {};
    if (!g.pet) g.pet = "";
    if (!num(g.house)) g.house = 1;
    return g;
  }
  function mergeStudyCafe(a, b) {
    a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
    var out = { seats: {}, chat: mergeMaps(a.chat, b.chat) };
    var sa = isObj(a.seats) ? a.seats : {}, sb = isObj(b.seats) ? b.seats : {};
    Object.keys(sa).concat(Object.keys(sb)).forEach(function (sid) {
      if (!seatById(sid)) return;
      var x = sa[sid], y = sb[sid];
      if (!isObj(x)) { if (isObj(y)) out.seats[sid] = y; return; }
      if (!isObj(y)) { out.seats[sid] = x; return; }
      out.seats[sid] = (num(y.updatedAt) > num(x.updatedAt)) ? y : x;
    });
    return out;
  }

  /* ---------- 유틸 ---------- */
  function nid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function isObj(o) { return o && typeof o === "object" && !Array.isArray(o); }
  function stable(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return v.length ? "[" + v.map(stable).join(",") + "]" : "[]";
    var keys = Object.keys(v).filter(function (k) {
      var x = v[k];
      if (x === null || x === undefined) return false;
      if (typeof x === "object" && stable(x) === (Array.isArray(x) ? "[]" : "{}")) return false;
      return true;
    }).sort();
    return "{" + keys.map(function (k) { return JSON.stringify(k) + ":" + stable(v[k]); }).join(",") + "}";
  }
  function num(n) { return typeof n === "number" && isFinite(n) ? n : 0; }
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function monthKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  }
  function monthRange(ts) {
    var d = new Date(ts);
    var s = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0).getTime();
    var e = new Date(d.getFullYear(), d.getMonth() + 1, 1, 0, 0, 0, 0).getTime();
    return [s, e];
  }

  /* ---------- 동기화 ---------- */
  var Store = {
    state: defaultState(),
    ready: false,
    clientId: "",
    lastSync: 0,
    onOut: null,
    _pushTimer: null,
    _applyTimer: null,
    _es: null,
    _pending: null,
    _typingAt: 0,
    _failures: 0,
    _lastNotice: 0
  };

  Store.clientId = (function () {
    try {
      var c = localStorage.getItem(K_CLIENT);
      if (!c) { c = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); localStorage.setItem(K_CLIENT, c); }
      return c;
    } catch (e) { return "c" + Math.random().toString(36).slice(2, 9); }
  })();

  function saveCache() {
    try { localStorage.setItem(K_CACHE, JSON.stringify(Store.state)); } catch (e) { }
  }
  function emit() { if (typeof Store.onOut === "function") Store.onOut(); }
  function emitSync() { if (typeof Store.onSync === "function") Store.onSync(); }

  function mergeMaps(a, b) {
    a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
    var out = {};
    Object.keys(a).forEach(function (k) { out[k] = a[k]; });
    Object.keys(b).forEach(function (k) {
      var l = out[k], r = b[k];
      if (!isObj(l) || !isObj(r)) { if (!(k in out)) out[k] = r; return; }
      var lu = num(l.updatedAt), ru = num(r.updatedAt);
      out[k] = (ru > lu) ? r : l;
      if (l.deleted || r.deleted) {
        // 삭제 표시가 있는 쪽을 존중
        out[k] = (ru >= lu) ? r : l;
      }
    });
    return out;
  }

  function mergeState(local, remote) {
    if (!isObj(remote)) return local;
    if (!isObj(local) || !Object.keys(local.members || {}).length) return remote;
    var out = defaultState();
    out.rev = Math.max(num(local.rev), num(remote.rev));
    out.updatedAt = Math.max(num(local.updatedAt), num(remote.updatedAt));
    out.config = (num(remote.config && remote.config.updatedAt) > num(local.config && local.config.updatedAt))
      ? remote.config : local.config;
    ["members", "notices", "logs", "guestbook", "ledger", "comments", "boostEvents", "doubleEvents"]
      .forEach(function (k) { out[k] = mergeMaps(local[k], remote[k]); });

    // reactions: logId → memberId → {type,ts}
    out.reactions = {};
    var rl = isObj(local.reactions) ? local.reactions : {};
    var rr = isObj(remote.reactions) ? remote.reactions : {};
    Object.keys(rl).concat(Object.keys(rr)).forEach(function (lid) {
      var a = rl[lid] || {}, b = rr[lid] || {}, m = {};
      Object.keys(a).concat(Object.keys(b)).forEach(function (mid) {
        var x = a[mid], y = b[mid];
        if (!x) { m[mid] = y; return; }
        if (!y) { m[mid] = x; return; }
        m[mid] = (num(y.ts) > num(x.ts)) ? y : x;
      });
      if (Object.keys(m).length) out.reactions[lid] = m;
    });

    // gardens: 회원별 최신 우선, 밭은 칸별 최신 우선
    out.gardens = {};
    var gl = isObj(local.gardens) ? local.gardens : {};
    var gr = isObj(remote.gardens) ? remote.gardens : {};
    Object.keys(gl).concat(Object.keys(gr)).forEach(function (mid) {
      var a = gl[mid], b = gr[mid];
      if (!a) { out.gardens[mid] = b; return; }
      if (!b) { out.gardens[mid] = a; return; }
      var win = (num(b.updatedAt) > num(a.updatedAt)) ? b : a;
      var lose = (win === b) ? a : b;
      var g = JSON.parse(JSON.stringify(win));
      g.plots = g.plots || {};
      var lp = lose.plots || {};
      Object.keys(lp).forEach(function (pk) {
        var x = g.plots[pk], y = lp[pk];
        if (!x) { g.plots[pk] = y; return; }
        if (num(y && y.updatedAt) > num(x && x.updatedAt)) g.plots[pk] = y;
      });
      g.own = Object.assign({}, lose.own || {}, win.own || {});
      g.pets = Object.assign({}, lose.pets || {}, win.pets || {});
      out.gardens[mid] = normGarden(g);
    });

    out.studyCafe = mergeStudyCafe(local.studyCafe, remote.studyCafe);
    return out;
  }

  function fetchRemote() {
    return fetch(DB_JSON, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function pushNow() {
    if (!Store.ready) return;
    clearTimeout(Store._pushTimer); Store._pushTimer = null;
    var st = Store.state;
    st.rev = num(st.rev) + 1;
    st.updatedAt = Date.now();
    saveCache();
    fetch(DB_JSON + "?print=silent", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(st),
      cache: "no-store"
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      Store._failures = 0; Store.lastSync = Date.now(); emitSync();
    }).catch(function () {
      Store._failures++;
      clearTimeout(Store._pushTimer);
      Store._pushTimer = setTimeout(pushNow, Math.min(15000, 1200 * Store._failures));
      emitSync();
    });
  }
  function queuePush() {
    if (!Store.ready) return;
    clearTimeout(Store._pushTimer);
    Store._pushTimer = setTimeout(pushNow, 350);
    emitSync();
  }

  function isTyping() {
    var el = document.activeElement;
    if (!el) return false;
    var t = (el.tagName || "").toLowerCase();
    return (t === "input" || t === "textarea") && !el.readOnly;
  }

  function applyRemote(remote) {
    Store.state = mergeState(Store.state, remote);
    saveCache();
    emit();
    Store.lastSync = Date.now();
  }

  function diffOf(a, b, path, out) {
    out = out || [];
    if (out.length > 8) return out;
    var ta = a === null ? "null" : typeof a, tb = b === null ? "null" : typeof b;
    if (ta !== tb || (ta !== "object" && a !== b)) { out.push((path || ".") + " remote=" + JSON.stringify(a) + " local=" + JSON.stringify(b)); return out; }
    if (ta !== "object") return out;
    var keys = Object.keys(a || {}).concat(Object.keys(b || {})).filter(function (k, i, arr) { return arr.indexOf(k) === i; });
    keys.forEach(function (k) {
      if (out.length > 8) return;
      diffOf((a || {})[k], (b || {})[k], path + "." + k, out);
    });
    return out;
  }

  function handleIncoming(remote) {
    if (!isObj(remote)) return;
    if (num(remote.rev) < num(Store.state.rev)) return;
    if (stable(remote) === stable(Store.state)) return;
    Store._diff = diffOf(remote, Store.state, "");
    if (isTyping() && Date.now() - Store._typingAt < 1500) { Store._pending = remote; return; }
    applyRemote(remote);
    var now = Date.now();
    if (now - Store._lastNotice > 25000) {
      Store._lastNotice = now;
      if (Store.toast) Store.toast("다른 기기의 새 소식을 받았어요", "good");
    }
  }

  function resync() {
    if (!Store.ready) return;
    fetchRemote().then(function (remote) {
      if (!isObj(remote)) return;
      Store.lastSync = Date.now();
      handleIncoming(remote);
    }).catch(function () { });
  }

  function connectSSE() {
    if (Store._es || typeof EventSource === "undefined") return;
    try { Store._es = new EventSource(DB_JSON); } catch (e) { return; }
    Store._es.addEventListener("put", function (ev) {
      var msg = null;
      try { msg = JSON.parse(ev.data); } catch (e) { msg = null; }
      if (!msg || msg.path !== "/") return;
      Store.lastSync = Date.now();
      if (msg.data === null) return;
      handleIncoming(msg.data);
    });
    Store._es.addEventListener("patch", function () { resync(); });
    Store._es.onerror = function () { };
  }

  Store.init = function () {
    var cached = null;
    try { var raw = localStorage.getItem(K_CACHE); if (raw) cached = JSON.parse(raw); } catch (e) { }
    return fetchRemote().then(function (remote) {
      if (isObj(remote) && Object.keys(remote.members || {}).length) {
        if (isObj(cached) && num(cached.rev) > num(remote.rev)) {
          Store.state = mergeState(cached, remote);
          Store.ready = true;
          saveCache();
          emit();
          pushNow();
        } else {
          Store.state = normalize(remote);
          Store.ready = true;
          saveCache();
          emit();
        }
      } else if (isObj(cached) && Object.keys(cached.members || {}).length) {
        Store.state = normalize(cached);
        Store.ready = true;
        pushNow();
      } else {
        Store.state = seedState();
        Store.ready = true;
        saveCache();
        pushNow();
      }
      Store.lastSync = Date.now();
      Store._lastNotice = Date.now();
      connectSSE();
      setInterval(resync, 20000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) resync(); });
      return Store.state;
    }).catch(function (err) {
      // 오프라인 — 캐시로 시작
      if (isObj(cached) && Object.keys(cached.members || {}).length) {
        Store.state = normalize(cached);
        Store.ready = true;
        emit();
      }
      throw err;
    });
  };

  function normalize(st) {
    var d = defaultState();
    var out = Object.assign(d, st || {});
    ["members", "notices", "logs", "reactions", "comments", "gardens", "guestbook", "ledger", "boostEvents", "doubleEvents"]
      .forEach(function (k) { if (!isObj(out[k])) out[k] = {}; });
    if (!isObj(out.config)) out.config = { code: "OSS2026", goal: 100, updatedAt: 0 };
    out.config.code = String(out.config.code || "OSS2026");
    out.config.goal = num(out.config.goal) || 100;
    Object.keys(out.members).forEach(function (id) {
      var m = out.members[id];
      if (!m.id) m.id = id;
      if (!m.role) m.role = "kid";
      if (!Array.isArray(m.kids)) m.kids = [];
      if (!Array.isArray(m.parents)) m.parents = [];
      if (m.avatar !== undefined && m.avatar !== null) m.avatar = normAvatar(m.avatar, m.color);
    });
    Object.keys(out.gardens).forEach(function (id) { out.gardens[id] = normGarden(out.gardens[id]); });
    var sc = isObj(out.studyCafe) ? out.studyCafe : {};
    out.studyCafe = {
      seats: isObj(sc.seats) ? sc.seats : {},
      chat: isObj(sc.chat) ? sc.chat : {}
    };
    return out;
  }

  Store.mutate = function (fn) {
    var r = fn(Store.state);
    saveCache();
    queuePush();
    emit();
    return r;
  };

  /* ---------- 세션 ---------- */
  Store.session = {
    get: function () {
      try { var s = JSON.parse(localStorage.getItem(K_SESSION) || "null"); return s && s.memberId ? s : null; }
      catch (e) { return null; }
    },
    set: function (memberId) {
      try { localStorage.setItem(K_SESSION, JSON.stringify({ memberId: memberId, at: Date.now() })); } catch (e) { }
    },
    clear: function () { try { localStorage.removeItem(K_SESSION); } catch (e) { } }
  };

  /* ---------- 조회 ---------- */
  Store.me = function () {
    var s = Store.session.get();
    if (!s) return null;
    var m = Store.state.members[s.memberId];
    if (!m || m.deleted) return null;
    return m;
  };
  Store.liveMembers = function () {
    var out = [];
    var ms = Store.state.members;
    Object.keys(ms).forEach(function (k) { var m = ms[k]; if (m && !m.deleted) out.push(m); });
    out.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    return out;
  };
  Store.memberById = function (id) {
    var m = Store.state.members[id];
    return (m && !m.deleted) ? m : null;
  };
  Store.liveLogs = function () {
    var out = [];
    var ls = Store.state.logs;
    Object.keys(ls).forEach(function (k) { var l = ls[k]; if (l && !l.deleted) out.push(l); });
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  };
  Store.myLogs = function (id) {
    return Store.liveLogs().filter(function (l) { return l.memberId === id; });
  };

  Store.points = function (memberId) {
    var p = 0;
    var ls = Store.state.logs;
    Object.keys(ls).forEach(function (k) {
      var l = ls[k];
      if (l && !l.deleted && l.memberId === memberId) p += num(l.points);
    });
    var lg = Store.state.ledger;
    Object.keys(lg).forEach(function (k) {
      var e = lg[k];
      if (e && !e.deleted && e.memberId === memberId) p += num(e.amount);
    });
    return Math.max(0, Math.round(p));
  };

  Store.activeDouble = function (now) {
    now = now || Date.now();
    var ev = Store.state.doubleEvents, hit = null;
    Object.keys(ev).forEach(function (k) {
      var e = ev[k];
      if (e && num(e.from) <= now && now < num(e.to)) { if (!hit || num(e.to) > num(hit.to)) hit = e; }
    });
    return hit;
  };

  Store.boostCount = function (plantedAt) {
    var ev = Store.state.boostEvents, n = 0;
    Object.keys(ev).forEach(function (k) { if (num(ev[k] && ev[k].ts) >= num(plantedAt)) n++; });
    return n;
  };

  Store.monthStats = function (now) {
    now = now || Date.now();
    var r = monthRange(now);
    var logs = Store.liveLogs().filter(function (l) { return l.ts >= r[0] && l.ts < r[1]; });
    var en = logs.filter(function (l) { return l.lang === "en"; }).length;
    var byMember = {};
    logs.forEach(function (l) { byMember[l.memberId] = (byMember[l.memberId] || 0) + 1; });
    return { count: logs.length, en: en, ko: logs.length - en, byMember: byMember, from: r[0], to: r[1] };
  };

  Store.villageStage = function (now) {
    var goal = Math.max(1, Store.state.config.goal || 100);
    var c = Store.monthStats(now).count;
    return clamp(1 + Math.floor(Math.min(c / goal, 1) * 9), 1, 10);
  };
  Store.totalBooks = function () { return Store.liveLogs().length; };

  Store.gardenOf = function (memberId) {
    var g = Store.state.gardens[memberId];
    if (!g) return newGarden();
    if (!Array.isArray(g.placedItems)) normGarden(g);
    return g;
  };
  Store.ensureGarden = function (memberId) {
    if (!Store.state.gardens[memberId]) {
      Store.state.gardens[memberId] = newGarden();
    }
    return Store.state.gardens[memberId];
  };
  Store.gardenItems = function (g) {
    if (!g) return [];
    if (!Array.isArray(g.placedItems)) normGarden(g);
    return g.placedItems.map(function (it) { return { id: it.id, x: num(it.x), y: num(it.y) }; });
  };
  Store.avatarOf = function (m) {
    if (!m) return { hat: "none", color: "#2D6A4F" };
    return normAvatar(m.avatar, m.color);
  };
  function freeSpot(list) {
    var spots = ITEM_SPOTS;
    for (var i = 0; i < spots.length; i++) {
      var sx = spots[i][0], sy = spots[i][1], ok = true;
      for (var j = 0; j < list.length; j++) {
        var dx = list[j].x - sx, dy = list[j].y - sy;
        if (dx * dx + dy * dy < 44 * 44) { ok = false; break; }
      }
      if (ok) return { x: sx, y: sy };
    }
    return { x: 120 + Math.round(Math.random() * 470), y: 252 + Math.round(Math.random() * 84) };
  }
  Store.placeOwnedItem = function (itemId, x, y) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var it = itemById(itemId); if (!it) return { ok: false, msg: "소품을 찾을 수 없어요" };
    var g = Store.gardenOf(me.id);
    if (!g.own || !g.own[itemId]) return { ok: false, msg: "아직 가지고 있지 않아요" };
    x = Math.round(clamp(num(x), 26, 634)); y = Math.round(clamp(num(y), 220, 348));
    var list = Store.gardenItems(g);
    var found = false;
    list.forEach(function (p) { if (p.id === itemId) { p.x = x; p.y = y; found = true; } });
    if (!found) {
      if (list.length >= MAX_PLACED) return { ok: false, msg: "마당에는 " + MAX_PLACED + "개까지 놓을 수 있어요" };
      list.push({ id: itemId, x: x, y: y });
    }
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.placedItems = list; gg.placed = {}; gg.updatedAt = now;
    });
    return { ok: true, x: x, y: y };
  };
  Store.removeOwnedItem = function (itemId) {
    var me = Store.me(); if (!me) return { ok: false };
    var g = Store.gardenOf(me.id);
    var list = Store.gardenItems(g).filter(function (p) { return p.id !== itemId; });
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.placedItems = list; gg.placed = {}; gg.updatedAt = now;
    });
    return { ok: true };
  };
  Store.autoPlace = function (itemId) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var g = Store.gardenOf(me.id);
    if (!g.own || !g.own[itemId]) return { ok: false, msg: "아직 가지고 있지 않아요" };
    var list = Store.gardenItems(g);
    var has = false; list.forEach(function (p) { if (p.id === itemId) has = true; });
    if (has) return { ok: true, already: true };
    if (list.length >= MAX_PLACED) return { ok: false, msg: "마당에는 " + MAX_PLACED + "개까지 놓을 수 있어요" };
    var sp = freeSpot(list);
    return Store.placeOwnedItem(itemId, sp.x, sp.y);
  };
  Store.setAvatar = function (patch) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    patch = patch || {};
    var cur = Store.avatarOf(me);
    var av = normAvatar({ hat: patch.hat !== undefined ? patch.hat : cur.hat, color: patch.color !== undefined ? patch.color : cur.color }, me.color);
    Store.mutate(function (st) {
      var m = st.members[me.id];
      if (!m) return;
      m.avatar = av; m.color = av.color; m.updatedAt = Date.now();
    });
    return { ok: true, avatar: av };
  };

  Store.plotView = function (garden, idx, now) {
    now = now || Date.now();
    var p = garden.plots && garden.plots["p" + idx];
    if (!p || !p.seed) return { empty: true, idx: idx };
    var sd = seedById(p.seed);
    if (!sd) return { empty: true, idx: idx };
    var boostH = num(p.boost) + 6 * Store.boostCount(p.plantedAt);
    var total = sd.hours * 3600 * 1000;
    var elapsed = (now - num(p.plantedAt)) + boostH * 3600 * 1000;
    var ratio = clamp(elapsed / total, 0, 1.4);
    var stage = ratio >= 1 ? 4 : ratio >= 0.72 ? 3 : ratio >= 0.45 ? 2 : ratio >= 0.18 ? 1 : 0;
    return {
      empty: false, idx: idx, seed: sd, stage: stage, ratio: ratio,
      ready: ratio >= 1, remainMs: Math.max(0, total - elapsed), boostH: boostH,
      plantedAt: p.plantedAt
    };
  };

  Store.stats = function (memberId) {
    var logs = Store.myLogs(memberId);
    var en = 0, ko = 0;
    logs.forEach(function (l) { if (l.lang === "en") en++; else ko++; });
    var cheer = 0;
    var rk = Store.state.reactions;
    Object.keys(rk).forEach(function (lid) {
      var m = rk[lid] || {};
      Object.keys(m).forEach(function (mid) { if (mid === memberId) cheer++; });
    });
    var ck = Store.state.comments;
    Object.keys(ck).forEach(function (lid) {
      var m = ck[lid] || {};
      Object.keys(m).forEach(function (cid) { if (m[cid] && m[cid].memberId === memberId && !m[cid].deleted) cheer++; });
    });
    return { books: logs.length, en: en, ko: ko, cheer: cheer, points: Store.points(memberId), time: Store.studyMinutes(memberId) };
  };

  /* ---------- 동작 ---------- */
  Store.addLog = function (o) {
    var me = Store.me();
    if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var title = String(o.title || "").trim();
    if (!title) return { ok: false, msg: "책 제목을 적어 주세요" };
    var lang = o.lang === "en" ? "en" : "ko";
    var base = lang === "en" ? 200 : 150;
    var dbl = Store.activeDouble();
    var pts = dbl ? base * 2 : base;
    var now = Date.now();
    Store.mutate(function (st) {
      var id = nid("l");
      st.logs[id] = {
        id: id, memberId: me.id, name: me.name, lang: lang, title: title,
        pages: String(o.pages || "").trim(), finished: !!o.finished,
        thought: String(o.thought || "").trim().slice(0, 400),
        mission: String(o.mission || "").trim().slice(0, 200),
        missionAnswer: String(o.missionAnswer || "").trim().slice(0, 200),
        points: pts, ts: now, updatedAt: now
      };
      // 독서 1권 = 작물 2시간 성장 부스트
      var g = st.gardens[me.id] || (st.gardens[me.id] = newGarden());
      Object.keys(g.plots || {}).forEach(function (k) {
        var p = g.plots[k];
        if (p && p.seed) { p.boost = num(p.boost) + 2; p.updatedAt = now; }
      });
      g.updatedAt = now;
    });
    return { ok: true, points: pts, doubled: !!dbl };
  };

  Store.deleteLog = function (logId) {
    var me = Store.me(); if (!me) return;
    Store.mutate(function (st) {
      var l = st.logs[logId];
      if (!l) return;
      if (me.role !== "admin" && me.role !== "sub" && l.memberId !== me.id) return;
      l.deleted = true; l.updatedAt = Date.now();
    });
  };

  Store.react = function (logId, type) {
    var me = Store.me(); if (!me) return;
    Store.mutate(function (st) {
      st.reactions[logId] = st.reactions[logId] || {};
      var cur = st.reactions[logId][me.id];
      if (cur && cur.type === type) delete st.reactions[logId][me.id];
      else st.reactions[logId][me.id] = { type: type, ts: Date.now() };
    });
  };

  Store.reactionSummary = function (logId) {
    var m = Store.state.reactions[logId] || {};
    var out = { clap: 0, maple: 0, heart: 0, mine: "" };
    var me = Store.me();
    Object.keys(m).forEach(function (mid) {
      var r = m[mid];
      if (!r) return;
      if (out[r.type] === undefined) out[r.type] = 0;
      out[r.type]++;
      if (me && mid === me.id) out.mine = r.type;
    });
    return out;
  };

  Store.addComment = function (logId, text) {
    var me = Store.me(); if (!me) return { ok: false };
    text = String(text || "").trim().slice(0, 100);
    if (!text) return { ok: false, msg: "한마디를 적어 주세요" };
    Store.mutate(function (st) {
      st.comments[logId] = st.comments[logId] || {};
      var id = nid("c");
      st.comments[logId][id] = { id: id, memberId: me.id, name: me.name, text: text, ts: Date.now() };
    });
    return { ok: true };
  };
  Store.commentsOf = function (logId) {
    var m = Store.state.comments[logId] || {};
    var out = [];
    Object.keys(m).forEach(function (k) { if (m[k] && !m[k].deleted) out.push(m[k]); });
    out.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    return out;
  };

  Store.plant = function (plotIdx, seedId) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var sd = seedById(seedId); if (!sd) return { ok: false, msg: "씨앗을 찾을 수 없어요" };
    if (Store.points(me.id) < sd.price) return { ok: false, msg: "포인트가 모자라요 (책을 더 읽어요!)" };
    var g = Store.gardenOf(me.id);
    var cur = g.plots && g.plots["p" + plotIdx];
    if (cur && cur.seed) return { ok: false, msg: "이미 자라고 있어요" };
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.plots = gg.plots || {};
      gg.plots["p" + plotIdx] = { seed: seedId, plantedAt: now, boost: 0, updatedAt: now };
      gg.updatedAt = now;
      var tid = nid("t");
      st.ledger[tid] = {
        id: tid, memberId: me.id, amount: -sd.price, kind: "seed",
        label: sd.name + " 씨앗", ts: now
      };
    });
    return { ok: true };
  };

  Store.harvest = function (plotIdx) {
    var me = Store.me(); if (!me) return { ok: false };
    var g = Store.gardenOf(me.id);
    var v = Store.plotView(g, plotIdx);
    if (v.empty || !v.ready) return { ok: false, msg: "아직 다 자라지 않았어요" };
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.plots["p" + plotIdx] = { seed: "", plantedAt: 0, boost: 0, updatedAt: now };
      gg.updatedAt = now;
      var id = nid("t");
      st.ledger[id] = {
        id: id, memberId: me.id, amount: v.seed.reward, kind: "harvest",
        label: v.seed.name + " 수확", ts: now
      };
    });
    return { ok: true, points: v.seed.reward, name: v.seed.name };
  };

  Store.harvestAll = function () {
    var me = Store.me(); if (!me) return { ok: false, n: 0, points: 0 };
    var g = Store.gardenOf(me.id);
    var ready = [];
    for (var i = 0; i < PLOT_COUNT; i++) {
      var v = Store.plotView(g, i);
      if (!v.empty && v.ready) ready.push({ i: i, v: v });
    }
    if (!ready.length) return { ok: false, n: 0, points: 0, msg: "수확할 작물이 없어요" };
    var now = Date.now(), sum = 0;
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      ready.forEach(function (r) {
        gg.plots["p" + r.i] = { seed: "", plantedAt: 0, boost: 0, updatedAt: now };
        var id = nid("t");
        st.ledger[id] = { id: id, memberId: me.id, amount: r.v.seed.reward, kind: "harvest", label: r.v.seed.name + " 수확", ts: now };
        sum += r.v.seed.reward;
      });
      gg.updatedAt = now;
    });
    return { ok: true, n: ready.length, points: sum };
  };

  Store.upgradeHouse = function () {
    var me = Store.me(); if (!me) return { ok: false };
    var g = Store.gardenOf(me.id);
    var lv = num(g.house) || 1;
    if (lv >= 10) return { ok: false, msg: "이미 최고 단계예요" };
    var next = HOUSE[lv]; // lv는 1부터 → HOUSE[lv]는 다음 단계
    if (Store.points(me.id) < next.cost) return { ok: false, msg: "포인트가 모자라요" };
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.house = lv + 1; gg.updatedAt = now;
      var id = nid("t");
      st.ledger[id] = { id: id, memberId: me.id, amount: -next.cost, kind: "house", label: next.name + " 업그레이드", ts: now };
    });
    return { ok: true, level: lv + 1, name: next.name };
  };

  Store.buyItem = function (itemId) {
    var me = Store.me(); if (!me) return { ok: false };
    var it = itemById(itemId); if (!it) return { ok: false };
    var g = Store.gardenOf(me.id);
    if (g.own && g.own[itemId]) return { ok: false, msg: "이미 가지고 있어요" };
    if (Store.points(me.id) < it.price) return { ok: false, msg: "포인트가 모자라요" };
    var now = Date.now();
    var list = Store.gardenItems(g);
    var spot = list.length < MAX_PLACED ? freeSpot(list) : null;
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.own = gg.own || {};
      gg.own[itemId] = true;
      if (spot) {
        var cur = Store.gardenItems(gg);
        cur.push({ id: itemId, x: spot.x, y: spot.y });
        gg.placedItems = cur.slice(0, MAX_PLACED);
      }
      gg.placed = {};
      gg.updatedAt = now;
      var id = nid("t");
      st.ledger[id] = { id: id, memberId: me.id, amount: -it.price, kind: "item", label: it.name + " 구매", ts: now };
    });
    return { ok: true, placed: !!spot, x: spot ? spot.x : null, y: spot ? spot.y : null };
  };

  Store.togglePlace = function (itemId) {
    var me = Store.me(); if (!me) return { ok: false };
    var g = Store.gardenOf(me.id);
    if (!g.own || !g.own[itemId]) return { ok: false };
    var list = Store.gardenItems(g);
    var isPlaced = false; list.forEach(function (p) { if (p.id === itemId) isPlaced = true; });
    if (isPlaced) { Store.removeOwnedItem(itemId); return { ok: true, placed: false }; }
    var r = Store.autoPlace(itemId);
    if (!r.ok) return r;
    return { ok: true, placed: true };
  };

  Store.buyPet = function (petId) {
    var me = Store.me(); if (!me) return { ok: false };
    var pt = petById(petId); if (!pt) return { ok: false };
    var g = Store.gardenOf(me.id);
    if (g.pets && g.pets[petId]) return { ok: false, msg: "이미 우리 친구예요" };
    if (Store.points(me.id) < pt.price) return { ok: false, msg: "포인트가 모자라요" };
    var now = Date.now();
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.pets = gg.pets || {};
      gg.pets[petId] = true;
      if (!gg.pet) gg.pet = petId;
      gg.updatedAt = now;
      var id = nid("t");
      st.ledger[id] = { id: id, memberId: me.id, amount: -pt.price, kind: "pet", label: pt.name + " 입양", ts: now };
    });
    return { ok: true };
  };

  Store.setPet = function (petId) {
    var me = Store.me(); if (!me) return;
    Store.mutate(function (st) {
      var gg = Store.ensureGarden(me.id);
      gg.pet = petId; gg.updatedAt = Date.now();
    });
  };

  Store.addGuest = function (ownerId, text) {
    var me = Store.me(); if (!me) return { ok: false };
    text = String(text || "").trim().slice(0, 120);
    if (!text) return { ok: false, msg: "한마디를 적어 주세요" };
    Store.mutate(function (st) {
      st.guestbook[ownerId] = st.guestbook[ownerId] || {};
      var id = nid("g");
      st.guestbook[ownerId][id] = { id: id, fromId: me.id, fromName: me.name, text: text, ts: Date.now() };
    });
    return { ok: true };
  };
  Store.guestbookOf = function (ownerId) {
    var m = Store.state.guestbook[ownerId] || {};
    var out = [];
    Object.keys(m).forEach(function (k) { if (m[k] && !m[k].deleted) out.push(m[k]); });
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  };

  Store.addNotice = function (title, body) {
    var me = Store.me();
    if (!me || (me.role !== "admin" && me.role !== "sub")) return { ok: false, msg: "권한이 없어요" };
    title = String(title || "").trim().slice(0, 60);
    body = String(body || "").trim().slice(0, 800);
    if (!title) return { ok: false, msg: "제목을 적어 주세요" };
    Store.mutate(function (st) {
      var id = nid("n");
      st.notices[id] = { id: id, title: title, body: body, authorId: me.id, authorName: me.name, ts: Date.now() };
    });
    return { ok: true };
  };
  Store.notices = function () {
    var m = Store.state.notices, out = [];
    Object.keys(m).forEach(function (k) { if (m[k] && !m[k].deleted) out.push(m[k]); });
    out.sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return (b.ts || 0) - (a.ts || 0);
    });
    return out;
  };
  Store.deleteNotice = function (id) {
    var me = Store.me();
    if (!me || (me.role !== "admin" && me.role !== "sub")) return;
    Store.mutate(function (st) {
      if (st.notices[id]) { st.notices[id].deleted = true; st.notices[id].updatedAt = Date.now(); }
    });
  };

  Store.setConfig = function (patch) {
    var me = Store.me();
    if (!me || me.role !== "admin") return { ok: false, msg: "총 관리자만 바꿀 수 있어요" };
    if (patch.code !== undefined) {
      var c = String(patch.code).trim().toUpperCase();
      if (c.length < 3) return { ok: false, msg: "모임 코드는 3자 이상으로 정해 주세요" };
    }
    if (patch.goal !== undefined) {
      var g = parseInt(patch.goal, 10);
      if (!(g >= 1 && g <= 1000)) return { ok: false, msg: "목표는 1~1000권 사이로 정해 주세요" };
    }
    Store.mutate(function (st) {
      if (patch.code !== undefined) st.config.code = String(patch.code).trim().toUpperCase();
      if (patch.goal !== undefined) st.config.goal = parseInt(patch.goal, 10);
      st.config.updatedAt = Date.now();
    });
    return { ok: true };
  };

  Store.triggerDouble = function (hours) {
    var me = Store.me();
    if (!me || (me.role !== "admin" && me.role !== "sub")) return { ok: false, msg: "권한이 없어요" };
    var now = Date.now();
    Store.mutate(function (st) {
      var id = nid("d");
      st.doubleEvents[id] = { id: id, from: now, to: now + (hours || 24) * 3600 * 1000, by: me.name };
    });
    return { ok: true, until: now + (hours || 24) * 3600 * 1000 };
  };
  Store.triggerBoost = function () {
    var me = Store.me();
    if (!me || (me.role !== "admin" && me.role !== "sub")) return { ok: false, msg: "권한이 없어요" };
    Store.mutate(function (st) {
      var id = nid("b");
      st.boostEvents[id] = { id: id, ts: Date.now(), by: me.name };
    });
    return { ok: true };
  };

  Store.setRole = function (memberId, role) {
    var me = Store.me();
    if (!me || me.role !== "admin") return { ok: false, msg: "총 관리자만 지정할 수 있어요" };
    if (memberId === me.id) return { ok: false, msg: "본인 역할은 바꿀 수 없어요" };
    Store.mutate(function (st) {
      var m = st.members[memberId];
      if (!m) return;
      if (role === "sub") {
        // 부관리자는 한 명
        Object.keys(st.members).forEach(function (k) {
          var x = st.members[k];
          if (x && x.role === "sub" && k !== memberId) { x.role = "parent"; x.updatedAt = Date.now(); }
        });
      }
      m.role = role; m.updatedAt = Date.now();
    });
    return { ok: true };
  };

  Store.kick = function (memberId) {
    var me = Store.me();
    if (!me || me.role !== "admin") return { ok: false };
    if (memberId === me.id) return { ok: false, msg: "총 관리자는 내보낼 수 없어요" };
    Store.mutate(function (st) {
      var m = st.members[memberId];
      if (!m) return;
      m.deleted = true; m.updatedAt = Date.now();
    });
    return { ok: true };
  };

  Store.resetPin = function (memberId, pin) {
    var me = Store.me();
    if (!me || me.role !== "admin") return { ok: false };
    if (!/^\d{4}$/.test(pin)) return { ok: false, msg: "4자리 숫자로 정해 주세요" };
    Store.mutate(function (st) {
      var m = st.members[memberId];
      if (m) { m.pin = pin; m.updatedAt = Date.now(); }
    });
    return { ok: true };
  };

  Store.changeMyPin = function (oldPin, newPin) {
    var me = Store.me(); if (!me) return { ok: false };
    if (me.pin !== oldPin) return { ok: false, msg: "지금 PIN이 맞지 않아요" };
    if (!/^\d{4}$/.test(newPin)) return { ok: false, msg: "새 PIN은 4자리 숫자예요" };
    Store.mutate(function (st) { st.members[me.id].pin = newPin; st.members[me.id].updatedAt = Date.now(); });
    return { ok: true };
  };

  Store.signup = function (o) {
    var code = String(o.code || "").trim().toUpperCase();
    if (code !== String(Store.state.config.code).toUpperCase()) return { ok: false, msg: "모임 코드가 맞지 않아요" };
    var name = String(o.name || "").trim();
    if (name.length < 1 || name.length > 12) return { ok: false, msg: "이름은 1~12글자로 정해 주세요" };
    if (!/^\d{4}$/.test(String(o.pin || ""))) return { ok: false, msg: "PIN은 4자리 숫자예요" };
    var exists = Store.liveMembers().some(function (m) { return m.name === name; });
    if (exists) return { ok: false, msg: "같은 이름이 이미 있어요. 다른 이름으로 해 주세요" };
    var role = o.role === "parent" ? "parent" : "kid";
    var id = nid("m");
    var color = COLORS[Store.liveMembers().length % COLORS.length];
    var kids = role === "parent" ? (o.kids || []).filter(function (k) { return !!Store.memberById(k); }) : [];
    Store.mutate(function (st) {
      var now = Date.now();
      st.members[id] = {
        id: id, name: name, role: role, pin: String(o.pin), color: color,
        kids: kids, parents: [], createdAt: now, updatedAt: now
      };
      st.gardens[id] = newGarden();
      kids.forEach(function (kidId) {
        var k = st.members[kidId];
        if (k) { k.parents = k.parents || []; if (k.parents.indexOf(id) < 0) k.parents.push(id); k.updatedAt = now; }
      });
    });
    return { ok: true, id: id };
  };

  Store.login = function (o) {
    var code = String(o.code || "").trim().toUpperCase();
    if (code && code !== String(Store.state.config.code).toUpperCase()) return { ok: false, msg: "모임 코드가 맞지 않아요" };
    var name = String(o.name || "").trim();
    if (!name) return { ok: false, msg: "이름을 적어 주세요" };
    var cand = Store.liveMembers().filter(function (m) { return m.name === name; });
    if (!cand.length) return { ok: false, msg: "‘" + name + "’ 이름으로 가입한 기록이 없어요. 새로 가입해 주세요" };
    var m = cand[0];
    if (String(o.pin) !== String(m.pin)) return { ok: false, msg: "PIN이 맞지 않아요" };
    Store.session.set(m.id);
    return { ok: true, id: m.id };
  };

  Store.logout = function () { Store.session.clear(); };

  Store.resetAll = function () {
    var me = Store.me();
    if (!me || me.role !== "admin") return { ok: false, msg: "총 관리자만 초기화할 수 있어요" };
    var fresh = seedState();
    fresh.rev = num(Store.state.rev) + 1;
    Store.state = fresh;
    Store.ready = true;
    saveCache();
    return fetch(DB_JSON + "?print=silent", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fresh), cache: "no-store"
    }).then(function (r) {
      Store.session.clear();
      return { ok: true };
    }).catch(function () { return { ok: true, offline: true }; });
  };

  /* ---------- ☕ OSS 스터디카페 ---------- */
  Store.studyReward = function (minutes) {
    minutes = num(minutes);
    for (var i = 0; i < STUDY_TIERS.length; i++) if (minutes >= STUDY_TIERS[i].min) return STUDY_TIERS[i].base;
    return 0;
  };
  Store.nextStudyTier = function (minutes) {
    minutes = num(minutes);
    var asc = STUDY_TIERS.slice().sort(function (a, b) { return a.min - b.min; });
    for (var i = 0; i < asc.length; i++) if (minutes < asc[i].min) return asc[i];
    return null;
  };
  Store.studyMinutes = function (memberId, fromTs) {
    var total = 0, now = Date.now();
    var lg = Store.state.ledger || {};
    Object.keys(lg).forEach(function (k) {
      var e = lg[k];
      if (e && !e.deleted && e.kind === "study" && e.memberId === memberId) {
        if (fromTs && num(e.ts) < fromTs) return;
        total += num(e.minutes);
      }
    });
    // 지금 읽고 있는 중이면 지난 정수 분만큼 더해서 보여 줌
    var seats = (Store.state.studyCafe && Store.state.studyCafe.seats) || {};
    Object.keys(seats).forEach(function (sid) {
      var s = seats[sid];
      if (isObj(s) && s.memberId === memberId && (now - num(s.updatedAt)) < SEAT_STALE && num(s.startedAt) > 0) {
        if (fromTs && num(s.startedAt) < fromTs) return;
        total += Math.floor(Math.max(0, now - num(s.startedAt)) / 60000);
      }
    });
    return Math.max(0, Math.round(total));
  };
  Store.studyStats = function (memberId) {
    var now = Date.now(), today = dayKey(now), mins = 0, todayBase = 0, todayPoints = 0, sessions = 0, live = 0;
    var lg = Store.state.ledger || {};
    Object.keys(lg).forEach(function (k) {
      var e = lg[k];
      if (!e || e.deleted || e.kind !== "study" || e.memberId !== memberId) return;
      mins += num(e.minutes); sessions += 1;
      if (dayKey(num(e.ts)) === today) {
        todayBase += num(e.base !== undefined ? e.base : e.amount);
        todayPoints += num(e.amount);
      }
    });
    var seats = (Store.state.studyCafe && Store.state.studyCafe.seats) || {};
    Object.keys(seats).forEach(function (sid) {
      var s = seats[sid];
      if (isObj(s) && s.memberId === memberId && (now - num(s.updatedAt)) < SEAT_STALE && num(s.startedAt) > 0) {
        live = Math.floor(Math.max(0, now - num(s.startedAt)) / 60000);
        mins += live;
      }
    });
    return { minutes: mins, recordedMinutes: mins - live, todayBase: todayBase, todayPoints: todayPoints, sessions: sessions, live: live };
  };
  Store.seatState = function (seatId, now) {
    now = now || Date.now();
    var def = seatById(seatId);
    if (!def) return null;
    var sc = Store.state.studyCafe || {};
    var s = (sc.seats || {})[seatId];
    var me = Store.me();
    if (!isObj(s) || !s.memberId) return { def: def, seatId: seatId, empty: true, staleOf: null };
    var mine = !!(me && s.memberId === me.id);
    var fresh = (now - num(s.updatedAt)) < SEAT_STALE;
    var m = Store.memberById(s.memberId);
    if (!mine && (!fresh || !m)) {
      var so = null;
      if (!fresh) so = { memberId: s.memberId, name: (m && m.name) || s.name || "" };
      return { def: def, seatId: seatId, empty: true, staleOf: so };
    }
    return {
      def: def, seatId: seatId, empty: false, mine: mine, memberId: s.memberId,
      name: s.name || (m ? m.name : ""), book: s.book || "", startedAt: num(s.startedAt),
      updatedAt: num(s.updatedAt), elapsedMs: Math.max(0, now - num(s.startedAt))
    };
  };
  Store.mySeat = function () {
    var me = Store.me(); if (!me) return null;
    var seats = (Store.state.studyCafe && Store.state.studyCafe.seats) || {};
    for (var i = 0; i < SEATS.length; i++) {
      var s = seats[SEATS[i].id];
      if (isObj(s) && s.memberId === me.id) return { id: SEATS[i].id, def: SEATS[i], seat: s };
    }
    return null;
  };
  Store.sitAt = function (seatId, book) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var def = seatById(seatId); if (!def) return { ok: false, msg: "좌석을 찾을 수 없어요" };
    var now = Date.now();
    var seats = (Store.state.studyCafe && Store.state.studyCafe.seats) || {};
    var target = seats[seatId];
    if (isObj(target) && target.memberId && target.memberId !== me.id) {
      var fresh = (now - num(target.updatedAt)) < SEAT_STALE;
      var occ = Store.memberById(target.memberId);
      if (fresh && occ) return { ok: false, msg: occ.name + "님이 읽고 있어요. 다른 자리를 골라 주세요" };
    }
    var my = Store.mySeat();
    if (my && my.id === seatId) {
      if (book !== undefined) {
        var b0 = String(book).trim().slice(0, 80);
        Store.mutate(function (st) {
          st.studyCafe.seats[seatId].book = b0; st.studyCafe.seats[seatId].updatedAt = now;
        });
      }
      return { ok: true, already: true, startedAt: num(my.seat.startedAt) };
    }
    var startedAt = my ? num(my.seat.startedAt) : now;
    var bk = book !== undefined ? String(book).trim().slice(0, 80) : (my ? (my.seat.book || "") : "");
    Store.mutate(function (st) {
      st.studyCafe = isObj(st.studyCafe) ? st.studyCafe : {};
      st.studyCafe.seats = isObj(st.studyCafe.seats) ? st.studyCafe.seats : {};
      if (my && my.id !== seatId) st.studyCafe.seats[my.id] = { memberId: "", name: "", startedAt: 0, book: "", updatedAt: now };
      st.studyCafe.seats[seatId] = { memberId: me.id, name: me.name, startedAt: startedAt, book: bk, updatedAt: now };
    });
    return { ok: true, moved: !!my, startedAt: startedAt };
  };
  Store.updateSeatBook = function (book) {
    var my = Store.mySeat(); if (!my) return { ok: false };
    var b = String(book || "").trim().slice(0, 80), now = Date.now();
    Store.mutate(function (st) {
      var s = st.studyCafe.seats[my.id];
      if (s && s.memberId === (Store.me() || {}).id) { s.book = b; s.updatedAt = now; }
    });
    return { ok: true };
  };
  Store.heartbeatSeat = function () {
    var my = Store.mySeat(); if (!my) return false;
    var now = Date.now();
    if (now - num(my.seat.updatedAt) < 50000) return false;
    Store.mutate(function (st) {
      var s = st.studyCafe && st.studyCafe.seats && st.studyCafe.seats[my.id];
      if (s && s.memberId === my.seat.memberId) s.updatedAt = now;
    });
    return true;
  };
  Store.standUp = function () {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    var my = Store.mySeat(); if (!my) return { ok: false, msg: "앉아 있는 자리가 없어요" };
    var now = Date.now();
    var ms = Math.max(0, now - num(my.seat.startedAt));
    var minutes = Math.floor(ms / 60000);
    var rawBase = Store.studyReward(minutes);
    var dbl = !!Store.activeDouble(now);
    var usedBase = Store.studyStats(me.id).todayBase;
    var allowedBase = Math.min(rawBase, Math.max(0, STUDY_DAY_CAP - usedBase));
    var pts = allowedBase * (dbl ? 2 : 1);
    var book = my.seat.book || "";
    var capped = rawBase > allowedBase;
    Store.mutate(function (st) {
      st.studyCafe.seats[my.id] = { memberId: "", name: "", startedAt: 0, book: "", updatedAt: now };
      if (minutes >= 1) {
        var id = nid("t");
        st.ledger[id] = {
          id: id, memberId: me.id, amount: pts, base: allowedBase, rawBase: rawBase,
          minutes: minutes, kind: "study", label: "☕ 스터디카페 독서 " + minutes + "분",
          book: book, ts: now
        };
      }
    });
    return {
      ok: true, minutes: minutes, points: pts, rawBase: rawBase, allowedBase: allowedBase,
      capped: capped, doubled: dbl && allowedBase > 0, book: book,
      usedBefore: usedBase, usedAfter: usedBase + allowedBase, dayCap: STUDY_DAY_CAP, seatId: my.id
    };
  };
  Store.cafeChatSend = function (text, stamp) {
    var me = Store.me(); if (!me) return { ok: false, msg: "로그인이 필요해요" };
    text = String(text || "").trim().slice(0, 80);
    stamp = stamp ? String(stamp).slice(0, 4) : "";
    if (!text && !stamp) return { ok: false, msg: "한마디를 적어 주세요" };
    Store.mutate(function (st) {
      st.studyCafe = isObj(st.studyCafe) ? st.studyCafe : {};
      st.studyCafe.chat = isObj(st.studyCafe.chat) ? st.studyCafe.chat : {};
      var id = nid("cc");
      st.studyCafe.chat[id] = { id: id, memberId: me.id, name: me.name, text: text, stamp: stamp, ts: Date.now() };
    });
    return { ok: true };
  };
  Store.cafeChat = function (limit) {
    var m = (Store.state.studyCafe && Store.state.studyCafe.chat) || {};
    var out = [];
    Object.keys(m).forEach(function (k) { if (m[k] && !m[k].deleted) out.push(m[k]); });
    out.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    return limit ? out.slice(-limit) : out;
  };

  Store.DB_URL = DB;
  Store.CATALOG = {
    seeds: SEEDS, items: ITEMS, pets: PETS, house: HOUSE, stageNames: STAGE_NAMES,
    plotCount: PLOT_COUNT, maxPlaced: MAX_PLACED, hats: HATS, colors: COLORS,
    seats: SEATS, studyTiers: STUDY_TIERS, studyDayCap: STUDY_DAY_CAP, seatStale: SEAT_STALE
  };
  Store.seedById = seedById;
  Store.itemById = itemById;
  Store.petById = petById;
  Store.seatById = seatById;
  Store.util = { nid: nid, clamp: clamp, dayKey: dayKey, monthKey: monthKey, num: num };

  global.Store = Store;
})(window);
