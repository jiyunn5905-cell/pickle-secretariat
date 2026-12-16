/* ===========================================================
   OSS 숲마을 · art.js
   인라인 SVG 일러스트 모음 (마을 · 집 · 작물 · 꾸미기 · 펫)
   =========================================================== */
(function (global) {
  "use strict";

  var _u = 0;
  function uid(p) { _u += 1; return p + _u; }

  /* ---------- 작은 소품 ---------- */
  function cloud(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity=".85">' +
      '<ellipse cx="0" cy="0" rx="26" ry="11" fill="#FFFFFF"/>' +
      '<ellipse cx="20" cy="4" rx="17" ry="8" fill="#FFFFFF"/>' +
      '<ellipse cx="-18" cy="4" rx="14" ry="7" fill="#FFFFFF"/></g>';
  }
  function pine(x, y, s, c) {
    s = s || 1; c = c || "#2D6A4F";
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-2.6" y="-10" width="5.2" height="12" rx="2" fill="#8B6B4A"/>' +
      '<path d="M0 -56 L15 -26 H-15 Z" fill="' + c + '"/>' +
      '<path d="M0 -42 L19 -8 H-19 Z" fill="' + c + '" opacity=".9"/></g>';
  }
  function mapleTree(x, y, s, c) {
    s = s || 1; c = c || "#D62828";
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-3.4" y="-22" width="6.8" height="24" rx="3" fill="#8B6B4A"/>' +
      '<circle cx="0" cy="-34" r="17" fill="' + c + '" opacity=".95"/>' +
      '<circle cx="-13" cy="-25" r="11" fill="' + c + '" opacity=".85"/>' +
      '<circle cx="13" cy="-26" r="12" fill="' + c + '" opacity=".9"/>' +
      '<circle cx="-2" cy="-45" r="9" fill="#F26B5E" opacity=".55"/></g>';
  }
  function bush(x, y, s, c) {
    s = s || 1; c = c || "#52B788";
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<circle cx="-8" cy="0" r="9" fill="' + c + '" opacity=".9"/>' +
      '<circle cx="7" cy="1" r="10" fill="' + c + '"/>' +
      '<circle cx="0" cy="-6" r="9" fill="' + c + '" opacity=".95"/></g>';
  }
  function flagCA(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-1" y="-46" width="2.4" height="46" rx="1" fill="#9A8C7C"/>' +
      '<rect x="1" y="-44" width="34" height="22" rx="2" fill="#FFFFFF" stroke="#E7E1D6" stroke-width="1"/>' +
      '<rect x="1" y="-44" width="8" height="22" fill="#D62828"/>' +
      '<rect x="27" y="-44" width="8" height="22" fill="#D62828"/>' +
      '<path d="M18 -40 l3 5 4-2 -1.5 5 4 1.5 -4 2 2.5 4 -5-1.5 -1 5 -2-4.5 -4 1 1.5-4.5 -3.5-2 5-1 -1-4 4 2z" fill="#D62828"/></g>';
  }
  function flagKR(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-1" y="-46" width="2.4" height="46" rx="1" fill="#9A8C7C"/>' +
      '<rect x="1" y="-44" width="34" height="22" rx="2" fill="#FFFFFF" stroke="#E7E1D6" stroke-width="1"/>' +
      '<circle cx="18" cy="-33" r="6.4" fill="#1D4ED8"/>' +
      '<path d="M18 -39.2 a3.6 3.6 0 0 0 0 7.2 a3.6 3.6 0 0 1 0 7.2 a6.4 6.4 0 0 0 0-14.4z" fill="#D62828"/>' +
      '<rect x="5" y="-42" width="7" height="1.4" fill="#5A5F58"/><rect x="5" y="-39.6" width="7" height="1.4" fill="#5A5F58"/>' +
      '<rect x="24" y="-25" width="7" height="1.4" fill="#5A5F58"/><rect x="24" y="-22.6" width="7" height="1.4" fill="#5A5F58"/></g>';
  }
  function fence(x, y, w, s) {
    s = s || 1;
    var out = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    out += '<rect x="0" y="-18" width="' + w + '" height="3" rx="1.4" fill="#DCCDB4"/>';
    out += '<rect x="0" y="-8" width="' + w + '" height="3" rx="1.4" fill="#DCCDB4"/>';
    for (var i = 0; i <= w; i += 16) {
      out += '<rect x="' + i + '" y="-24" width="4" height="24" rx="2" fill="#E8DAC3"/>';
    }
    return out + "</g>";
  }

  /* ===========================================================
     공동 숲마을 (10단계)
     =========================================================== */
  function village(stage) {
    stage = Math.max(1, Math.min(10, stage || 1));
    var s = [];
    var skyId = uid("sky");
    s.push('<svg viewBox="0 0 640 300" role="img" aria-label="OSS 숲마을 단계 ' + stage + '">');
    s.push('<defs><linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#E9F6EF"/><stop offset="0.62" stop-color="#F7FBF3"/>' +
      '<stop offset="1" stop-color="#FDF6EC"/></linearGradient></defs>');
    s.push('<rect width="640" height="300" fill="#EFF8F2"/>');
    s.push('<rect width="640" height="300" fill="url(#' + skyId + ')"/>');

    // 해 · 구름 · 새
    s.push('<circle cx="556" cy="52" r="26" fill="#FFE9A8" opacity=".75"/>');
    s.push('<circle cx="556" cy="52" r="17" fill="#FFDE7A"/>');
    s.push(cloud(120, 52, 1));
    s.push(cloud(300, 34, .78));
    s.push(cloud(470, 72, .6));
    s.push('<g stroke="#7E8F82" stroke-width="1.6" fill="none" opacity=".5">' +
      '<path d="M196 66 q6 -6 12 0 q6 -6 12 0"/><path d="M238 80 q5 -5 10 0 q5 -5 10 0"/></g>');

    // 뒤쪽 언덕
    s.push('<path d="M0 196 Q120 150 250 186 T640 168 V300 H0 Z" fill="#D8EFDC"/>');
    s.push('<path d="M0 216 Q160 182 320 210 T640 200 V300 H0 Z" fill="#C6E6CC"/>');
    // 앞 잔디
    s.push('<path d="M0 246 Q160 224 330 244 T640 236 V300 H0 Z" fill="#B4DDBD"/>');

    // 멀리 나무들
    s.push(pine(60, 232, .8, "#3E7B5C"));
    s.push(pine(96, 240, .62, "#2D6A4F"));
    s.push(pine(572, 236, .82, "#3E7B5C"));
    s.push(pine(606, 244, .6, "#2D6A4F"));
    s.push(mapleTree(520, 240, .8, "#C4533F"));

    // 중앙 마당 길
    s.push('<ellipse cx="320" cy="286" rx="150" ry="22" fill="#DCCDB0" opacity=".55"/>');

    var cx = 320, base = 262;

    if (stage === 1) {
      // 빈 터 + 팻말
      s.push('<ellipse cx="' + cx + '" cy="' + base + '" rx="86" ry="20" fill="#C9B89A"/>');
      s.push('<ellipse cx="' + cx + '" cy="' + base + '" rx="66" ry="14" fill="#BCA98A"/>');
      s.push('<rect x="' + (cx - 42) + '" y="' + (base - 46) + '" width="5" height="48" rx="2" fill="#8B6B4A"/>');
      s.push('<rect x="' + (cx - 62) + '" y="' + (base - 62) + '" width="86" height="26" rx="5" fill="#F6EFE3" stroke="#D9C9AE" stroke-width="1.6"/>');
      s.push('<text x="' + (cx - 19) + '" y="' + (base - 44) + '" font-size="12" font-weight="800" fill="#2D6A4F" text-anchor="middle" font-family="sans-serif">숲마을</text>');
      s.push(bush(cx + 88, base, .9));
      s.push('<text x="' + (cx + 112) + '" y="' + (base - 30) + '" font-size="13" opacity=".7">🌱</text>');
    }

    if (stage >= 2) {
      // 텐트 서재
      s.push('<g transform="translate(' + (cx - 20) + ' ' + base + ')">');
      s.push('<path d="M-62 0 L0 -66 L62 0 Z" fill="#E8935A"/>');
      s.push('<path d="M0 -66 L62 0 H18 Z" fill="#D97B3E"/>');
      s.push('<path d="M0 -66 L0 0 H-18 Z" fill="#F2A96F" opacity=".9"/>');
      s.push('<path d="M0 -66 L-16 0 H16 Z" fill="#FDF7EC"/>');
      s.push('</g>');
      s.push('<g transform="translate(' + (cx + 74) + ' ' + (base - 2) + ')">' +
        '<rect x="-16" y="-11" width="32" height="6" rx="2" fill="#D62828"/>' +
        '<rect x="-14" y="-17" width="28" height="6" rx="2" fill="#1D4ED8"/>' +
        '<rect x="-12" y="-23" width="24" height="6" rx="2" fill="#52B788"/></g>');
    }

    if (stage >= 3) {
      // 묘목 + 야외 책장
      s.push(mapleTree(cx - 118, base + 4, .62, "#D62828"));
      s.push('<g transform="translate(' + (cx + 124) + ' ' + base + ')">' +
        '<rect x="-22" y="-34" width="44" height="34" rx="3" fill="#EBDCC4" stroke="#D6C3A4" stroke-width="1.4"/>' +
        '<rect x="-18" y="-30" width="6" height="25" rx="1.5" fill="#D62828"/>' +
        '<rect x="-9" y="-30" width="6" height="25" rx="1.5" fill="#1D4ED8"/>' +
        '<rect x="0" y="-30" width="6" height="25" rx="1.5" fill="#52B788"/>' +
        '<rect x="9" y="-30" width="6" height="25" rx="1.5" fill="#E8A33D"/></g>');
    }

    if (stage >= 4) {
      // 단풍 정자
      s.push('<g transform="translate(' + (cx + 168) + ' ' + (base - 4) + ')">' +
        '<rect x="-4" y="-30" width="4" height="30" fill="#A9805A"/>' +
        '<rect x="30" y="-30" width="4" height="30" fill="#A9805A"/>' +
        '<path d="M-16 -30 L17 -56 L50 -30 Z" fill="#D62828"/>' +
        '<rect x="-8" y="-30" width="54" height="5" rx="2" fill="#B8754E"/>' +
        '<rect x="2" y="-24" width="34" height="4" rx="2" fill="#C98A5F"/></g>');
      s.push(mapleTree(cx - 166, base + 4, .7, "#C0473E"));
    }

    if (stage >= 5) {
      // 작은 오두막 도서관
      s.push('<g transform="translate(' + (cx + 8) + ' ' + (base - 2) + ')">');
      s.push('<rect x="-60" y="-58" width="120" height="58" rx="5" fill="#F8F1E4" stroke="#E0D2BA" stroke-width="1.6"/>');
      s.push('<path d="M-72 -58 L0 -102 L72 -58 Z" fill="#C8443A"/>');
      s.push('<path d="M0 -102 L72 -58 L52 -58 L0 -94 Z" fill="#B23A31"/>');
      s.push('<rect x="-58" y="-64" width="116" height="7" rx="3" fill="#EEDFC8"/>');
      s.push('<rect x="-13" y="-38" width="26" height="38" rx="3" fill="#A9805A"/>');
      s.push('<circle cx="8" cy="-20" r="2" fill="#F4E2BE"/>');
      s.push('<rect x="-46" y="-42" width="20" height="18" rx="3" fill="#FFE9A8" stroke="#DCC79A"/>');
      s.push('<rect x="26" y="-42" width="20" height="18" rx="3" fill="#FFE9A8" stroke="#DCC79A"/>');
      s.push('</g>');
    }

    if (stage >= 6) {
      // 우정 도서관 — 양 국기
      s.push(flagCA(cx - 78, base - 6, .95));
      s.push(flagKR(cx + 92, base - 6, .95));
      s.push('<g transform="translate(' + (cx + 8) + ' ' + (base - 74) + ')">' +
        '<rect x="-40" y="-13" width="80" height="17" rx="4" fill="#2D6A4F"/>' +
        '<text x="0" y="0" font-size="10.5" font-weight="800" fill="#F6FBF7" text-anchor="middle" font-family="sans-serif">OSS LIBRARY</text></g>');
    }

    if (stage >= 7) {
      // 2층 + 발코니
      s.push('<g transform="translate(' + (cx + 8) + ' ' + (base - 2) + ')">' +
        '<rect x="-54" y="-96" width="108" height="40" rx="4" fill="#FBF5EA" stroke="#E0D2BA" stroke-width="1.6"/>' +
        '<rect x="-54" y="-96" width="108" height="7" rx="3" fill="#EEDFC8"/>' +
        '<rect x="-40" y="-84" width="18" height="16" rx="3" fill="#FFE9A8" stroke="#DCC79A"/>' +
        '<rect x="22" y="-84" width="18" height="16" rx="3" fill="#FFE9A8" stroke="#DCC79A"/>' +
        '<rect x="-56" y="-60" width="112" height="5" rx="2" fill="#C98A5F"/>' +
        '<g stroke="#C98A5F" stroke-width="2.4">' +
        '<line x1="-50" y1="-60" x2="-50" y2="-70"/><line x1="-30" y1="-60" x2="-30" y2="-70"/>' +
        '<line x1="-10" y1="-60" x2="-10" y2="-70"/><line x1="10" y1="-60" x2="10" y2="-70"/>' +
        '<line x1="30" y1="-60" x2="30" y2="-70"/><line x1="50" y1="-60" x2="50" y2="-70"/></g>' +
        '<rect x="-56" y="-70" width="112" height="3" rx="1.5" fill="#C98A5F"/>' +
        '</g>');
    }

    if (stage >= 8) {
      // 시계탑
      s.push('<g transform="translate(' + (cx + 96) + ' ' + (base - 2) + ')">' +
        '<rect x="-16" y="-128" width="32" height="128" rx="4" fill="#F3EADB" stroke="#DFCFB3" stroke-width="1.5"/>' +
        '<path d="M-22 -128 L0 -158 L22 -128 Z" fill="#2D6A4F"/>' +
        '<circle cx="0" cy="-108" r="12" fill="#FFF9EA" stroke="#C9B79A" stroke-width="1.6"/>' +
        '<line x1="0" y1="-108" x2="0" y2="-115" stroke="#4A5048" stroke-width="1.8" stroke-linecap="round"/>' +
        '<line x1="0" y1="-108" x2="6" y2="-105" stroke="#4A5048" stroke-width="1.8" stroke-linecap="round"/>' +
        '<rect x="-9" y="-78" width="18" height="14" rx="2" fill="#FFE9A8" stroke="#DCC79A"/>' +
        '</g>');
    }

    if (stage >= 9) {
      // 숲속 대도서관 — 기둥 · 돔
      s.push('<g transform="translate(' + (cx + 8) + ' ' + (base - 2) + ')">' +
        '<rect x="-92" y="-58" width="184" height="58" rx="5" fill="#FBF5EA" stroke="#E0D2BA" stroke-width="1.6"/>' +
        '<rect x="-96" y="-62" width="192" height="8" rx="3" fill="#E7D8BE"/>' +
        '<g fill="#EFE4CF" stroke="#DCCBAE" stroke-width="1.2">' +
        '<rect x="-80" y="-52" width="10" height="52" rx="3"/><rect x="-46" y="-52" width="10" height="52" rx="3"/>' +
        '<rect x="36" y="-52" width="10" height="52" rx="3"/><rect x="70" y="-52" width="10" height="52" rx="3"/></g>' +
        '<path d="M-64 -58 a64 46 0 0 1 128 0 Z" fill="#52B788" opacity=".92"/>' +
        '<path d="M-64 -58 a64 46 0 0 1 128 0" fill="none" stroke="#3E9C74" stroke-width="2"/>' +
        '<circle cx="0" cy="-96" r="6" fill="#FFE9A8"/>' +
        '</g>');
    }

    if (stage >= 10) {
      // 별빛 — 등불과 별
      var stars = [[70, 40], [150, 26], [238, 52], [380, 30], [470, 46], [560, 22], [612, 70], [330, 18]];
      s.push('<g fill="#FFDE7A" opacity=".95">');
      stars.forEach(function (p) { s.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4"/>'); });
      s.push('</g>');
      s.push('<g fill="#FFE9A8"><path d="M296 44 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6z"/>' +
        '<path d="M412 60 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2z"/></g>');
      s.push('<g>' +
        '<circle cx="' + (cx - 118) + '" cy="' + (base - 92) + '" r="7" fill="#FFE9A8" opacity=".85"/>' +
        '<circle cx="' + (cx + 170) + '" cy="' + (base - 78) + '" r="7" fill="#FFE9A8" opacity=".85"/>' +
        '<circle cx="' + (cx - 160) + '" cy="' + (base - 40) + '" r="6" fill="#FFE9A8" opacity=".8"/>' +
        '<circle cx="' + (cx + 214) + '" cy="' + (base - 40) + '" r="6" fill="#FFE9A8" opacity=".8"/></g>');
    }

    // 앞쪽 잔디 디테일
    s.push(bush(cx - 210, base + 14, 1));
    s.push(bush(cx + 236, base + 16, .9));
    s.push('<text x="' + (cx - 246) + '" y="' + (base + 10) + '" font-size="13" opacity=".85">🌼</text>');
    s.push('<text x="' + (cx + 196) + '" y="' + (base + 16) + '" font-size="12" opacity=".85">🍄</text>');

    s.push("</svg>");
    return s.join("");
  }

  /* ===========================================================
     집 (1~10단계)
     =========================================================== */
  function house(level, s) {
    level = Math.max(1, Math.min(10, level || 1));
    s = s === undefined ? 1 : s;
    var bodyH = 54 + Math.max(0, level - 4) * 7;
    var roofH = 32 + (level >= 9 ? 8 : 0);
    var roofW = 58 + Math.max(0, level - 6) * 3;
    var roofC = level >= 9 ? "#B21F1F" : (level >= 6 ? "#C8443A" : "#D62828");
    var o = '<g transform="scale(' + s + ')">';
    // 그림자
    o += '<ellipse cx="0" cy="0" rx="58" ry="8" fill="#8FB99B" opacity=".35"/>';
    // 몸체
    o += '<rect x="-46" y="' + (-bodyH) + '" width="92" height="' + bodyH + '" rx="5" fill="#FBF4E7" stroke="#E3D5BC" stroke-width="1.6"/>';
    o += '<rect x="-46" y="' + (-bodyH) + '" width="92" height="7" rx="3" fill="#F0E3CC"/>';
    // 지붕
    o += '<path d="M' + (-roofW) + ' ' + (-bodyH) + ' L0 ' + (-bodyH - roofH) + ' L' + roofW + ' ' + (-bodyH) + ' Z" fill="' + roofC + '"/>';
    o += '<path d="M0 ' + (-bodyH - roofH) + ' L' + roofW + ' ' + (-bodyH) + ' L' + (roofW - 16) + ' ' + (-bodyH) + ' Z" fill="#000" opacity=".12"/>';
    o += '<rect x="' + (-roofW - 3) + '" y="' + (-bodyH - 4) + '" width="' + (roofW * 2 + 6) + '" height="6" rx="3" fill="#8B4A3A" opacity=".35"/>';
    // 문
    o += '<rect x="-13" y="-38" width="26" height="38" rx="4" fill="#A9805A"/>';
    o += '<rect x="-9" y="-34" width="18" height="12" rx="2" fill="#C79C72"/>';
    o += '<circle cx="9" cy="-19" r="2.2" fill="#F7E6B8"/>';
    // 창문
    o += '<rect x="-40" y="-42" width="19" height="17" rx="3" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.4"/>';
    o += '<rect x="21" y="-42" width="19" height="17" rx="3" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.4"/>';
    o += '<line x1="-30.5" y1="-42" x2="-30.5" y2="-25" stroke="#DCC79A" stroke-width="1.2"/>';
    o += '<line x1="30.5" y1="-42" x2="30.5" y2="-25" stroke="#DCC79A" stroke-width="1.2"/>';
    if (level >= 2) {
      // 굴뚝 + 연기
      o += '<rect x="24" y="' + (-bodyH - roofH * 0.66) + '" width="13" height="22" rx="3" fill="#C2A48C" stroke="#A98C74" stroke-width="1.2"/>';
      o += '<circle cx="34" cy="' + (-bodyH - roofH * 0.66 - 8) + '" r="5" fill="#E7E1D6" opacity=".85"/>';
      o += '<circle cx="40" cy="' + (-bodyH - roofH * 0.66 - 18) + '" r="6.5" fill="#E7E1D6" opacity=".6"/>';
    }
    if (level >= 3) {
      // 화단
      o += '<rect x="-42" y="-9" width="22" height="7" rx="2" fill="#C9A98A"/>';
      o += '<text x="-38" y="-11" font-size="9">🌷</text><text x="-29" y="-11" font-size="9">🌼</text>';
    }
    if (level >= 4) {
      // 현관 지붕 + 우체통
      o += '<path d="M-18 -42 L0 -54 L18 -42 Z" fill="' + roofC + '" opacity=".9"/>';
      o += '<rect x="48" y="-22" width="4" height="22" rx="2" fill="#A9805A"/>';
      o += '<rect x="44" y="-32" width="16" height="11" rx="2" fill="#52B788"/>';
    }
    if (level >= 5) {
      // 2층 창
      o += '<rect x="-40" y="' + (-bodyH + 12) + '" width="19" height="16" rx="3" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.3"/>';
      o += '<rect x="21" y="' + (-bodyH + 12) + '" width="19" height="16" rx="3" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.3"/>';
      o += '<rect x="-46" y="' + (-bodyH + 6) + '" width="92" height="4" rx="2" fill="#EEDFC8"/>';
    }
    if (level >= 6) {
      // 발코니
      o += '<rect x="-34" y="-1" width="0" height="0"/>';
      o += '<rect x="14" y="' + (-bodyH + 30) + '" width="38" height="4" rx="2" fill="#C98A5F"/>';
      o += '<g stroke="#C98A5F" stroke-width="2"><line x1="18" y1="' + (-bodyH + 30) + '" x2="18" y2="' + (-bodyH + 22) + '"/>' +
        '<line x1="28" y1="' + (-bodyH + 30) + '" x2="28" y2="' + (-bodyH + 22) + '"/>' +
        '<line x1="38" y1="' + (-bodyH + 30) + '" x2="38" y2="' + (-bodyH + 22) + '"/>' +
        '<line x1="48" y1="' + (-bodyH + 30) + '" x2="48" y2="' + (-bodyH + 22) + '"/></g>';
      o += '<rect x="14" y="' + (-bodyH + 22) + '" width="38" height="3" rx="1.5" fill="#C98A5F"/>';
    }
    if (level >= 7) {
      // 창문 화분 · 참새
      o += '<text x="-40" y="-44" font-size="9">🪴</text>';
      o += '<text x="26" y="' + (-bodyH - 6) + '" font-size="10">🐦</text>';
    }
    if (level >= 8) {
      // 옆 탑
      o += '<g transform="translate(' + (roofW + 10) + ' 0)">' +
        '<rect x="-11" y="-70" width="22" height="70" rx="4" fill="#F5EDDF" stroke="#E0D2BA" stroke-width="1.4"/>' +
        '<path d="M-15 -70 L0 -92 L15 -70 Z" fill="#2D6A4F"/>' +
        '<circle cx="0" cy="-56" r="6.4" fill="#FFF9EA" stroke="#C9B79A" stroke-width="1.4"/>' +
        '<circle cx="0" cy="-56" r="1.6" fill="#6B7268"/></g>';
    }
    if (level >= 9) {
      // 깃대 + 단풍기
      o += '<rect x="-2" y="' + (-bodyH - roofH - 30) + '" width="2.6" height="30" rx="1" fill="#9A8C7C"/>';
      o += '<g transform="translate(0.6 ' + (-bodyH - roofH - 30) + ')">' +
        '<path d="M0 2 h22 v13 h-22 z" fill="#FFFFFF" stroke="#E7E1D6" stroke-width="1"/>' +
        '<path d="M0 2 h5 v13 h-5 z" fill="#D62828"/><path d="M17 2 h5 v13 h-5 z" fill="#D62828"/>' +
        '<path d="M11 5 l1.8 3 2.6-1 -0.9 3 2.4 1 -2.4 1 1.4 2.6 -3-1 -0.8 3 -1.2-2.6 -2.4 0.8 0.9-2.6 -2.2-1.2 3-0.8 -0.6-2.4 2.4 1.2z" fill="#D62828"/></g>';
    }
    if (level >= 10) {
      // 금빛 장식 + 등불
      o += '<rect x="-46" y="' + (-bodyH + 3) + '" width="92" height="3" rx="1.5" fill="#E8A33D"/>';
      o += '<circle cx="0" cy="' + (-bodyH - roofH - 4) + '" r="4" fill="#E8A33D"/>';
      o += '<circle cx="' + (-roofW + 6) + '" cy="' + (-bodyH - 4) + '" r="6" fill="#FFE9A8" opacity=".9"/>';
      o += '<circle cx="' + (roofW - 6) + '" cy="' + (-bodyH - 4) + '" r="6" fill="#FFE9A8" opacity=".9"/>';
    }
    return o + "</g>";
  }

  /* ===========================================================
     꾸미기 아이템
     =========================================================== */
  function item(id, s) {
    s = s === undefined ? 1 : s;
    var o = '<g transform="scale(' + s + ')">';
    switch (id) {
      case "swing":
        o += '<rect x="-26" y="-40" width="3.4" height="40" rx="1.6" fill="#A9805A"/>' +
          '<rect x="23" y="-40" width="3.4" height="40" rx="1.6" fill="#A9805A"/>' +
          '<rect x="-28" y="-42" width="58" height="4" rx="2" fill="#C98A5F"/>' +
          '<line x1="-14" y1="-38" x2="-14" y2="-18" stroke="#8B6B4A" stroke-width="1.4"/>' +
          '<line x1="14" y1="-38" x2="14" y2="-18" stroke="#8B6B4A" stroke-width="1.4"/>' +
          '<rect x="-20" y="-18" width="40" height="5" rx="2" fill="#D62828"/>';
        break;
      case "fountain":
        o += '<ellipse cx="0" cy="-4" rx="30" ry="9" fill="#BFD8CE"/>' +
          '<path d="M-30 -4 a30 9 0 0 0 60 0 v-4 a30 9 0 0 1 -60 0z" fill="#A8C9BD"/>' +
          '<ellipse cx="0" cy="-8" rx="24" ry="7" fill="#8FC7E8"/>' +
          '<rect x="-3" y="-30" width="6" height="22" rx="2" fill="#CFD8D2"/>' +
          '<path d="M0 -30 q-9 -6 -13 3" stroke="#8FC7E8" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<path d="M0 -30 q9 -6 13 3" stroke="#8FC7E8" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<circle cx="-11" cy="-12" r="1.8" fill="#EAF6FF"/><circle cx="12" cy="-14" r="1.6" fill="#EAF6FF"/>';
        break;
      case "flag_ca":
        o += '<rect x="-1" y="-46" width="2.4" height="46" rx="1" fill="#9A8C7C"/>' +
          '<rect x="1" y="-44" width="30" height="19" rx="2" fill="#FFFFFF" stroke="#E7E1D6"/>' +
          '<rect x="1" y="-44" width="7" height="19" fill="#D62828"/>' +
          '<rect x="24" y="-44" width="7" height="19" fill="#D62828"/>' +
          '<path d="M17 -40 l2 3.4 2.8-1.2 -1 3.4 2.8 1 -2.8 1.2 1.6 2.8 -3.4-1 -0.8 3.4 -1.2-3 -2.6 1 1-3 -2.4-1.2 3-1 -0.6-2.6 2.6 1.2z" fill="#D62828"/>';
        break;
      case "flag_kr":
        o += '<rect x="-1" y="-46" width="2.4" height="46" rx="1" fill="#9A8C7C"/>' +
          '<rect x="1" y="-44" width="30" height="19" rx="2" fill="#FFFFFF" stroke="#E7E1D6"/>' +
          '<circle cx="16" cy="-34.5" r="5.6" fill="#1D4ED8"/>' +
          '<path d="M16 -40.1 a3.1 3.1 0 0 0 0 6.2 a3.1 3.1 0 0 1 0 6.2 a5.6 5.6 0 0 0 0-12.4z" fill="#D62828"/>' +
          '<rect x="4" y="-42" width="6" height="1.2" fill="#5A5F58"/><rect x="4" y="-39.8" width="6" height="1.2" fill="#5A5F58"/>';
        break;
      case "campfire":
        o += '<ellipse cx="0" cy="-2" rx="22" ry="6" fill="#8FB99B" opacity=".35"/>' +
          '<rect x="-20" y="-8" width="40" height="5" rx="2.5" fill="#A9805A" transform="rotate(-8)"/>' +
          '<rect x="-20" y="-8" width="40" height="5" rx="2.5" fill="#8B6B4A" transform="rotate(9)"/>' +
          '<path d="M0 -34 q7 8 6 14 a6 6 0 0 1 -12 0 q0 -6 6 -14z" fill="#F08A24"/>' +
          '<path d="M0 -26 q4 5 3.4 9 a3.4 3.4 0 0 1 -6.8 0 q0 -4 3.4 -9z" fill="#FFDE7A"/>';
        break;
      case "bench":
        o += '<rect x="-26" y="-16" width="52" height="6" rx="2.5" fill="#C98A5F"/>' +
          '<rect x="-26" y="-26" width="52" height="5" rx="2" fill="#D9A276"/>' +
          '<rect x="-26" y="-9" width="52" height="4" rx="2" fill="#B8754E"/>' +
          '<rect x="-22" y="-9" width="4" height="9" fill="#A9805A"/>' +
          '<rect x="18" y="-9" width="4" height="9" fill="#A9805A"/>';
        break;
      case "lamp":
        o += '<rect x="-2" y="-44" width="4" height="44" rx="2" fill="#6B7268"/>' +
          '<circle cx="0" cy="-48" r="10" fill="#FFE9A8" opacity=".45"/>' +
          '<rect x="-6" y="-56" width="12" height="14" rx="3" fill="#FFF3C9" stroke="#6B7268" stroke-width="1.4"/>' +
          '<rect x="-8" y="-58" width="16" height="3" rx="1.5" fill="#6B7268"/>';
        break;
      case "bookcase":
        o += '<rect x="-20" y="-36" width="40" height="36" rx="3" fill="#EBDCC4" stroke="#D6C3A4" stroke-width="1.4"/>' +
          '<rect x="-16" y="-32" width="6" height="28" rx="1.4" fill="#D62828"/>' +
          '<rect x="-8" y="-32" width="5" height="28" rx="1.4" fill="#1D4ED8"/>' +
          '<rect x="-1" y="-32" width="6" height="28" rx="1.4" fill="#52B788"/>' +
          '<rect x="7" y="-32" width="5" height="28" rx="1.4" fill="#E8A33D"/>' +
          '<rect x="13" y="-32" width="5" height="28" rx="1.4" fill="#8B6B4A"/>';
        break;
      case "flowerbed":
        o += '<ellipse cx="0" cy="-2" rx="24" ry="6" fill="#B08968"/>' +
          '<g font-size="13"><text x="-18" y="-6">🌷</text><text x="-6" y="-10">🌼</text>' +
          '<text x="5" y="-6">🌷</text><text x="14" y="-9">🌸</text></g>';
        break;
      case "mailbox":
        o += '<rect x="-2.4" y="-34" width="4.8" height="34" rx="2" fill="#A9805A"/>' +
          '<rect x="-15" y="-52" width="30" height="18" rx="9" fill="#2D6A4F"/>' +
          '<rect x="-15" y="-52" width="30" height="8" rx="4" fill="#3E8A63"/>' +
          '<rect x="12" y="-58" width="3" height="10" rx="1.4" fill="#D62828"/>';
        break;
      case "hammock":
        o += '<rect x="-28" y="-42" width="3.4" height="42" rx="1.6" fill="#A9805A"/>' +
          '<rect x="25" y="-42" width="3.4" height="42" rx="1.6" fill="#A9805A"/>' +
          '<path d="M-26 -34 q26 26 52 0" stroke="#52B788" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<path d="M-26 -34 q26 22 52 0" stroke="#3E9C74" stroke-width="1.4" fill="none" opacity=".5"/>';
        break;
      case "birdhouse":
        o += '<rect x="-2" y="-40" width="4" height="40" rx="2" fill="#A9805A"/>' +
          '<rect x="-12" y="-60" width="24" height="22" rx="3" fill="#F8F1E4" stroke="#DCC79A" stroke-width="1.4"/>' +
          '<path d="M-16 -60 L0 -74 L16 -60 Z" fill="#D62828"/>' +
          '<circle cx="0" cy="-50" r="4" fill="#5A5F58"/>';
        break;
      case "table":
        o += '<rect x="-26" y="-22" width="52" height="5" rx="2.4" fill="#D9A276"/>' +
          '<rect x="-20" y="-17" width="4" height="17" fill="#A9805A"/>' +
          '<rect x="16" y="-17" width="4" height="17" fill="#A9805A"/>' +
          '<text x="-14" y="-26" font-size="10">☕</text><text x="2" y="-26" font-size="10">📖</text>';
        break;
      case "lantern":
        o += '<rect x="-1" y="-30" width="2" height="30" fill="#A9805A"/>' +
          '<path d="M-9 -30 h18 l-9 -22 z" fill="#E8A33D" opacity=".9"/>' +
          '<circle cx="0" cy="-40" r="12" fill="#FFE9A8" opacity=".35"/>';
        break;
      default:
        o += '<circle cx="0" cy="-12" r="10" fill="#52B788"/>';
    }
    return o + "</g>";
  }

  /* ===========================================================
     작물 (5단계)
     =========================================================== */
  var FRUIT = {
    maple: "#D62828", apple: "#E4572E", strawberry: "#E5344A", carrot: "#F08A24",
    blueberry: "#4A5FD1", pumpkin: "#EF8A1C", rose: "#D6457D", sunflower: "#F4C430",
    clover: "#3FA34D", cherry: "#F2A3C0"
  };

  function crop(seedId, stage) {
    stage = Math.max(0, Math.min(4, stage === undefined ? 0 : stage));
    var col = FRUIT[seedId] || "#52B788";
    var o = '<g>';
    // 흙
    o += '<ellipse cx="0" cy="0" rx="22" ry="6" fill="#B08968" opacity=".55"/>';
    if (stage === 0) {
      o += '<ellipse cx="0" cy="-4" rx="16" ry="5" fill="#8B6B4A"/>';
      o += '<circle cx="0" cy="-6" r="3.4" fill="#6B4E33"/>';
      o += '<rect x="13" y="-22" width="2" height="22" rx="1" fill="#A9805A"/>';
      o += '<path d="M14 -22 h9 v6 h-9 z" fill="#52B788"/>';
      return o + "</g>";
    }
    // 줄기
    var h = stage === 1 ? 12 : stage === 2 ? 22 : stage === 3 ? 30 : 34;
    o += '<path d="M0 0 q-1 -' + (h * 0.6) + ' 0 -' + h + '" stroke="#3E9C74" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    // 잎
    if (stage >= 1) {
      o += '<ellipse cx="-7" cy="-' + (h * 0.45) + '" rx="7" ry="3.6" fill="#52B788" transform="rotate(-22 -7 -' + (h * 0.45) + ')"/>';
      o += '<ellipse cx="7" cy="-' + (h * 0.55) + '" rx="7" ry="3.6" fill="#63C695" transform="rotate(20 7 -' + (h * 0.55) + ')"/>';
    }
    if (stage >= 2) {
      o += '<ellipse cx="-8" cy="-' + (h * 0.8) + '" rx="6" ry="3.2" fill="#3E9C74" transform="rotate(-28 -8 -' + (h * 0.8) + ')"/>';
      o += '<ellipse cx="8" cy="-' + (h * 0.9) + '" rx="6" ry="3.2" fill="#52B788" transform="rotate(26 8 -' + (h * 0.9) + ')"/>';
    }
    if (stage === 3) {
      // 꽃
      if (seedId === "sunflower") {
        o += '<circle cx="0" cy="-' + (h + 2) + '" r="7" fill="' + col + '"/>' +
          '<circle cx="0" cy="-' + (h + 2) + '" r="3" fill="#8B5E3C"/>';
        for (var i = 0; i < 6; i++) {
          var a = (Math.PI * 2 / 6) * i;
          o += '<ellipse cx="' + (Math.cos(a) * 8) + '" cy="' + (-(h + 2) + Math.sin(a) * 8) + '" rx="4.5" ry="3" fill="' + col + '" transform="rotate(' + (a * 180 / Math.PI) + ' ' + (Math.cos(a) * 8) + ' ' + (-(h + 2) + Math.sin(a) * 8) + ')"/>';
        }
      } else if (seedId === "rose" || seedId === "cherry") {
        o += '<circle cx="-3" cy="-' + (h + 1) + '" r="5" fill="' + col + '"/>' +
          '<circle cx="4" cy="-' + (h + 4) + '" r="4.4" fill="' + col + '" opacity=".9"/>' +
          '<circle cx="1" cy="-' + (h + 8) + '" r="3.6" fill="' + col + '" opacity=".8"/>';
      } else {
        o += '<circle cx="0" cy="-' + (h + 2) + '" r="6" fill="' + col + '"/>' +
          '<circle cx="-2" cy="-' + (h + 4) + '" r="2" fill="#fff" opacity=".55"/>';
      }
    }
    if (stage === 4) {
      // 수확
      if (seedId === "carrot") {
        o += '<path d="M-6 -' + (h - 4) + ' q6 12 6 22 q-9 -4 -12 -22z" fill="' + col + '"/>' +
          '<ellipse cx="-3" cy="-' + (h + 3) + '" rx="7" ry="4" fill="#52B788"/>';
      } else if (seedId === "sunflower") {
        o += '<circle cx="0" cy="-' + (h + 4) + '" r="9" fill="' + col + '"/>' +
          '<circle cx="0" cy="-' + (h + 4) + '" r="4" fill="#8B5E3C"/>';
      } else {
        o += '<circle cx="-5" cy="-' + (h - 2) + '" r="6.5" fill="' + col + '"/>' +
          '<circle cx="6" cy="-' + (h + 2) + '" r="7" fill="' + col + '"/>' +
          '<circle cx="0" cy="-' + (h + 9) + '" r="6" fill="' + col + '" opacity=".92"/>' +
          '<circle cx="-3" cy="-' + (h + 8) + '" r="1.8" fill="#fff" opacity=".5"/>';
        if (seedId === "blueberry") {
          o += '<circle cx="-12" cy="-' + (h - 5) + '" r="4.6" fill="' + col + '"/>' +
            '<circle cx="12" cy="-' + (h - 3) + '" r="5" fill="' + col + '"/>';
        }
      }
    }
    return o + "</g>";
  }

  /* ===========================================================
     캐릭터 (꾸미기 모자: none / ca / kr)
     =========================================================== */
  function character(opt) {
    opt = opt || {};
    var color = opt.color || "#2D6A4F";
    var hat = opt.hat || "none";
    var o = [];
    o.push('<ellipse cx="0" cy="0" rx="15" ry="4.6" fill="#3B5B44" opacity=".26"/>');
    // 신발 · 다리
    o.push('<rect x="-9" y="-16" width="7" height="14" rx="3.2" fill="#3B4250"/>');
    o.push('<rect x="2" y="-16" width="7" height="14" rx="3.2" fill="#3B4250"/>');
    o.push('<rect x="-10.5" y="-4" width="10" height="5" rx="2.5" fill="#F6F1E7" stroke="#D9D1C2" stroke-width=".8"/>');
    o.push('<rect x="0.5" y="-4" width="10" height="5" rx="2.5" fill="#F6F1E7" stroke="#D9D1C2" stroke-width=".8"/>');
    // 몸통 (옷)
    o.push('<path d="M-13 -37 q13 -6 26 0 l3.5 24 q-16.5 4.5 -33 0 z" fill="' + color + '"/>');
    o.push('<path d="M-6 -37 l6 8 l6 -8 q-6 -3 -12 0z" fill="#FFFFFF" opacity=".9"/>');
    o.push('<circle cx="0" cy="-24.5" r="2.2" fill="#FFE9A8"/>');
    // 팔 · 손
    o.push('<rect x="-18.5" y="-35" width="6.4" height="17" rx="3.2" fill="' + color + '"/>');
    o.push('<rect x="12.1" y="-35" width="6.4" height="17" rx="3.2" fill="' + color + '"/>');
    o.push('<circle cx="-15.3" cy="-18.2" r="3" fill="#FFE3C4"/><circle cx="15.3" cy="-18.2" r="3" fill="#FFE3C4"/>');
    // 머리
    o.push('<circle cx="0" cy="-49" r="15.5" fill="#FFE3C4"/>');
    o.push('<path d="M-15.5 -51 q0.6 -17.5 15.5 -17.5 q14.9 0 15.5 17.5 q-7.2 -8 -15.5 -8 q-8.3 0 -15.5 8z" fill="#463528"/>');
    // 얼굴
    o.push('<circle cx="-5.4" cy="-48.5" r="2.05" fill="#2B2420"/><circle cx="5.4" cy="-48.5" r="2.05" fill="#2B2420"/>');
    o.push('<circle cx="-4.8" cy="-49.2" r=".65" fill="#FFFFFF"/><circle cx="6" cy="-49.2" r=".65" fill="#FFFFFF"/>');
    o.push('<circle cx="-10.3" cy="-43.6" r="2.6" fill="#F7A8A0" opacity=".55"/><circle cx="10.3" cy="-43.6" r="2.6" fill="#F7A8A0" opacity=".55"/>');
    o.push('<path d="M-3.6 -42.6 q3.6 3.2 7.2 0" stroke="#B25B4B" stroke-width="1.5" fill="none" stroke-linecap="round"/>');
    if (hat === "ca") {
      // 🇨🇦 메이플 비니
      o.push('<path d="M-16.2 -56 q0 -21 16.2 -21 q16.2 0 16.2 21 q0 4.4 -16.2 4.4 q-16.2 0 -16.2 -4.4z" fill="#D62828"/>');
      o.push('<rect x="-17.2" y="-59" width="34.4" height="8.6" rx="4.3" fill="#FFF7F1" stroke="#EADDD5" stroke-width="1"/>');
      o.push('<circle cx="0" cy="-79.5" r="4.8" fill="#FFF7F1"/>');
      o.push('<circle cx="0" cy="-68.5" r="6.6" fill="#FFFFFF"/>');
      o.push('<path d="M0 -73.6 l1.5 2.6 2.9 -1 -1 2.8 2.7 1.2 -2.7 1.2 1.3 2.8 -3.2 -1 -1 3.2 -1.1 -3 -2.9 1 1 -2.8 -2.6 -1.2 2.9 -1.2 -1 -2.8 2.9 1z" fill="#D62828"/>');
    } else if (hat === "kr") {
      // 🇰🇷 태극 갓
      o.push('<ellipse cx="0" cy="-58.5" rx="25" ry="5.4" fill="#2C2F3B"/>');
      o.push('<ellipse cx="0" cy="-59.6" rx="24" ry="3.8" fill="#3A3E4E"/>');
      o.push('<path d="M-11.5 -59 q0 -16.5 11.5 -16.5 q11.5 0 11.5 16.5z" fill="#343849"/>');
      o.push('<path d="M-11.5 -59 q0 -16.5 11.5 -16.5 q0 8 0 16.5z" fill="#40465C"/>');
      o.push('<rect x="-12.6" y="-62.2" width="25.2" height="4.2" rx="1.6" fill="#232632"/>');
      o.push('<circle cx="0" cy="-68.5" r="5.4" fill="#FFFFFF"/>');
      o.push('<circle cx="0" cy="-68.5" r="4.6" fill="#1D4ED8"/>');
      o.push('<path d="M0 -73.1 a4.6 4.6 0 0 0 0 9.2 a2.3 2.3 0 0 1 0 -4.6 a2.3 2.3 0 0 0 0 -4.6z" fill="#D62828"/>');
      o.push('<path d="M-8 -57 q-2.4 5.4 -6.4 7.4" stroke="#D62828" stroke-width="1.5" fill="none" stroke-linecap="round"/>');
      o.push('<path d="M8 -57 q2.4 5.4 6.4 7.4" stroke="#1D4ED8" stroke-width="1.5" fill="none" stroke-linecap="round"/>');
    }
    return '<g class="char">' + o.join("") + "</g>";
  }

  /* ===========================================================
     내 숲 장면 (좌표 기반 소품 · 캐릭터 · 펫)
     =========================================================== */
  var SLOTS = [
    { x: 78, y: 318 }, { x: 148, y: 326 }, { x: 372, y: 322 }, { x: 452, y: 330 },
    { x: 528, y: 320 }, { x: 604, y: 330 }, { x: 140, y: 258 }, { x: 604, y: 258 }
  ];
  var PET_EMOJI = { beaver: "🦫", jindo: "🐕", owl: "🦉", moose: "🫎", rabbit: "🐇", cat: "🐈" };
  var ITEM_NAMES = { mailbox: "우체통", birdhouse: "새집", lamp: "가로등", flag_ca: "캐나다 국기", flag_kr: "태극기", bench: "나무 벤치", table: "티 테이블", campfire: "캠프파이어", flowerbed: "꽃밭", swing: "그네", bookcase: "야외 책장", lantern: "등불", hammock: "해먹", fountain: "분수" };

  function petEmoji(id) { return PET_EMOJI[id] || "🐾"; }

  function gardenScene(opt) {
    opt = opt || {};
    var houseLv = opt.house || 1;
    var items = opt.items || [];
    var pet = opt.pet || "";
    var plots = opt.plots || [];
    var name = opt.name || "";
    var actor = opt.actor || null;
    var petPos = opt.petPos || null;
    var interactive = !!opt.interactive;
    var placeMode = !!opt.placeMode;
    var selected = opt.selected || "";
    var o = [];
    o.push('<svg class="yard-svg" viewBox="0 0 660 360" role="img" aria-label="' + esc((name ? name + "의 " : "") + "숲") + '">');
    o.push('<rect width="660" height="360" fill="#EFF8F2"/>');
    o.push('<circle cx="576" cy="54" r="30" fill="#FFE9A8" opacity=".6"/>');
    o.push('<circle cx="576" cy="54" r="19" fill="#FFDE7A"/>');
    o.push(cloud(120, 54, 1));
    o.push(cloud(330, 36, .7));
    o.push('<path d="M0 210 Q150 168 320 200 T660 182 V360 H0 Z" fill="#D8EFDC"/>');
    o.push('<path d="M0 244 Q170 212 340 240 T660 232 V360 H0 Z" fill="#C6E6CC"/>');
    o.push('<path d="M0 272 Q180 250 360 268 T660 262 V360 H0 Z" fill="#B4DDBD"/>');

    // 뒤쪽 나무
    o.push(pine(38, 268, .95, "#3E7B5C"));
    o.push(pine(78, 280, .7, "#2D6A4F"));
    o.push(mapleTree(628, 270, .9, "#C4533F"));
    o.push(bush(596, 286, .9));

    // 울타리
    o.push(fence(24, 276, 150, 1));
    o.push(fence(500, 272, 130, 1));

    // 마당 길
    o.push('<path d="M300 360 q14 -40 24 -66 q10 -26 -6 -44" stroke="#E4D6B8" stroke-width="26" fill="none" stroke-linecap="round" opacity=".7"/>');

    // 집
    o.push('<g transform="translate(238 300)">' + house(houseLv, 1.06) + '</g>');

    // 밭 (4개)
    var plotXs = [372, 442, 512, 582];
    plots.forEach(function (p, i) {
      var x = plotXs[i] || (372 + i * 70);
      o.push('<g transform="translate(' + x + ' 316)">');
      o.push('<ellipse cx="0" cy="4" rx="33" ry="11" fill="#B08968" opacity=".5"/>');
      o.push('<rect x="-32" y="-4" width="64" height="16" rx="5" fill="#C9A98A"/>');
      o.push('<rect x="-32" y="-4" width="64" height="5" rx="2.5" fill="#D9BC9E"/>');
      if (p && p.seed) {
        o.push('<g transform="translate(0 -6)">' + crop(p.seed, p.stage) + '</g>');
      } else {
        o.push('<text x="0" y="8" font-size="9" fill="#8B6B4A" text-anchor="middle" font-weight="700" font-family="sans-serif">빈 밭</text>');
      }
      o.push('</g>');
    });

    // 꾸미기 소품 (좌표)
    o.push('<g class="yard-items">');
    items.slice(0, 12).forEach(function (it, i) {
      var id, x, y;
      if (typeof it === "string") {
        id = it; var sp = SLOTS[i] || SLOTS[0]; x = sp.x; y = sp.y;
      } else if (it && it.id) {
        id = it.id; x = Number(it.x); y = Number(it.y);
      } else return;
      if (!itemByIdLocal(id)) return;
      if (!isFinite(x)) x = 100;
      if (!isFinite(y)) y = 320;
      var cls = "yard-item" + (interactive && placeMode ? " movable" : "") + (interactive && placeMode && selected === id ? " selected" : "");
      var a11y = interactive && placeMode ? ' role="button" tabindex="0" aria-label="' + esc((ITEM_NAMES[id] || id) + " 소품 옮기기") + '"' : "";
      o.push('<g class="' + cls + '"' + a11y + ' data-item-id="' + esc(id) + '" data-x="' + x + '" data-y="' + y + '">');
      o.push('<g class="yi-pos" transform="translate(' + x + ' ' + y + ')">');
      if (interactive && placeMode) {
        o.push('<rect class="item-hit" x="-32" y="-74" width="64" height="80" rx="10" pointer-events="all"/>');
        o.push('<rect class="sel-box" x="-32" y="-74" width="64" height="80" rx="10"/>');
      }
      o.push(item(id, .95));
      o.push('</g></g>');
    });
    o.push('</g>');

    // 펫
    if (pet) {
      var px = petPos ? petPos.x : 322, py = petPos ? petPos.y : 322;
      o.push('<g class="yard-pet" data-pet="' + esc(pet) + '">' +
        '<g class="pet-pos" transform="translate(' + px + ' ' + py + ')">' +
        '<ellipse cx="0" cy="2" rx="13" ry="3.4" fill="#7FA98B" opacity=".35"/>' +
        '<text x="0" y="-2" font-size="27" text-anchor="middle">' + petEmoji(pet) + '</text>' +
        '</g></g>');
    }

    // 이름 팻말 (인터랙티브 장면에서는 상단 배지·헤더로 대신해요)
    if (name && !actor) {
      o.push('<g transform="translate(96 300)">');
      o.push('<rect x="-1.6" y="-30" width="3.2" height="30" rx="1.6" fill="#A9805A"/>');
      o.push('<rect x="-46" y="-52" width="92" height="24" rx="6" fill="#FFFDF7" stroke="#DCCDB4" stroke-width="1.6"/>');
      o.push('<text x="0" y="-36" font-size="12" font-weight="800" fill="#2D6A4F" text-anchor="middle" font-family="sans-serif">' + esc(name) + '</text>');
      o.push('</g>');
    }

    o.push('<text x="352" y="300" font-size="13" opacity=".9">🍄</text>');
    o.push('<text x="640" y="304" font-size="12" opacity=".9">🌼</text>');

    // 캐릭터 (가장 위에)
    if (actor) {
      var ax = Number(actor.x), ay = Number(actor.y);
      if (!isFinite(ax)) ax = 330;
      if (!isFinite(ay)) ay = 332;
      o.push('<g class="yard-actor" data-actor>' +
        '<g class="actor-pos" transform="translate(' + ax + ' ' + ay + ')">' +
        '<g class="actor-flip" transform="scale(0.95)">' + character({ color: actor.color, hat: actor.hat }) + '</g>' +
        '</g></g>');
    }
    if (interactive) {
      o.push('<g class="tap-mark" pointer-events="none"><circle r="14" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".9"/><circle r="6" fill="#FFFFFF" opacity=".85"/></g>');
    }
    o.push("</svg>");
    return o.join("");
  }

  function itemByIdLocal(id) {
    return id === "mailbox" || id === "birdhouse" || id === "lamp" || id === "flag_ca" || id === "flag_kr" ||
      id === "bench" || id === "table" || id === "campfire" || id === "flowerbed" || id === "swing" ||
      id === "bookcase" || id === "lantern" || id === "hammock" || id === "fountain";
  }

  /* ===========================================================
     모두의 마을 (마을 산책 지도)
     =========================================================== */
  var VILLAGE_SLOTS = [
    { x: 330, y: 402 }, { x: 102, y: 274 }, { x: 558, y: 274 },
    { x: 118, y: 164 }, { x: 542, y: 164 }, { x: 544, y: 400 }, { x: 116, y: 400 }
  ];

  function villageHouse(h, slot, i) {
    var isMe = !!h.isMe;
    var lv = Math.max(1, Math.min(10, h.house || 1));
    var s = .74;
    var o = [];
    o.push('<g class="vhouse' + (isMe ? " mine" : "") + '" data-act="village:house" data-id="' + esc(h.id) + '" role="button" aria-label="' + esc(h.name) + '네 집">');
    o.push('<ellipse cx="' + slot.x + '" cy="' + (slot.y - 1) + '" rx="46" ry="10" fill="#5B7F63" opacity=".22"/>');
    if (isMe) o.push('<ellipse cx="' + slot.x + '" cy="' + (slot.y + 1) + '" rx="56" ry="13" fill="#52B788" opacity=".24"/>');
    o.push('<g transform="translate(' + slot.x + ' ' + (slot.y - 4) + ') scale(' + s + ')">' + house(lv, 1) + '</g>');
    var nm = h.name + (isMe ? " (내 집)" : "");
    var w = Math.max(62, 24 + nm.length * 11);
    o.push('<g transform="translate(' + slot.x + ' ' + (slot.y + 16) + ')">' +
      '<rect x="' + (-w / 2) + '" y="-12" width="' + w + '" height="20" rx="10" fill="#FFFDF7" stroke="' + (isMe ? "#52B788" : "#DCCDB4") + '" stroke-width="1.6"/>' +
      '<circle cx="' + (-w / 2 + 11) + '" cy="-2" r="4.6" fill="' + (h.color || "#2D6A4F") + '"/>' +
      '<text x="4" y="2" font-size="10.5" font-weight="800" fill="#2D6A4F" text-anchor="middle" font-family="sans-serif">' + esc(nm) + '</text></g>');
    o.push('</g>');
    return o.join("");
  }

  function cafeBuilding(x, y) {
    var s = [];
    s.push('<g class="vcafe" data-act="village:cafe" role="button" aria-label="OSS 스터디카페">');
    s.push('<ellipse cx="' + x + '" cy="' + (y - 2) + '" rx="90" ry="16" fill="#5B7F63" opacity=".22"/>');
    s.push('<g transform="translate(' + x + ' ' + (y - 2) + ')">');
    s.push('<rect x="-80" y="-116" width="160" height="116" rx="8" fill="#FBF4E7" stroke="#E3D5BC" stroke-width="2"/>');
    s.push('<rect x="-80" y="-62" width="160" height="5" fill="#E3D2B4"/>');
    s.push('<path d="M-98 -116 L0 -166 L98 -116 Z" fill="#C8443A"/>');
    s.push('<path d="M0 -166 L98 -116 L74 -116 L0 -157 Z" fill="#B23A31"/>');
    s.push('<rect x="-100" y="-119" width="200" height="8" rx="4" fill="#8B4A3A" opacity=".4"/>');
    s.push('<g transform="translate(0 -148)"><rect x="-68" y="-13" width="136" height="24" rx="8" fill="#2D6A4F" stroke="#1E4D38" stroke-width="1.5"/>' +
      '<text x="0" y="4" font-size="12.5" font-weight="900" fill="#F6FBF7" text-anchor="middle" font-family="sans-serif">☕ OSS 스터디카페</text></g>');
    s.push('<rect x="-66" y="-100" width="34" height="28" rx="5" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.6"/>');
    s.push('<rect x="32" y="-100" width="34" height="28" rx="5" fill="#FFE9A8" stroke="#DCC79A" stroke-width="1.6"/>');
    s.push('<line x1="-49" y1="-100" x2="-49" y2="-72" stroke="#DCC79A" stroke-width="1.2"/><line x1="49" y1="-100" x2="49" y2="-72" stroke="#DCC79A" stroke-width="1.2"/>');
    s.push('<rect x="-24" y="-54" width="48" height="54" rx="5" fill="#A9805A"/>');
    s.push('<rect x="-18" y="-48" width="36" height="24" rx="3" fill="#FFE9A8" opacity=".9"/>');
    s.push('<circle cx="17" cy="-24" r="2.4" fill="#F7E6B8"/>');
    s.push('<path d="M-40 -58 H40 L34 -74 H-34 Z" fill="#D62828"/>');
    s.push('<path d="M-26.5 -58 v-15 M-13 -58 v-15 M0 -58 v-15 M13 -58 v-15 M26.5 -58 v-15" stroke="#FFFFFF" stroke-width="4" opacity=".85"/>');
    s.push('<g transform="translate(0 -176)"><rect x="-22" y="-9" width="44" height="16" rx="8" fill="#FFFDF7" stroke="#DCCDB4" stroke-width="1.4"/>' +
      '<text x="0" y="3.5" font-size="9.5" font-weight="800" fill="#B21F1F" text-anchor="middle" font-family="sans-serif">OPEN · 누구나</text></g>');
    s.push(item("flag_ca", .95));
    s.push('</g>');
    s.push('<g transform="translate(' + (x - 112) + ' ' + y + ')">' + item("flag_ca", 1) + '</g>');
    s.push('<g transform="translate(' + (x + 112) + ' ' + y + ')">' + item("flag_kr", 1) + '</g>');
    s.push('</g>');
    return s.join("");
  }

  function villageScene(opt) {
    opt = opt || {};
    var houses = opt.houses || [];
    var actor = opt.actor || null;
    var skyId = uid("vsky");
    var o = [];
    o.push('<svg class="yard-svg" viewBox="0 0 660 430" role="img" aria-label="OSS 숲마을 마을 광장">');
    o.push('<defs><linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#DFF3EA"/><stop offset=".5" stop-color="#F3FAF2"/><stop offset="1" stop-color="#FBF3E6"/></linearGradient></defs>');
    o.push('<rect width="660" height="430" fill="url(#' + skyId + ')"/>');
    o.push('<circle cx="588" cy="52" r="30" fill="#FFE9A8" opacity=".65"/>');
    o.push('<circle cx="588" cy="52" r="19" fill="#FFDE7A"/>');
    o.push(cloud(126, 50, 1));
    o.push(cloud(396, 32, .72));
    o.push(cloud(510, 68, .55));
    o.push('<g stroke="#7E8F82" stroke-width="1.6" fill="none" opacity=".5"><path d="M212 70 q6 -6 12 0 q6 -6 12 0"/><path d="M252 84 q5 -5 10 0 q5 -5 10 0"/></g>');

    // 뒤쪽 언덕과 잔디
    o.push('<path d="M0 214 Q140 164 300 198 T660 178 V430 H0 Z" fill="#D5EEDB"/>');
    o.push('<path d="M0 250 Q170 214 340 242 T660 232 V430 H0 Z" fill="#C2E5CA"/>');
    o.push('<path d="M0 278 Q180 258 360 274 T660 266 V430 H0 Z" fill="#B2DCBB"/>');

    // 둘레 나무들
    o.push(pine(34, 310, 1.05, "#3E7B5C"));
    o.push(pine(66, 340, .78, "#2D6A4F"));
    o.push(mapleTree(628, 306, 1.0, "#C4533F"));
    o.push(pine(646, 362, .78, "#2D6A4F"));
    o.push(bush(296, 126, 1.0));
    o.push(bush(376, 118, .85));
    o.push(mapleTree(244, 150, .66, "#D62828"));
    o.push(mapleTree(420, 148, .62, "#E08A3C"));

    // 광장
    o.push('<ellipse cx="330" cy="336" rx="158" ry="54" fill="#E7D9BC" opacity=".6"/>');
    o.push('<ellipse cx="330" cy="336" rx="124" ry="41" fill="#F1E5CB" opacity=".72"/>');
    // 동네 길
    o.push('<path d="M330 430 L330 372 M330 336 L102 274 M330 336 L558 274 M330 380 L116 400 M330 380 L544 400 M300 300 Q230 230 150 176 M360 300 Q430 230 510 176" stroke="#E4D6B8" stroke-width="14" fill="none" stroke-linecap="round" opacity=".55"/>');

    // 멤버별 집
    var slotIdx = 0;
    for (var hi = 0; hi < houses.length && slotIdx < VILLAGE_SLOTS.length; hi++) {
      var sl = VILLAGE_SLOTS[slotIdx];
      // 내 집은 항상 맨 앞 중앙(0번) 자리에
      if (houses[hi].isMe) sl = VILLAGE_SLOTS[0];
      else { if (slotIdx === 0) slotIdx = 1; sl = VILLAGE_SLOTS[slotIdx]; }
      o.push(villageHouse(houses[hi], sl, slotIdx));
      if (!houses[hi].isMe) slotIdx++;
    }

    // 스터디카페는 광장 한가운데
    o.push(cafeBuilding(330, 306));

    // 꽃 · 버섯 장식
    o.push('<text x="470" y="342" font-size="13" opacity=".9">🌼</text>');
    o.push('<text x="188" y="354" font-size="13" opacity=".9">🌷</text>');
    o.push('<text x="450" y="188" font-size="12" opacity=".85">🍄</text>');
    o.push('<text x="218" y="238" font-size="12" opacity=".85">🌻</text>');

    // 캐릭터
    if (actor) {
      var ax = Number(actor.x), ay = Number(actor.y);
      if (!isFinite(ax)) ax = 330;
      if (!isFinite(ay)) ay = 382;
      o.push('<g class="yard-actor" data-actor>' +
        '<g class="actor-pos" transform="translate(' + ax + ' ' + ay + ')">' +
        '<g class="actor-flip" transform="scale(0.9)">' + character({ color: actor.color, hat: actor.hat }) + '</g>' +
        '</g></g>');
    }
    o.push('<g class="tap-mark" pointer-events="none"><circle r="14" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".9"/><circle r="6" fill="#FFFFFF" opacity=".85"/></g>');
    o.push("</svg>");
    return o.join("");
  }

  /* ===========================================================
     ☕ OSS 스터디카페 실내 데코
     =========================================================== */
  function cafeDecor() {
    var o = [];
    o.push('<svg viewBox="0 0 660 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">');
    o.push('<defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8EFDE"/><stop offset="1" stop-color="#EADBC0"/></linearGradient>' +
      '<linearGradient id="cwin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFF3EA"/><stop offset="1" stop-color="#FBF3E6"/></linearGradient></defs>');
    o.push('<rect width="660" height="170" fill="url(#cw)"/>');
    o.push('<rect y="142" width="660" height="28" fill="#C9A578"/><rect y="142" width="660" height="4" fill="#B48F64"/>');

    // 창가 (바깥 단풍 풍경)
    o.push('<rect x="38" y="24" width="210" height="112" rx="8" fill="url(#cwin)" stroke="#A9805A" stroke-width="7"/>');
    o.push('<line x1="143" y1="24" x2="143" y2="136" stroke="#A9805A" stroke-width="5"/>');
    o.push('<line x1="38" y1="80" x2="248" y2="80" stroke="#A9805A" stroke-width="5"/>');
    o.push('<circle cx="216" cy="46" r="11" fill="#FFDE7A"/>');
    o.push(mapleTree(82, 122, .5, "#D62828"));
    o.push(mapleTree(198, 118, .45, "#E08A3C"));
    o.push(pine(122, 112, .4, "#2D6A4F"));

    // 간판
    o.push('<g transform="translate(340 58)"><rect x="-84" y="-23" width="168" height="46" rx="14" fill="#2D6A4F" stroke="#1E4D38" stroke-width="2"/>' +
      '<text x="0" y="-1" font-size="17" font-weight="900" fill="#FDFBF7" text-anchor="middle" font-family="sans-serif">☕ OSS 스터디카페</text>' +
      '<text x="0" y="15" font-size="10" font-weight="700" fill="#CBEBD9" text-anchor="middle" font-family="sans-serif">함께 읽는 숲마을 독서방</text></g>');

    // 스탠드 조명
    o.push('<g><line x1="340" y1="0" x2="340" y2="18" stroke="#8B6B4A" stroke-width="2.4"/><path d="M326 18 h28 l-6 12 h-16 z" fill="#E8A33D"/><circle cx="340" cy="32" r="12" fill="#FFE9A8" opacity=".5"/></g>');

    // 책장 (오른쪽)
    o.push('<rect x="432" y="20" width="190" height="120" rx="8" fill="#E3CDAA" stroke="#CDB48C" stroke-width="2"/>');
    var rows = [22, 60, 98];
    var bookCols = ["#D62828", "#1D4ED8", "#52B788", "#E8A33D", "#8B6B4A", "#7B4FA0", "#0F766E", "#C2410C"];
    rows.forEach(function (ry, ri) {
      o.push('<rect x="442" y="' + (ry + 34) + '" width="170" height="4" rx="2" fill="#C9AF86"/>');
      for (var b = 0; b < 15; b++) {
        var bh = 22 + ((b * 7 + ri * 5) % 10);
        var bw = 7 + ((b + ri) % 3) * 2;
        o.push('<rect x="' + (446 + b * 11) + '" y="' + (ry + 34 - bh + 4) + '" width="' + bw + '" height="' + bh + '" rx="1.5" fill="' + bookCols[(b + ri * 3) % bookCols.length] + '"/>');
      }
    });

    // 화분
    o.push('<g transform="translate(300 142)"><rect x="-12" y="-16" width="24" height="18" rx="4" fill="#B5651D"/><ellipse cx="0" cy="-22" rx="14" ry="10" fill="#52B788"/><ellipse cx="-8" cy="-28" rx="9" ry="7" fill="#3E9C74"/><ellipse cx="9" cy="-27" rx="8" ry="6" fill="#63C695"/></g>');
    o.push('</svg>');
    return o.join("");
  }

  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 작은 썸네일용 ---------- */
  function avatarEmoji(role) {
    if (role === "admin") return "🌳";
    if (role === "sub") return "🍁";
    if (role === "parent") return "🏡";
    return "🌱";
  }

  function petPreview(id) {
    return { beaver: "🦫", jindo: "🐕", owl: "🦉", moose: "🫎", rabbit: "🐇", cat: "🐈" }[id] || "🐾";
  }

  global.Art = {
    village: village,
    house: house,
    item: item,
    crop: crop,
    character: character,
    garden: gardenScene,
    villageScene: villageScene,
    villageSlots: VILLAGE_SLOTS,
    cafeDecor: cafeDecor,
    esc: esc,
    slotCount: SLOTS.length,
    avatarEmoji: avatarEmoji,
    petPreview: petPreview,
    petEmoji: petEmoji,
    fruitColor: FRUIT
  };
})(window);
