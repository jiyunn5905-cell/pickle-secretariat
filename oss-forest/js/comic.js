/* ===========================================================
   OSS 숲마을 v4 · comic.js
   학습만화풍 웹툰 패널(배경 장면 · 표정 · 효과음 · 말풍선 · 내레이션)
   =========================================================== */
(function (global) {
  "use strict";

  var _n = 0;
  function uid(p) { _n += 1; return (p || "u") + _n; }
  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var PAL = {
    canada: { sky: ["#8FD3F4", "#FDE7CE"], ground: "#C39A5B", ground2: "#A87F45", accent: "#D62828", ink: "#6B4A2E", water: "#4E9DBF" },
    usa: { sky: ["#9CC9F0", "#E9F2FB"], ground: "#8FB86B", ground2: "#74A055", accent: "#1D4ED8", ink: "#3A4A63", water: "#4E9DBF" },
    mexico: { sky: ["#FFD79A", "#FFF0D2"], ground: "#E2C583", ground2: "#CBA862", accent: "#0F766E", ink: "#8C6A35", water: "#3FA7A0" },
    uk: { sky: ["#B9C9DA", "#EAF0F6"], ground: "#7FA968", ground2: "#668F52", accent: "#7B4FA0", ink: "#41505F", water: "#5C8AA8" },
    france: { sky: ["#A9CDF0", "#F6E7D8"], ground: "#8FBE7A", ground2: "#75A461", accent: "#3B6AA8", ink: "#4A4A55", water: "#5C9DC0" },
    italy: { sky: ["#FFC98F", "#FFF1DC"], ground: "#A8C27A", ground2: "#8DA862", accent: "#C2410C", ink: "#7A5A3A", water: "#4BA3B8" },
    egypt: { sky: ["#FFC46B", "#FFE9BE"], ground: "#E6C182", ground2: "#D2A75F", accent: "#B45309", ink: "#8A6A2F", water: "#3E93B5" },
    korea: { sky: ["#BFE0F2", "#FCEBD9"], ground: "#8FBF82", ground2: "#74A268", accent: "#2D6A4F", ink: "#4A5040", water: "#4E9DBF" }
  };

  /* ---------- 장면 그리기 도구 ---------- */
  function clouds(x, y, s, op) {
    return '<g opacity="' + (op || 0.9) + '" fill="#FFFFFF"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 12 * s + '"/>' +
      '<ellipse cx="' + (x + 20 * s) + '" cy="' + (y - 7 * s) + '" rx="' + 18 * s + '" ry="' + 11 * s + '"/>' +
      '<ellipse cx="' + (x - 22 * s) + '" cy="' + (y + 2 * s) + '" rx="' + 16 * s + '" ry="' + 9 * s + '"/></g>';
  }
  function sun(x, y, r, c) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (c || "#FFE08A") + '" opacity=".95"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 10) + '" fill="' + (c || "#FFE08A") + '" opacity=".22"/>';
  }
  function birds(x, y, s) {
    s = s || 1;
    return '<g stroke="#5A6B62" stroke-width="1.6" fill="none" opacity=".7">' +
      '<path d="M' + x + ' ' + y + 'q' + 5 * s + ' ' + -5 * s + ' ' + 10 * s + ' 0"/>' +
      '<path d="M' + (x + 14 * s) + ' ' + (y + 6 * s) + 'q' + 4 * s + ' ' + -4 * s + ' ' + 8 * s + ' 0"/></g>';
  }
  function mapleTree(x, y, s, c1, c2) {
    c1 = c1 || "#D95F2B"; c2 = c2 || "#E8834B";
    return '<g><rect x="' + (x - 4 * s) + '" y="' + (y - 26 * s) + '" width="' + 8 * s + '" height="' + 30 * s + '" rx="' + 3 * s + '" fill="#7A4B2E"/>' +
      '<circle cx="' + x + '" cy="' + (y - 40 * s) + '" r="' + 22 * s + '" fill="' + c1 + '"/>' +
      '<circle cx="' + (x - 15 * s) + '" cy="' + (y - 30 * s) + '" r="' + 14 * s + '" fill="' + c2 + '"/>' +
      '<circle cx="' + (x + 15 * s) + '" cy="' + (y - 31 * s) + '" r="' + 15 * s + '" fill="' + c2 + '"/>' +
      '<circle cx="' + (x + 1 * s) + '" cy="' + (y - 55 * s) + '" r="' + 12 * s + '" fill="' + c1 + '"/></g>';
  }
  function pine(x, y, s, c) {
    return '<g fill="' + (c || "#2F6B4F") + '"><rect x="' + (x - 3 * s) + '" y="' + (y - 16 * s) + '" width="' + 6 * s + '" height="' + 18 * s + '" fill="#6B4A2E"/>' +
      '<path d="M' + x + ' ' + (y - 70 * s) + 'l' + 20 * s + ' ' + 30 * s + 'h' + -40 * s + 'z"/>' +
      '<path d="M' + x + ' ' + (y - 54 * s) + 'l' + 24 * s + ' ' + 30 * s + 'h' + -48 * s + 'z"/></g>';
  }
  function palm(x, y, s) {
    return '<g><path d="M' + x + ' ' + y + 'q' + 6 * s + ' ' + -34 * s + ' ' + 2 * s + ' ' + -56 * s + '" stroke="#8A6A3A" stroke-width="' + 6 * s + '" fill="none" stroke-linecap="round"/>' +
      '<g fill="#3E8E5A"><ellipse cx="' + (x + 2 * s) + '" cy="' + (y - 58 * s) + '" rx="' + 22 * s + '" ry="' + 6 * s + '" transform="rotate(-16 ' + (x + 2 * s) + ' ' + (y - 58 * s) + ')"/>' +
      '<ellipse cx="' + (x + 2 * s) + '" cy="' + (y - 58 * s) + '" rx="' + 22 * s + '" ry="' + 6 * s + '" transform="rotate(16 ' + (x + 2 * s) + ' ' + (y - 58 * s) + ')"/>' +
      '<ellipse cx="' + (x + 2 * s) + '" cy="' + (y - 58 * s) + '" rx="' + 6 * s + '" ry="' + 20 * s + '"/></g></g>';
  }
  function flag(cid, x, y, s) {
    s = s || 1;
    var w = 46 * s, h = 30 * s;
    var body = "";
    if (cid === "canada") {
      var pts = [];
      for (var mk = 0; mk < 11; mk++) {
        var ang = -Math.PI / 2 + mk * Math.PI * 2 / 11;
        var rr = (mk % 2 ? 0.4 : 0.95) * h * 0.44;
        pts.push((w / 2 + Math.cos(ang) * rr).toFixed(1) + "," + (h / 2 + Math.sin(ang) * rr).toFixed(1));
      }
      body = '<rect width="' + w + '" height="' + h + '" fill="#FDFBF7"/><rect width="' + (w / 4) + '" height="' + h + '" fill="#D62828"/><rect x="' + (w * 0.75) + '" width="' + (w / 4) + '" height="' + h + '" fill="#D62828"/>' +
        '<polygon points="' + pts.join(" ") + '" fill="#D62828"/>';
    }
    else if (cid === "usa") {
      body = '<rect width="' + w + '" height="' + h + '" fill="#FDFBF7"/>';
      for (var i = 0; i < 6; i++) body += '<rect y="' + (i * h / 6) + '" width="' + w + '" height="' + (h / 12) + '" fill="#D62828"/>';
      body += '<rect width="' + (w * 0.42) + '" height="' + (h * 0.55) + '" fill="#1D4ED8"/>';
    } else if (cid === "mexico") body = '<rect width="' + (w / 3) + '" height="' + h + '" fill="#0F7A3D"/><rect x="' + (w / 3) + '" width="' + (w / 3) + '" height="' + h + '" fill="#FDFBF7"/><rect x="' + (w * 0.66) + '" width="' + (w / 3) + '" height="' + h + '" fill="#D62828"/><circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + 5 * s + '" fill="#8B6B45"/>';
    else if (cid === "uk") body = '<rect width="' + w + '" height="' + h + '" fill="#1D3F8F"/><path d="M0 0l' + w + ' ' + h + 'M' + w + ' 0L0 ' + h + '" stroke="#FDFBF7" stroke-width="' + 7 * s + '"/><path d="M0 0l' + w + ' ' + h + 'M' + w + ' 0L0 ' + h + '" stroke="#D62828" stroke-width="' + 3 * s + '"/><rect x="' + (w * 0.4) + '" width="' + (w * 0.2) + '" height="' + h + '" fill="#FDFBF7"/><rect y="' + (h * 0.36) + '" width="' + w + '" height="' + (h * 0.28) + '" fill="#FDFBF7"/>';
    else if (cid === "france") body = '<rect width="' + (w / 3) + '" height="' + h + '" fill="#1D4ED8"/><rect x="' + (w / 3) + '" width="' + (w / 3) + '" height="' + h + '" fill="#FDFBF7"/><rect x="' + (w * 0.66) + '" width="' + (w / 3) + '" height="' + h + '" fill="#D62828"/>';
    else if (cid === "italy") body = '<rect width="' + (w / 3) + '" height="' + h + '" fill="#0F7A3D"/><rect x="' + (w / 3) + '" width="' + (w / 3) + '" height="' + h + '" fill="#FDFBF7"/><rect x="' + (w * 0.66) + '" width="' + (w / 3) + '" height="' + h + '" fill="#D62828"/>';
    else if (cid === "egypt") body = '<rect width="' + w + '" height="' + (h / 3) + '" fill="#D62828"/><rect y="' + (h / 3) + '" width="' + w + '" height="' + (h / 3) + '" fill="#FDFBF7"/><rect y="' + (h * 0.66) + '" width="' + w + '" height="' + (h / 3) + '" fill="#22261F"/><circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + 4 * s + '" fill="#E8A33D"/>';
    else body = '<rect width="' + w + '" height="' + h + '" fill="#FDFBF7"/><circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + (h * 0.3) + '" fill="#D62828"/><path d="M' + (w / 2 - h * 0.3) + ' ' + (h / 2) + 'a' + (h * 0.3) + ' ' + (h * 0.3) + ' 0 0 0 ' + (h * 0.3) + ' ' + (h * 0.3) + 'a' + (h * 0.15) + ' ' + (h * 0.15) + ' 0 0 1 0 ' + (-h * 0.3) + 'a' + (h * 0.15) + ' ' + (h * 0.15) + ' 0 0 0 ' + (-h * 0.3) + ' 0z" fill="#1D4ED8"/>';
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-2" y="0" width="4" height="' + (h + 52) + '" rx="2" fill="#B9B3A6"/>' +
      '<g>' + body + '</g></g>';
  }
  function brickWall(x, y, w, h, c) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (c || "#B0553F") + '"/>';
    for (var r = 0; r < Math.floor(h / 9); r++) {
      for (var c2 = 0; c2 < Math.floor(w / 16); c2++) {
        s += '<rect x="' + (x + c2 * 16 + (r % 2 ? 8 : 0)) + '" y="' + (y + r * 9) + '" width="14" height="7.4" rx="1" fill="#C4684F" opacity=".55"/>';
      }
    }
    return s;
  }

  /* ---------- 장면 ---------- */
  function scene(key, cid) {
    var p = PAL[cid] || PAL.canada, gid = uid("sg");
    var out = [];
    out.push('<svg class="toon-svg" viewBox="0 0 480 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">');
    out.push('<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset="1" stop-color="' + p.sky[1] + '"/></linearGradient></defs>');
    out.push('<rect width="480" height="300" fill="url(#' + gid + ')"/>');

    var K = key || "maple";
    if (K === "maple") {
      out.push(sun(392, 54, 26), clouds(96, 52, 1), clouds(300, 34, 0.7, 0.7), birds(150, 78, 1));
      out.push('<path d="M0 300V206q120-46 250-16t230-2v112z" fill="' + p.ground + '"/>');
      out.push('<path d="M0 300v-46q160-40 300-8t180 20v34z" fill="' + p.ground2 + '"/>');
      out.push(mapleTree(66, 250, 1.25), mapleTree(150, 262, 0.95, "#E8834B", "#D95F2B"), mapleTree(392, 258, 1.15, "#C94A22", "#E8834B"), mapleTree(452, 268, 0.85));
      out.push('<g fill="#F2A65A" opacity=".9"><circle cx="210" cy="120" r="4"/><circle cx="250" cy="160" r="3"/><circle cx="330" cy="110" r="3.4"/><circle cx="120" cy="170" r="3"/><circle cx="280" cy="90" r="2.6"/></g>');
    } else if (K === "lake") {
      out.push(sun(400, 48, 22), clouds(110, 46, 0.9));
      out.push('<path d="M0 300V190q140-30 260-6t220 8v108z" fill="' + p.ground + '"/>');
      out.push('<ellipse cx="270" cy="252" rx="200" ry="56" fill="' + p.water + '"/>');
      out.push('<ellipse cx="270" cy="248" rx="200" ry="52" fill="#7FC7DE" opacity=".55"/>');
      out.push(pine(48, 214, 1, "#2F6B4F"), pine(96, 208, 0.8, "#357A59"));
      out.push('<g fill="#8B6B45"><rect x="150" y="236" width="120" height="9" rx="4"/><rect x="160" y="245" width="8" height="18"/><rect x="252" y="245" width="8" height="18"/></g>');
      out.push('<g fill="#A97B3C" stroke="#8B6B45" stroke-width="2"><rect x="330" y="222" width="60" height="8" rx="4"/><rect x="338" y="206" width="8" height="18"/><rect x="374" y="206" width="8" height="18"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2" opacity=".8"><path d="M120 262q18-8 36 0" fill="none"/><path d="M300 272q18-8 36 0" fill="none"/></g>');
    } else if (K === "cabin") {
      out.push(clouds(120, 52, 1), clouds(340, 40, 0.7));
      out.push('<path d="M0 300V196q150-40 260-4t220 6v102z" fill="#E7EEF3"/>');
      out.push('<path d="M0 300v-58q140-30 260-2t220 8v52z" fill="#F6FAFC"/>');
      out.push(pine(62, 224, 1.1, "#2F6B4F"), pine(420, 232, 1, "#357A59"));
      out.push('<g><rect x="176" y="176" width="150" height="76" rx="4" fill="#8B6B45"/>' +
        '<g stroke="#6B4A2E" stroke-width="2" opacity=".5"><path d="M176 190h150M176 206h150M176 222h150M176 238h150"/></g>' +
        '<path d="M160 178l92-56 92 56z" fill="#A9503C"/><rect x="222" y="210" width="34" height="42" rx="3" fill="#5B3A22"/>' +
        '<rect x="192" y="196" width="26" height="24" rx="3" fill="#FFE08A"/><rect x="286" y="196" width="26" height="24" rx="3" fill="#FFE08A"/>' +
        '<rect x="284" y="132" width="16" height="34" fill="#7A4B2E"/></g>');
      out.push('<g fill="#FFFFFF" opacity=".6"><circle cx="292" cy="120" r="7"/><circle cx="302" cy="104" r="9"/><circle cx="290" cy="88" r="7"/></g>');
      out.push('<g fill="#EAF3F7"><path d="M0 300v-18q80-14 160 0t160 0 160 0v18z"/></g>');
    } else if (K === "flag") {
      out.push(sun(96, 56, 26), clouds(300, 50, 1), clouds(180, 34, 0.6, 0.65), birds(320, 86, 1.1));
      out.push('<path d="M0 300V212q140-34 260-6t220 6v88z" fill="' + p.ground + '"/>');
      out.push('<path d="M0 300v-40q170-30 300-4t180 10v34z" fill="' + p.ground2 + '"/>');
      out.push(flag(cid, 96, 104, 1.7));
      out.push(mapleTree(44, 262, 0.95), pine(404, 262, 1.05, "#357A59"), mapleTree(448, 268, 0.85));
      out.push('<g fill="#FDFBF7" opacity=".9"><circle cx="150" cy="150" r="4"/><circle cx="330" cy="130" r="3"/><circle cx="380" cy="176" r="4"/></g>');
    } else if (K === "syrup") {
      out.push(sun(392, 52, 24), clouds(110, 50, 0.9));
      out.push('<path d="M0 300V206q120-34 250-8t230 4v98z" fill="' + p.ground + '"/>');
      out.push(mapleTree(150, 250, 1.6, "#D95F2B", "#E8834B"));
      out.push('<g><rect x="196" y="232" width="24" height="26" rx="4" fill="#B4813F"/><rect x="196" y="228" width="24" height="6" rx="3" fill="#8B6B45"/>' +
        '<path d="M170 214q14 10 26 14" stroke="#8B6B45" stroke-width="3" fill="none"/></g>');
      out.push('<g fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".75"><path d="M118 196q-12-20 2-34"/><path d="M136 190q-10-16 2-28"/></g>');
      out.push('<g><ellipse cx="336" cy="252" rx="52" ry="12" fill="#F6E7CF"/><ellipse cx="336" cy="246" rx="48" ry="10" fill="#F9CA7A"/>' +
        '<path d="M300 244q36-12 72 0" stroke="#B5651D" stroke-width="4" fill="none"/></g>');
    } else if (K === "snow") {
      out.push('<rect width="480" height="300" fill="#D8EAF6"/>');
      out.push('<ellipse cx="360" cy="60" rx="90" ry="28" fill="#B7E3C4" opacity=".55"/><ellipse cx="160" cy="46" rx="70" ry="18" fill="#C9B7F0" opacity=".45"/>');
      out.push('<path d="M0 300V200q120-36 240-10t240 6v104z" fill="#F5FAFD"/>');
      out.push('<path d="M0 300v-52q150-26 290-2t190 8v46z" fill="#FFFFFF"/>');
      out.push(pine(76, 232, 1.2, "#2F6B4F"), pine(140, 220, 0.85, "#357A59"), pine(420, 228, 1.05, "#2F6B4F"));
      out.push('<g fill="#FFFFFF"><circle cx="60" cy="80" r="3"/><circle cx="120" cy="130" r="2.4"/><circle cx="190" cy="70" r="2.8"/><circle cx="260" cy="120" r="2.2"/><circle cx="320" cy="90" r="3"/><circle cx="400" cy="150" r="2.6"/><circle cx="440" cy="90" r="2.4"/><circle cx="230" cy="170" r="2.2"/></g>');
      out.push('<g><path d="M300 240l70-14 24 34-70 16z" fill="#C0504D"/><path d="M300 240l70-14" stroke="#8B3A32" stroke-width="3"/></g>');
    } else if (K === "harbor") {
      out.push(clouds(120, 46, 0.9), clouds(360, 34, 0.7), birds(90, 90, 1.2));
      out.push('<rect y="176" width="480" height="124" fill="' + p.water + '"/>');
      out.push('<rect y="176" width="480" height="124" fill="#7FC7DE" opacity=".35"/>');
      out.push('<g opacity=".95"><rect x="286" y="120" width="16" height="62" fill="#9AA8A0"/><path d="M294 92l14 30h-28z" fill="#79BFA0"/>' +
        '<path d="M300 92l4-14 4 14z" fill="#E8A33D"/><rect x="288" y="128" width="12" height="12" fill="#79BFA0"/></g>');
      out.push('<g fill="#3F5A6B"><rect x="40" y="196" width="120" height="10" rx="4"/><rect x="60" y="176" width="10" height="24"/><path d="M80 176h60l-12 18H80z" fill="#FDFBF7"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2.4" opacity=".7"><path d="M60 240q22-9 44 0" fill="none"/><path d="M300 262q22-9 44 0" fill="none"/><path d="M180 270q22-9 44 0" fill="none"/></g>');
      out.push('<rect y="290" width="480" height="12" fill="#B9B3A6" opacity=".5"/>');
    } else if (K === "statue") {
      out.push(clouds(90, 40, 0.8), clouds(390, 56, 0.7), birds(150, 70, 1));
      out.push('<rect y="220" width="480" height="80" fill="' + p.water + '"/>');
      out.push('<g fill="#C9C2A8"><rect x="196" y="164" width="88" height="60" rx="4"/><rect x="184" y="152" width="112" height="16" rx="4"/></g>');
      out.push('<g fill="#6FB8A2"><path d="M240 60q26 0 30 30l12 76h-84l12-76q4-30 30-30z"/>' +
        '<circle cx="240" cy="52" r="18"/><path d="M222 44l-8-14 12 4 4-14 6 14 8-12 2 16z"/>' +
        '<rect x="262" y="18" width="10" height="42" rx="5"/><path d="M256 20l11-16 11 16z" fill="#F2A65A"/>' +
        '<path d="M206 104l-18 34 14 6 12-26z"/><rect x="230" y="98" width="26" height="34" rx="4" fill="#8CCBB6"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2.2" opacity=".7"><path d="M120 250q20-8 40 0" fill="none"/><path d="M330 262q20-8 40 0" fill="none"/></g>');
    } else if (K === "ship") {
      out.push(clouds(110, 44, 0.9), birds(360, 60, 1));
      out.push('<rect y="190" width="480" height="110" fill="' + p.water + '"/>');
      out.push('<g fill="#5B4632"><path d="M96 208h230l-26 44H122z"/></g>');
      out.push('<g><rect x="176" y="70" width="6" height="140" fill="#6B4A2E"/><rect x="230" y="80" width="6" height="130" fill="#6B4A2E"/>' +
        '<path d="M182 78h48v54h-48z" fill="#FDFBF7"/><path d="M236 88h44v46h-44z" fill="#EAF0F6"/></g>');
      out.push('<g fill="#8B6B45"><rect x="140" y="196" width="26" height="18" rx="3"/><rect x="260" y="192" width="34" height="22" rx="4"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2.4" opacity=".75"><path d="M60 250q24-9 48 0" fill="none"/><path d="M300 246q24-9 48 0" fill="none"/><path d="M180 274q24-9 48 0" fill="none"/></g>');
    } else if (K === "brick") {
      out.push(clouds(100, 42, 0.85), clouds(380, 50, 0.7));
      out.push('<path d="M0 300V214q140-26 250-4t230 4v86z" fill="' + p.ground + '"/>');
      out.push(brickWall(60, 132, 260, 96));
      out.push('<g><rect x="96" y="160" width="34" height="50" rx="16" fill="#F6EEDD"/><rect x="250" y="160" width="34" height="50" rx="16" fill="#F6EEDD"/></g>');
      out.push('<g><rect x="180" y="96" width="60" height="130" fill="#F6EEDD"/><path d="M172 96l38-34 38 34z" fill="#FDFBF7"/>' +
        '<circle cx="210" cy="120" r="14" fill="#8B6B45"/><path d="M210 110v10l8 6" stroke="#FDFBF7" stroke-width="2.4" fill="none"/>' +
        '<rect x="198" y="150" width="24" height="34" rx="3" fill="#7A5230"/></g>');
      out.push('<g>' + flag(cid, 330, 150, 0.85) + '</g>');
      out.push('<g fill="#F6EEDD"><rect x="70" y="238" width="240" height="8" rx="3"/></g>');
    } else if (K === "school") {
      out.push(clouds(120, 44, 0.9), sun(60, 48, 20));
      out.push('<path d="M0 300V212q150-30 270-6t210 6v88z" fill="' + p.ground + '"/>');
      out.push('<g><rect x="120" y="150" width="200" height="80" fill="#F6EEDD"/><path d="M110 152l110-58 110 58z" fill="#B0553F"/>' +
        '<rect x="200" y="180" width="40" height="50" rx="3" fill="#8B6B45"/><rect x="146" y="172" width="34" height="28" rx="3" fill="#9AD3E8"/><rect x="266" y="172" width="34" height="28" rx="3" fill="#9AD3E8"/></g>');
      out.push('<g>' + flag(cid, 340, 116, 0.8) + '</g>');
      out.push('<g fill="#FDFBF7" opacity=".85"><circle cx="90" cy="250" r="4"/><circle cx="130" cy="262" r="3"/><circle cx="300" cy="256" r="4"/></g>');
    } else if (K === "pyramid") {
      out.push(sun(400, 54, 30), clouds(100, 46, 0.8, 0.6));
      out.push('<path d="M0 300V214q130-28 250-2t230 2v86z" fill="' + p.ground + '"/>');
      out.push('<g fill="#D8B173"><rect x="150" y="212" width="200" height="22"/><rect x="166" y="186" width="168" height="26"/><rect x="182" y="160" width="136" height="26"/><rect x="198" y="134" width="104" height="26"/><rect x="216" y="112" width="68" height="22"/></g>');
      out.push('<g fill="#E9CE97" opacity=".9"><rect x="166" y="186" width="168" height="6"/><rect x="182" y="160" width="136" height="6"/><rect x="198" y="134" width="104" height="6"/></g>');
      out.push('<g fill="#A9855B"><rect x="238" y="212" width="26" height="22"/></g>');
      out.push('<g stroke="#F2E0B4" stroke-width="3"><path d="M250 112v122"/></g>');
      out.push('<g fill="#5E8B4E"><rect x="70" y="236" width="12" height="46" rx="6"/><rect x="56" y="248" width="18" height="9" rx="4"/><rect x="78" y="236" width="16" height="9" rx="4"/></g>');
      out.push('<g fill="#5E8B4E"><rect x="402" y="248" width="10" height="34" rx="5"/><rect x="392" y="258" width="14" height="8" rx="4"/></g>');
    } else if (K === "jungle") {
      out.push('<rect width="480" height="300" fill="#BFE3C8"/>');
      out.push(sun(60, 50, 22, "#FFF0B0"));
      out.push('<g fill="#2F6B4F"><path d="M0 300V190q60-40 120-10t120-14 120 18 120-6v122z" opacity=".85"/></g>');
      out.push('<g fill="#3E8E5A"><path d="M0 300V234q80-26 160-4t160-8 160 12v66z"/></g>');
      out.push('<g fill="#4E9E4A"><ellipse cx="40" cy="120" rx="58" ry="28" transform="rotate(-20 40 120)"/><ellipse cx="440" cy="130" rx="62" ry="30" transform="rotate(18 440 130)"/><ellipse cx="90" cy="66" rx="50" ry="20" transform="rotate(-8 90 66)"/></g>');
      out.push('<g fill="#C9B28A"><rect x="180" y="150" width="130" height="86"/><path d="M170 152h150l-16-22H186z" fill="#B9A077"/><rect x="228" y="188" width="34" height="48" fill="#8B6B45"/></g>');
      out.push('<g fill="#F2A65A"><circle cx="330" cy="96" r="6"/><path d="M330 96l16-8-16 4z" fill="#E8A33D"/></g>');
      out.push('<g fill="#7A5230"><circle cx="140" cy="250" r="5"/><circle cx="300" cy="266" r="4"/></g>');
    } else if (K === "cocoa") {
      out.push('<rect width="480" height="300" fill="#EBD9B4"/>');
      out.push('<path d="M0 300V206q130-26 250 0t230 0v94z" fill="#C9A86A"/>');
      out.push('<g><rect x="150" y="60" width="16" height="180" rx="6" fill="#7A4B2E"/>' +
        '<g fill="#3E8E5A"><ellipse cx="120" cy="96" rx="34" ry="16" transform="rotate(-22 120 96)"/><ellipse cx="196" cy="106" rx="34" ry="16" transform="rotate(22 196 106)"/><ellipse cx="126" cy="150" rx="30" ry="14" transform="rotate(-14 126 150)"/><ellipse cx="190" cy="158" rx="30" ry="14" transform="rotate(14 190 158)"/></g>' +
        '<g fill="#C97A2B"><ellipse cx="158" cy="132" rx="11" ry="18"/><ellipse cx="164" cy="186" rx="10" ry="16"/><ellipse cx="150" cy="100" rx="9" ry="15"/></g>' +
        '<g stroke="#8B6B45" stroke-width="3" fill="none"><path d="M158 114v36M164 170v32"/></g></g>');
      out.push('<g><ellipse cx="336" cy="246" rx="44" ry="12" fill="#6B4A2E"/><path d="M300 244h72l-8 22h-56z" fill="#F6E7CF"/>' +
        '<ellipse cx="336" cy="244" rx="34" ry="8" fill="#7A4B2E"/><g fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".8"><path d="M322 214q-8-14 2-24"/><path d="M346 216q-6-12 2-20"/></g></g>');
    } else if (K === "food") {
      out.push('<rect width="480" height="300" fill="#F6DFC0"/>');
      out.push('<path d="M0 300v-70q160-24 300 0t180 0v70z" fill="#C9A86A"/>');
      out.push('<rect y="230" width="480" height="70" fill="#A9855B"/>');
      out.push('<g><ellipse cx="240" cy="222" rx="120" ry="24" fill="#F6E7CF"/><ellipse cx="240" cy="214" rx="112" ry="20" fill="#E9C46A"/>' +
        '<g fill="#C97A2B"><circle cx="196" cy="206" r="14"/><circle cx="244" cy="212" r="12"/><circle cx="286" cy="204" r="13"/></g>' +
        '<g fill="#4E9E4A"><circle cx="214" cy="196" r="5"/><circle cx="268" cy="200" r="5"/></g></g>');
      out.push('<g><rect x="356" y="192" width="56" height="30" rx="8" fill="#E4572E"/><rect x="364" y="184" width="40" height="10" rx="5" fill="#F2A65A"/></g>');
      out.push('<g fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".8"><path d="M212 150q-10-18 2-30"/><path d="M244 146q-8-16 2-26"/><path d="M276 152q-10-18 2-28"/></g>');
    } else if (K === "desert") {
      out.push(sun(390, 52, 34, "#FFD27A"));
      out.push('<path d="M0 300V214q110-44 220-8t260 2v92z" fill="#E9CB90"/>');
      out.push('<path d="M0 300v-54q140-32 280 0t200-4v58z" fill="#D9B171"/>');
      out.push('<g fill="#5E8B4E"><rect x="120" y="150" width="18" height="80" rx="9"/><rect x="96" y="176" width="26" height="12" rx="6"/><rect x="102" y="166" width="12" height="12" rx="6"/><rect x="132" y="190" width="24" height="12" rx="6"/></g>');
      out.push('<g fill="#5E8B4E"><rect x="330" y="196" width="14" height="58" rx="7"/><rect x="318" y="214" width="18" height="10" rx="5"/></g>');
      out.push('<g fill="#D9B171"><path d="M0 300v-20q120-14 240 0t240-4v24z"/></g>');
    } else if (K === "clock") {
      out.push(clouds(90, 44, 0.9), clouds(390, 60, 0.7), birds(60, 90, 1));
      out.push('<rect y="240" width="480" height="60" fill="' + p.ground + '"/>');
      out.push('<g><rect x="196" y="60" width="76" height="182" fill="#C9B88C"/>' +
        '<rect x="188" y="52" width="92" height="16" fill="#B9A77B"/>' +
        '<path d="M232 18l26 36h-52z" fill="#7C8C6B"/><rect x="228" y="8" width="8" height="14" fill="#6B7A5B"/>' +
        '<circle cx="234" cy="88" r="24" fill="#F6EEDD"/><circle cx="234" cy="88" r="20" fill="#FDFBF7" stroke="#8B6B45" stroke-width="2"/>' +
        '<path d="M234 88V74M234 88l10 8" stroke="#3A3A3A" stroke-width="2.6" stroke-linecap="round"/>' +
        '<g fill="#9C8F6B"><rect x="206" y="132" width="12" height="34" rx="6"/><rect x="250" y="132" width="12" height="34" rx="6"/><rect x="206" y="184" width="12" height="34" rx="6"/><rect x="250" y="184" width="12" height="34" rx="6"/></g></g>');
      out.push('<g fill="#5B6B5A" opacity=".8"><rect x="330" y="196" width="90" height="44"/><path d="M320 196h110l-12-14H332z"/></g>');
    } else if (K === "bus") {
      out.push(clouds(100, 40, 0.8), birds(400, 60, 1));
      out.push('<path d="M0 300V232q140-18 260-2t220 0v70z" fill="' + p.ground + '"/>');
      out.push('<rect y="262" width="480" height="38" fill="#6E6E6E"/>');
      out.push('<g><rect x="110" y="140" width="240" height="104" rx="14" fill="#D62828"/>' +
        '<rect x="110" y="140" width="240" height="18" rx="9" fill="#B01E1E"/>' +
        '<g fill="#BFE3F2"><rect x="126" y="166" width="46" height="30" rx="5"/><rect x="180" y="166" width="46" height="30" rx="5"/><rect x="234" y="166" width="46" height="30" rx="5"/><rect x="288" y="166" width="46" height="30" rx="5"/>' +
        '<rect x="126" y="204" width="46" height="26" rx="4"/><rect x="288" y="204" width="46" height="26" rx="4"/></g>' +
        '<rect x="182" y="204" width="42" height="40" rx="4" fill="#F2C14E"/><rect x="232" y="204" width="42" height="40" rx="4" fill="#F2C14E"/>' +
        '<circle cx="152" cy="248" r="16" fill="#2A2A2A"/><circle cx="152" cy="248" r="7" fill="#B9B3A6"/>' +
        '<circle cx="310" cy="248" r="16" fill="#2A2A2A"/><circle cx="310" cy="248" r="7" fill="#B9B3A6"/></g>');
      out.push('<g fill="#3F5A6B" opacity=".85"><rect x="20" y="196" width="70" height="60"/><rect x="396" y="180" width="70" height="76"/></g>');
      out.push('<g fill="#FDFBF7" opacity=".9"><rect x="30" y="204" width="14" height="14"/><rect x="52" y="204" width="14" height="14"/><rect x="410" y="190" width="14" height="14"/><rect x="432" y="190" width="14" height="14"/></g>');
    } else if (K === "museum") {
      out.push(clouds(110, 42, 0.85), clouds(370, 52, 0.7));
      out.push('<path d="M0 300V222q150-22 270-2t210 2v78z" fill="' + p.ground + '"/>');
      out.push('<rect x="60" y="132" width="360" height="96" fill="#E9E2D2"/>');
      out.push('<path d="M52 132l188-62 188 62z" fill="#D9D0BC"/>');
      out.push('<g fill="#F6EEDD"><rect x="88" y="150" width="26" height="78"/><rect x="146" y="150" width="26" height="78"/><rect x="204" y="150" width="26" height="78"/><rect x="262" y="150" width="26" height="78"/><rect x="320" y="150" width="26" height="78"/><rect x="378" y="150" width="26" height="78"/></g>');
      out.push('<g fill="#C9BFA8"><rect x="84" y="142" width="34" height="10"/><rect x="142" y="142" width="34" height="10"/><rect x="200" y="142" width="34" height="10"/><rect x="258" y="142" width="34" height="10"/><rect x="316" y="142" width="34" height="10"/><rect x="374" y="142" width="34" height="10"/></g>');
      out.push('<g fill="#B0553F"><rect x="40" y="228" width="400" height="10" rx="4"/></g>');
    } else if (K === "theater") {
      out.push('<rect width="480" height="300" fill="#3A2A3E"/>');
      out.push('<g fill="#8B2E3A"><path d="M0 0h480v54q-60 22-120 4t-120 6-120-6-120 12z"/></g>');
      out.push('<g fill="#B03A48"><path d="M20 0h60v40q-30 14-60 6z"/><path d="M140 0h60v36q-30 12-60 4z"/><path d="M280 0h60v38q-30 12-60 4z"/><path d="M400 0h60v42q-30 14-60 6z"/></g>');
      out.push('<g fill="#5B3A22"><rect x="60" y="150" width="360" height="130"/></g>');
      out.push('<g fill="#C9A86A"><rect x="60" y="150" width="360" height="14"/><rect x="88" y="164" width="16" height="116"/><rect x="184" y="164" width="16" height="116"/><rect x="280" y="164" width="16" height="116"/><rect x="376" y="164" width="16" height="116"/></g>');
      out.push('<g fill="#F2C14E"><circle cx="240" cy="106" r="26"/><path d="M240 80v52M214 106h52" stroke="#B89A38" stroke-width="2"/></g>');
      out.push('<g fill="#FDFBF7" opacity=".18"><rect y="250" width="480" height="50"/></g>');
    } else if (K === "train") {
      out.push(clouds(90, 44, 0.9), clouds(380, 36, 0.7));
      out.push('<path d="M0 300V216q130-24 250 0t230 0v84z" fill="' + p.ground + '"/>');
      out.push('<g fill="#6E6E6E"><rect y="252" width="480" height="10"/><rect y="266" width="480" height="6"/></g>');
      out.push('<g><rect x="120" y="150" width="170" height="86" rx="10" fill="#2F4A5B"/><rect x="120" y="142" width="170" height="16" rx="8" fill="#22323D"/>' +
        '<rect x="196" y="106" width="40" height="46" fill="#3A5A6B"/><rect x="186" y="98" width="60" height="12" rx="6" fill="#2A3F4A"/>' +
        '<g fill="#BFE3F2"><rect x="138" y="166" width="30" height="26" rx="4"/><rect x="180" y="166" width="30" height="26" rx="4"/><rect x="222" y="166" width="30" height="26" rx="4"/></g>' +
        '<circle cx="150" cy="240" r="20" fill="#B03A3A"/><circle cx="150" cy="240" r="8" fill="#E9E2D2"/>' +
        '<circle cx="240" cy="240" r="20" fill="#B03A3A"/><circle cx="240" cy="240" r="8" fill="#E9E2D2"/>' +
        '<path d="M290 200h110v36H300z" fill="#7A5230"/><circle cx="330" cy="240" r="16" fill="#8B6B45"/><circle cx="380" cy="240" r="16" fill="#8B6B45"/></g>');
      out.push('<g fill="#FDFBF7" opacity=".8"><circle cx="208" cy="80" r="14"/><circle cx="228" cy="62" r="18"/><circle cx="206" cy="44" r="13"/><circle cx="240" cy="34" r="10"/></g>');
    } else if (K === "bridge") {
      out.push(clouds(110, 40, 0.85), birds(380, 70, 1));
      out.push('<rect y="196" width="480" height="104" fill="' + p.water + '"/>');
      out.push('<g fill="#8C9AA8"><rect x="120" y="96" width="50" height="112"/><rect x="310" y="96" width="50" height="112"/><path d="M116 96l29-24 29 24z"/><path d="M306 96l29-24 29 24z"/></g>');
      out.push('<g fill="#B7C2CC"><rect x="100" y="150" width="280" height="10"/><rect x="100" y="128" width="280" height="6"/></g>');
      out.push('<g stroke="#B7C2CC" stroke-width="4" fill="none"><path d="M120 128q60-40 120 0"/><path d="M240 128q60-40 120 0"/></g>');
      out.push('<g fill="#5B4632"><rect x="80" y="230" width="90" height="12" rx="5"/><rect x="290" y="248" width="110" height="10" rx="5"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2.4" opacity=".7"><path d="M60 260q22-8 44 0" fill="none"/><path d="M340 276q22-8 44 0" fill="none"/><path d="M180 268q22-8 44 0" fill="none"/></g>');
    } else if (K === "tower") {
      out.push(clouds(100, 46, 0.9), clouds(390, 44, 0.7), birds(70, 96, 1));
      out.push('<path d="M0 300V232q150-20 280 0t200 0v68z" fill="' + p.ground + '"/>');
      out.push('<g fill="#7A6E5B"><path d="M240 26l10 0 24 182 20 8-12 60h-74l-12-60 20-8z" opacity=".95"/></g>');
      out.push('<g stroke="#5B5142" stroke-width="3" fill="none"><path d="M236 94h26M230 138h38M224 186h50M218 226h62M240 34l8 90M252 34l-6 90"/></g>');
      out.push('<g fill="#6B6152"><rect x="218" y="94" width="62" height="8" rx="3"/><rect x="204" y="182" width="90" height="8" rx="3"/><rect x="196" y="228" width="106" height="10" rx="4"/></g>');
      out.push('<g fill="#3E8E5A"><ellipse cx="90" cy="256" rx="46" ry="16"/><ellipse cx="400" cy="262" rx="52" ry="18"/></g>');
    } else if (K === "cafe") {
      out.push(clouds(110, 40, 0.8), clouds(380, 52, 0.6));
      out.push('<path d="M0 300V224q150-20 280 0t200 0v76z" fill="' + p.ground + '"/>');
      out.push('<g><rect x="60" y="150" width="140" height="80" fill="#F2E3C9"/><rect x="60" y="142" width="140" height="14" fill="#C0504D"/><g fill="#9AD3E8"><rect x="76" y="176" width="30" height="30" rx="3"/><rect x="120" y="176" width="30" height="30" rx="3"/></g></g>');
      out.push('<g><rect x="300" y="192" width="110" height="8" rx="4" fill="#B4813F"/><rect x="312" y="200" width="8" height="40" fill="#8B6B45"/><rect x="390" y="200" width="8" height="40" fill="#8B6B45"/>' +
        '<ellipse cx="352" cy="190" rx="14" ry="5" fill="#FDFBF7"/><rect x="344" y="180" width="16" height="10" rx="4" fill="#FDFBF7"/></g>');
      out.push('<g><path d="M300 150h26v-10q0-8-13-8t-13 8z" fill="#E4572E"/><rect x="306" y="120" width="4" height="18" fill="#7A4B2E"/><path d="M296 120h24l-12-12z" fill="#C0504D"/></g>');
      out.push('<g fill="#FDFBF7" opacity=".7"><circle cx="120" cy="252" r="3"/><circle cx="440" cy="244" r="3"/></g>');
    } else if (K === "louvre") {
      out.push(clouds(90, 42, 0.8), clouds(370, 50, 0.7));
      out.push('<path d="M0 300V226q150-22 270 0t210 0v74z" fill="' + p.ground + '"/>');
      out.push('<g><rect x="40" y="140" width="400" height="86" fill="#D9D0BC"/><path d="M30 140l70-34 70 34z" fill="#B9A77B"/><path d="M240 140l70-34 70 34z" fill="#B9A77B"/>' +
        '<g fill="#F6EEDD"><rect x="70" y="158" width="22" height="68"/><rect x="120" y="158" width="22" height="68"/><rect x="170" y="158" width="22" height="68"/><rect x="240" y="158" width="22" height="68"/><rect x="290" y="158" width="22" height="68"/><rect x="340" y="158" width="22" height="68"/><rect x="390" y="158" width="22" height="68"/></g></g>');
      out.push('<g><path d="M204 226l36-46 36 46z" fill="#9AD3E8" opacity=".85" stroke="#6FA9BF" stroke-width="2"/><path d="M220 226l20-30 20 30z" fill="#CFEFF7" opacity=".8"/></g>');
      out.push('<g fill="#F2C14E" opacity=".5"><circle cx="240" cy="200" r="40"/></g>');
    } else if (K === "art") {
      out.push('<rect width="480" height="300" fill="#E9DCC6"/>');
      out.push('<path d="M0 300v-50q150-18 280 0t200 0v50z" fill="#C9A86A"/>');
      out.push('<g><rect x="130" y="96" width="140" height="110" fill="#FDFBF7" stroke="#8B6B45" stroke-width="6"/><rect x="146" y="112" width="108" height="78" fill="#BFE3F2"/>' +
        '<circle cx="182" cy="142" r="12" fill="#F2C14E"/><path d="M146 190l34-30 24 20 22-16 28 26z" fill="#4E9E4A"/></g>');
      out.push('<g stroke="#8B6B45" stroke-width="6"><path d="M200 206v70M160 276h80"/></g>');
      out.push('<g><ellipse cx="356" cy="210" rx="46" ry="14" fill="#B4813F"/><ellipse cx="356" cy="204" rx="42" ry="12" fill="#D9A65B"/>' +
        '<circle cx="340" cy="200" r="7" fill="#D62828"/><circle cx="360" cy="196" r="7" fill="#1D4ED8"/><circle cx="376" cy="204" r="7" fill="#F2C14E"/></g>');
      out.push('<g fill="#8B6B45"><rect x="424" y="150" width="10" height="70" rx="5" transform="rotate(14 429 185)"/></g>');
    } else if (K === "colosseum") {
      out.push(clouds(100, 44, 0.85), birds(60, 84, 1));
      out.push('<path d="M0 300V226q150-22 270 0t210 0v74z" fill="' + p.ground + '"/>');
      out.push('<g><path d="M60 226V140q0-34 90-34t90 34v86z" fill="#D8C08E"/><path d="M240 226v-70q0-26 80-26t80 26v70z" fill="#C9AF7D"/></g>');
      out.push('<g fill="#B08F5E"><rect x="60" y="152" width="180" height="10"/><rect x="60" y="186" width="180" height="10"/><rect x="240" y="160" width="160" height="10"/><rect x="240" y="194" width="160" height="10"/></g>');
      out.push('<g fill="#F2E6C8"><rect x="78" y="164" width="20" height="20" rx="8"/><rect x="112" y="164" width="20" height="20" rx="8"/><rect x="146" y="164" width="20" height="20" rx="8"/><rect x="180" y="164" width="20" height="20" rx="8"/><rect x="214" y="164" width="20" height="20" rx="8"/>' +
        '<rect x="258" y="172" width="18" height="18" rx="7"/><rect x="290" y="172" width="18" height="18" rx="7"/><rect x="322" y="172" width="18" height="18" rx="7"/><rect x="354" y="172" width="18" height="18" rx="7"/></g>');
      out.push('<g fill="#F2E6C8"><rect x="78" y="198" width="20" height="20" rx="8"/><rect x="112" y="198" width="20" height="20" rx="8"/><rect x="146" y="198" width="20" height="20" rx="8"/><rect x="180" y="198" width="20" height="20" rx="8"/><rect x="214" y="198" width="20" height="20" rx="8"/></g>');
      out.push('<g fill="#A9855B" opacity=".6"><path d="M60 226h180v14H60z"/></g>');
    } else if (K === "pisa") {
      out.push(clouds(100, 44, 0.85), clouds(380, 56, 0.7));
      out.push('<path d="M0 300V230q150-20 280 0t200 0v70z" fill="' + p.ground + '"/>');
      out.push('<g transform="rotate(-13 250 230)"><rect x="214" y="140" width="66" height="92" fill="#F2E6C8"/>' +
        '<g fill="#D8C9A4"><rect x="214" y="152" width="66" height="7"/><rect x="214" y="170" width="66" height="7"/><rect x="214" y="188" width="66" height="7"/><rect x="214" y="206" width="66" height="7"/></g>' +
        '<rect x="222" y="118" width="50" height="24" fill="#F6EEDD"/><rect x="230" y="100" width="34" height="20" fill="#F2E6C8"/>' +
        '<g fill="#B9A77B"><circle cx="247" cy="110" r="4"/><circle cx="236" cy="110" r="4"/><circle cx="258" cy="110" r="4"/></g></g>');
      out.push('<g fill="#3E8E5A"><ellipse cx="90" cy="256" rx="52" ry="16"/><ellipse cx="400" cy="262" rx="48" ry="14"/></g>');
      out.push('<g fill="#FDFBF7" opacity=".5"><circle cx="150" cy="120" r="4"/><circle cx="330" cy="90" r="3"/></g>');
    } else if (K === "gondola") {
      out.push(clouds(100, 40, 0.8), birds(370, 66, 1));
      out.push('<rect y="150" width="480" height="150" fill="' + p.water + '"/>');
      out.push('<g fill="#E9DCC6"><rect x="0" y="96" width="130" height="70"/><rect x="150" y="76" width="90" height="90"/><rect x="330" y="86" width="150" height="80"/></g>');
      out.push('<g fill="#C9A86A"><rect x="0" y="158" width="130" height="10"/><rect x="150" y="158" width="90" height="10"/><rect x="330" y="158" width="150" height="10"/></g>');
      out.push('<g fill="#9AD3E8"><rect x="18" y="112" width="20" height="30" rx="8"/><rect x="52" y="112" width="20" height="30" rx="8"/><rect x="168" y="96" width="18" height="28" rx="8"/><rect x="196" y="96" width="18" height="28" rx="8"/><rect x="352" y="104" width="20" height="28" rx="8"/><rect x="390" y="104" width="20" height="28" rx="8"/></g>');
      out.push('<g><path d="M150 232q70 22 150 0l-16 20q-60 14-118 0z" fill="#2A2A2A"/><path d="M226 210v-40" stroke="#6B4A2E" stroke-width="4"/><path d="M210 176h32l-16-16z" fill="#FDFBF7"/></g>');
      out.push('<g stroke="#4E9DBF" stroke-width="2.4" opacity=".6"><path d="M60 268q24-8 48 0" fill="none"/><path d="M330 280q24-8 48 0" fill="none"/></g>');
    } else if (K === "sphinx") {
      out.push(sun(392, 50, 30, "#FFD27A"));
      out.push('<path d="M0 300V214q120-30 250-4t230 4v86z" fill="#E2C28A"/>');
      out.push('<g fill="#D9B87A"><path d="M120 214l50-96 50 96z"/><path d="M250 214l38-70 38 70z"/></g>');
      out.push('<g fill="#C9A46A"><ellipse cx="230" cy="252" rx="86" ry="30"/><rect x="286" y="212" width="44" height="46" rx="14"/><path d="M286 214h44l-8-18h-28z" fill="#B48F58"/>' +
        '<circle cx="300" cy="228" r="3" fill="#5B4632"/><circle cx="318" cy="228" r="3" fill="#5B4632"/><path d="M300 240h20" stroke="#5B4632" stroke-width="2"/></g>');
      out.push('<g fill="#D9B87A"><ellipse cx="120" cy="262" rx="60" ry="18"/></g>');
    } else if (K === "nile") {
      out.push(sun(392, 50, 30, "#FFD27A"), clouds(110, 44, 0.7, 0.5));
      out.push('<path d="M0 300V206q130-26 250 0t230 0v94z" fill="#E2C28A"/>');
      out.push('<g fill="#D9B87A"><path d="M300 206l60-104 60 104z"/><path d="M374 206l44-72 44 72z"/></g>');
      out.push('<g fill="' + p.water + '"><path d="M0 300V236q130-22 240 4t240-6v66z"/></g>');
      out.push('<g fill="#7FC7DE" opacity=".45"><path d="M0 300v-42q140-16 250 4t230-8v46z"/></g>');
      out.push(palm(90, 250, 1.1), palm(150, 258, 0.9), palm(400, 254, 1));
      out.push('<g><path d="M240 230q40 10 80 0l-10 14q-30 8-60 0z" fill="#FDFBF7"/><path d="M296 202v28" stroke="#6B4A2E" stroke-width="3"/><path d="M282 204h28l-14-18z" fill="#F2C14E"/></g>');
    } else if (K === "tomb") {
      out.push('<rect width="480" height="300" fill="#3A2E22"/>');
      out.push('<g fill="#C9A86A"><rect x="40" y="40" width="400" height="230" rx="6"/></g>');
      out.push('<g fill="#B48F58"><rect x="60" y="60" width="360" height="190" rx="4"/></g>');
      out.push('<g fill="#3A2E22" opacity=".85"><rect x="90" y="80" width="300" height="6"/><rect x="90" y="220" width="300" height="6"/></g>');
      out.push('<g fill="#E2C28A"><g><ellipse cx="140" cy="130" rx="14" ry="18"/><circle cx="140" cy="120" r="5"/><path d="M126 150h28" stroke="#E2C28A" stroke-width="4"/></g>' +
        '<g><path d="M220 112l10 18-10 18-10-18z"/><circle cx="220" cy="130" r="4"/></g>' +
        '<g><rect x="270" y="112" width="8" height="36"/><circle cx="274" cy="106" r="6"/><path d="M262 130h24" stroke="#E2C28A" stroke-width="4"/></g>' +
        '<g><ellipse cx="340" cy="124" rx="16" ry="8"/><path d="M324 124q16 20 32 0" fill="none" stroke="#E2C28A" stroke-width="3"/></g></g>');
      out.push('<g fill="#E2C28A" opacity=".9"><path d="M120 190q20-14 40 0t40 0 40 0 40 0 40 0" fill="none" stroke="#E2C28A" stroke-width="4"/></g>');
      out.push('<g fill="#F2A65A"><circle cx="86" cy="60" r="10" opacity=".8"/><circle cx="86" cy="60" r="20" opacity=".22"/></g>');
    } else if (K === "market") {
      out.push(sun(400, 48, 22));
      out.push('<path d="M0 300V218q150-22 280 0t200 0v82z" fill="#D9B87A"/>');
      out.push('<g><rect x="30" y="150" width="150" height="80" fill="#F2E3C9"/><path d="M20 150h170l-20-30H40z" fill="#C0504D"/><g fill="#C0504D"><rect x="20" y="150" width="170" height="8"/></g></g>');
      out.push('<g><rect x="300" y="140" width="150" height="90" fill="#F2E3C9"/><path d="M290 140h170l-20-30H310z" fill="#0F766E"/><g fill="#0F766E"><rect x="290" y="140" width="170" height="8"/></g></g>');
      out.push('<g fill="#C97A2B"><circle cx="70" cy="206" r="9"/><circle cx="94" cy="206" r="9"/><circle cx="118" cy="206" r="9"/><circle cx="142" cy="206" r="9"/></g>');
      out.push('<g fill="#D62828"><rect x="320" y="196" width="26" height="20" rx="3"/><rect x="352" y="196" width="26" height="20" rx="3"/><rect x="384" y="196" width="26" height="20" rx="3"/></g>');
      out.push('<g fill="#8B6B45"><rect x="200" y="228" width="90" height="8" rx="4"/><rect x="212" y="236" width="8" height="26"/><rect x="270" y="236" width="8" height="26"/></g>');
    } else if (K === "palace") {
      out.push(clouds(110, 42, 0.85), clouds(380, 52, 0.7), birds(60, 88, 1));
      out.push('<path d="M0 300V214q150-24 280 0t200 0v86z" fill="' + p.ground + '"/>');
      out.push('<g fill="#8FA6B8" opacity=".8"><path d="M0 214l70-54 70 54z"/><path d="M320 214l70-46 70 46z"/></g>');
      out.push('<g><rect x="130" y="160" width="220" height="62" fill="#B0553F"/><rect x="150" y="176" width="34" height="46" fill="#8B3A32"/><rect x="296" y="176" width="34" height="46" fill="#8B3A32"/>' +
        '<rect x="200" y="180" width="80" height="42" fill="#8B3A32"/></g>');
      out.push('<g fill="#3F5A6B"><path d="M112 160q68-34 128-34t128 34l-14 14q-52-26-114-26t-114 26z"/>' +
        '<path d="M112 162q28 16 64 16t72-14 72 14 64-16q-10 22-64 26t-72-12-72 12-64-26z"/></g>');
      out.push('<g fill="#6B7A5B"><rect x="236" y="60" width="8" height="70"/><rect x="220" y="128" width="40" height="10"/></g>');
      out.push('<g fill="#F2C14E"><circle cx="240" cy="72" r="12"/></g>');
      out.push('<g fill="#8FA6B8" opacity=".5"><rect y="240" width="480" height="8"/></g>');
    } else if (K === "book") {
      out.push('<rect width="480" height="300" fill="#F2E3C9"/>');
      out.push('<g fill="#E4572E" opacity=".18"><circle cx="80" cy="60" r="60"/><circle cx="420" cy="250" r="80"/></g>');
      out.push('<g><path d="M110 100q60-22 120 0v130q-60-22-120 0z" fill="#FDFBF7" stroke="#8B6B45" stroke-width="4"/>' +
        '<path d="M250 100q60-22 120 0v130q-60-22-120 0z" fill="#FDFBF7" stroke="#8B6B45" stroke-width="4"/>' +
        '<path d="M240 104v132" stroke="#8B6B45" stroke-width="5"/></g>');
      out.push('<g stroke="#3A3A3A" stroke-width="2" opacity=".55"><path d="M130 122h80M130 140h80M130 158h60M270 122h80M270 140h80M270 158h60"/></g>');
      out.push('<g fill="#D62828"><circle cx="360" cy="188" r="12"/></g>');
      out.push('<g fill="#8B6B45"><rect x="396" y="86" width="8" height="110" rx="4" transform="rotate(12 400 140)"/><path d="M392 192l16 22-24-6z" fill="#5B4632"/></g>');
    } else if (K === "namsan") {
      out.push(clouds(110, 40, 0.8), clouds(380, 56, 0.6), birds(70, 90, 1));
      out.push('<path d="M0 300V218q120-40 240-8t240 2v88z" fill="#7FA06B"/>');
      out.push('<g fill="#5B7A52"><path d="M120 218l60-66 60 66z"/></g>');
      out.push('<g><rect x="230" y="80" width="20" height="112" fill="#C9D3DC"/><rect x="222" y="96" width="36" height="18" rx="6" fill="#E9E2D2"/><circle cx="240" cy="70" r="16" fill="#C9D3DC"/><rect x="236" y="46" width="8" height="26" fill="#9AA8A0"/></g>');
      out.push('<g fill="#B9C2CC"><rect x="150" y="200" width="30" height="60"/><rect x="300" y="186" width="34" height="74"/><rect x="356" y="204" width="26" height="56"/></g>');
      out.push('<g fill="#9AD3E8" opacity=".7"><rect x="154" y="208" width="22" height="10"/><rect x="304" y="194" width="26" height="10"/></g>');
      out.push('<g fill="#4E9DBF" opacity=".55"><path d="M0 300v-40q120-14 240 2t240-6v44z"/></g>');
    } else if (K === "flower") {
      out.push(sun(390, 50, 24), clouds(110, 44, 0.8));
      out.push('<path d="M0 300V214q140-26 260 0t220 0v86z" fill="' + p.ground + '"/>');
      out.push('<g><g stroke="#3E8E5A" stroke-width="5" fill="none"><path d="M120 278V180M240 278V164M360 278V188"/></g>' +
        '<g fill="#E765A8"><g><circle cx="120" cy="164" r="12"/><circle cx="104" cy="176" r="12"/><circle cx="136" cy="176" r="12"/><circle cx="110" cy="150" r="10"/><circle cx="132" cy="152" r="10"/><circle cx="120" cy="170" r="7" fill="#F7D9D3"/></g>' +
        '<g><circle cx="240" cy="146" r="13"/><circle cx="222" cy="160" r="13"/><circle cx="258" cy="160" r="13"/><circle cx="228" cy="132" r="11"/><circle cx="252" cy="134" r="11"/><circle cx="240" cy="154" r="8" fill="#F7D9D3"/></g>' +
        '<g><circle cx="360" cy="170" r="12"/><circle cx="344" cy="182" r="12"/><circle cx="376" cy="182" r="12"/><circle cx="350" cy="156" r="10"/><circle cx="372" cy="158" r="10"/><circle cx="360" cy="176" r="7" fill="#F7D9D3"/></g></g>' +
        '<g fill="#3E8E5A"><ellipse cx="86" cy="216" rx="26" ry="10" transform="rotate(-24 86 216)"/><ellipse cx="276" cy="206" rx="26" ry="10" transform="rotate(20 276 206)"/><ellipse cx="330" cy="232" rx="24" ry="9" transform="rotate(-16 330 232)"/></g></g>');
      out.push('<g>' + flag(cid, 60, 120, 0.9) + '</g>');
    } else {
      out.push(sun(390, 52, 24), clouds(110, 46, 0.9));
      out.push('<path d="M0 300V214q140-26 260 0t220 0v86z" fill="' + p.ground + '"/>');
      out.push(mapleTree(120, 252, 1.1), mapleTree(360, 258, 1.0));
    }
    out.push("</svg>");
    return out.join("");
  }

  /* ---------- 표정 있는 동물 캐릭터 ---------- */
  var SPECIES_COLORS = {
    rabbit: ["#F3E7DA", "#F7D9D3", "#FFF8F1"],
    bear: ["#B4835A", "#C9986D", "#EBD3B8"],
    fox: ["#E8834B", "#F4A471", "#FFF0E2"],
    squirrel: ["#C89660", "#E0B584", "#F7E9D4"],
    owl: ["#9A8168", "#B79C80", "#E8DCCB"],
    dog: ["#E2C79E", "#CBAE83", "#FFF6E7"],
    cat: ["#B9B3AB", "#D6CFC6", "#F6F1EA"],
    beaver: ["#8E6547", "#A87C5A", "#DCC0A0"]
  };

  function char(species, expr, size) {
    var c = SPECIES_COLORS[species] || SPECIES_COLORS.rabbit;
    var fur = c[0], ear = c[1], belly = c[2];
    var id = uid("ch");
    var ears = "", extra = "", eyes = "", mouth = "", brows = "";
    var e = expr || "joy";

    if (species === "rabbit") {
      ears = '<ellipse cx="30" cy="34" rx="9" ry="30" fill="' + fur + '" transform="rotate(-8 30 34)"/>' +
        '<ellipse cx="74" cy="34" rx="9" ry="30" fill="' + fur + '" transform="rotate(8 74 34)"/>' +
        '<ellipse cx="31" cy="36" rx="4.4" ry="21" fill="' + ear + '" transform="rotate(-8 31 36)"/>' +
        '<ellipse cx="73" cy="36" rx="4.4" ry="21" fill="' + ear + '" transform="rotate(8 73 36)"/>';
    } else if (species === "bear") {
      ears = '<circle cx="22" cy="40" r="14" fill="' + fur + '"/><circle cx="82" cy="40" r="14" fill="' + fur + '"/>' +
        '<circle cx="22" cy="40" r="7" fill="' + ear + '"/><circle cx="82" cy="40" r="7" fill="' + ear + '"/>';
    } else if (species === "fox") {
      ears = '<path d="M18 48L12 6l30 22z" fill="' + fur + '"/><path d="M86 48l6-42-30 22z" fill="' + fur + '"/>' +
        '<path d="M22 42l-4-24 18 14z" fill="' + ear + '"/><path d="M82 42l4-24-18 14z" fill="' + ear + '"/>';
    } else if (species === "squirrel") {
      ears = '<path d="M26 44L22 18l18 14z" fill="' + fur + '"/><path d="M78 44l4-26-18 14z" fill="' + fur + '"/>' +
        '<path d="M90 92q22-8 18-34-4 20-22 22z" fill="' + ear + '"/>';
    } else if (species === "owl") {
      ears = '<path d="M22 44L14 12l24 18z" fill="' + fur + '"/><path d="M82 44l8-32-24 18z" fill="' + fur + '"/>';
      extra += '<circle cx="36" cy="70" r="19" fill="' + belly + '"/><circle cx="68" cy="70" r="19" fill="' + belly + '"/>';
    } else if (species === "dog") {
      ears = '<ellipse cx="16" cy="66" rx="10" ry="24" fill="' + ear + '" transform="rotate(-14 16 66)"/>' +
        '<ellipse cx="88" cy="66" rx="10" ry="24" fill="' + ear + '" transform="rotate(14 88 66)"/>';
    } else if (species === "cat") {
      ears = '<path d="M20 46L14 12l26 20z" fill="' + fur + '"/><path d="M84 46l6-34-26 20z" fill="' + fur + '"/>' +
        '<path d="M24 42l-3-18 13 11z" fill="' + ear + '"/><path d="M80 42l3-18-13 11z" fill="' + ear + '"/>';
    } else {
      ears = '<circle cx="24" cy="46" r="9" fill="' + ear + '"/><circle cx="80" cy="46" r="9" fill="' + ear + '"/>';
    }

    if (e === "wow" || e === "surprised") {
      eyes = '<g><circle cx="40" cy="66" r="9" fill="#FFFFFF"/><circle cx="64" cy="66" r="9" fill="#FFFFFF"/>' +
        '<circle cx="40" cy="67" r="4.2" fill="#2A2A2A"/><circle cx="64" cy="67" r="4.2" fill="#2A2A2A"/>' +
        '<circle cx="41.6" cy="65.4" r="1.5" fill="#FFFFFF"/><circle cx="65.6" cy="65.4" r="1.5" fill="#FFFFFF"/></g>';
      brows = '<path d="M31 52q9-5 17-1M56 51q8-4 17 1" stroke="#3A2A20" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      mouth = '<ellipse cx="52" cy="88" rx="7" ry="8" fill="#B25B4B"/><ellipse cx="52" cy="92" rx="4" ry="3.6" fill="#F07C86"/>';
    } else if (e === "joy") {
      eyes = '<path d="M32 66q8-9 16 0M56 66q8-9 16 0" stroke="#2A2A2A" stroke-width="3" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M40 82q12 12 24 0" stroke="#B25B4B" stroke-width="3" fill="none" stroke-linecap="round"/>';
      extra += '<circle cx="26" cy="78" r="5" fill="#F7A8A0" opacity=".5"/><circle cx="78" cy="78" r="5" fill="#F7A8A0" opacity=".5"/>';
    } else if (e === "curious") {
      eyes = '<g><circle cx="40" cy="66" r="7.4" fill="#FFFFFF"/><circle cx="65" cy="66" r="9" fill="#FFFFFF"/>' +
        '<circle cx="41" cy="67" r="3.6" fill="#2A2A2A"/><circle cx="66" cy="67" r="4.4" fill="#2A2A2A"/></g>';
      brows = '<path d="M32 52q8-4 15 0M64 50q9-6 17-2" stroke="#3A2A20" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      mouth = '<ellipse cx="52" cy="88" rx="4.6" ry="5.6" fill="#B25B4B"/>';
      extra += '<text x="92" y="44" font-size="30" font-weight="900" fill="#3B82C4" opacity=".9">?</text>';
    } else if (e === "sparkle") {
      eyes = '<g fill="#2A2A2A"><path d="M40 58l2.6 6.4 6.4 2.6-6.4 2.6L40 76l-2.6-6.4L31 67l6.4-2.6z"/>' +
        '<path d="M64 58l2.6 6.4 6.4 2.6-6.4 2.6L64 76l-2.6-6.4L55 67l6.4-2.6z"/></g>';
      mouth = '<path d="M40 82q12 13 24 0" stroke="#B25B4B" stroke-width="3" fill="none" stroke-linecap="round"/>';
      extra += '<g fill="#F2C14E"><path d="M14 46l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M88 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>';
    } else if (e === "laugh") {
      eyes = '<path d="M32 64q8-10 16 0M56 64q8-10 16 0" stroke="#2A2A2A" stroke-width="3" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M36 78q16 20 32 0z" fill="#B25B4B"/><path d="M44 88q8 6 16 0" fill="#F07C86"/>';
      extra += '<g stroke="#F2A65A" stroke-width="2.4" fill="none" opacity=".9"><path d="M8 60l10-4M8 72l10 2M96 56l-10 4"/></g>';
    } else if (e === "worried") {
      eyes = '<g><circle cx="40" cy="68" r="6.4" fill="#FFFFFF"/><circle cx="64" cy="68" r="6.4" fill="#FFFFFF"/>' +
        '<circle cx="40" cy="69" r="3.2" fill="#2A2A2A"/><circle cx="64" cy="69" r="3.2" fill="#2A2A2A"/></g>';
      brows = '<path d="M31 56q9 2 16-4M56 52q8 6 17 4" stroke="#3A2A20" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M42 88q5-5 10 0t10 0" stroke="#B25B4B" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
      extra += '<path d="M82 62q5 8 0 12-5-4 0-12z" fill="#7FC7DE"/>';
    } else if (e === "proud") {
      eyes = '<path d="M32 66q8-7 16 0M56 66q8-7 16 0" stroke="#2A2A2A" stroke-width="3" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M42 84q10 8 20 0" stroke="#B25B4B" stroke-width="3" fill="none" stroke-linecap="round"/>';
      extra += '<g fill="#F2C14E"><path d="M88 34l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z"/></g>';
    } else {
      eyes = '<circle cx="40" cy="66" r="4.2" fill="#2A2A2A"/><circle cx="64" cy="66" r="4.2" fill="#2A2A2A"/>';
      mouth = '<path d="M42 84q10 8 20 0" stroke="#B25B4B" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }

    var body = '<path d="M14 132q0-40 38-40t38 40z" fill="#2D6A4F"/>';
    return '<svg class="toon-char-svg" viewBox="0 0 104 134" width="' + size + '" height="' + Math.round(size * 134 / 104) + '" aria-hidden="true">' +
      body +
      '<g>' + ears + '</g>' +
      '<ellipse cx="52" cy="70" rx="34" ry="32" fill="' + fur + '"/>' +
      extra +
      '<ellipse cx="52" cy="94" rx="15" ry="9" fill="' + belly + '" opacity=".7"/>' +
      eyes + brows +
      '<ellipse cx="52" cy="79" rx="4.4" ry="3.4" fill="#B0576A"/>' +
      mouth +
      '<g stroke="#8B6B45" stroke-width="2" opacity=".5"><path d="M52 106v14"/></g>' +
      "</svg>";
  }

  /* ---------- 웹툰 스트립 ---------- */
  function strip(c, opts) {
    opts = opts || {};
    var out = ['<div class="toon' + (opts.compact ? " toon-compact" : "") + '">'];
    (c.panels || []).forEach(function (pn, i) {
      out.push('<figure class="toon-cut">');
      out.push('<div class="toon-bg">' + scene(pn.scene, c.id) + "</div>");
      out.push('<div class="toon-vig"></div>');
      if (pn.narr) out.push('<figcaption class="toon-narr">' + esc(pn.narr) + "</figcaption>");
      out.push('<div class="toon-char">' + char(pn.who, pn.expr, 118) + "</div>");
      if (pn.sfx) out.push('<div class="toon-sfx">' + esc(pn.sfx) + "</div>");
      out.push('<div class="toon-bubble"><span>' + esc(pn.text) + "</span></div>");
      out.push('<span class="toon-no">' + (i + 1) + "</span>");
      out.push("</figure>");
    });
    out.push("</div>");
    return out.join("");
  }

  global.Comic = { strip: strip, scene: scene, char: char, palettes: PAL };
})(window);
