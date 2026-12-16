/* ===========================================================
   OSS 숲마을 · scene.js
   마당·마을 산책 인터랙션 (캐릭터 이동 · 펫 따라오기 · 소품 드래그 · 접근 안내)
   =========================================================== */
(function (global) {
  "use strict";

  var active = null;

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function toVb(svg, clientX, clientY) {
    try {
      if (svg.createSVGPoint && svg.getScreenCTM) {
        var pt = svg.createSVGPoint();
        pt.x = clientX; pt.y = clientY;
        var ctm = svg.getScreenCTM();
        if (ctm) {
          var p = pt.matrixTransform(ctm.inverse());
          return { x: p.x, y: p.y };
        }
      }
    } catch (e) { }
    // 폴백: 경계 상자 비율 계산
    var r = svg.getBoundingClientRect();
    var vb = (svg.getAttribute("viewBox") || "0 0 660 360").split(/\s+/).map(Number);
    var w = vb[2] || 660, h = vb[3] || 360;
    return {
      x: vb[0] + ((clientX - r.left) / (r.width || 1)) * w,
      y: vb[1] + ((clientY - r.top) / (r.height || 1)) * h
    };
  }

  function unmount() {
    if (!active) return;
    var a = active;
    a.destroyed = true;
    if (a.raf) cancelAnimationFrame(a.raf);
    try {
      window.removeEventListener("keydown", a.onKeyDown, true);
      window.removeEventListener("keyup", a.onKeyUp, true);
      window.removeEventListener("blur", a.onBlur);
    } catch (e) { }
    if (a.cleanups) a.cleanups.forEach(function (fn) { try { fn(); } catch (e) { } });
    active = null;
  }

  function mount(rootEl, cfg) {
    unmount();
    if (!rootEl || !cfg) return null;
    var svg = rootEl.querySelector("svg.yard-svg");
    if (!svg) return null;
    var actorPos = rootEl.querySelector(".actor-pos");
    var actorFlip = rootEl.querySelector(".actor-flip");
    if (!actorPos || !actorFlip) return null;

    var a = {
      root: rootEl, svg: svg, cfg: cfg, destroyed: false, raf: 0, last: 0, t: 0,
      keys: { left: false, right: false, up: false, down: false },
      joy: { x: 0, y: 0 },
      target: null, facing: 1, nearId: "",
      petEl: rootEl.querySelector(".yard-pet .pet-pos"),
      prompt: rootEl.querySelector(".yard-prompt"),
      tapMark: rootEl.querySelector(".tap-mark"),
      joyBase: rootEl.querySelector(".joy-base"),
      joyKnob: rootEl.querySelector(".joy-knob"),
      cleanups: []
    };
    var pos = cfg.pos;
    var bounds = cfg.bounds;
    var petState = (cfg.pet && cfg.petPos) ? { x: cfg.petPos.x, y: cfg.petPos.y } : null;

    function rr(v, lo, hi) { return clamp(v, lo, hi); }

    function drawActor(moving, vx) {
      if (vx < -0.06) a.facing = -1; else if (vx > 0.06) a.facing = 1;
      var span = Math.max(1, bounds.y2 - bounds.y1);
      var s = bounds.s0 + ((pos.y - bounds.y1) / span) * (bounds.s1 - bounds.s0);
      var bob = moving ? Math.abs(Math.sin(a.t * 11)) * 2.2 : 0;
      actorPos.setAttribute("transform", "translate(" + pos.x.toFixed(1) + " " + pos.y.toFixed(1) + ")");
      actorFlip.setAttribute("transform", "translate(0 " + (-bob).toFixed(2) + ") scale(" + (a.facing * s).toFixed(3) + " " + s.toFixed(3) + ")");
    }

    function drawPet(dt) {
      if (!petState || !a.petEl) return;
      var tx = pos.x - a.facing * 24, ty = pos.y + 11;
      var dx = tx - petState.x, dy = ty - petState.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > 26) {
        var step = Math.min(d * 3.2, 210) * dt;
        var k = Math.min(1, step / d);
        petState.x += dx * k; petState.y += dy * k;
      }
      petState.x = rr(petState.x, bounds.x1, bounds.x2);
      petState.y = rr(petState.y, bounds.y1, bounds.y2);
      a.petEl.setAttribute("transform", "translate(" + petState.x.toFixed(1) + " " + petState.y.toFixed(1) + ")");
      if (cfg.petPos) { cfg.petPos.x = petState.x; cfg.petPos.y = petState.y; }
    }

    function updateNear() {
      if (!cfg.targets || !a.prompt) return;
      var best = null, bd = 1e9;
      for (var i = 0; i < cfg.targets.length; i++) {
        var t = cfg.targets[i];
        var dx = t.x - pos.x, dy = t.y - pos.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d <= t.r && d < bd) { bd = d; best = t; }
      }
      var id = best ? best.id : "";
      if (id === a.nearId) return;
      a.nearId = id;
      if (!best) { a.prompt.hidden = true; return; }
      a.prompt.hidden = false;
      a.prompt.dataset.act = best.act || "village:enter";
      a.prompt.dataset.target = best.id;
      a.prompt.dataset.kind = best.kind || "house";
      a.prompt.innerHTML = best.label || "";
      a.prompt.classList.remove("pop");
      void a.prompt.offsetWidth;
      a.prompt.classList.add("pop");
    }

    function frame(ts) {
      if (a.destroyed) return;
      if (!a.last) a.last = ts;
      var dt = Math.min(0.05, Math.max(0, (ts - a.last) / 1000));
      a.last = ts; a.t += dt;

      var dx = 0, dy = 0;
      var blocked = (cfg.blocked && cfg.blocked());
      if (!blocked && !cfg.placeMode) {
        if (a.keys.left) dx -= 1;
        if (a.keys.right) dx += 1;
        if (a.keys.up) dy -= 1;
        if (a.keys.down) dy += 1;
      }
      if (Math.abs(a.joy.x) > 0.08 || Math.abs(a.joy.y) > 0.08) {
        dx = a.joy.x; dy = a.joy.y; a.target = null;
      }
      if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 && a.target && !cfg.placeMode && !blocked) {
        var tx = a.target.x - pos.x, ty = a.target.y - pos.y;
        var d = Math.sqrt(tx * tx + ty * ty);
        if (d > 3) { dx = tx / d; dy = ty / d; }
        else a.target = null;
      }
      var mag = Math.sqrt(dx * dx + dy * dy);
      var moving = mag > 0.02 && !cfg.placeMode && !blocked;
      if (moving) {
        if (mag > 1) { dx /= mag; dy /= mag; }
        var sp = cfg.speed || 150;
        pos.x = rr(pos.x + dx * sp * dt, bounds.x1, bounds.x2);
        pos.y = rr(pos.y + dy * sp * dt, bounds.y1, bounds.y2);
      }
      drawActor(moving, moving ? dx : 0);
      drawPet(dt);
      updateNear();
      a.raf = requestAnimationFrame(frame);
    }

    function isTyping(e) {
      var el = (e && e.target) || document.activeElement;
      var el2 = document.activeElement;
      function bad(n) {
        if (!n) return false;
        var tag = (n.tagName || "").toLowerCase();
        return tag === "input" || tag === "textarea" || tag === "select" || n.isContentEditable;
      }
      return bad(el) || bad(el2);
    }

    var KEYMAP = {
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right",
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down"
    };
    a.onKeyDown = function (e) {
      if (isTyping(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var dir = KEYMAP[e.key];
      if (!dir) return;
      if (cfg.blocked && cfg.blocked()) return;
      if (cfg.placeMode) return;
      a.keys[dir] = true; a.target = null;
      if (e.cancelable) e.preventDefault();
    };
    a.onKeyUp = function (e) {
      var dir = KEYMAP[e.key];
      if (dir) a.keys[dir] = false;
    };
    a.onBlur = function () { a.keys.left = a.keys.right = a.keys.up = a.keys.down = false; };
    window.addEventListener("keydown", a.onKeyDown, true);
    window.addEventListener("keyup", a.onKeyUp, true);
    window.addEventListener("blur", a.onBlur);

    /* ---------- 소품 드래그 ---------- */
    a.drag = null;
    function startItemDrag(itemEl, downEv) {
      var itemId = itemEl.getAttribute("data-item-id");
      var innerElo = itemEl.querySelector(".yi-pos");
      if (!innerElo) return;
      var start = toVb(svg, downEv.clientX, downEv.clientY);
      var cur = { x: parseFloat(itemEl.getAttribute("data-x")) || 0, y: parseFloat(itemEl.getAttribute("data-y")) || 0 };
      var moved = false, lastX = cur.x, lastY = cur.y;
      itemEl.classList.add("dragging");
      if (cfg.onDragStart) cfg.onDragStart(itemId);
      function mv(ev) {
        var p = toVb(svg, ev.clientX, ev.clientY);
        var nx = rr(cur.x + (p.x - start.x), 26, 634);
        var ny = rr(cur.y + (p.y - start.y), 220, 348);
        if (Math.abs(nx - cur.x) > 1.5 || Math.abs(ny - cur.y) > 1.5) moved = true;
        lastX = nx; lastY = ny;
        innerElo.setAttribute("transform", "translate(" + nx.toFixed(1) + " " + ny.toFixed(1) + ")");
      }
      function up() {
        document.removeEventListener("pointermove", mv);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        itemEl.classList.remove("dragging");
        a.drag = null;
        if (moved) {
          if (cfg.onItemMove) cfg.onItemMove(itemId, Math.round(lastX), Math.round(lastY));
        } else if (cfg.onItemSelect) cfg.onItemSelect(itemId);
        if (cfg.onDragEnd) cfg.onDragEnd(itemId, moved);
      }
      a.drag = mv;
      document.addEventListener("pointermove", mv);
      document.addEventListener("pointerup", up);
      document.addEventListener("pointercancel", up);
      if (downEv.cancelable) downEv.preventDefault();
    }

    /* ---------- 무대 터치/클릭 ---------- */
    function onRootDown(e) {
      if (e.target.closest && e.target.closest(".joystick")) return;
      if (e.target.closest && e.target.closest(".yard-prompt")) return;
      if (e.target.closest && e.target.closest("[data-no-move]")) return;
      if (cfg.placeMode) {
        var itemEl = e.target.closest && e.target.closest(".yard-item");
        if (itemEl) { startItemDrag(itemEl, e); return; }
        if (e.target.closest && e.target.closest("[data-act]")) return;
        var p0 = toVb(svg, e.clientX, e.clientY);
        if (cfg.onStageTap) cfg.onStageTap(Math.round(rr(p0.x, 26, 634)), Math.round(rr(p0.y, 220, 348)));
        return;
      }
      if (e.target.closest && e.target.closest("[data-act]")) return;
      if (cfg.blocked && cfg.blocked()) return;
      if (e.button !== undefined && e.button !== 0) return;
      var p = toVb(svg, e.clientX, e.clientY);
      var t = { x: rr(p.x, bounds.x1, bounds.x2), y: rr(p.y, bounds.y1, bounds.y2) };
      a.target = t;
      if (a.tapMark) {
        a.tapMark.setAttribute("transform", "translate(" + t.x.toFixed(1) + " " + t.y.toFixed(1) + ")");
        a.tapMark.classList.remove("show");
        void a.tapMark.getBoundingClientRect();
        a.tapMark.classList.add("show");
      }
    }
    rootEl.addEventListener("pointerdown", onRootDown);

    /* ---------- 가상 조이스틱 ---------- */
    if (a.joyBase) {
      var joyId = null;
      var joyMove = function (ev) {
        var r = a.joyBase.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var vx = (ev.clientX - cx) / Math.max(1, r.width / 2);
        var vy = (ev.clientY - cy) / Math.max(1, r.height / 2);
        var len = Math.sqrt(vx * vx + vy * vy);
        if (len > 1) { vx /= len; vy /= len; len = 1; }
        if (len < 0.18) { vx = 0; vy = 0; }
        a.joy.x = vx; a.joy.y = vy;
        if (a.joyKnob) a.joyKnob.style.transform = "translate(" + (vx * 24).toFixed(1) + "px," + (vy * 24).toFixed(1) + "px)";
      };
      var joyStart = function (ev) {
        joyId = ev.pointerId;
        try { a.joyBase.setPointerCapture(joyId); } catch (err) { }
        joyMove(ev);
        ev.preventDefault(); ev.stopPropagation();
      };
      var joyMoveEv = function (ev) { if (ev.pointerId !== joyId) return; joyMove(ev); ev.preventDefault(); };
      var joyEnd = function (ev) {
        if (joyId !== null && ev.pointerId !== joyId) return;
        joyId = null; a.joy.x = 0; a.joy.y = 0;
        if (a.joyKnob) a.joyKnob.style.transform = "translate(0,0)";
      };
      a.joyBase.addEventListener("pointerdown", joyStart);
      a.joyBase.addEventListener("pointermove", joyMoveEv);
      a.joyBase.addEventListener("pointerup", joyEnd);
      a.joyBase.addEventListener("pointercancel", joyEnd);
      a.cleanups.push(function () {
        a.joyBase.removeEventListener("pointerdown", joyStart);
        a.joyBase.removeEventListener("pointermove", joyMoveEv);
        a.joyBase.removeEventListener("pointerup", joyEnd);
        a.joyBase.removeEventListener("pointercancel", joyEnd);
      });
    }

    // 초기 위치 즉시 반영
    pos.x = rr(pos.x, bounds.x1, bounds.x2);
    pos.y = rr(pos.y, bounds.y1, bounds.y2);
    drawActor(false, 0);
    drawPet(0.016);
    if (cfg.targets) {
      // 첫 프레임에서 가까운 곳이 있으면 바로 안내를 띄움
      updateNear();
    }
    a.raf = requestAnimationFrame(frame);
    active = a;
    return a;
  }

  global.Scene = { mount: mount, unmount: unmount, toVb: toVb };
})(window);
