/* ===========================================================
   OSS 숲마을 v3 · icons.js
   클레이 느낌 3D 입체 SVG 아이콘 + 동물 캐릭터 미리보기
   =========================================================== */
(function (global) {
  "use strict";

  var n = 0;
  function uid(p) { n++; return p + n; }
  function g(c1, c2) {
    var id = uid("g");
    return {
      id: id,
      def: '<linearGradient id="' + id + '" x1="0" y1="0" x2="0.35" y2="1">' +
        '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>'
    };
  }
  function rg(c1, c2) {
    var id = uid("r");
    return {
      id: id,
      def: '<radialGradient id="' + id + '" cx="0.34" cy="0.28" r="0.82">' +
        '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>'
    };
  }
  function shadow(cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#2A3328" opacity=".13"/>';
  }
  function gloss(cx, cy, rx, ry, o) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="' + (o || .38) + '"/>';
  }
  function d(c) { return c[0] + ""; }

  /* ---------- 아이콘 모양 ---------- */
  var SH = {};
  function reg(name, fn) { SH[name] = fn; }

  reg("carrot", function (c) {
    var G = g(c[0], c[1]), L = g("#7CC576", "#3E9C57");
    return G.def + L.def +
      '<path d="M36 20c8 0 12 5 10 12l-6.5 22c-.6 2.2-2.4 3.4-4 1.5L25 34c-2-3.6 2-14 11-14z" fill="url(#' + G.id + ')"/>' +
      '<path d="M31 30h9M32 37h8M34 44h5" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M35 20c-4-6-10-7-12-4 3 5 7 6 12 4zM37 20c1-7 7-9 10-7-1 5-5 8-10 7zM36 19c-2-6 1-11 4-11 2 4 0 9-4 11z" fill="url(#' + L.id + ')"/>' +
      gloss(31, 27, 3.4, 4.6, .34);
  });
  reg("clover", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      [0, 90, 180, 270].map(function (a) {
        return '<ellipse cx="36" cy="26" rx="8.5" ry="11.5" fill="url(#' + G.id + ')" transform="rotate(' + a + ' 36 36)"/>';
      }).join("") +
      '<circle cx="36" cy="36" r="3.4" fill="' + c[2] + '"/>' +
      '<path d="M36 40c0 8 2 14 4 18" stroke="' + c[1] + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      gloss(32, 22, 2.6, 4, .4);
  });
  reg("berry", function (c) {
    var G = rg(c[0], c[1]), L = g("#8FD07A", "#4E9E4A");
    return G.def + L.def +
      '<circle cx="27" cy="38" r="11" fill="url(#' + G.id + ')"/><circle cx="44" cy="38" r="11" fill="url(#' + G.id + ')"/>' +
      '<circle cx="35.5" cy="28" r="11" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 18c2-6 8-8 11-6-2 5-6 7-11 6z" fill="url(#' + L.id + ')"/>' +
      gloss(30, 24, 3, 3.6, .4) + gloss(24, 34, 2.2, 2.6, .28) +
      '<circle cx="42" cy="34" r="1.4" fill="#fff" opacity=".6"/>';
  });
  reg("apple", function (c) {
    var G = rg(c[0], c[1]), L = g("#8FD07A", "#4E9E4A");
    return G.def + L.def +
      '<path d="M36 22c9-5 20 2 20 13 0 12-9 20-20 20s-20-8-20-20c0-11 11-18 20-13z" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 22c0-5 1-9 3-12" stroke="' + c[2] + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
      '<path d="M39 14c4-4 10-4 12-1-3 4-8 5-12 1z" fill="url(#' + L.id + ')"/>' +
      gloss(28, 31, 4, 6, .3);
  });
  reg("flower", function (c) {
    var P = g(c[0], c[1]);
    var petals = "";
    for (var i = 0; i < 5; i++) {
      petals += '<ellipse cx="36" cy="23" rx="8" ry="11" fill="url(#' + P.id + ')" transform="rotate(' + (i * 72) + ' 36 36)"/>';
    }
    return P.def + petals +
      '<circle cx="36" cy="36" r="7" fill="' + c[2] + '"/><circle cx="36" cy="36" r="3.4" fill="#F2C14E"/>' +
      gloss(33, 33, 2, 2, .6);
  });
  reg("maple", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M36 11c5 6 9 8 13 8-1 5-4 9-8 10 3 2 5 5 4 9-4-2-7-4-9-7-2 3-5 5-9 7-1-4 1-7 4-9-4-1-7-5-8-10 4 0 8-2 13-8z" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 22v26" stroke="#B0341A" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M36 26v26" stroke="' + c[1] + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
      gloss(30, 22, 3.4, 4, .28);
  });
  reg("sunflower", function (c) {
    var P = g(c[0], c[1]), C = rg("#8B5E2A", "#5B3B14");
    var petals = "";
    for (var i = 0; i < 12; i++) petals += '<ellipse cx="36" cy="18" rx="4.6" ry="9" fill="url(#' + P.id + ')" transform="rotate(' + (i * 30) + ' 36 36)"/>';
    return P.def + C.def + petals + '<circle cx="36" cy="36" r="11" fill="url(#' + C.id + ')"/>' +
      '<circle cx="32" cy="33" r="1.3" fill="#fff" opacity=".35"/><circle cx="39" cy="38" r="1.3" fill="#fff" opacity=".35"/>';
  });
  reg("pumpkin", function (c) {
    var G = rg(c[0], c[1]);
    return G.def + '<path d="M22 44c0-11 6-17 14-17s14 6 14 17-6 16-14 16-14-5-14-16z" fill="url(#' + G.id + ')"/>' +
      '<path d="M29 29c-4 4-5 10-5 15M43 29c4 4 5 10 5 15" stroke="' + c[1] + '" stroke-width="2" fill="none" opacity=".5"/>' +
      '<path d="M36 27c0-5 1-8 4-10" stroke="' + c[2] + '" stroke-width="4" stroke-linecap="round"/>' +
      gloss(29, 34, 3, 5, .28);
  });
  reg("theme", function (c) {
    var G = g(c[0], c[1]), T = g("#8FD07A", "#4E9E4A");
    return G.def + T.def +
      '<rect x="8" y="20" width="56" height="34" rx="8" fill="url(#' + G.id + ')"/>' +
      '<path d="M8 42h56v4a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="#79B96B" opacity=".9"/>' +
      '<path d="M36 42V28" stroke="#8B6B45" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="36" cy="26" r="9" fill="url(#' + T.id + ')"/>' +
      '<circle cx="22" cy="46" r="3" fill="#fff" opacity=".6"/><circle cx="52" cy="47" r="2.4" fill="#fff" opacity=".5"/>';
  });
  reg("plot", function (c) {
    var G = g(c[0], c[1]), L = g("#8FD07A", "#4E9E4A");
    return G.def + L.def +
      '<rect x="9" y="26" width="54" height="28" rx="9" fill="url(#' + G.id + ')"/>' +
      '<path d="M16 34h40M16 42h40" stroke="' + c[2] + '" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>' +
      '<path d="M24 26c0-7 3-9 5-4 2-5 5-3 5 4zM42 26c0-7 3-9 5-4 2-5 5-3 5 4z" fill="url(#' + L.id + ')"/>';
  });
  reg("watering", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M20 30h20a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6z" fill="url(#' + G.id + ')"/>' +
      '<path d="M26 30c0-7 3-11 8-11" stroke="' + c[1] + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M46 36l14-8 2 6-14 8z" fill="' + c[2] + '"/>' +
      '<circle cx="58" cy="28" r="2" fill="' + c[0] + '"/><circle cx="54" cy="34" r="1.6" fill="' + c[0] + '"/>' +
      gloss(24, 37, 4, 3.4, .4);
  });
  reg("basket", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M14 32h44l-5 24H19z" fill="url(#' + G.id + ')"/>' +
      '<path d="M18 40h36M20 48h32" stroke="' + c[1] + '" stroke-width="2" opacity=".4"/>' +
      '<path d="M23 32c0-9 5-14 13-14s13 5 13 14" stroke="' + c[2] + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="27" cy="29" r="5" fill="#E23E3E"/><circle cx="37" cy="27" r="5" fill="#F2C14E"/><circle cx="46" cy="30" r="4.6" fill="#79B96B"/>';
  });
  reg("potion", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M30 18h12v8l8 10a14 14 0 1 1-28 0l8-10z" fill="url(#' + G.id + ')"/>' +
      '<rect x="29" y="12" width="14" height="7" rx="3" fill="' + c[2] + '"/>' +
      '<ellipse cx="36" cy="46" rx="10" ry="7" fill="#fff" opacity=".22"/>' +
      '<circle cx="31" cy="42" r="2" fill="#fff" opacity=".6"/><circle cx="41" cy="49" r="1.6" fill="#fff" opacity=".5"/>';
  });
  reg("sprinkler", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<circle cx="36" cy="30" r="14" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="30" r="5" fill="#fff" opacity=".5"/>' +
      '<path d="M22 44l-6 10M50 44l6 10M36 46v12" stroke="' + c[1] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="24" cy="20" r="2" fill="#8FD0E8"/><circle cx="48" cy="18" r="2" fill="#8FD0E8"/><circle cx="36" cy="12" r="1.8" fill="#8FD0E8"/>';
  });
  reg("shovel", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<rect x="33" y="10" width="6" height="30" rx="3" fill="' + c[2] + '"/>' +
      '<path d="M36 36l12 6v12c0 4-4 6-12 6s-12-2-12-6V42z" fill="url(#' + G.id + ')"/>' +
      '<ellipse cx="36" cy="55" rx="9" ry="4" fill="#fff" opacity=".25"/>' +
      '<rect x="28" y="8" width="16" height="6" rx="3" fill="' + c[2] + '"/>';
  });
  reg("bookstand", function (c) {
    var P = g(c[0], c[1]), W = g("#FFFFFF", "#EFEAE0");
    return P.def + W.def +
      '<path d="M12 46h48v6H12z" fill="url(#' + P.id + ')"/>' +
      '<path d="M14 44l18-20 18 20z" fill="url(#' + W.id + ')"/>' +
      '<path d="M36 26v18" stroke="' + c[2] + '" stroke-width="2.4"/>' +
      '<path d="M22 40h12M38 40h12" stroke="' + c[2] + '" stroke-width="1.8" opacity=".6"/>' +
      '<path d="M36 46v8" stroke="' + c[1] + '" stroke-width="4" stroke-linecap="round"/>';
  });
  reg("rug", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<ellipse cx="36" cy="38" rx="27" ry="18" fill="url(#' + G.id + ')"/>' +
      '<ellipse cx="36" cy="38" rx="18" ry="11" fill="' + c[2] + '" opacity=".7"/>' +
      '<ellipse cx="36" cy="38" rx="9" ry="5.4" fill="#fff" opacity=".5"/>' +
      '<path d="M11 32l-3-3M13 44l-3 3M61 32l3-3M59 44l3 3" stroke="' + c[1] + '" stroke-width="2" stroke-linecap="round"/>';
  });
  reg("shelf", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<rect x="12" y="16" width="48" height="42" rx="6" fill="url(#' + G.id + ')"/>' +
      '<rect x="17" y="22" width="38" height="12" rx="2" fill="#FDFBF7" opacity=".85"/>' +
      '<rect x="17" y="38" width="38" height="14" rx="2" fill="#FDFBF7" opacity=".85"/>' +
      [20, 27, 32, 41, 47].map(function (x, i) { return '<rect x="' + x + '" y="' + (i < 3 ? 23 : 39) + '" width="4.6" height="' + (i < 3 ? 10 : 12) + '" rx="1" fill="' + [c[2], "#D62828", "#3B6AA8", "#52B788", "#E08A2E"][i] + '"/>'; }).join("");
  });
  reg("chair", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M20 34h24a6 6 0 0 1 6 6v6H20z" fill="url(#' + G.id + ')"/>' +
      '<path d="M20 20h6v20h-6zM42 20h6v20h-6z" fill="' + c[2] + '"/>' +
      '<path d="M22 46l-2 12M46 46l2 12" stroke="' + c[1] + '" stroke-width="3.4" stroke-linecap="round"/>' +
      gloss(30, 38, 6, 3, .35);
  });
  reg("globe", function (c) {
    var G = rg(c[0], c[1]), L = g("#8FD07A", "#4E8E4A");
    return G.def + L.def +
      '<circle cx="36" cy="32" r="18" fill="url(#' + G.id + ')"/>' +
      '<path d="M26 24c5-3 9 0 8 5s-7 4-8 9 4 7 9 6" stroke="url(#' + L.id + ')" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M22 46c6 4 22 4 28 0" stroke="' + c[2] + '" stroke-width="3" fill="none"/>' +
      '<path d="M36 50v10M27 60h18" stroke="' + c[2] + '" stroke-width="3.6" stroke-linecap="round"/>' +
      gloss(29, 24, 4, 5, .3);
  });
  /* --- 의상 --- */
  reg("hoodie", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M22 24c4-4 24-4 28 0l6 8-8 4v18a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V36l-8-4z" fill="url(#' + G.id + ')"/>' +
      '<path d="M27 22c2-6 16-6 18 0 0 5-18 5-18 0z" fill="' + c[2] + '"/>' +
      '<path d="M32 34l4 5 4-5" stroke="' + c[2] + '" stroke-width="2" fill="none"/>' +
      '<path d="M34 24v6M38 24v6" stroke="' + c[2] + '" stroke-width="1.6"/>' +
      '<path d="M38 30l4 3-4 3z" fill="#E4572E"/>';
  });
  reg("vest", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M24 22h24l4 34c-8 4-24 4-32 0z" fill="url(#' + G.id + ')"/>' +
      '<path d="M32 22l4 8 4-8" stroke="' + c[2] + '" stroke-width="2" fill="none"/>' +
      '<rect x="24" y="36" width="24" height="5" fill="' + c[2] + '" opacity=".8"/>' +
      '<rect x="31" y="42" width="10" height="8" rx="2" fill="' + c[2] + '" opacity=".7"/>';
  });
  reg("cape", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M26 20h20l10 40c-14 6-26 6-40 0z" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="20" r="5" fill="' + c[2] + '"/>' +
      '<path d="M30 26c2 12 1 22-2 32M42 26c-2 12-1 22 2 32" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none"/>' +
      gloss(30, 26, 3, 6, .3);
  });
  reg("hanbok", function (c) {
    var G = g(c[0], c[1]), S = g(c[2], "#F2B7C8");
    return G.def + S.def +
      '<path d="M26 18h20l6 8-6 5v6H26v-6l-6-5z" fill="url(#' + G.id + ')"/>' +
      '<path d="M22 37h28l8 20c-14 6-30 6-44 0z" fill="url(#' + S.id + ')"/>' +
      '<path d="M34 24h4v16h-4z" fill="' + c[2] + '"/>' +
      '<path d="M30 33c4 3 8 3 12 0" stroke="' + c[2] + '" stroke-width="2.2" fill="none"/>';
  });
  reg("robe", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M27 16h18l12 44c-14 5-28 5-42 0z" fill="url(#' + G.id + ')"/>' +
      '<path d="M32 16l4 10 4-10" stroke="' + c[2] + '" stroke-width="2.4" fill="none"/>' +
      '<path d="M36 30l2 5-2 5-2-5z" fill="' + c[2] + '"/><circle cx="26" cy="48" r="2" fill="' + c[2] + '"/><circle cx="45" cy="42" r="1.6" fill="' + c[2] + '"/>';
  });
  reg("dress", function (c) {
    var G = g(c[0], c[1]), S = g(c[2], "#FFFFFF");
    return G.def + S.def +
      '<path d="M28 18h16l4 12-4 4h-16l-4-4z" fill="url(#' + G.id + ')"/>' +
      '<path d="M28 34h16l12 24c-14 6-28 6-40 0z" fill="url(#' + S.id + ')"/>' +
      '<circle cx="36" cy="28" r="3.4" fill="' + c[2] + '"/>' +
      '<path d="M32 22c2 4 6 4 8 0" stroke="' + c[2] + '" stroke-width="1.8" fill="none"/>' +
      gloss(30, 40, 3, 8, .3);
  });
  reg("space", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M24 24h24l4 32c-10 4-22 4-32 0z" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="32" r="8" fill="' + c[2] + '"/>' +
      '<circle cx="36" cy="32" r="5.4" fill="#CFE9F5"/>' +
      '<rect x="24" y="44" width="24" height="5" fill="' + c[2] + '" opacity=".8"/>' +
      '<circle cx="26" cy="34" r="2.6" fill="#F2C14E"/><circle cx="46" cy="34" r="2.6" fill="#D62828"/>';
  });
  /* --- 동작 --- */
  function emoteBase(c, inner) {
    var G = rg(c[0], c[1]);
    return G.def + '<circle cx="36" cy="36" r="26" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="36" r="20" fill="#fff" opacity=".9"/>' + inner +
      '<path d="M10 52c6 4 12 6 18 6" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>';
  }
  reg("emoteWave", function (c) {
    return emoteBase(c, '<path d="M28 44c0-8 3-14 5-16M34 26v-4M40 26v-4" stroke="' + c[1] + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M28 30c-4-6-2-10 1-10s4 4 4 8" fill="' + c[1] + '"/>');
  });
  reg("emoteRead", function (c) {
    return emoteBase(c, '<path d="M22 32c6-4 10-4 14-1 4-3 8-3 14 1v14c-6-3-10-3-14 0-4-3-8-3-14 0z" fill="' + c[1] + '"/>' +
      '<path d="M36 31v14" stroke="#fff" stroke-width="2"/>');
  });
  reg("emoteJump", function (c) {
    return emoteBase(c, '<path d="M36 46V26M28 34l8-9 8 9" stroke="' + c[1] + '" stroke-width="4" stroke-linecap="round" fill="none"/>');
  });
  reg("emoteSpin", function (c) {
    return emoteBase(c, '<path d="M26 40c0-8 6-13 13-11 6 2 8 9 4 13-4 4-11 2-11-4 0-4 4-6 7-4" stroke="' + c[1] + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>');
  });
  reg("emoteHeart", function (c) {
    return emoteBase(c, '<path d="M36 46c-9-6-13-11-13-16 0-4 3-7 7-7 3 0 5 2 6 4 1-2 3-4 6-4 4 0 7 3 7 7 0 5-4 10-13 16z" fill="' + c[1] + '"/>');
  });
  /* --- 장식 --- */
  reg("pinwheel", function (c) {
    var cols = [c[0], c[1], c[2], c[0]];
    return '<rect x="34" y="36" width="4" height="28" rx="2" fill="#A97B3C"/>' +
      cols.map(function (col, i) {
        return '<path d="M36 34c0-10 6-14 12-16-2 8-4 14-12 16z" fill="' + col + '" transform="rotate(' + (i * 90) + ' 36 34)"/>';
      }).join("") + '<circle cx="36" cy="34" r="3.4" fill="#FDFBF7"/>';
  });
  reg("lantern", function (c) {
    var G = rg(c[0], c[1]);
    return G.def +
      '<rect x="24" y="18" width="24" height="32" rx="10" fill="url(#' + G.id + ')"/>' +
      '<rect x="22" y="14" width="28" height="6" rx="3" fill="' + c[2] + '"/>' +
      '<rect x="22" y="48" width="28" height="5" rx="2.5" fill="' + c[2] + '"/>' +
      '<path d="M36 26c4 5 4 10 0 13-4-3-4-8 0-13z" fill="#fff" opacity=".85"/>' +
      '<path d="M30 56h12" stroke="' + c[2] + '" stroke-width="3" stroke-linecap="round"/>';
  });
  reg("mailbox", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M20 26a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v14H20z" fill="url(#' + G.id + ')"/>' +
      '<rect x="20" y="38" width="32" height="4" fill="' + c[1] + '"/>' +
      '<rect x="34" y="42" width="5" height="18" fill="#A97B3C"/>' +
      '<path d="M44 18v10l8-3-8-3" fill="' + c[2] + '"/>' +
      '<rect x="26" y="26" width="20" height="3" rx="1.5" fill="#fff" opacity=".55"/>';
  });
  reg("birdhouse", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M18 34l18-16 18 16v18H18z" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="40" r="6" fill="' + c[2] + '"/>' +
      '<circle cx="36" cy="40" r="3.2" fill="#5B3B14"/>' +
      '<rect x="34" y="48" width="4" height="8" fill="#8B6B45"/>' +
      '<circle cx="36" cy="54" r="4" fill="' + c[2] + '" opacity=".8"/>';
  });
  function flagBase(c, inner) {
    return '<rect x="16" y="10" width="4" height="50" rx="2" fill="#A97B3C"/>' + inner;
  }
  reg("flagCA", function (c) {
    return flagBase(c, '<rect x="20" y="14" width="40" height="26" rx="2" fill="#FDFBF7"/>' +
      '<rect x="20" y="14" width="10" height="26" fill="' + c[0] + '"/><rect x="50" y="14" width="10" height="26" fill="' + c[0] + '"/>' +
      '<path d="M40 19l2 4 2.6-1.2-.8 3.4 3.8-.8-1.6 2.8 3 1.2-3.4 2 1.6 2.4-3.4-.4.4 3.2-3-2.4-1 3.6-1.4-3.6-3 2.4.4-3.2-3.4.4 1.6-2.4-3.4-2 3-1.2-1.6-2.8 3.8.8-.8-3.4L38 23z" fill="' + c[0] + '"/>');
  });
  reg("flagKR", function (c) {
    return flagBase(c, '<rect x="20" y="14" width="40" height="26" rx="2" fill="#FDFBF7"/>' +
      '<circle cx="40" cy="27" r="7" fill="' + c[1] + '"/>' +
      '<path d="M33 27a7 7 0 0 0 7 7 3.5 3.5 0 0 1 0-7 3.5 3.5 0 0 0-7 0z" fill="' + c[2] + '"/>' +
      '<path d="M26 19l4-2M26 23l4-2M50 33l4-2M50 37l4-2" stroke="#22261F" stroke-width="1.4"/>');
  });
  reg("bench", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<rect x="12" y="34" width="48" height="7" rx="3" fill="url(#' + G.id + ')"/>' +
      '<rect x="12" y="24" width="48" height="6" rx="3" fill="' + c[2] + '"/>' +
      '<path d="M18 41v12M54 41v12M18 24v-4M54 24v-4" stroke="' + c[1] + '" stroke-width="3.6" stroke-linecap="round"/>';
  });
  reg("table", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<ellipse cx="36" cy="28" rx="24" ry="9" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 30v24" stroke="' + c[2] + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="56" rx="12" ry="4" fill="' + c[2] + '"/>' +
      '<path d="M46 22h6v-5h-6z" fill="#FDFBF7"/><path d="M49 17c2-2 3-2 3-2s0 2-3 2z" fill="#8B6B45"/>';
  });
  reg("flowerbed", function (c) {
    var G = g("#A97B3C", "#7A5230");
    return G.def +
      '<ellipse cx="36" cy="48" rx="26" ry="9" fill="url(#' + G.id + ')"/>' +
      [0, 1, 2].map(function (i) {
        var x = 22 + i * 14, y = 40 - (i === 1 ? 4 : 0);
        return '<path d="M' + x + ' ' + y + 'v10" stroke="#4E9E4A" stroke-width="3"/>' +
          '<circle cx="' + x + '" cy="' + (y - 3) + '" r="4.6" fill="' + [c[0], c[1], c[2]][i] + '"/>' +
          '<circle cx="' + x + '" cy="' + (y - 3) + '" r="1.8" fill="#fff" opacity=".8"/>';
      }).join("");
  });
  reg("swing", function (c) {
    return '<path d="M14 20l12 40M58 20L46 60M14 20h44" stroke="' + c[0] + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M30 22v18M42 22v18" stroke="' + c[2] + '" stroke-width="2"/>' +
      '<rect x="27" y="40" width="18" height="5" rx="2.5" fill="' + c[1] + '"/>' +
      '<path d="M14 60h44" stroke="' + c[0] + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
  });
  reg("balloon", function (c) {
    return [0, 1, 2].map(function (i) {
      var x = 20 + i * 16, y = 24 - (i === 1 ? 8 : 0), col = [c[0], c[1], c[2]][i];
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="8" ry="10" fill="' + col + '"/>' +
        '<ellipse cx="' + (x - 2.4) + '" cy="' + (y - 3) + '" rx="2.2" ry="3" fill="#fff" opacity=".45"/>' +
        '<path d="M' + x + ' ' + (y + 10) + 'c0 8 ' + (i === 0 ? 8 : i === 2 ? -8 : 0) + ' 12 ' + (i === 0 ? 8 : i === 2 ? -8 : 0) + ' 20" stroke="' + col + '" stroke-width="1.4" fill="none" opacity=".8"/>';
    }).join("");
  });
  reg("hammock", function (c) {
    return '<path d="M12 16v40M60 16v40" stroke="' + c[2] + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M14 30c10 16 34 16 44 0" stroke="' + c[0] + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 34c8 10 24 10 32 0" stroke="' + c[1] + '" stroke-width="4" fill="none" opacity=".6"/>';
  });
  reg("seesaw", function (c) {
    return '<path d="M36 56l-8-4 8-6 8 6z" fill="' + c[2] + '"/>' +
      '<rect x="10" y="28" width="52" height="6" rx="3" fill="' + c[0] + '" transform="rotate(-8 36 31)"/>' +
      '<circle cx="16" cy="24" r="5" fill="' + c[1] + '"/><circle cx="56" cy="38" r="5" fill="' + c[1] + '"/>';
  });
  reg("trampoline", function (c) {
    return '<ellipse cx="36" cy="38" rx="27" ry="12" fill="' + c[1] + '"/>' +
      '<ellipse cx="36" cy="36" rx="21" ry="8.6" fill="' + c[0] + '"/>' +
      '<ellipse cx="36" cy="35" rx="13" ry="5" fill="#fff" opacity=".3"/>' +
      '<path d="M16 44l-4 12M56 44l4 12M36 48v10" stroke="' + c[2] + '" stroke-width="3.2" stroke-linecap="round"/>';
  });
  reg("fountain", function (c) {
    var G = g(c[0], c[1]), W = g("#BEE6F5", "#6FB1D8");
    return G.def + W.def +
      '<ellipse cx="36" cy="50" rx="26" ry="9" fill="url(#' + G.id + ')"/>' +
      '<ellipse cx="36" cy="48" rx="21" ry="7" fill="url(#' + W.id + ')"/>' +
      '<path d="M36 46V28" stroke="' + c[1] + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="26" rx="10" ry="4" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 22c-4-8-10-10-14-8M36 22c4-8 10-10 14-8M36 22V10" stroke="#BEE6F5" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  });
  /* --- 캠핑 --- */
  reg("campchair", function (c) {
    return '<path d="M20 18h6l6 30H14z" fill="' + c[0] + '"/>' +
      '<path d="M22 34h26l-4 8H24z" fill="' + c[1] + '"/>' +
      '<path d="M46 22l6-4v34l-6-4z" fill="' + c[2] + '"/>' +
      '<path d="M18 48l-4 12M48 48l4 12" stroke="' + c[2] + '" stroke-width="3" stroke-linecap="round"/>';
  });
  reg("campfire", function (c) {
    return '<path d="M20 52l32-10M20 42l32 10" stroke="' + c[2] + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M36 12c6 8 12 12 12 22 0 8-5 12-12 12s-12-4-12-12c0-6 4-8 6-14 2 4 4 4 6 0z" fill="' + c[1] + '"/>' +
      '<path d="M36 28c3 4 5 6 5 10 0 4-2 6-5 6s-5-2-5-6c0-3 2-6 5-10z" fill="' + c[0] + '"/>';
  });
  reg("cooler", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<rect x="14" y="28" width="44" height="26" rx="5" fill="url(#' + G.id + ')"/>' +
      '<rect x="12" y="22" width="48" height="8" rx="4" fill="' + c[2] + '"/>' +
      '<path d="M26 22v-6h20v6" stroke="' + c[2] + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="30" y="38" width="12" height="8" rx="2" fill="#fff" opacity=".7"/>';
  });
  reg("tent", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M36 12L62 56H10z" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 28l12 28H24z" fill="' + c[2] + '"/>' +
      '<path d="M36 28v28" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' +
      '<path d="M36 12v6" stroke="' + c[2] + '" stroke-width="2"/>';
  });
  reg("rod", function (c) {
    return '<path d="M14 58L54 14" stroke="' + c[2] + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="30" cy="40" r="6" fill="' + c[0] + '"/>' +
      '<circle cx="30" cy="40" r="2.4" fill="' + c[1] + '"/>' +
      '<path d="M54 14c4 14 0 26-10 32" stroke="#8A9187" stroke-width="1.6" fill="none"/>' +
      '<path d="M44 46v5" stroke="' + c[1] + '" stroke-width="2.4"/>' +
      '<path d="M44 51c-3 0-4 2-4 4" stroke="#8A9187" stroke-width="1.8" fill="none"/>';
  });
  /* --- 모자 --- */
  reg("beanie", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M16 42c0-13 9-22 20-22s20 9 20 22z" fill="url(#' + G.id + ')"/>' +
      '<rect x="14" y="40" width="44" height="10" rx="5" fill="' + c[1] + '"/>' +
      '<circle cx="36" cy="16" r="5" fill="' + c[2] + '"/>' +
      '<path d="M36 22l2 4 2.4-1-.6 3 3.2-.6-1.4 2.4 2.6 1-2.8 1.4" stroke="' + c[2] + '" stroke-width="1.8" fill="none" stroke-linejoin="round"/>';
  });
  reg("gat", function (c) {
    return '<ellipse cx="36" cy="48" rx="28" ry="7" fill="' + c[1] + '"/>' +
      '<ellipse cx="36" cy="46" rx="28" ry="6" fill="' + c[0] + '"/>' +
      '<path d="M24 46V26c0-6 5-10 12-10s12 4 12 10v20z" fill="' + c[0] + '"/>' +
      '<path d="M36 20a6 6 0 0 1 6 6 6 6 0 0 1-12 0 6 6 0 0 1 6-6z" fill="' + c[2] + '"/>' +
      '<path d="M34 22a3 3 0 0 0 0 6 3 3 0 0 1 0-6z" fill="#1D4ED8"/>';
  });
  reg("straw", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<ellipse cx="36" cy="44" rx="28" ry="8" fill="url(#' + G.id + ')"/>' +
      '<path d="M20 44c0-12 7-20 16-20s16 8 16 20z" fill="' + c[1] + '"/>' +
      '<path d="M20 38h32" stroke="' + c[2] + '" stroke-width="4"/>';
  });
  reg("cap", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M16 40c0-11 9-19 20-19s20 8 20 19z" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 40h26c0 6-8 8-26 8z" fill="' + c[1] + '"/>' +
      '<circle cx="36" cy="20" r="3" fill="' + c[2] + '"/>';
  });
  reg("wreath", function (c) {
    var out = "";
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * Math.PI * 2;
      var x = 36 + Math.cos(a) * 18, y = 36 + Math.sin(a) * 15;
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.4" fill="' + [c[0], c[2], c[0], "#fff"][i % 4] + '"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2" fill="#F2C14E"/>';
    }
    return '<path d="M18 36a18 15 0 0 1 36 0 18 15 0 0 1-36 0" fill="none" stroke="' + c[1] + '" stroke-width="7" opacity=".9"/>' + out;
  });
  reg("wizardhat", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<ellipse cx="36" cy="52" rx="27" ry="7" fill="' + c[1] + '"/>' +
      '<path d="M36 8c6 12 12 26 14 42H22c2-16 8-30 14-42z" fill="url(#' + G.id + ')"/>' +
      '<path d="M36 26l1.6 3.4 3.6-.6-2.4 2.8 2.2 3-3.4-.8-1.4 3.4-1.4-3.4-3.4.8 2.2-3-2.4-2.8 3.6.6z" fill="' + c[2] + '"/>';
  });
  reg("crown", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M14 46l4-26 10 12 8-16 8 16 10-12 4 26z" fill="url(#' + G.id + ')"/>' +
      '<rect x="12" y="44" width="48" height="8" rx="4" fill="' + c[1] + '"/>' +
      '<circle cx="36" cy="34" r="3.4" fill="' + c[2] + '"/><circle cx="22" cy="40" r="2.4" fill="' + c[2] + '"/><circle cx="50" cy="40" r="2.4" fill="' + c[2] + '"/>';
  });
  /* --- 액세서리 --- */
  reg("pin", function (c) {
    return '<path d="M36 12l6 12 8-4-3 10 12-2-6 9 10 4-12 6 6 8-12-2 3 11-8-5-4 12-6-12-8 6 2-11-11 2 6-8-11-6 10-4-5-9 12 2-3-10 8 4z" fill="' + c[0] + '"/>' +
      '<circle cx="36" cy="36" r="6" fill="' + c[2] + '"/>';
  });
  reg("glasses", function (c) {
    return '<circle cx="24" cy="36" r="11" fill="' + c[1] + '" opacity=".55"/><circle cx="48" cy="36" r="11" fill="' + c[1] + '" opacity=".55"/>' +
      '<circle cx="24" cy="36" r="11" fill="none" stroke="' + c[0] + '" stroke-width="3"/><circle cx="48" cy="36" r="11" fill="none" stroke="' + c[0] + '" stroke-width="3"/>' +
      '<path d="M35 36h2M13 32l-5-3M59 32l5-3" stroke="' + c[0] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M20 30l4-3M44 30l4-3" stroke="#fff" stroke-width="2" opacity=".7"/>';
  });
  reg("scarf", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M16 26c8-6 32-6 40 0v8c-8-6-32-6-40 0z" fill="url(#' + G.id + ')"/>' +
      '<path d="M40 30l10 4-4 24-10-4z" fill="' + c[1] + '"/>' +
      '<path d="M42 42l9 3M41 50l9 3" stroke="' + c[2] + '" stroke-width="2.4"/>';
  });
  reg("goggles", function (c) {
    return '<rect x="10" y="28" width="52" height="8" rx="4" fill="' + c[1] + '"/>' +
      '<circle cx="24" cy="38" r="10" fill="' + c[2] + '"/><circle cx="48" cy="38" r="10" fill="' + c[2] + '"/>' +
      '<circle cx="24" cy="38" r="10" fill="none" stroke="' + c[0] + '" stroke-width="3.4"/><circle cx="48" cy="38" r="10" fill="none" stroke="' + c[0] + '" stroke-width="3.4"/>' +
      '<path d="M21 35a4 4 0 0 1 5-3" stroke="#fff" stroke-width="2" opacity=".8"/>';
  });
  reg("backpack", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<rect x="14" y="24" width="44" height="34" rx="10" fill="url(#' + G.id + ')"/>' +
      '<rect x="22" y="16" width="28" height="10" rx="5" fill="' + c[2] + '"/>' +
      '<rect x="22" y="38" width="28" height="14" rx="4" fill="' + c[2] + '" opacity=".9"/>' +
      '<path d="M30 38v14" stroke="' + c[1] + '" stroke-width="2"/>' +
      gloss(26, 30, 6, 4, .3);
  });
  reg("wings", function (c) {
    var G = g(c[0], c[1]);
    return G.def +
      '<path d="M34 40C24 34 12 30 8 34c2 6 8 12 16 14-6 0-10 2-12 4 6 6 14 6 22 2z" fill="url(#' + G.id + ')" stroke="' + c[2] + '" stroke-width="1.4"/>' +
      '<path d="M38 40c10-6 22-10 26-6-2 6-8 12-16 14 6 0 10 2 12 4-6 6-14 6-22 2z" fill="url(#' + G.id + ')" stroke="' + c[2] + '" stroke-width="1.4"/>';
  });

  /* ---------- 아이콘 렌더 ---------- */
  function icon(item, size, extraClass) {
    if (!item) return "";
    size = size || 48;
    var art = item.art || { t: "plot", c: ["#79B96B", "#4E9E4A", "#C8A96A"] };
    var fn = SH[art.t] || SH.plot;
    var inner = fn(art.c || ["#79B96B", "#4E9E4A", "#C8A96A"]);
    return '<svg class="clay-ic ' + (extraClass || "") + '" viewBox="0 0 72 72" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      shadow(36, 63, 20, 3.6) + inner + "</svg>";
  }

  function badge(iconEmoji, c1, c2) {
    var G = rg(c1 || "#52B788", c2 || "#2D6A4F");
    return '<svg viewBox="0 0 72 72" width="44" height="44" aria-hidden="true">' + G.def +
      '<circle cx="36" cy="36" r="30" fill="url(#' + G.id + ')"/>' +
      '<circle cx="36" cy="36" r="24" fill="#fff" opacity=".92"/>' +
      '<text x="36" y="46" text-anchor="middle" font-size="30">' + iconEmoji + "</text></svg>";
  }

  /* ---------- 동물 캐릭터(2D 미리보기) ---------- */
  function animal(av, size) {
    av = av || {};
    var sp = (global.Catalog && Catalog.species(av.species)) || { id: "rabbit", fur: "#F3E7DA", ear: "#F7D9D3", belly: "#FFF8F1" };
    size = size || 44;
    var cloth = av.color || "#2D6A4F";
    var fur = sp.fur, ear = sp.ear, belly = sp.belly;
    var head = "", ears = "";
    if (sp.id === "rabbit") {
      ears = '<ellipse cx="28" cy="24" rx="5" ry="14" fill="' + fur + '"/><ellipse cx="44" cy="24" rx="5" ry="14" fill="' + fur + '"/>' +
        '<ellipse cx="28" cy="25" rx="2.4" ry="9" fill="' + ear + '"/><ellipse cx="44" cy="25" rx="2.4" ry="9" fill="' + ear + '"/>';
    } else if (sp.id === "bear") {
      ears = '<circle cx="26" cy="26" r="6" fill="' + fur + '"/><circle cx="46" cy="26" r="6" fill="' + fur + '"/>';
    } else if (sp.id === "fox") {
      ears = '<path d="M24 30l-2-17 13 11z" fill="' + fur + '"/><path d="M48 30l2-17-13 11z" fill="' + fur + '"/>';
    } else if (sp.id === "squirrel") {
      ears = '<path d="M27 28l-2-10 8 6z" fill="' + fur + '"/><path d="M45 28l2-10-8 6z" fill="' + fur + '"/>';
    } else if (sp.id === "owl") {
      ears = '<path d="M24 28l-1-11 8 6z" fill="' + fur + '"/><path d="M48 28l1-11-8 6z" fill="' + fur + '"/>';
    } else if (sp.id === "dog") {
      ears = '<ellipse cx="23" cy="36" rx="5" ry="11" fill="' + ear + '"/><ellipse cx="49" cy="36" rx="5" ry="11" fill="' + ear + '"/>';
    } else if (sp.id === "cat") {
      ears = '<path d="M25 30l-1-13 10 8z" fill="' + fur + '"/><path d="M47 30l1-13-10 8z" fill="' + fur + '"/>';
    } else {
      ears = '<circle cx="27" cy="28" r="5" fill="' + ear + '"/><circle cx="45" cy="28" r="5" fill="' + ear + '"/>';
    }
    head = '<ellipse cx="36" cy="38" rx="17" ry="15" fill="' + fur + '"/>' +
      '<ellipse cx="36" cy="43" rx="9" ry="7" fill="' + belly + '"/>' +
      '<circle cx="30" cy="37" r="2.2" fill="#2A2A2A"/><circle cx="42" cy="37" r="2.2" fill="#2A2A2A"/>' +
      '<circle cx="30.8" cy="36.2" r=".8" fill="#fff"/><circle cx="42.8" cy="36.2" r=".8" fill="#fff"/>' +
      '<path d="M35 41h2l-1 1.6z" fill="#B0576A"/>' +
      '<path d="M33 44c1.4 2 4.6 2 6 0" stroke="#B0576A" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    var hat = "";
    if (/hat_ca|ca/.test(av.hat || "")) hat = '<path d="M20 26c0-10 7-16 16-16s16 6 16 16z" fill="#D62828"/><rect x="19" y="24" width="34" height="6" rx="3" fill="#A81E1E"/>';
    else if (/hat_kr|kr/.test(av.hat || "")) hat = '<ellipse cx="36" cy="24" rx="22" ry="5" fill="#2A2A2A"/><path d="M27 24V14c0-4 4-6 9-6s9 2 9 6v10z" fill="#2A2A2A"/>';
    else if (/wizard/.test(av.hat || "")) hat = '<path d="M36 2c5 8 9 16 11 24H25c2-8 6-16 11-24z" fill="#6B4FA0"/><ellipse cx="36" cy="26" rx="18" ry="4" fill="#452F73"/>';
    else if (/crown/.test(av.hat || "")) hat = '<path d="M22 26l3-14 7 7 4-10 4 10 7-7 3 14z" fill="#F2C14E"/>';
    return '<svg class="animal-ava" viewBox="0 0 72 72" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<circle cx="36" cy="38" r="30" fill="' + cloth + '" opacity=".12"/>' +
      ears + head + hat +
      '<path d="M20 62c2-8 8-12 16-12s14 4 16 12z" fill="' + cloth + '"/>' +
      "</svg>";
  }

  /* ---------- 나라 깃발 (SVG · 이모지 미지원 환경 대응) ---------- */
  var FLAG_CODE = { canada: "CA", usa: "US", mexico: "MX", uk: "GB", france: "FR", italy: "IT", egypt: "EG", korea: "KR" };
  function flag(id, w) {
    var code = FLAG_CODE[id] || String(id || "").toUpperCase();
    w = w || 44;
    var h = Math.round(w * 2 / 3);
    var body = "";
    if (code === "CA") {
      body = '<rect width="60" height="40" fill="#FDFBF7"/><rect width="15" height="40" fill="#D62828"/><rect x="45" width="15" height="40" fill="#D62828"/>' +
        '<path d="M30 9l3 6 4-2-1 5 5.5-1-2.4 4.2 4.4 1.8-5 3 2.4 3.6-5-.6.6 4.8-4.5-3.6-1.5 5.4-2-5.4-4.6 3.6.6-4.8-5 .6 2.4-3.6-5-3 4.4-1.8L21 17l5.5 1-1-5 4 2z" fill="#D62828"/>';
    } else if (code === "US") {
      body = '<rect width="60" height="40" fill="#FDFBF7"/>';
      for (var i = 0; i < 7; i++) body += '<rect y="' + (i * 5.8) + '" width="60" height="2.9" fill="#D62828"/>';
      body += '<rect width="26" height="21" fill="#1D4ED8"/>';
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) body += '<circle cx="' + (5 + c * 5.5) + '" cy="' + (6 + r * 5.5) + '" r="1.2" fill="#FDFBF7"/>';
    } else if (code === "MX") {
      body = '<rect width="20" height="40" fill="#0F7A3D"/><rect x="20" width="20" height="40" fill="#FDFBF7"/><rect x="40" width="20" height="40" fill="#D62828"/>' +
        '<circle cx="30" cy="20" r="5" fill="#8B6B45"/><circle cx="30" cy="20" r="2.6" fill="#E8A33D"/>';
    } else if (code === "GB") {
      body = '<rect width="60" height="40" fill="#1D3F8F"/><path d="M0 0l60 40M60 0L0 40" stroke="#FDFBF7" stroke-width="8"/>' +
        '<path d="M0 0l60 40M60 0L0 40" stroke="#D62828" stroke-width="3.4"/>' +
        '<rect x="24" width="12" height="40" fill="#FDFBF7"/><rect y="14" width="60" height="12" fill="#FDFBF7"/>' +
        '<rect x="26" width="8" height="40" fill="#D62828"/><rect y="16" width="60" height="8" fill="#D62828"/>';
    } else if (code === "FR") {
      body = '<rect width="20" height="40" fill="#1D4ED8"/><rect x="20" width="20" height="40" fill="#FDFBF7"/><rect x="40" width="20" height="40" fill="#D62828"/>';
    } else if (code === "IT") {
      body = '<rect width="20" height="40" fill="#0F7A3D"/><rect x="20" width="20" height="40" fill="#FDFBF7"/><rect x="40" width="20" height="40" fill="#D62828"/>';
    } else if (code === "EG") {
      body = '<rect width="60" height="13.3" fill="#D62828"/><rect y="13.3" width="60" height="13.4" fill="#FDFBF7"/><rect y="26.7" width="60" height="13.3" fill="#22261F"/>' +
        '<circle cx="30" cy="20" r="4.4" fill="#E8A33D"/>';
    } else if (code === "KR") {
      body = '<rect width="60" height="40" fill="#FDFBF7"/><circle cx="30" cy="20" r="9" fill="#D62828"/>' +
        '<path d="M21 20a9 9 0 0 0 9 9 4.5 4.5 0 0 1 0-9 4.5 4.5 0 0 0-9 0z" fill="#1D4ED8"/>' +
        '<path d="M12 9l7-3M12 13l7-3M41 27l7-3M41 31l7-3M12 27l7 3M12 31l7 3M41 9l7 3M41 13l7 3" stroke="#22261F" stroke-width="1.6"/>';
    }
    return '<svg class="flag-svg" width="' + w + '" height="' + h + '" viewBox="0 0 60 40" aria-hidden="true">' + body + "</svg>";
  }

  function flagOf(code, w) {
    w = w || 30;
    if (code === "CA") return '<svg width="' + w + '" height="' + (w * .66) + '" viewBox="0 0 40 26" aria-hidden="true"><rect width="40" height="26" fill="#FDFBF7"/><rect width="10" height="26" fill="#D62828"/><rect x="30" width="10" height="26" fill="#D62828"/><path d="M20 6l2 4 2.6-1.2-.8 3.4 3.8-.8-1.6 2.8 3 1.2-3.4 2 1.6 2.4-3.4-.4.4 3.2-3-2.4-1 3.6-1.4-3.6-3 2.4.4-3.2-3.4.4 1.6-2.4-3.4-2 3-1.2-1.6-2.8 3.8.8-.8-3.4L18 10z" fill="#D62828"/></svg>';
    return "";
  }

  global.Clay = { icon: icon, animal: animal, badge: badge, flag: flag, flagOf: flagOf, shapes: SH };
})(window);
