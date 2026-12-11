/* 킹홈트 — 동작 자세 일러스트(SVG)
 * 모든 그림은 240×190 좌표계에 그립니다. 운동하는 사람은 왼쪽을 보고,
 * 의자·매트·벽 같은 도구를 함께 그려 어떤 자세인지 바로 알아보게 했습니다.
 */
window.KF_POSE = (function () {
  var GROUND = 168;
  var INK = "#2b3648";
  var FAR = "#9aa7b8";
  var PROP = "#c9d3e0";
  var D = Math.PI / 180;

  function n(v) { return Math.round(v * 10) / 10; }
  function pt(p) { return n(p[0]) + "," + n(p[1]); }

  function line(a, b, o) {
    o = o || {};
    return (
      '<line x1="' + n(a[0]) + '" y1="' + n(a[1]) + '" x2="' + n(b[0]) + '" y2="' + n(b[1]) +
      '" stroke="' + (o.color || INK) + '" stroke-width="' + (o.w || 5) +
      '" stroke-linecap="round"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + " />"
    );
  }

  function dot(p, r, color) {
    return '<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="' + (r || 3) + '" fill="' + (color || INK) + '" />';
  }

  function head(p, r) {
    return (
      '<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="' + (r || 11) + '" fill="#ffffff" stroke="' + INK +
      '" stroke-width="5" />'
    );
  }

  function ground() {
    return line([16, GROUND], [224, GROUND], { color: "#dbe2ea", w: 4 });
  }

  function mat() {
    return (
      '<rect x="22" y="' + (GROUND - 12) + '" width="196" height="10" rx="5" fill="' + PROP + '" />'
    );
  }

  function chair() {
    // 왼쪽을 보고 앉는 의자: 등받이는 오른쪽
    var seatY = 122, backX = 176, seatX = 96;
    return (
      '<rect x="' + seatX + '" y="' + (seatY - 7) + '" width="' + (backX - seatX + 10) + '" height="12" rx="6" fill="' + PROP + '" />' +
      '<rect x="' + (backX + 2) + '" y="66" width="11" height="' + (seatY - 62) + '" rx="5" fill="' + PROP + '" />' +
      line([backX + 7, 66], [backX + 7, 122], { color: "#b6c2d2", w: 4 }) +
      line([seatX + 14, seatY + 4], [seatX + 12, GROUND], { color: PROP, w: 6 }) +
      line([backX + 2, seatY + 4], [backX + 4, GROUND], { color: PROP, w: 6 })
    );
  }

  function wall(x, low) {
    x = x === undefined ? 44 : Math.max(30, Math.min(70, x));
    var top = low ? 70 : 40;
    var out = line([x, top], [x, GROUND], { color: "#b6c2d2", w: 6 });
    for (var y = top + 12; y < GROUND; y += 18) {
      out += line([x - 8, y + 8], [x + 2, y], { color: "#d3dbe6", w: 3 });
    }
    return out;
  }

  /* 움직임 화살표 — 접미사로 방향 표시 */
  function arrow(kind, at) {
    if (!kind || kind === "none") return "";
    var c = "var(--accent)";
    var x = at[0], y = at[1];
    function straight(dx, dy) {
      var x2 = x + dx, y2 = y + dy;
      var ang = Math.atan2(dy, dx);
      var s = 6;
      return (
        '<path d="M' + n(x) + ' ' + n(y) + ' L' + n(x2) + ' ' + n(y2) + '" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round" />' +
        '<path d="M' + n(x2) + ' ' + n(y2) +
        ' L' + n(x2 - s * Math.cos(ang - 0.5)) + ' ' + n(y2 - s * Math.sin(ang - 0.5)) +
        ' L' + n(x2 - s * Math.cos(ang + 0.5)) + ' ' + n(y2 - s * Math.sin(ang + 0.5)) + ' Z" fill="' + c + '" />'
      );
    }
    function curve(dirSign, vertical) {
      // 위/아래로 도는 화살표
      var r = 13 * dirSign;
      var cx = x, cy = y;
      var d = vertical
        ? "M" + n(cx - r) + " " + n(cy) + " a" + n(Math.abs(r)) + " " + n(Math.abs(r)) + " 0 0 " + (dirSign > 0 ? 1 : 0) + " " + n(2 * r) + " 0"
        : "M" + n(cx) + " " + n(cy - r) + " a" + n(Math.abs(r)) + " " + n(Math.abs(r)) + " 0 0 " + (dirSign > 0 ? 1 : 0) + " 0 " + n(2 * r);
      var tipX = vertical ? cx + r : cx;
      var tipY = vertical ? cy : cy + (dirSign > 0 ? r + 6 : -r - 6);
      return (
        '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round" />' +
        dot([tipX, tipY], 3.4, c)
      );
    }
    switch (kind) {
      case "up": return straight(0, -22);
      case "down": return straight(0, 20);
      case "fwd": return straight(-22, 0);
      case "back": return straight(22, 0);
      case "open":
        return '<path d="M' + n(x - 16) + " " + n(y) + " L" + n(x + 16) + ' ' + n(y) + '" stroke="' + c +
          '" stroke-width="3.2" stroke-linecap="round" /><path d="M' + n(x - 16) + " " + n(y) +
          " l7 -5 v10 z\" fill=\"" + c + '"/><path d="M' + n(x + 16) + " " + n(y) + " l-7 -5 v10 z\" fill=\"" + c + '"/>';
      case "tilt": return straight(-20, 0);
      case "rotate": return curve(1, false);
      default: return "";
    }
  }

  function dir(deg) { return [-Math.sin(deg * D), Math.cos(deg * D)]; }
  function add(p, d, len) { return [p[0] + d[0] * len, p[1] + d[1] * len]; }

  /* ── 서 있는 자세 (옆모습, 왼쪽을 봄) ── */
  function stand(p) {
    var legs = p.legs || "stand";
    var sq = p.squat !== undefined ? p.squat : legs === "squat" ? 0.6 : 0;
    var hinge = legs === "hinge";
    var lean = p.lean !== undefined ? p.lean : hinge ? 52 : legs === "squat" ? 10 : 2;

    var hip = [120 - sq * 8 + (hinge ? 10 : 0), 100 + sq * 30 - (legs === "calf" ? 5 : 0)];
    if (legs === "lunge") hip = [120, 112];
    var torso = [-Math.sin(lean * D), -Math.cos(lean * D)];   // 0도 = 위, 양수 = 앞(왼쪽)으로 숙임
    var shoulder = add(hip, torso, 46);
    var neck = add(shoulder, torso, 15);
    var hd = [neck[0] - 2, neck[1] - 2];

    var out = ground();

    // 팔은 벽 위치보다 먼저 계산합니다(벽을 손 닿는 곳에 그리려고)
    var a = p.arm !== undefined ? p.arm : 10;
    var a2 = p.arm2 !== undefined ? p.arm2 : a;
    var bend = p.bend || 0;
    var sh = [shoulder[0] - 1, shoulder[1] + 3];
    var elbow = add(sh, dir(a), 20);
    var hand = add(elbow, dir(a + bend), 19);
    if (p.wall) out += wall(hand[0] - 9, p.wallLow);

    // 다리 좌표
    var near = null, far = null;
    function straightLeg(base) {
      return { knee: [base[0] - 2, base[1] + 28], ankle: [base[0] - 4, GROUND - 12] };
    }
    if (legs === "squat") {
      near = { knee: [hip[0] - 28 * Math.max(sq, 0.4), hip[1] + 12], ankle: [hip[0] - 8 * sq, GROUND - 12] };
      far = { knee: [hip[0] - 24 * Math.max(sq, 0.4) + 6, hip[1] + 14], ankle: [hip[0] + 4, GROUND - 12] };
    } else if (legs === "hinge") {
      near = { knee: [hip[0] - 2, hip[1] + 24], ankle: [hip[0] - 3, GROUND - 12] };
      far = near;
    } else if (legs === "lunge") {
      near = { knee: [hip[0] - 30, hip[1] + 16], ankle: [hip[0] - 36, GROUND - 12] };
      far = { knee: [hip[0] + 18, hip[1] + 22], ankle: [hip[0] + 32, GROUND - 20] };
    } else if (legs === "march" || legs === "kneeup" || legs === "kneelift") {
      var lift = legs === "kneeup" ? 34 : legs === "march" ? 26 : 24;
      near = { knee: [hip[0] - lift, hip[1] + 4], ankle: [hip[0] - lift + 2, hip[1] + 32] };
      far = { knee: [hip[0] + 2, hip[1] + 28], ankle: [hip[0] + 4, GROUND - 12] };
    } else if (legs === "kickback") {
      near = { knee: [hip[0] + 4, hip[1] + 28], ankle: [hip[0] + 22, hip[1] + 8] };
      far = { knee: [hip[0] - 2, hip[1] + 28], ankle: [hip[0] - 4, GROUND - 12] };
    } else if (legs === "calf") {
      near = { knee: [hip[0] - 2, hip[1] + 28], ankle: [hip[0] - 6, GROUND - 20] };
      near.toe = [hip[0] - 14, GROUND - 9];
      far = { knee: [hip[0] + 3, hip[1] + 28], ankle: [hip[0] + 1, GROUND - 20] };
      far.toe = [hip[0] - 7, GROUND - 9];
    } else {
      near = straightLeg(hip);
      far = { knee: [hip[0] + 3, hip[1] + 28], ankle: [hip[0] + 1, GROUND - 12] };
    }

    // 먼 쪽 다리(옅게)
    var fOff = 4;
    out += line([hip[0] + fOff, hip[1]], [far.knee[0] + fOff, far.knee[1]], { color: FAR, w: 5 });
    out += line([far.knee[0] + fOff, far.knee[1]], [far.ankle[0] + fOff, far.ankle[1]], { color: FAR, w: 5 });
    out += line([far.ankle[0] + fOff, far.ankle[1]], [far.ankle[0] + fOff - 9, GROUND - 10], { color: FAR, w: 4 });
    if (far.toe) out += line([far.ankle[0] + fOff, far.ankle[1]], [far.toe[0] + fOff, far.toe[1]], { color: FAR, w: 4 });

    // 몸통·머리
    out += line(hip, shoulder, { w: 7 });
    out += line(shoulder, neck, { w: 5 });
    out += head(hd, 11);
    out += dot([hd[0] + 6, hd[1] - 1], 1.8, INK);

    // 가까운 쪽 다리
    out += line(hip, near.knee, { w: 5.5 });
    out += line(near.knee, near.ankle, { w: 5.5 });
    out += line(near.ankle, [near.ankle[0] - 9, GROUND - 10], { w: 4.5 });
    if (near.toe) out += line([near.ankle[0] - 9, GROUND - 10], near.toe, { w: 4.5 });

    // 팔 (arm2 를 주면 반대 팔은 다른 각도로 그립니다)
    out += line([sh[0] + 4, sh[1] + 2], add([sh[0] + 4, sh[1] + 2], dir(a2), 20), { color: FAR, w: 5 });
    var eFar = add([sh[0] + 4, sh[1] + 2], dir(a2), 20);
    out += line(eFar, add(eFar, dir(a2 + bend), 19), { color: FAR, w: 4.5 });
    out += line(sh, elbow, { w: 5.5 });
    out += line(elbow, hand, { w: 5 });
    out += dot(hand, 3.2);
    out += dot(elbow, 2.6);

    // 화살표 위치
    var at = [hip[0] + 18, hip[1] - 8];
    if (p.arrow === "open") at = [shoulder[0] + 16, shoulder[1] - 6];
    if (p.arrow === "up" && legs === "march") at = [near.knee[0] - 4, near.knee[1] - 2];
    out += arrow(p.arrow, at);
    return out;
  }

  /* ── 의자에 앉은 자세 (옆모습, 왼쪽을 봄) ── */
  var SIT_ARM = {
    lap: [[-10, 22], [-20, 38]],
    knee: [[-14, 18], [-26, 34]],
    up: [[-2, -22], [-6, -44]],
    head: [[-6, -20], [-18, -30]],
    side: [[-16, 2], [-36, 4]],
    back: [[12, 18], [22, 32]],
    front: [[-14, 4], [-30, -4]],
    shoulder: [[-8, -10], [-14, -2]],
    twist: [[-18, 6], [-28, -4]],
    chest: [[-16, 8], [-26, 16]]
  };

  function sit(p) {
    var t = (p.torso || 0) * D;
    var hip = [126, 114];
    var torsoDir = [-Math.sin(t), -Math.cos(t)];
    var shoulder = add(hip, torsoDir, 44);
    var headC = add(shoulder, torsoDir, 16);
    var tilt = (p.headTilt || 0) * D;
    headC = [headC[0] - Math.sin(tilt) * 6, headC[1] + Math.sin(tilt) * 3];

    var out = ground() + chair();

    // 다리: 무릎을 세운 기본 자세, extend 로 앞으로 펴기
    var ext = p.extend || 0;
    var knee = [hip[0] - 40 - ext * 26, hip[1] - 2 - ext * 5];
    var ankle = [knee[0] - ext * 30, knee[1] + 44 - ext * 38];

    // 먼 다리
    out += line([hip[0] + 3, hip[1]], [knee[0] + 6, knee[1]], { color: FAR, w: 5 });
    out += line([knee[0] + 6, knee[1]], [ankle[0] + 8, ankle[1] + 2], { color: FAR, w: 5 });
    out += line([ankle[0] + 8, ankle[1] + 2], [ankle[0] - 2, ankle[1] + 2], { color: FAR, w: 4 });

    // 몸통·머리
    out += line(hip, shoulder, { w: 7 });
    out += line(shoulder, add(shoulder, torsoDir, 8), { w: 5 });
    out += head(headC, 11);
    out += dot([headC[0] - 5, headC[1] - 1], 1.8, INK);

    // 가까운 다리
    out += line(hip, knee, { w: 5.5 });
    out += line(knee, ankle, { w: 5.5 });
    out += line(ankle, [ankle[0] - 10, ankle[1] + 2], { w: 4.5 });

    // 팔
    var key = p.arm || "lap";
    var off = SIT_ARM[key] || SIT_ARM.lap;
    var elbow = [shoulder[0] + off[0][0], shoulder[1] + off[0][1]];
    var hand = [shoulder[0] + off[1][0], shoulder[1] + off[1][1]];
    out += line([shoulder[0] + 5, shoulder[1] + 2], [elbow[0] + 5, elbow[1]], { color: FAR, w: 5 });
    out += line(elbow, hand, { w: 5 });
    out += dot(hand, 3.2);
    out += dot(elbow, 2.6);

    var at = [shoulder[0] - 30, shoulder[1] - 6];
    if (p.arrow === "down") at = [hand[0] - 10, hand[1] - 16];
    if (p.arrow === "rotate") at = [shoulder[0] - 26, shoulder[1] - 14];
    if (p.arrow === "tilt") at = [headC[0] + 24, headC[1] - 4];
    if (p.arrow === "open") at = [shoulder[0] + 14, shoulder[1] - 2];
    if (p.arrow === "up") at = [hand[0] - 4, hand[1] - 18];
    out += arrow(p.arrow, at);
    return out;
  }

  /* ── 정면 자세 (스텝 잭·스케이터) ── */
  function front(p) {
    var c = 120;
    var spread = p.legs || 0.4;
    var leanX = (p.lean || 0) * 8;
    var hip = [c + leanX, 104];
    var shoulder = [c + leanX * 1.1, 58];
    var hd = [c + leanX * 1.2, 36];
    var out = ground();

    var ankL = [c - 12 - spread * 26, GROUND - 12];
    var ankR = [c + 12 + spread * 26, GROUND - 12];
    var kneeL = [c - 9 - spread * 15, 138];
    var kneeR = [c + 9 + spread * 15, 138];

    out += line(hip, kneeL, { w: 5 }); out += line(kneeL, ankL, { w: 5 });
    out += line(ankL, [ankL[0] - 10, ankL[1]], { w: 4.5 });
    out += line(hip, kneeR, { w: 5 }); out += line(kneeR, ankR, { w: 5 });
    out += line(ankR, [ankR[0] + 10, ankR[1]], { w: 4.5 });

    out += line(hip, shoulder, { w: 7 });
    out += head(hd, 12);
    out += dot([hd[0] - 4, hd[1] - 1], 1.7, INK);
    out += dot([hd[0] + 4, hd[1] - 1], 1.7, INK);

    var arms = p.arms || "side";
    function armPair(sx) {
      var sh = [shoulder[0] + sx, shoulder[1] + 4];
      var elbow, hand;
      if (arms === "up") { elbow = [sh[0] + sx * 0.2, 36]; hand = [sh[0] + sx * 0.35, 12]; }
      else if (arms === "down") { elbow = [sh[0] + sx * 0.12, 80]; hand = [sh[0] + sx * 0.16, 102]; }
      else { elbow = [sh[0] + sx * 0.35, 54]; hand = [sh[0] + sx * 0.95, 50]; }
      out += line(sh, elbow, { w: 5.4 });
      out += line(elbow, hand, { w: 5 });
      out += dot(hand, 3.1);
    }
    armPair(-10); armPair(10);
    out += arrow(p.arrow, [shoulder[0] + 34, 66]);
    return out;
  }

  /* ── 매트 위 자세 (좌표를 직접 지정) ── */
  function matPose(p) {
    var q = p.pts;
    var out = ground() + mat();
    function seg(a, b, o) { if (a && b) out += line(a, b, o); }

    // 몸통
    seg(q.shoulder, q.hip, { w: 7 });
    // 머리
    out += head(q.head, 11);

    // 팔 (먼 쪽 먼저)
    seg(q.elbow2, q.hand2, { color: FAR, w: 4.6 });
    seg(q.shoulder, q.elbow2, { color: FAR, w: 5 });
    seg(q.elbow2, q.hand2, { color: FAR, w: 4.6 });
    seg(q.shoulder, q.elbow, { w: 5.4 });
    seg(q.elbow, q.hand, { w: 5 });
    if (q.hand) out += dot(q.hand, 3.1);

    // 다리
    if (q.knee2 && q.ankle2) {
      seg(q.hip, q.knee2, { color: FAR, w: 5 });
      seg(q.knee2, q.ankle2, { color: FAR, w: 5 });
      seg(q.ankle2, [q.ankle2[0] + 10, q.ankle2[1] - 2], { color: FAR, w: 4.2 });
    }
    seg(q.hip, q.knee, { w: 5.4 });
    seg(q.knee, q.ankle, { w: 5.4 });
    seg(q.ankle, [q.ankle[0] + 10, q.ankle[1] - 2], { w: 4.4 });

    var at = [q.hip[0] + 8, q.hip[1] - 26];
    if (p.arrow === "down") at = [q.hip[0] + 16, q.hip[1] - 12];
    if (p.arrow === "fwd") at = [q.hip[0] + 4, q.hip[1] - 22];
    if (p.arrow === "rotate") at = [q.hip[0] - 4, q.hip[1] - 24];
    out += arrow(p.arrow, at);
    return out;
  }

  function render(pose) {
    if (!pose) return "";
    var body = "";
    if (pose.fam === "sit") body = sit(pose);
    else if (pose.fam === "front") body = front(pose);
    else if (pose.fam === "mat") body = matPose(pose);
    else body = stand(pose);
    return (
      '<svg class="pose-svg" viewBox="0 0 240 190" role="img" aria-hidden="true" focusable="false">' + body + "</svg>"
    );
  }

  return { render: render };
})();
