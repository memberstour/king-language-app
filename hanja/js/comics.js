/* 킹한자 — 한자 원리 4컷 만화 (그림 도구 + 자료 다듬기)
 * - comics-data.js의 56편 자료를 받아 말풍선·공식·단어·퀴즈를 다듬습니다.
 * - 그림은 200×120 좌표의 SVG 조각(art)으로 그리고, 패널마다 배경(bg) 위에 얹습니다.
 * - 말풍선·캡션은 HTML로 그려 글자가 또렷하고 인쇄에서도 깨지지 않습니다.
 */
(function (global) {
  "use strict";

  var BG = {
    day: "#dff2ff", hot: "#fff0c9", warm: "#ffe6c7", dusk: "#ffd8c2",
    night: "#cfd8ff", green: "#e3f6db", water: "#d6efff", rain: "#d3e0ee",
    room: "#fbeedb", pink: "#ffe4ef", purple: "#e9e4ff", snow: "#eef4f9"
  };

  function f(n) { return String(Math.round(n * 10) / 10); }
  function G(x, y, s, inner) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + s + ')">' + inner + "</g>"; }

  /* ---------- 배경·자연 ---------- */
  function ground(y, c) {
    return '<rect x="0" y="' + y + '" width="200" height="' + (120 - y) + '" fill="' + (c || "#bfe3a8") + '"/>';
  }
  function hill(cx, cy, r, c) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + f(r * 0.55) + '" fill="' + (c || "#a7d99a") + '"/>';
  }
  function sun(x, y, r) {
    var s = "";
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += '<line x1="' + f(x + Math.cos(a) * (r + 4)) + '" y1="' + f(y + Math.sin(a) * (r + 4)) +
        '" x2="' + f(x + Math.cos(a) * (r + 9)) + '" y2="' + f(y + Math.sin(a) * (r + 9)) +
        '" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>';
    }
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>';
    s += '<circle cx="' + f(x - r * 0.3) + '" cy="' + f(y - r * 0.12) + '" r="' + f(r * 0.1 + 0.5) + '" fill="#92400e"/>';
    s += '<circle cx="' + f(x + r * 0.3) + '" cy="' + f(y - r * 0.12) + '" r="' + f(r * 0.1 + 0.5) + '" fill="#92400e"/>';
    s += '<path d="M' + f(x - r * 0.32) + ' ' + f(y + r * 0.28) + ' Q' + x + ' ' + f(y + r * 0.58) + ' ' + f(x + r * 0.32) + ' ' + f(y + r * 0.28) +
      '" stroke="#92400e" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function moon(x, y, r) {
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fef08a" stroke="#eab308" stroke-width="2"/>';
    s += '<circle cx="' + f(x - r * 0.3) + '" cy="' + f(y - r * 0.25) + '" r="' + f(r * 0.2) + '" fill="#fde68a"/>';
    s += '<circle cx="' + f(x + r * 0.32) + '" cy="' + f(y + r * 0.2) + '" r="' + f(r * 0.15) + '" fill="#fde68a"/>';
    s += '<path d="M' + f(x - r * 0.4) + ' ' + f(y - r * 0.02) + ' q' + f(r * 0.16) + ' ' + f(r * 0.2) + ' ' + f(r * 0.32) + ' 0" stroke="#92400e" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    s += '<path d="M' + f(x + r * 0.08) + ' ' + f(y - r * 0.02) + ' q' + f(r * 0.16) + ' ' + f(r * 0.2) + ' ' + f(r * 0.32) + ' 0" stroke="#92400e" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    s += '<path d="M' + f(x - r * 0.16) + ' ' + f(y + r * 0.34) + ' q' + f(r * 0.16) + ' ' + f(r * 0.16) + ' ' + f(r * 0.32) + ' 0" stroke="#92400e" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function stars() {
    var pts = [[16, 14], [44, 34], [82, 12], [118, 26], [160, 12], [186, 40], [62, 52], [140, 8], [190, 68], [10, 44], [104, 46], [30, 62]];
    var s = "";
    for (var i = 0; i < pts.length; i++) {
      s += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + (i % 3 === 0 ? 2.2 : 1.6) + '" fill="#fef9c3"/>';
    }
    s += sparkle(170, 24, 0.7, "#fef08a") + sparkle(58, 22, 0.55, "#fef08a");
    return s;
  }
  function cloud(x, y, s) {
    return G(x, y, s,
      '<ellipse cx="0" cy="4" rx="32" ry="13" fill="#ffffff" stroke="#cfe3f5" stroke-width="1.5"/>' +
      '<circle cx="-15" cy="-5" r="13" fill="#ffffff" stroke="#cfe3f5" stroke-width="1.5"/>' +
      '<circle cx="4" cy="-11" r="17" fill="#ffffff" stroke="#cfe3f5" stroke-width="1.5"/>' +
      '<circle cx="19" cy="-3" r="11" fill="#ffffff" stroke="#cfe3f5" stroke-width="1.5"/>' +
      '<circle cx="-4" cy="0" r="14" fill="#ffffff"/><circle cx="10" cy="0" r="12" fill="#ffffff"/>');
  }
  function rain(x0, y0, x1, y1, n) {
    var s = "", w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (var i = 0; i < n; i++) {
      var x = x0 + ((i * 37 + 11) % w);
      var y = y0 + ((i * 23 + 5) % h);
      s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 3) + '" y2="' + (y + 8) +
        '" stroke="#3b82f6" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>';
    }
    return s;
  }
  function mountain(x, y, s, c) {
    return G(x, y, s,
      '<path d="M-54 0 L0 -64 L54 0 Z" fill="' + (c || "#8ab4d8") + '" stroke="#4f7da8" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-17 -38 L0 -64 L17 -38 L9 -32 L3 -40 L-3 -32 Z" fill="#ffffff" opacity="0.92"/>');
  }
  function river(y, c) {
    var s = '<path d="M0 ' + (y + 8) + ' Q50 ' + (y - 6) + ' 100 ' + (y + 4) + ' Q150 ' + (y + 14) + ' 200 ' + y +
      ' L200 ' + (y + 40) + ' Q150 ' + (y + 54) + ' 100 ' + (y + 44) + ' Q50 ' + (y + 34) + ' 0 ' + (y + 48) + ' Z" fill="' +
      (c || "#7cc4f5") + '" stroke="#3b82c4" stroke-width="2"/>';
    s += '<path d="M24 ' + (y + 22) + ' q12 -7 24 0" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    s += '<path d="M112 ' + (y + 30) + ' q12 -7 24 0" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    s += '<path d="M156 ' + (y + 16) + ' q10 -6 20 0" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function wave(x, y, s) {
    return G(x, y, s, '<path d="M-14 0 q7 -8 14 0 q7 8 14 0" stroke="#3b82c4" stroke-width="3" fill="none" stroke-linecap="round"/>');
  }
  function tree(x, y, s, kind) {
    kind = kind || "";
    var g = '<rect x="-6" y="-36" width="12" height="36" rx="3" fill="#a86b3c" stroke="#7c4a24" stroke-width="1.8"/>';
    if (kind === "pine") {
      g += '<path d="M0 -100 L26 -68 L14 -68 L32 -40 L-32 -40 L-14 -68 L-26 -68 Z" fill="#3f9e58" stroke="#25733c" stroke-width="2" stroke-linejoin="round"/>';
    } else {
      var c1 = kind === "blossom" ? "#f9a8d4" : "#6cc26c";
      var c2 = kind === "blossom" ? "#fbcfe8" : "#8fd88f";
      g += '<circle cx="0" cy="-50" r="24" fill="' + c1 + '" stroke="#3f8f46" stroke-width="2"/>';
      g += '<circle cx="-17" cy="-38" r="14" fill="' + c1 + '" stroke="#3f8f46" stroke-width="2"/>';
      g += '<circle cx="17" cy="-38" r="14" fill="' + c1 + '" stroke="#3f8f46" stroke-width="2"/>';
      g += '<circle cx="0" cy="-37" r="15" fill="' + c1 + '"/>';
      g += '<circle cx="-6" cy="-54" r="10" fill="' + c2 + '"/><circle cx="10" cy="-44" r="7" fill="' + c2 + '"/>';
      if (kind === "fruit") {
        g += '<circle cx="-13" cy="-52" r="5.5" fill="#ef4444" stroke="#b91c1c" stroke-width="1.2"/>' +
          '<circle cx="9" cy="-60" r="5.5" fill="#ef4444" stroke="#b91c1c" stroke-width="1.2"/>' +
          '<circle cx="16" cy="-40" r="5.5" fill="#ef4444" stroke="#b91c1c" stroke-width="1.2"/>';
      }
    }
    return G(x, y, s, g);
  }

  /* ---------- 사람 ---------- */
  var POSE = {
    stand: { al: [-13, -19], ar: [13, -19], ll: [-6, 0], lr: [6, 0] },
    walk: { al: [-15, -22], ar: [15, -25], ll: [-11, -1], lr: [11, 0] },
    lean: { al: [-12, -24], ar: [19, -30], ll: [-7, 0], lr: [8, 0] },
    armup: { al: [-13, -19], ar: [13, -49], ll: [-6, 0], lr: [6, 0] },
    cheer: { al: [-15, -47], ar: [15, -47], ll: [-8, 0], lr: [8, 0] },
    point: { al: [-13, -19], ar: [21, -31], ll: [-6, 0], lr: [6, 0] },
    look: { al: [-13, -19], ar: [2, -48], el: [11, -42], ll: [-6, 0], lr: [6, 0] },
    think: { al: [-13, -20], ar: [3, -39], el: [11, -31], ll: [-6, 0], lr: [6, 0] },
    carry: { al: [-9, -23], ar: [9, -23], ll: [-11, -1], lr: [11, 0] },
    sit: { al: [-13, -20], ar: [13, -20], ll: [-12, 0], lr: [12, 0], seat: true },
    wave: { al: [-13, -19], ar: [16, -45], ll: [-6, 0], lr: [6, 0] },
    talk: { al: [-14, -25], ar: [15, -33], ll: [-6, 0], lr: [6, 0] },
    run: { al: [-17, -29], ar: [17, -22], ll: [-14, -2], lr: [13, 0] }
  };
  function person(x, y, s, pose, look) {
    pose = POSE[pose] ? pose : "stand";
    look = look || "";
    var p = POSE[pose];
    var woman = look === "woman", king = look === "king";
    var shirt = woman ? "#f472b6" : king ? "#dc2626" : "#60a5fa";
    var line = woman ? "#db2777" : king ? "#991b1b" : "#2563eb";
    var g = "";
    if (p.seat) {
      g += '<path d="M-3 -13 L-12 -12 L-12 0" stroke="#475569" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<path d="M3 -13 L12 -12 L12 0" stroke="#475569" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    } else {
      g += '<path d="M-3 -13 L' + p.ll[0] + ' ' + p.ll[1] + '" stroke="#475569" stroke-width="4.4" stroke-linecap="round" fill="none"/>' +
        '<path d="M3 -13 L' + p.lr[0] + ' ' + p.lr[1] + '" stroke="#475569" stroke-width="4.4" stroke-linecap="round" fill="none"/>';
    }
    function arm(pts) {
      var d = "M" + pts[0].join(" ");
      for (var i = 1; i < pts.length; i++) d += " L" + pts[i].join(" ");
      var e = pts[pts.length - 1];
      return '<path d="' + d + '" stroke="' + shirt + '" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="2.8" fill="#ffd9b3" stroke="#d99a67" stroke-width="1"/>';
    }
    g += arm([[-7, -30], p.al]);
    g += arm(p.el ? [[7, -30], p.el, p.ar] : [[7, -30], p.ar]);
    if (woman) g += '<path d="M-7 -33 L7 -33 L13 -9 L-13 -9 Z" fill="' + shirt + '" stroke="' + line + '" stroke-width="1.5" stroke-linejoin="round"/>';
    else g += '<rect x="-8" y="-33" width="16" height="21" rx="6" fill="' + shirt + '" stroke="' + line + '" stroke-width="1.4"/>';
    g += '<circle cx="0" cy="-40" r="8.6" fill="#ffd9b3" stroke="#d99a67" stroke-width="1.5"/>';
    var hair = woman ? "#7c3aed" : "#4b3a2f";
    g += '<path d="M-8.6 -40 A8.6 8.6 0 0 1 8.6 -40 Q6 -44.5 0 -44.5 Q-6 -44.5 -8.6 -40 Z" fill="' + hair + '"/>';
    if (woman) {
      g += '<path d="M-9 -40 Q-12 -31 -7 -27" stroke="' + hair + '" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
        '<path d="M9 -40 Q12 -31 7 -27" stroke="' + hair + '" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
    }
    g += '<circle cx="-3" cy="-40" r="1.15" fill="#3b2a20"/><circle cx="3" cy="-40" r="1.15" fill="#3b2a20"/>';
    g += '<path d="M-2.8 -36.8 Q0 -34.6 2.8 -36.8" stroke="#3b2a20" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    if (king) g += '<path d="M-8 -47 L-6 -55 L-2 -50 L0 -57 L2 -50 L6 -55 L8 -47 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.3" stroke-linejoin="round"/>';
    return G(x, y, s, g);
  }

  /* ---------- 동물·사물 ---------- */
  function pig(x, y, s) {
    var g = '<path d="M-26 -24 q-9 -5 -6 4 q2 5 7 2" stroke="#d1699c" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    g += '<rect x="-17" y="-10" width="6" height="10" rx="2.5" fill="#f472b6"/><rect x="-6" y="-10" width="6" height="10" rx="2.5" fill="#f472b6"/>' +
      '<rect x="9" y="-10" width="6" height="10" rx="2.5" fill="#f472b6"/><rect x="19" y="-10" width="6" height="10" rx="2.5" fill="#f472b6"/>';
    g += '<ellipse cx="0" cy="-21" rx="27" ry="16" fill="#f9a8d4" stroke="#d1699c" stroke-width="2"/>';
    g += '<circle cx="28" cy="-28" r="11" fill="#f9a8d4" stroke="#d1699c" stroke-width="2"/>';
    g += '<path d="M19 -37 l4 -9 l8 6 Z" fill="#f472b6" stroke="#d1699c" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M30 -38 l8 -7 l2 9 Z" fill="#f472b6" stroke="#d1699c" stroke-width="1.5" stroke-linejoin="round"/>';
    g += '<ellipse cx="37" cy="-25" rx="5" ry="4" fill="#f472b6" stroke="#d1699c" stroke-width="1.4"/>';
    g += '<circle cx="32" cy="-30" r="1.4" fill="#3b2a20"/><circle cx="24" cy="-30" r="1.4" fill="#3b2a20"/>';
    return G(x, y, s, g);
  }
  function sheep(x, y, s) {
    var g = '<path d="M-14 -12 L-14 0 M-4 -12 L-4 0 M8 -12 L8 0 M18 -12 L18 0" stroke="#475569" stroke-width="4" stroke-linecap="round"/>';
    g += '<circle cx="0" cy="-24" r="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>' +
      '<circle cx="-16" cy="-18" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>' +
      '<circle cx="14" cy="-34" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>' +
      '<circle cx="-8" cy="-36" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>' +
      '<circle cx="16" cy="-18" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>';
    g += '<ellipse cx="26" cy="-30" rx="9" ry="10" fill="#475569" stroke="#334155" stroke-width="1.6"/>' +
      '<ellipse cx="34" cy="-37" rx="5" ry="3" fill="#475569" transform="rotate(-30 34 -37)"/>';
    g += '<circle cx="29" cy="-32" r="1.5" fill="#fff"/><circle cx="24" cy="-31" r="1.5" fill="#fff"/>';
    return G(x, y, s, g);
  }
  function cow(x, y, s) {
    var g = '<path d="M-16 -10 L-16 0 M-4 -10 L-4 0 M10 -10 L10 0 M20 -10 L20 0" stroke="#475569" stroke-width="4.2" stroke-linecap="round"/>';
    g += '<path d="M-30 -30 q-10 3 -8 15" stroke="#64748b" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    g += '<ellipse cx="0" cy="-22" rx="30" ry="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/>';
    g += '<ellipse cx="-10" cy="-26" rx="9" ry="7" fill="#94a3b8"/><ellipse cx="12" cy="-18" rx="7" ry="6" fill="#94a3b8"/>';
    g += '<circle cx="28" cy="-36" r="12" fill="#ffffff" stroke="#64748b" stroke-width="2"/>';
    g += '<path d="M20 -45 q-4 -8 2 -9 q3 3 3 7" fill="#e2e8f0" stroke="#64748b" stroke-width="1.4"/>' +
      '<path d="M36 -45 q4 -8 -2 -9 q-3 3 -3 7" fill="#e2e8f0" stroke="#64748b" stroke-width="1.4"/>';
    g += '<ellipse cx="34" cy="-31" rx="7" ry="5" fill="#fecdd3" stroke="#64748b" stroke-width="1.4"/>' +
      '<circle cx="25" cy="-38" r="1.5" fill="#3b2a20"/><circle cx="33" cy="-38" r="1.5" fill="#3b2a20"/>';
    return G(x, y, s, g);
  }
  function horse(x, y, s) {
    var g = '<path d="M-14 -14 L-16 0 M-4 -14 L-4 0 M8 -14 L9 0 M17 -14 L19 0" stroke="#7c4a24" stroke-width="4.4" stroke-linecap="round"/>';
    g += '<ellipse cx="0" cy="-24" rx="24" ry="13" fill="#b07a4a" stroke="#7c4a24" stroke-width="2"/>';
    g += '<path d="M18 -30 L26 -52 L38 -50 L36 -44 L30 -44 L22 -26 Z" fill="#b07a4a" stroke="#7c4a24" stroke-width="2" stroke-linejoin="round"/>';
    g += '<path d="M24 -52 q4 -6 10 -5 M20 -44 q6 -3 10 -1" stroke="#5b3416" stroke-width="3" fill="none" stroke-linecap="round"/>';
    g += '<circle cx="31" cy="-47" r="1.6" fill="#3b2a20"/>';
    g += '<path d="M-24 -28 q-8 8 -4 20" stroke="#5b3416" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function bird(x, y, s) {
    var g = '<path d="M-4 0 L-4 8 M4 0 L4 8" stroke="#c2410c" stroke-width="2.2" stroke-linecap="round"/>';
    g += '<ellipse cx="0" cy="-8" rx="15" ry="11" fill="#60a5fa" stroke="#2563eb" stroke-width="2"/>';
    g += '<path d="M-6 -12 Q-16 -22 -24 -14 Q-16 -10 -10 -6 Z" fill="#93c5fd" stroke="#2563eb" stroke-width="1.6" stroke-linejoin="round"/>';
    g += '<circle cx="12" cy="-16" r="8" fill="#60a5fa" stroke="#2563eb" stroke-width="2"/>';
    g += '<path d="M19 -17 L28 -14 L19 -11 Z" fill="#fb923c" stroke="#c2410c" stroke-width="1.3" stroke-linejoin="round"/>';
    g += '<circle cx="14" cy="-18" r="1.5" fill="#1e293b"/>';
    g += '<path d="M-15 -6 L-24 -2 L-15 -1 Z" fill="#3b82f6"/>';
    return G(x, y, s, g);
  }
  function cart(x, y, s) {
    var g = '<circle cx="-14" cy="-10" r="11" fill="#475569" stroke="#1e293b" stroke-width="2"/><circle cx="-14" cy="-10" r="4" fill="#cbd5e1"/>' +
      '<circle cx="14" cy="-10" r="11" fill="#475569" stroke="#1e293b" stroke-width="2"/><circle cx="14" cy="-10" r="4" fill="#cbd5e1"/>';
    g += '<rect x="-26" y="-38" width="46" height="22" rx="4" fill="#d6a77a" stroke="#7c4a24" stroke-width="2"/>';
    g += '<rect x="-18" y="-32" width="14" height="10" rx="2" fill="#f3d9b5" stroke="#7c4a24" stroke-width="1.2"/>' +
      '<rect x="0" y="-32" width="14" height="10" rx="2" fill="#f3d9b5" stroke="#7c4a24" stroke-width="1.2"/>';
    g += '<path d="M-26 -30 L-40 -24" stroke="#7c4a24" stroke-width="3.4" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function fish(x, y, s) {
    var g = '<path d="M-16 0 L-32 -12 L-32 12 Z" fill="#fb923c" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>';
    g += '<ellipse cx="0" cy="0" rx="24" ry="14" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>';
    g += '<path d="M-2 -12 Q6 -22 14 -10 Z" fill="#fdba74" stroke="#c2410c" stroke-width="1.6"/>';
    g += '<path d="M-8 -4 Q0 4 8 -4 M-8 4 Q0 10 8 4" stroke="#fdba74" stroke-width="1.8" fill="none" opacity="0.8"/>';
    g += '<circle cx="14" cy="-4" r="3.2" fill="#fff"/><circle cx="15" cy="-4" r="1.6" fill="#1e293b"/>';
    g += '<circle cx="30" cy="-14" r="3" fill="none" stroke="#60a5fa" stroke-width="1.6"/>' +
      '<circle cx="36" cy="-24" r="2" fill="none" stroke="#60a5fa" stroke-width="1.4"/>';
    return G(x, y, s, g);
  }
  function bamboo(x, y, s) {
    var g = "", xs = [-14, 2, 16];
    for (var i = 0; i < 3; i++) {
      var xx = xs[i], top = i === 1 ? -92 : -78;
      g += '<rect x="' + (xx - 4) + '" y="' + top + '" width="8" height="' + (-top) + '" rx="3" fill="#4ade80" stroke="#15803d" stroke-width="2"/>';
      for (var yy = top + 18; yy < 0; yy += 22) {
        g += '<line x1="' + (xx - 4) + '" y1="' + yy + '" x2="' + (xx + 4) + '" y2="' + yy + '" stroke="#15803d" stroke-width="2"/>';
      }
      var lx = xx + (i === 0 ? -13 : 13), ly = top + 14;
      g += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="11" ry="4" fill="#22c55e" stroke="#15803d" stroke-width="1.3" transform="rotate(' + (i === 0 ? -28 : 24) + ' ' + lx + ' ' + ly + ')"/>';
      g += '<ellipse cx="' + lx + '" cy="' + (ly + 18) + '" rx="10" ry="3.6" fill="#22c55e" stroke="#15803d" stroke-width="1.3" transform="rotate(' + (i === 0 ? -24 : 28) + ' ' + lx + ' ' + (ly + 18) + ')"/>';
    }
    return G(x, y, s, g);
  }
  function riceBowl(x, y, s) {
    var g = '<ellipse cx="0" cy="-16" rx="24" ry="14" fill="#ffffff" stroke="#d6c9a8" stroke-width="2"/>';
    for (var i = 0; i < 6; i++) g += '<ellipse cx="' + (-14 + i * 6) + '" cy="' + (-20 - (i % 2) * 3) + '" rx="3" ry="1.6" fill="#e7dfc6"/>';
    g += '<path d="M-28 -12 Q-24 14 0 14 Q24 14 28 -12 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>';
    g += '<rect x="-28" y="-15" width="56" height="5" rx="2.5" fill="#dc2626" stroke="#991b1b" stroke-width="1.4"/>';
    return G(x, y, s, g);
  }
  function grains(x, y, s) {
    var g = "", pts = [[-18, -10], [2, -22], [18, -8], [-8, 4], [14, 10], [-24, 10], [26, -18], [0, -4], [22, 0], [-12, -22]];
    for (var i = 0; i < pts.length; i++) {
      g += '<ellipse cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" rx="4.4" ry="2.2" fill="#fff7e6" stroke="#c9b37e" stroke-width="1.3" transform="rotate(' + (i * 33 % 180 - 90) + ' ' + pts[i][0] + ' ' + pts[i][1] + ')"/>';
    }
    return G(x, y, s, g);
  }
  function fire(x, y, s) {
    var g = '<rect x="-24" y="-6" width="48" height="7" rx="3.5" fill="#7c4a24"/><rect x="-16" y="-2" width="38" height="6" rx="3" fill="#5b3416"/>';
    g += '<path d="M0 0 C-24 -2 -22 -30 -7 -46 C-6 -36 1 -34 3 -48 C15 -36 24 -20 15 -6 C12 -2 7 0 0 0 Z" fill="#f97316" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>';
    g += '<path d="M0 -4 C-12 -6 -11 -22 -3 -32 C-1 -25 3 -26 5 -34 C12 -24 13 -12 8 -7 C6 -4 3 -3 0 -4 Z" fill="#fde047"/>';
    return G(x, y, s, g);
  }
  function eye(x, y, s) {
    var g = '<path d="M-36 0 Q0 -28 36 0 Q0 28 -36 0 Z" fill="#ffffff" stroke="#4b3a2f" stroke-width="2.6" stroke-linejoin="round"/>';
    g += '<circle cx="0" cy="0" r="14" fill="#7c5a3a" stroke="#4b3a2f" stroke-width="1.8"/>';
    g += '<circle cx="0" cy="0" r="6.5" fill="#1f2937"/><circle cx="-5" cy="-5" r="3.4" fill="#ffffff"/>';
    g += '<path d="M-24 -16 L-30 -24 M-8 -22 L-10 -31 M8 -22 L10 -31 M24 -16 L30 -24" stroke="#4b3a2f" stroke-width="2.4" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function mouth(x, y, s) {
    var g = '<path d="M-32 -8 Q0 -18 32 -8 Q28 24 0 26 Q-28 24 -32 -8 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.6" stroke-linejoin="round"/>';
    g += '<path d="M-28 -8 Q0 -16 28 -8 L24 -2 Q0 -8 -24 -2 Z" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.4"/>';
    g += '<ellipse cx="0" cy="16" rx="15" ry="7" fill="#fb7185"/>';
    return G(x, y, s, g);
  }
  function hand(x, y, s) {
    var g = "";
    var fx = [-14, -5, 4, 13];
    for (var i = 0; i < 4; i++) {
      g += '<rect x="' + fx[i] + '" y="-40" width="8.6" height="28" rx="4.3" fill="#ffd9b3" stroke="#d99a67" stroke-width="1.7" transform="rotate(' + (fx[i] * 1.4) + ' ' + (fx[i] + 4.3) + ' -10)"/>';
    }
    g += '<rect x="-17" y="-15" width="34" height="30" rx="11" fill="#ffd9b3" stroke="#d99a67" stroke-width="2"/>';
    g += '<rect x="-30" y="-10" width="19" height="10.5" rx="5.2" fill="#ffd9b3" stroke="#d99a67" stroke-width="1.8" transform="rotate(-38 -20 -5)"/>';
    return G(x, y, s, g);
  }
  function heart(x, y, s) {
    var g = '<path d="M0 18 C-30 -4 -24 -28 -7 -28 C-2 -28 0 -23 0 -20 C0 -23 2 -28 7 -28 C24 -28 30 -4 0 18 Z" fill="#f43f5e" stroke="#be123c" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-12 -16 Q-10 -22 -5 -22" stroke="#fda4af" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function gate(x, y, s, open) {
    var g = '<rect x="-34" y="-80" width="68" height="10" rx="3" fill="#8b5e3c" stroke="#5f3c20" stroke-width="2"/>';
    g += '<rect x="-32" y="-72" width="9" height="72" fill="#a86b3c" stroke="#5f3c20" stroke-width="2"/>' +
      '<rect x="23" y="-72" width="9" height="72" fill="#a86b3c" stroke="#5f3c20" stroke-width="2"/>';
    if (open) {
      g += '<rect x="-23" y="-68" width="11" height="62" rx="2" fill="#d6a77a" stroke="#5f3c20" stroke-width="2"/>' +
        '<rect x="12" y="-68" width="11" height="62" rx="2" fill="#d6a77a" stroke="#5f3c20" stroke-width="2"/>';
    } else {
      g += '<rect x="-23" y="-68" width="23" height="62" rx="2" fill="#d6a77a" stroke="#5f3c20" stroke-width="2"/>' +
        '<rect x="0" y="-68" width="23" height="62" rx="2" fill="#d6a77a" stroke="#5f3c20" stroke-width="2"/>' +
        '<circle cx="-4" cy="-36" r="2.2" fill="#ca8a04"/><circle cx="4" cy="-36" r="2.2" fill="#ca8a04"/>';
    }
    return G(x, y, s, g);
  }
  function field(x, y, w, h) {
    var g = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="#f7e7a8" stroke="#c9a94b" stroke-width="2"/>';
    g += '<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + h) + '" stroke="#c9a94b" stroke-width="3"/>';
    g += '<line x1="' + x + '" y1="' + (y + h / 2) + '" x2="' + (x + w) + '" y2="' + (y + h / 2) + '" stroke="#c9a94b" stroke-width="3"/>';
    [[0.25, 0.28], [0.75, 0.28], [0.25, 0.78], [0.75, 0.78]].forEach(function (q) {
      var sx = f(x + w * q[0]), sy = f(y + h * q[1]);
      g += '<path d="M' + sx + ' ' + sy + ' v-8 M' + sx + ' ' + f(sy - 4) + ' q-6 -5 -9 -2 M' + sx + ' ' + f(sy - 6) + ' q6 -5 9 -2" stroke="#16a34a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    });
    return g;
  }
  function soil(x, y, s) {
    var g = '<path d="M-40 0 Q-28 -26 0 -28 Q28 -26 40 0 Z" fill="#a16207" stroke="#713f12" stroke-width="2.2" stroke-linejoin="round"/>';
    g += '<circle cx="-14" cy="-10" r="2.4" fill="#713f12"/><circle cx="8" cy="-16" r="2" fill="#713f12"/>' +
      '<circle cx="18" cy="-6" r="2.2" fill="#713f12"/><circle cx="-4" cy="-4" r="1.8" fill="#713f12"/>';
    g += '<path d="M0 -26 v-14 M0 -34 q-8 -6 -12 -2 M0 -38 q8 -6 12 -2" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function rock(x, y, s) {
    var g = '<path d="M-36 0 L-26 -32 L0 -46 L28 -30 L36 0 Z" fill="#94a3b8" stroke="#475569" stroke-width="2.6" stroke-linejoin="round"/>';
    g += '<path d="M-26 -32 L-6 -22 L-12 -4 M-6 -22 L14 -18 L20 -2" stroke="#64748b" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    g += '<path d="M-16 -36 L-4 -40 L2 -34" stroke="#cbd5e1" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function gem(x, y, s) {
    var g = '<polygon points="-28,0 0,-22 28,0 18,26 -18,26" fill="#34d399" stroke="#047857" stroke-width="2.4" stroke-linejoin="round"/>';
    g += '<path d="M-12 -6 L-4 -14 L4 -12" stroke="#a7f3d0" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    g += sparkle(24, -18, 0.8) + sparkle(-24, 14, 0.6);
    return G(x, y, s, g);
  }
  function flower(x, y, s, color) {
    var g = '<path d="M0 0 v-32" stroke="#16a34a" stroke-width="3.4" stroke-linecap="round"/>';
    g += '<ellipse cx="-10" cy="-14" rx="9" ry="4" fill="#4ade80" stroke="#15803d" stroke-width="1.4" transform="rotate(-25 -10 -14)"/>' +
      '<ellipse cx="10" cy="-20" rx="9" ry="4" fill="#4ade80" stroke="#15803d" stroke-width="1.4" transform="rotate(25 10 -20)"/>';
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      var px = Math.cos(a) * 10, py = -40 + Math.sin(a) * 10;
      g += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="8" fill="' + (color || "#fb7185") + '" stroke="#be123c" stroke-width="1.4"/>';
    }
    g += '<circle cx="0" cy="-40" r="6.5" fill="#fde047" stroke="#f59e0b" stroke-width="1.6"/>';
    return G(x, y, s, g);
  }
  function box(x, y, s, c) {
    var g = '<rect x="-18" y="-22" width="36" height="24" rx="3" fill="' + (c || "#fbbf24") + '" stroke="#92400e" stroke-width="2"/>';
    g += '<rect x="-20" y="-28" width="40" height="8" rx="2" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/>';
    g += '<rect x="-3" y="-28" width="6" height="30" fill="#ef4444"/>';
    g += '<path d="M0 -28 q-10 -12 -16 -6 q2 8 16 6 q14 2 16 -6 q-6 -6 -16 6" fill="#ef4444" stroke="#b91c1c" stroke-width="1.4"/>';
    return G(x, y, s, g);
  }
  function sound(x, y, s) {
    var g = "";
    for (var i = 1; i <= 3; i++) {
      g += '<path d="M' + (6 + i * 7) + ' ' + (-i * 6) + ' q' + (i * 5) + ' ' + (i * 6) + ' 0 ' + (i * 12) +
        '" stroke="#3b82f6" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
    return G(x, y, s, g);
  }
  function sparkle(x, y, s, c) {
    return G(x, y, s, '<path d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z" fill="' +
      (c || "#fde047") + '" stroke="#f59e0b" stroke-width="1.2" stroke-linejoin="round"/>');
  }
  function arrow(x1, y1, x2, y2, c) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8;
    var p1 = [x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)];
    var p2 = [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)];
    var col = c || "#ef4444";
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M' + f(p1[0]) + ' ' + f(p1[1]) + ' L' + x2 + ' ' + y2 + ' L' + f(p2[0]) + ' ' + f(p2[1]) + '" stroke="' + col + '" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function mark(x, y, rot) {
    return '<g transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"><path d="M' + (x - 11) + ' ' + y + ' Q' + x + ' ' + (y - 8) + ' ' + (x + 11) + ' ' + y +
      '" stroke="#ef4444" stroke-width="4.6" fill="none" stroke-linecap="round"/></g>';
  }
  function book(x, y, s) {
    var g = '<path d="M-24 0 Q-12 -9 0 -2 Q12 -9 24 0 L24 7 Q12 -1 0 5 Q-12 -1 -24 7 Z" fill="#ffffff" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M0 -2 v7" stroke="#475569" stroke-width="1.6"/>';
    return G(x, y, s, g);
  }
  function ear(x, y, s) {
    var g = '<path d="M-8 -14 Q-17 0 -4 13 Q11 21 15 6 Q17 -2 8 -4 Q2 -6 2 -12 Q2 -21 -8 -14 Z" fill="#ffd9b3" stroke="#d99a67" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M-2 -8 Q-6 0 0 6" stroke="#d99a67" stroke-width="2" fill="none" stroke-linecap="round"/>';
    return G(x, y, s, g);
  }
  function house(x, y, s, school) {
    var g = '<rect x="-38" y="-44" width="76" height="44" rx="3" fill="#ffe8c8" stroke="#b98a5a" stroke-width="2.2"/>';
    g += '<path d="M-48 -44 L0 -82 L48 -44 Z" fill="#d97757" stroke="#a8502f" stroke-width="2.4" stroke-linejoin="round"/>';
    g += '<rect x="-11" y="-28" width="22" height="28" rx="3" fill="#a86b3c" stroke="#7c4a24" stroke-width="2"/>';
    g += '<rect x="-31" y="-32" width="13" height="13" rx="2" fill="#bae6fd" stroke="#7c4a24" stroke-width="1.8"/>' +
      '<rect x="18" y="-32" width="13" height="13" rx="2" fill="#bae6fd" stroke="#7c4a24" stroke-width="1.8"/>';
    if (school) {
      g += '<rect x="-14" y="-66" width="28" height="16" rx="3" fill="#ffffff" stroke="#a8502f" stroke-width="1.8"/>' +
        '<path d="M0 -82 v-14" stroke="#7c4a24" stroke-width="2.6"/><path d="M0 -96 L16 -90 L0 -84 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1.4"/>';
    }
    return G(x, y, s, g);
  }
  function zzz(x, y, s) {
    var g = "";
    for (var i = 0; i < 3; i++) {
      var z = 5 + i * 1.6, xx = i * 12;
      g += '<path d="M' + xx + ' ' + (14 - i * 9) + ' h' + z + ' l-' + z + ' ' + z + ' h' + z + '" stroke="#6366f1" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return G(x, y, s, g);
  }

  var A = {
    ground: ground, hill: hill, sun: sun, moon: moon, stars: stars, cloud: cloud, rain: rain,
    mountain: mountain, river: river, wave: wave, tree: tree, person: person,
    pig: pig, sheep: sheep, cow: cow, horse: horse, bird: bird, cart: cart, fish: fish,
    bamboo: bamboo, riceBowl: riceBowl, grains: grains, fire: fire, eye: eye, mouth: mouth,
    hand: hand, heart: heart, gate: gate, field: field, soil: soil, rock: rock, gem: gem,
    flower: flower, box: box, sound: sound, sparkle: sparkle, arrow: arrow, mark: mark,
    book: book, ear: ear, house: house, zzz: zzz
  };
  global.HANJA_COMICS_ART = A;

  /* ---------- 자료 다듬기 ---------- */
  function svgOf(panel) {
    var bg = BG[panel.bg] || BG.day;
    return '<svg class="cm-svg" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<rect x="0" y="0" width="200" height="120" fill="' + bg + '"/>' + (panel.art || "") + "</svg>";
  }
  function parseWords(str) {
    return String(str || "").split(";").map(function (chunk) {
      var p = chunk.split("|");
      return { w: (p[0] || "").trim(), h: (p[1] || "").trim(), m: (p[2] || "").trim() };
    }).filter(function (x) { return x.w && x.h; });
  }

  var THEMES = [
    { code: "picto", name: "상형", label: "상형 · 그림 한자", desc: "사물의 모양을 본떠 만든 글자" },
    { code: "combine", name: "회의", label: "회의 · 뜻+뜻", desc: "뜻과 뜻을 합쳐 만든 글자" },
    { code: "sound", name: "형성", label: "형성 · 뜻+소리", desc: "뜻(부품)과 소리(부품)를 합친 글자" }
  ];
  var THEME_NAME = { picto: "상형", combine: "회의", sound: "형성" };

  var COMICS = [];
  var BY_ID = {}, BY_CHAR = {};

  function add(rawList) {
    rawList.forEach(function (raw) {
      var c = {
        id: raw.id, ch: raw.ch, hun: raw.hun, eum: raw.eum,
        read: raw.hun + " " + raw.eum,
        grade: raw.grade, theme: raw.theme, themeName: THEME_NAME[raw.theme] || raw.theme,
        title: raw.title, origin: raw.origin,
        parts: (raw.parts || []).map(function (p) { return { ch: p[0], name: p[1], role: p[2] || "" }; }),
        panels: [], words: parseWords(raw.words),
        b3: raw.b3 || "", b4: raw.b4 || ""
      };
      (raw.cut || []).forEach(function (cut, i) {
        c.panels.push({ no: i + 1, bg: cut[0], art: cut[1], bubble: cut[2], pos: cut[3] || "tr", caption: cut[4] || "" });
      });
      c.num = COMICS.length + 1;
      COMICS.push(c);
      BY_ID[c.id] = c;
      BY_CHAR[c.ch] = c;
    });
  }

  function formulaText(c) {
    if (!c.parts.length) return c.read;
    return c.parts.map(function (p) { return p.ch; }).join(" + ") + " = " + c.ch;
  }

  global.HANJA_COMICS = {
    themes: THEMES, themeName: THEME_NAME,
    comics: COMICS, add: add, byId: function (id) { return BY_ID[id] || null; },
    byChar: BY_CHAR, svgOf: svgOf, parseWords: parseWords, formulaText: formulaText,
    art: A, palette: BG
  };
})(typeof window !== "undefined" ? window : globalThis);
