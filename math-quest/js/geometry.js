/* Giải các bài hình không gian lớp 11 thường gặp và vẽ hình có đỉnh, nét khuất, đường cần tính.
   Bọc ngoài window.MQSolve (nạp sau js/figures.js). Không nhận ra dạng bài thì trả cho bộ giải cũ. */
(function () {
  "use strict";
  const base = window.MQSolve;

  /* ---------- số: đọc "4", "2,5", "a", "2a", "a√2", "a căn 3 / 2" và viết lại dạng căn ---------- */
  const VAL = "((?:\\d+(?:[.,]\\d+)?)?\\s*\\*?\\s*(?:a(?![a-zà-ỹ]))?\\s*\\*?\\s*(?:(?:√|căn(?: bậc hai)?|sqrt)\\s*\\(?\\s*\\d+\\s*\\)?)?(?:\\s*/\\s*\\d+)?)";
  function value(t) {
    const m = String(t || "").trim().match(/^(\d+(?:[.,]\d+)?)?\s*\*?\s*(a)?\s*\*?\s*(?:(?:√|căn(?: bậc hai)?|sqrt)\s*\(?\s*(\d+)\s*\)?)?(?:\s*\/\s*(\d+))?$/);
    if (!m || !(m[1] || m[2] || m[3])) return null;
    const v = (m[1] ? +m[1].replace(",", ".") : 1) * (m[3] ? Math.sqrt(+m[3]) : 1) / (m[4] ? +m[4] : 1);
    return v > 0 ? { v, a: !!m[2] } : null;
  }
  function find(s, patterns) {
    for (const p of patterns) {
      for (const m of s.matchAll(new RegExp(p + "\\s*(?:bằng|là|=|:)?\\s*" + VAL, "g"))) {
        const r = value(m[m.length - 1]);
        if (r) return r;
      }
    }
    return null;
  }
  const ROOTS = [1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30, 31, 33, 34, 35, 37, 38, 39, 41];
  /* x = p√r/q (q nhỏ) thì viết đúng dạng, không thì số thập phân; deg = bậc của đơn vị a */
  function tex(x, unit, deg) {
    const u = unit && deg ? (deg > 1 ? "a^" + deg : "a") : "";
    for (const r of ROOTS) for (let q = 1; q <= 48; q++) {
      const p = Math.round(x * q / Math.sqrt(r));
      if (p > 0 && p < 4000 && Math.abs(p * Math.sqrt(r) / q - x) < 1e-9 * Math.max(1, x)) {
        const top = (p === 1 && (u || r > 1) ? "" : p) + u + (r > 1 ? "\\sqrt{" + r + "}" : "");
        return q === 1 ? top : "\\dfrac{" + top + "}{" + q + "}";
      }
    }
    return (Math.round(x * 1e4) / 1e4).toString().replace(".", "{,}") + u;
  }
  const deg = rad => { const d = rad * 180 / Math.PI, r = Math.round(d); return Math.abs(d - r) < 1e-6 ? "=" + r + "^\\circ" : "\\approx " + d.toFixed(2).replace(".", "{,}") + "^\\circ"; };

  /* chiều cao trên hình được giữ trong khoảng dễ nhìn so với đáy */
  const tall = (z, w) => Math.min(Math.max(z, .6 * w), 1.6 * w);

  /* ---------- vẽ: điểm 3 chiều [x sang phải, y ra sau, z lên] chiếu xiên rồi co cho vừa khung ---------- */
  function figure(name, P, o) {
    place(P, extra);
    const found = extra.map(p => p.name).filter(n => P[n]), has = (a, b) => (o.mark || []).some(m => (m[0] === a && m[1] === b) || (m[0] === b && m[1] === a));
    const links = found.length < 2 ? [] : found.map((n, i) => [n, found[(i + 1) % found.length], 1]).slice(0, found.length > 2 ? found.length : 1).filter(([a, b]) => !has(a, b));
    o = Object.assign({}, o, { mark: (o.mark || []).concat(links) });
    const flat = p => [p[0] + .5 * p[1], -p[2] - .36 * p[1]];
    const all = Object.values(P).map(flat), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const k = Math.min(200 / (maxX - minX || 1), 160 / (maxY - minY || 1));
    const at = p => { const q = flat(p); return [+(130 + (q[0] - (minX + maxX) / 2) * k).toFixed(1), +(100 + (q[1] - (minY + maxY) / 2) * k).toFixed(1)]; };
    const seg = (a, b, c) => { const [x1, y1] = at(P[a]), [x2, y2] = at(P[b]); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`; };
    const cx = 130, cy = 100;
    /* tên điểm đặt hướng ra ngoài; nếu đè lên tên hoặc chấm khác thì quay sang hướng khác */
    const placed = [], dots = Object.keys(P).map(n => at(P[n]));
    const label = n => {
      const [x, y] = at(P[n]), out = Math.atan2(y - cy, x - cx);
      const spots = [0, Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4].map(t => [x + Math.cos(out + t) * 11, y + Math.sin(out + t) * 11]);
      const free = ([u, v]) => placed.every(q => Math.hypot(u - q[0], v - q[1]) > 12) && dots.every(q => Math.hypot(u - q[0], v - q[1]) > 8);
      const [u, v] = spots.find(free) || spots[0];
      placed.push([u, v]);
      return `<circle cx="${x}" cy="${y}" r="2.4" class="d"/><text x="${(u - 4).toFixed(1)}" y="${(v + 4).toFixed(1)}">${n}</text>`;
    };
    /* dấu góc vuông tại đỉnh v giữa hai cạnh va, vb */
    const corner = ([v, a, b]) => {
      const step = (n) => { const d = P[n].map((x, i) => x - P[v][i]), len = Math.hypot(...d); return d.map(x => x / len); };
      const e = step(a), f = step(b), s = 13 / k;
      const pts = [e.map((x, i) => P[v][i] + x * s), e.map((x, i) => P[v][i] + (x + f[i]) * s), f.map((x, i) => P[v][i] + x * s)].map(p => at(p).join(" "));
      return `<path d="M${pts.join("L")}" class="a"/>`;
    };
    const fill = (o.fill || []).map(face => `<polygon points="${face.map(n => at(P[n]).join(",")).join(" ")}" class="f"/>`).join("");
    const body = o.solid.map(e => seg(e[0], e[1], "e")).join("") + (o.hidden || []).map(e => seg(e[0], e[1], "h")).join("")
      + (o.right || []).map(corner).join("") + Object.keys(P).map(label).join("")
      + (o.mark || []).map(e => seg(e[0], e[1], "m" + (e[2] ? " h" : ""))).join("");
    return `<figure class="fig fig-big"><svg viewBox="0 0 260 200" role="img" aria-label="${name}">${body}${fill}</svg><figcaption>${name}</figcaption></figure>`;
  }
  const E = s => s.split(" "); // "AB BC" -> từng cạnh hai đỉnh một chữ cái

  /* đề dán từ tài liệu hay có ký hiệu LaTeX: \(SA \perp (ABCD)\), a\sqrt{3}, \dfrac{a}{2} */
  const plain = t => String(t)
    .replace(/\\[()\[\]]|\$/g, " ").replace(/\\(?:left|right)/g, "")
    .replace(/\\(?:perp|bot)\b/g, "⊥").replace(/\\(?:parallel\b|\|)/g, "∥").replace(/\\(?:cdot|times)\b/g, "*")
    .replace(/\\sqrt\s*(?:\{\s*(\d+)\s*\}|(\d))/g, "√$1$2")
    .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2")
    .replace(/[{}]/g, "").replace(/\s+/g, " ").trim();

  /* "M là trung điểm của CD": tính thêm và đánh dấu trên hình. Q: tọa độ thật, P: tọa độ để vẽ */
  function midpoints(s, Q, P, unit) {
    const steps = [], marks = [], dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mean = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    for (const m of s.matchAll(/(?<![a-zà-ỹ])([mnpik]) (?:là )?trung điểm (?:của )?(?:cạnh |đoạn )?([sabcd])([sabcd])(?![a-zà-ỹ])/g)) {
      const [M, a, b] = [m[1], m[2], m[3]].map(x => x.toUpperCase());
      if (!Q[a] || !Q[b] || Q[M]) continue;
      Q[M] = mean(Q[a], Q[b]); P[M] = mean(P[a], P[b]);
      const AM = dist(Q.A, Q[M]), SM = dist(Q.S, Q[M]), name = "$" + M + "$ là trung điểm $" + a + b + "$: ";
      steps.push(name + (AM > 0 ? "$A" + M + "=" + tex(AM, unit, 1) + "$, " : "") + "$S" + M + "=" + tex(SM, unit, 1) + "$.");
      marks.push(["S", M], ["A", M, 1]);
      if (a === "S" || b === "S" || AM === 0) continue; // các công thức dưới chỉ dùng khi M nằm trên đáy
      const z = Q.S[2], cross = Math.abs(Q.B[0] * Q[M][1] - Q.B[1] * Q[M][0]);
      steps.push("$\\left(S" + M + ",\\text{đáy}\\right)=\\widehat{S" + M + "A}$ với $\\tan=\\dfrac{SA}{A" + M + "}$, suy ra góc $" + deg(Math.atan2(z, AM)) + "$.");
      if (cross < 1e-9) continue;
      const d = cross / dist(Q.B, Q[M]);
      steps.push("$S_{AB" + M + "}=" + tex(cross / 2, unit, 2) + "$ nên $V_{S.AB" + M + "}=" + tex(cross * z / 6, unit, 3) + "$.");
      steps.push("$d\\left(A,(SB" + M + ")\\right)=\\dfrac{SA\\cdot d(A,B" + M + ")}{\\sqrt{SA^2+d(A,B" + M + ")^2}}=" + tex(z * d / Math.hypot(z, d), unit, 1) + "$.");
      marks.push(["B", M, 1]);
    }
    return { steps, marks };
  }

  /* ---------- các điểm được dựng trong đề: trung điểm, điểm chia cạnh, giao điểm, trọng tâm ---------- */
  let extra = []; // điểm của đề đang giải; mọi hình vẽ đều tự thêm các điểm này
  const V = "[sabcd]'?", NUM = "(\\d+(?:[.,]\\d+)?(?:\\s*/\\s*\\d+)?)";
  const num = t => { if (!t) return 1; const [a, b] = t.replace(/,/g, ".").split("/").map(Number); return b ? a / b : a; };
  const up = x => x.toUpperCase();

  /* tỉ lệ AN/AB rút ra từ "SN = 2NB", "SN/NB = 2", "SN/SB = 1/3", "SN = 1/3 SB", "CP = x.CD" */
  function ratio(t, n, a, b) {
    for (const [x, y, flip] of [[a, b, false], [b, a, true]]) {
      const xn = "(?:" + x + n + "|" + n + x + ")", ny = "(?:" + n + y + "|" + y + n + ")", xy = "(?:" + x + y + "|" + y + x + ")";
      const out = k => k > 0 && k < 1 ? { k: flip ? 1 - k : k, given: true } : null;
      let m;
      if ((m = t.match(new RegExp(xn + "\\s*/\\s*" + ny + "\\s*=\\s*" + NUM)))) return out(num(m[1]) / (1 + num(m[1])));
      if ((m = t.match(new RegExp(xn + "\\s*/\\s*" + xy + "\\s*=\\s*" + NUM)))) return out(num(m[1]));
      if ((m = t.match(new RegExp(xn + "\\s*=\\s*" + NUM + "?\\s*[*·.]?\\s*" + ny + "(?![a-z])")))) return out(num(m[1]) / (1 + num(m[1])));
      if ((m = t.match(new RegExp(xn + "\\s*=\\s*" + NUM + "\\s*[*·.]?\\s*" + xy + "(?![a-z])")))) return out(num(m[1]));
      if (new RegExp(xn + "\\s*=\\s*x\\s*[*·.]?\\s*" + xy).test(t)) return { k: .55, moving: true };
    }
    return null;
  }

  function parsePoints(s) {
    const list = [], add = p => { if (!list.some(q => q.name === p.name)) list.push(p); };
    const N = "[mnpqkhiegof]", edge = "(?:cạnh |đoạn |đường thẳng )?";
    // "M, N lần lượt là trung điểm của SB, SD"
    const many = new RegExp("(?<![a-zà-ỹ])(" + N + ")\\s*(?:,|và)\\s*(" + N + ")(?:\\s*(?:,|và)\\s*(" + N + "))? (?:lần lượt |theo thứ tự )?là (?:các )?trung điểm (?:của )?(?:các )?" + edge + "(" + V + ")(" + V + ")\\s*(?:,|và)\\s*(" + V + ")(" + V + ")(?:\\s*(?:,|và)\\s*(" + V + ")(" + V + "))?", "g");
    for (const m of s.matchAll(many)) [1, 2, 3].forEach(i => { if (m[i] && m[2 + 2 * i]) add({ name: up(m[i]), type: "mid", a: up(m[2 + 2 * i]), b: up(m[3 + 2 * i]) }); });
    const heads = [...s.matchAll(new RegExp("(?<![a-zà-ỹ'])(" + N + ") (?:là )?(?=(?:một )?điểm|trung điểm|giao điểm|trọng tâm|thuộc|nằm trên|trên )", "g"))];
    heads.forEach((h, i) => {
      const t = s.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : s.length), n = h[1], name = up(n);
      let m;
      if ((m = t.match(new RegExp("^" + n + " (?:là )?trung điểm (?:của )?" + edge + "(" + V + ")(" + V + ")")))) add({ name, type: "mid", a: up(m[1]), b: up(m[2]) });
      else if ((m = t.match(new RegExp("giao điểm (?:của )?(?:hai )?(?:đường chéo )?(" + V + ")(" + V + ")\\s*(?:và|,)\\s*(" + V + ")(" + V + ")")))) add({ name, type: "cross", of: [m[1], m[2], m[3], m[4]].map(up) });
      else if ((m = t.match(new RegExp("trọng tâm (?:của )?(?:tam giác |Δ)?(" + V + ")(" + V + ")(" + V + ")")))) add({ name, type: "center", of: [m[1], m[2], m[3]].map(up) });
      else if ((m = t.match(new RegExp("(?:thuộc|trên|thuộc vào) " + edge + "(" + V + ")(" + V + ")")))) add(Object.assign({ name, type: "on", a: up(m[1]), b: up(m[2]), k: .4 }, ratio(t, n, m[1], m[2])));
    });
    return list;
  }

  /* đặt các điểm của đề vào tọa độ vẽ */
  function place(P, pts) {
    const between = (a, b, k) => P[a].map((v, i) => v + (P[b][i] - v) * k);
    for (const p of pts) {
      if (P[p.name]) continue;
      if ((p.type === "mid" || p.type === "on") && P[p.a] && P[p.b]) P[p.name] = between(p.a, p.b, p.type === "mid" ? .5 : p.k);
      else if (p.type === "center" && p.of.every(x => P[x])) P[p.name] = P[p.of[0]].map((_, i) => p.of.reduce((sum, x) => sum + P[x][i], 0) / 3);
      else if (p.type === "cross" && p.of.every(x => P[x])) {
        const [a, b, c, d] = p.of.map(x => P[x]), det = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
        if (Math.abs(det) > 1e-9) P[p.name] = between(p.of[0], p.of[1], ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / det);
      }
    }
  }

  /* đề chưa đủ để giải (thiếu số đo, thiếu phần đầu, dạng lạ) vẫn dựng được hình theo mô tả */
  function construction(s) {
    const solid = /chóp|tứ diện|lăng trụ|hình hộp|lập phương|s\.\s*abc/.test(s);
    if (!solid && !extra.length) return null;
    if (!extra.length && /công thức|là gì|lý thuyết|định nghĩa/.test(s) && !/s\.\s*abc/.test(s)) return null;
    let P, solidE, hiddenE, right = [], name;
    if (/hình hộp|lập phương/.test(s)) {
      P = { A: [0, 1, 0], B: [0, 0, 0], C: [1.1, 0, 0], D: [1.1, 1, 0], "A'": [0, 1, 1.1], "B'": [0, 0, 1.1], "C'": [1.1, 0, 1.1], "D'": [1.1, 1, 1.1] };
      solidE = [["B", "C"], ["C", "D"], ["B", "B'"], ["C", "C'"], ["D", "D'"], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"]]; hiddenE = [["A", "B"], ["A", "D"], ["A", "A'"]]; name = "Hình hộp";
    } else if (/lăng trụ/.test(s)) {
      P = { A: [0, .3, 0], B: [.8, -.55, 0], C: [1.2, .3, 0], "A'": [0, .3, 1.2], "B'": [.8, -.55, 1.2], "C'": [1.2, .3, 1.2] };
      solidE = [["A", "B"], ["B", "C"], ["A", "A'"], ["B", "B'"], ["C", "C'"], ["A'", "B'"], ["B'", "C'"], ["C'", "A'"]]; hiddenE = [["A", "C"]]; name = "Lăng trụ tam giác";
    } else {
      const uses = extra.flatMap(p => p.of || [p.a, p.b]);
      const tri = /tứ diện|chóp tam giác|s\.\s*abc(?!d)/.test(s) || (!/s\.\s*abcd|tứ giác|hình (thang|vuông|chữ nhật|thoi|bình hành)/.test(s) && uses.length > 0 && !uses.includes("D") && !/abcd/.test(s));
      const perp = /sa\s*(vuông góc|⊥)/.test(s), right90 = /hình thang vuông/.test(s);
      if (tri) { P = { A: [0, .25, 0], B: [.62, -.45, 0], C: [1.15, .35, 0] }; solidE = E("AB BC SA SB SC"); hiddenE = E("AC"); }
      else {
        P = /hình thang/.test(s) ? { A: [0, 1.1, 0], B: [right90 ? 0 : .35, 0, 0], C: [1.05, 0, 0], D: [1.9, 1.1, 0] } : { A: [0, 1, 0], B: [0, 0, 0], C: [1.15, 0, 0], D: [1.15, 1, 0] };
        solidE = E("BC CD SB SC SD"); hiddenE = E("AB AD SA");
        // hai đáy là AB và CD: đáy lớn nằm phía trước, đỉnh D khuất
        if (/ab\s*(\/\/|∥|\|\||song song( với)?)\s*cd|đáy lớn (là )?(ab|cd)/.test(s)) {
          const long = /đáy lớn (là )?cd/.test(s) ? "cd" : "ab", m = s.match(/(ab|cd)\s*=\s*(\d+(?:[.,]\d+)?)\s*\*?\s*(ab|cd)/);
          const k = Math.min(3, Math.max(1.25, m ? (m[1] === long ? num(m[2]) : 1 / num(m[2])) : 1.8)), big = 2, small = big / k, off = (big - small) / 2;
          const front = [[0, 0, 0], [big, 0, 0]], back = [[off + small, 1.1, 0], [off, 1.1, 0]];
          P = long === "ab" ? { A: front[0], B: front[1], C: back[0], D: back[1] } : { C: front[0], D: front[1], A: back[0], B: back[1] };
          solidE = long === "ab" ? E("AB BC SA SB SC") : E("CD DA SC SD SA");
          hiddenE = long === "ab" ? E("AD CD SD") : E("AB BC SB");
        }
      }
      const base = Object.values(P);
      P.S = perp ? [P.A[0], P.A[1], 1.35] : [base.reduce((n, p) => n + p[0], 0) / base.length, base.reduce((n, p) => n + p[1], 0) / base.length, 1.35];
      if (perp) right = [["A", "S", tri ? "C" : "D"]];
      name = tri ? "Hình chóp S.ABC" : "Hình chóp S.ABCD";
    }
    const steps = [], words = { mid: p => "$" + p.name + "$ là trung điểm của $" + p.a + p.b + "$.",
      on: p => "$" + p.name + "$ thuộc $" + p.a + p.b + "$" + (p.given ? " với $\\dfrac{" + p.a + p.name + "}{" + p.a + p.b + "}=" + tex(p.k) + "$." : p.moving ? ", di động (vẽ tại một vị trí bất kỳ)." : " (chưa rõ tỉ số nên vẽ tại một vị trí bất kỳ)."),
      cross: p => "$" + p.name + "$ là giao điểm của $" + p.of[0] + p.of[1] + "$ và $" + p.of[2] + p.of[3] + "$.",
      center: p => "$" + p.name + "$ là trọng tâm tam giác $" + p.of.join("") + "$." };
    extra.forEach(p => steps.push(words[p.type](p)));
    if (!/s\.\s*abc|chóp|tứ diện|lăng trụ|hộp|lập phương/.test(s)) steps.push("Đề đang thiếu phần đầu (đáy là hình gì, cạnh bên thế nào) nên hình được vẽ ở dạng tổng quát. Dán đủ đề thì hình sẽ đúng hơn.");
    // ba điểm trên ba cạnh bên: tỉ số thể tích tứ diện nhỏ so với tứ diện lớn
    const side = extra.map(p => (p.type === "mid" || (p.type === "on" && p.given)) && (p.a === "S" || p.b === "S")
      ? { n: p.name, v: p.a === "S" ? p.b : p.a, k: p.type === "mid" ? .5 : p.a === "S" ? p.k : 1 - p.k } : null).filter(Boolean);
    if (side.length === 3 && new Set(side.map(x => x.v)).size === 3) {
      const names = side.map(x => x.n).join(""), verts = side.map(x => x.v).sort().join("");
      steps.push("Tỉ số thể tích: $\\dfrac{V_{S." + names + "}}{V_{S." + verts + "}}=" + side.map(x => "\\dfrac{S" + x.n + "}{S" + x.v + "}").join("\\cdot ") + "=" + tex(side.reduce((r, x) => r * x.k, 1)) + "$.");
    }
    steps.push("Mình đã dựng hình theo đề. Đề chưa có câu hỏi mà mình giải được, bạn gõ thêm yêu cầu (hoặc hỏi phần lý thuyết liên quan).");
    return { type: "Hình dựng theo đề", plain: true, steps, fig: figure(name, P, { solid: solidE, hidden: hiddenE, right }) };
  }

  /* ---------- các dạng bài ---------- */
  /* S.ABCD đáy hình thang vuông tại A và B, SA ⊥ đáy; kèm trung điểm, điểm chia cạnh bên, điểm di động trên CD */
  function trapezoidPyramid(input) {
    if (!/chóp/.test(input) || !/hình thang vuông (tại )?a (và|,) ?b/.test(input) || !/sa\s*(vuông góc|⊥)/.test(input)) return null;
    // "AB = BC = a" tách thành hai đẳng thức; chữ đọc từ ảnh hay dính "vớiAB"
    const s = input.replace(/với(?=[a-d]{2})/g, "với ").replace(/([a-d]{2})\s*=\s*([a-d]{2})\s*=\s*([^,.;)\s]+)/g, "$1 = $3, $2 = $3");
    const ab = find(s, ["\\bab"]), bc = find(s, ["\\bbc"]), ad = find(s, ["\\bad"]);
    const sa = find(s, ["\\bsa(?!\\s*(?:vuông|⊥))"]);
    if (!ab || !bc || !ad || !sa) return null;
    const w = ab.v, b = bc.v, d = ad.v, z = sa.v, u = ab.a || bc.a || ad.a || sa.a;
    const base = (b + d) * w / 2, V = base * z / 3, AC = Math.hypot(w, b), SC = Math.hypot(AC, z), CD = Math.hypot(w, d - b);
    const toCD = d * w / CD; // khoảng cách từ A tới đường thẳng CD
    const steps = [
      "Đáy là hình thang vuông: $S_{ABCD}=\\dfrac{(AD+BC)\\cdot AB}{2}=" + tex(base, u, 2) + "$.",
      "$SA\\perp(ABCD)$ nên $V_{S.ABCD}=\\dfrac13 S_{ABCD}\\cdot SA=" + tex(V, u, 3) + "$.",
      "$AC=" + tex(AC, u, 1) + "$, $CD=" + tex(CD, u, 1) + "$, $SB=" + tex(Math.hypot(w, z), u, 1) + "$, $SC=" + tex(SC, u, 1) + "$, $SD=" + tex(Math.hypot(d, z), u, 1) + "$.",
      "Góc giữa $SC$ và đáy $" + deg(Math.atan2(z, AC)) + "$, giữa $SD$ và đáy $" + deg(Math.atan2(z, d)) + "$.",
      "$BC\\perp(SAB)$ nên $d\\left(A,(SBC)\\right)=\\dfrac{SA\\cdot AB}{SB}=" + tex(z * w / Math.hypot(z, w), u, 1) + "$.",
      (Math.abs(AC * AC + CD * CD - d * d) < 1e-9 ? "$AC^2+CD^2=AD^2$ nên $CD\\perp AC$, suy ra $CD\\perp(SAC)$. " : "")
        + "$d\\left(A,(SCD)\\right)=\\dfrac{SA\\cdot d(A,CD)}{\\sqrt{SA^2+d(A,CD)^2}}=" + tex(z * toCD / Math.hypot(z, toCD), u, 1) + "$."
    ];
    const tz = tall(z, d);
    const P = { A: [0, w * 1.2, 0], B: [0, 0, 0], C: [b, 0, 0], D: [d, w * 1.2, 0], S: [0, w * 1.2, tz] };
    const Q = { A: [0, 0, 0], B: [w, 0, 0], C: [w, b, 0], D: [0, d, 0], S: [0, 0, z] };
    const between = (M, p, q, k) => M[p].map((v, i) => v + (M[q][i] - v) * k);
    const mid = midpoints(s, Q, P, u), marks = [];
    steps.push(...mid.steps);
    const half = /(?<![a-zà-ỹ])m (?:là )?trung điểm (?:của )?(?:cạnh |đoạn )?sd/.test(s);
    if (half) marks.push(["A", "M", 1]);
    // điểm chia cạnh bên, ví dụ "SN/SB = 1/3" hoặc "SN = 2NB"
    const hit = extra.find(p => p.type === "on" && p.given && (p.a === "S" || p.b === "S"));
    const cut = hit ? [hit.name.toLowerCase(), (hit.a === "S" ? hit.b : hit.a).toLowerCase(), hit.a === "S" ? hit.k : 1 - hit.k] : null;
    if (cut && cut[2] > 0 && cut[2] < 1) {
      const N = cut[0].toUpperCase(), X = cut[1].toUpperCase(), k = cut[2], frac = tex(k);
      P[N] = between(P, "S", X, k); marks.push(["A", N, 1]);
      const SX = Math.hypot(...Q[X].map((v, i) => v - Q.S[i]));
      steps.push("$" + N + "$ thuộc $S" + X + "$ với $\\dfrac{S" + N + "}{S" + X + "}=" + frac + "$: $S" + N + "=" + tex(k * SX, u, 1) + "$, $d\\left(" + N + ",(ABCD)\\right)=(1-" + frac + ")SA=" + tex((1 - k) * z, u, 1) + "$.");
      if (half && X === "B") {
        marks.push(["M", N, 1]);
        steps.push("Tỉ số thể tích: $\\dfrac{V_{S.AM" + N + "}}{V_{S.ADB}}=\\dfrac{SM}{SD}\\cdot\\dfrac{S" + N + "}{SB}$, với $V_{S.ADB}=" + tex(w * d * z / 6, u, 3) + "$ nên $V_{S.AM" + N + "}=" + tex(k / 2 * w * d * z / 6, u, 3) + "$.");
      }
    } else if (/(?<![a-zà-ỹ])n (?:là )?(?:một )?điểm/.test(s)) {
      steps.push("Chưa đọc được tỉ số xác định điểm $N$ (phân số trong ảnh hay bị mất). Bạn gõ thêm dạng $SN/SB = 1/3$ vào đề rồi giải lại.");
    }
    if (/(?<![a-zà-ỹ])p (?:là )?(?:một )?điểm/.test(s) && /cp\s*=\s*x/.test(s)) {
      P.P = between(P, "C", "D", .55); marks.push(["A", "P", 1], ["S", "P"]);
      const al = w * w + (d - b) * (d - b), be = -2 * w * w + 2 * b * (d - b), ga = w * w + b * b;
      const poly = c => (Math.abs(al) > 1e-9 ? tex(al) + "x^2" : "") + (Math.abs(be) > 1e-9 ? (be < 0 ? "-" + tex(-be) : "+" + tex(be)) + "x" : "") + "+" + tex(c);
      const inA = body => u ? "a\\sqrt{" + body + "}" : "\\sqrt{" + body + "}";
      steps.push("$P$ di động với $CP=x\\cdot CD=" + (u ? tex(CD, false) + "\\,ax" : tex(CD, false) + "x") + "$: $AP=" + inA(poly(ga)) + "$, $SP=" + inA(poly(ga + z * z)) + "$.");
      steps.push("$V_{S.ACP}=x\\cdot V_{S.ACD}=" + tex(d * w * z / 6 - 0, u, 3) + "\\cdot x$ (vì $S_{ACP}=x\\cdot S_{ACD}$).");
    }
    return {
      type: "Hình chóp S.ABCD, đáy hình thang vuông tại A và B",
      steps, answer: "$V_{S.ABCD}=" + tex(V, u, 3) + "$",
      fig: figure("Đáy hình thang vuông tại A, B; SA ⊥ (ABCD)" + (P.P ? "; P vẽ tại một vị trí bất kỳ" : ""), P,
        { solid: E("BC CD SB SC SD"), hidden: E("AB AD SA AC"), right: [["A", "S", "D"], ["A", "B", "D"], ["B", "A", "C"]], mark: marks })
    };
  }
  function perpendicularPyramid(s) { // S.ABCD đáy vuông/chữ nhật, hoặc S.ABC đáy vuông tại B; SA vuông góc với đáy
    if (!/chóp/.test(s) || !/sa\s*(vuông góc|⊥)/.test(s) || /hình thang|hình thoi|bình hành/.test(s)) return null;
    const tri = /s\.\s*abc(?!d)|đáy (là )?(một )?(hình )?tam giác/.test(s);
    const side = find(s, ["\\bab", "cạnh đáy", "hình vuông(?: abcd)? cạnh", "vuông cân(?: tại b)?,? cạnh"]);
    const other = find(s, tri ? ["\\bbc"] : ["\\bad", "\\bbc"]);
    const h = find(s, ["\\bsa(?!\\s*(?:vuông|⊥))", "\\bsa\\s*(?:vuông góc|⊥)[^,.;]*?(?:và|,)?\\s*sa", "chiều cao", "đường cao"]);
    if (!side || !h) return null;
    const x = side.v, y = other ? other.v : x, z = h.v, u = side.a || h.a || !!(other && other.a);
    if (tri) {
      if (!/vuông/.test(s.replace(/vuông góc/g, ""))) return null;
      const AC = Math.hypot(x, y), SC = Math.hypot(AC, z), V = x * y * z / 6;
      const P = { A: [0, y * 1.1, 0], B: [0, 0, 0], C: [y, 0, 0], S: [0, y * 1.1, tall(z, Math.max(x, y))] };
      const mid = midpoints(s, { A: [0, 0, 0], B: [x, 0, 0], C: [x, y, 0], S: [0, 0, z] }, P, u);
      return {
        type: "Hình chóp S.ABC có SA ⊥ đáy, đáy vuông tại B",
        steps: [
          "Diện tích đáy: $S_{ABC}=\\dfrac12 AB\\cdot BC=" + tex(x * y / 2, u, 2) + "$.",
          "$SA\\perp(ABC)$ nên $SA$ là đường cao: $V=\\dfrac13 S_{ABC}\\cdot SA=" + tex(V, u, 3) + "$.",
          "$AC=\\sqrt{AB^2+BC^2}=" + tex(AC, u, 1) + "$, $SC=\\sqrt{SA^2+AC^2}=" + tex(SC, u, 1) + "$.",
          "Hình chiếu của $SC$ lên đáy là $AC$ nên $\\left(SC,(ABC)\\right)=\\widehat{SCA}$ với $\\tan\\widehat{SCA}=\\dfrac{SA}{AC}$, suy ra góc $" + deg(Math.atan2(z, AC)) + "$.",
          "$BC\\perp AB$, $BC\\perp SA$ nên $BC\\perp(SAB)$. Vì vậy $d\\left(A,(SBC)\\right)=\\dfrac{SA\\cdot AB}{\\sqrt{SA^2+AB^2}}=" + tex(z * x / Math.hypot(z, x), u, 1) + "$.",
          ...mid.steps
        ],
        answer: "$V=" + tex(V, u, 3) + "$",
        fig: figure("Hình chóp S.ABC, SA ⊥ (ABC)", P,
          { solid: E("AB BC SA SB SC"), hidden: E("AC"), right: [["A", "S", "C"], ["B", "A", "C"]], mark: mid.marks.length ? mid.marks : [["S", "C"], ["A", "C", 1]] })
      };
    }
    const AC = Math.hypot(x, y), SC = Math.hypot(AC, z), V = x * y * z / 3;
    const depth = Math.min(Math.max(y, .7 * x), 1.3 * x);
    const P = { A: [0, depth, 0], B: [0, 0, 0], C: [x, 0, 0], D: [x, depth, 0], S: [0, depth, tall(z, Math.max(x, depth))] };
    const mid = midpoints(s, { A: [0, 0, 0], B: [x, 0, 0], C: [x, y, 0], D: [0, y, 0], S: [0, 0, z] }, P, u);
    return {
      type: "Hình chóp S.ABCD có SA ⊥ đáy, đáy " + (x === y ? "hình vuông" : "hình chữ nhật"),
      steps: [
        "Diện tích đáy: $S_{ABCD}=AB\\cdot AD=" + tex(x * y, u, 2) + "$.",
        "$SA\\perp(ABCD)$ nên $SA$ là đường cao: $V=\\dfrac13 S_{ABCD}\\cdot SA=" + tex(V, u, 3) + "$.",
        "$AC=\\sqrt{AB^2+AD^2}=" + tex(AC, u, 1) + "$, $SC=\\sqrt{SA^2+AC^2}=" + tex(SC, u, 1) + "$.",
        "Hình chiếu của $SC$ lên đáy là $AC$ nên $\\left(SC,(ABCD)\\right)=\\widehat{SCA}$ với $\\tan\\widehat{SCA}=\\dfrac{SA}{AC}$, suy ra góc $" + deg(Math.atan2(z, AC)) + "$.",
        "$SB=\\sqrt{SA^2+AB^2}=" + tex(Math.hypot(z, x), u, 1) + "$, góc giữa $SB$ và đáy $" + deg(Math.atan2(z, x)) + "$.",
        "$BC\\perp(SAB)$ nên $d\\left(A,(SBC)\\right)=\\dfrac{SA\\cdot AB}{SB}=" + tex(z * x / Math.hypot(z, x), u, 1) + "$.",
        ...mid.steps
      ],
      answer: "$V=" + tex(V, u, 3) + "$",
      fig: figure("Hình chóp S.ABCD, SA ⊥ (ABCD)", P,
        { solid: E("BC CD SB SC SD"), hidden: E("AB AD SA"), right: [["A", "S", "B"], ["A", "B", "D"]], mark: mid.marks.length ? mid.marks : [["S", "C"], ["A", "C", 1]] })
    };
  }

  function regularTetrahedron(s) {
    if (!/tứ diện đều/.test(s)) return null;
    const e = find(s, ["cạnh", "\\bab"]) || (/cạnh/.test(s) ? null : { v: 1, a: true });
    if (!e) return null;
    const x = e.v, u = e.a, h = x * Math.sqrt(2 / 3), V = x ** 3 * Math.sqrt(2) / 12;
    const P = { A: [0, x * .25, 0], B: [x * .62, -x * .45, 0], C: [x * 1.15, x * .35, 0] };
    P.G = [(P.A[0] + P.B[0] + P.C[0]) / 3, (P.A[1] + P.B[1] + P.C[1]) / 3, 0]; P.S = [P.G[0], P.G[1], h];
    return {
      type: "Tứ diện đều",
      steps: [
        "Mỗi mặt là tam giác đều: $S_{mặt}=\\dfrac{\\sqrt3}{4}\\cdot AB^2=" + tex(x * x * Math.sqrt(3) / 4, u, 2) + "$.",
        "Gọi $G$ là trọng tâm đáy $ABC$: $AG=\\dfrac{AB\\sqrt3}{3}=" + tex(x / Math.sqrt(3), u, 1) + "$.",
        "Đường cao $SG=\\sqrt{SA^2-AG^2}=" + tex(h, u, 1) + "$.",
        "Thể tích $V=\\dfrac13 S_{ABC}\\cdot SG=" + tex(V, u, 3) + "$.",
        "Diện tích toàn phần $S_{tp}=4S_{mặt}=" + tex(x * x * Math.sqrt(3), u, 2) + "$.",
        "Góc giữa cạnh bên và đáy $=\\widehat{SAG}" + deg(Math.atan2(h, x / Math.sqrt(3))) + "$."
      ],
      answer: "$V=" + tex(V, u, 3) + "$",
      fig: figure("Tứ diện đều S.ABC", P, { solid: E("AB BC SA SB SC"), hidden: E("AC"), right: [["G", "S", "A"]], mark: [["S", "G", 1], ["A", "G", 1]] })
    };
  }

  function regularPyramid(s) {
    if (!/chóp/.test(s) || !/(tứ giác đều|s\.\s*abcd đều)/.test(s)) return null;
    const a = find(s, ["cạnh đáy", "\\bab"]); if (!a) return null;
    let h = find(s, ["chiều cao", "đường cao", "\\bso"]);
    const lat = find(s, ["cạnh bên", "\\bsa"]);
    if (!h && lat && lat.v > a.v / Math.SQRT2) h = { v: Math.sqrt(lat.v ** 2 - a.v ** 2 / 2), a: lat.a };
    if (!h) return null;
    const x = a.v, z = h.v, u = a.a || h.a, l = Math.hypot(z, x / 2), b = Math.sqrt(z * z + x * x / 2), V = x * x * z / 3;
    return {
      type: "Hình chóp tứ giác đều S.ABCD",
      steps: [
        "Gọi $O$ là tâm đáy thì $SO\\perp(ABCD)$, $SO=" + tex(z, u, 1) + "$.",
        "Thể tích $V=\\dfrac13 AB^2\\cdot SO=" + tex(V, u, 3) + "$.",
        "Cạnh bên $SA=\\sqrt{SO^2+OA^2}=" + tex(b, u, 1) + "$.",
        "$M$ là trung điểm $CD$: trung đoạn $SM=\\sqrt{SO^2+OM^2}=" + tex(l, u, 1) + "$, $S_{xq}=2AB\\cdot SM=" + tex(2 * x * l, u, 2) + "$.",
        "Góc giữa mặt bên và đáy $=\\widehat{SMO}" + deg(Math.atan2(z, x / 2)) + "$, góc giữa cạnh bên và đáy $" + deg(Math.atan2(z, x / Math.SQRT2)) + "$."
      ],
      answer: "$V=" + tex(V, u, 3) + "$",
      fig: figure("Hình chóp tứ giác đều S.ABCD", { A: [0, x, 0], B: [0, 0, 0], C: [x, 0, 0], D: [x, x, 0], O: [x / 2, x / 2, 0], M: [x, x / 2, 0], S: [x / 2, x / 2, tall(z, x)] },
        { solid: E("BC CD SB SC SD"), hidden: E("AB AD SA AC BD"), right: [["O", "S", "M"]], mark: [["S", "O", 1], ["S", "M"], ["O", "M", 1]] })
    };
  }

  function boxSolid(s) {
    const cube = /lập phương/.test(s);
    if (!cube && !/hộp chữ nhật/.test(s)) return null;
    let a, b, c;
    if (cube) { a = b = c = find(s, ["cạnh", "\\bab"]) || (/cạnh/.test(s) ? null : { v: 1, a: true }); }
    else {
      a = find(s, ["\\bab", "chiều dài"]); b = find(s, ["\\bad", "\\bbc", "chiều rộng"]); c = find(s, ["\\baa'", "chiều cao", "\\bcao"]);
      const three = s.match(new RegExp("kích thước\\s*(?:là|:)?\\s*" + VAL + "\\s*[,;x×]\\s*" + VAL + "\\s*(?:[,;x×]|và)\\s*" + VAL));
      if (three) [a, b, c] = [value(three[1]), value(three[2]), value(three[3])];
    }
    if (!a || !b || !c) return null;
    const x = a.v, y = b.v, z = c.v, u = a.a || b.a || c.a, AC = Math.hypot(x, y), d = Math.hypot(AC, z), V = x * y * z;
    return {
      type: cube ? "Hình lập phương ABCD.A'B'C'D'" : "Hình hộp chữ nhật ABCD.A'B'C'D'",
      steps: [
        "Thể tích $V=AB\\cdot AD\\cdot AA'=" + tex(V, u, 3) + "$.",
        "Đường chéo đáy $AC=\\sqrt{AB^2+AD^2}=" + tex(AC, u, 1) + "$.",
        "Đường chéo khối $AC'=\\sqrt{AC^2+AA'^2}=" + tex(d, u, 1) + "$.",
        "Diện tích toàn phần $S_{tp}=2(AB\\cdot AD+AB\\cdot AA'+AD\\cdot AA')=" + tex(2 * (x * y + x * z + y * z), u, 2) + "$.",
        "Góc giữa $AC'$ và đáy $=\\widehat{C'AC}" + deg(Math.atan2(z, AC)) + "$."
      ],
      answer: "$V=" + tex(V, u, 3) + ",\\ AC'=" + tex(d, u, 1) + "$",
      fig: figure(cube ? "Hình lập phương" : "Hình hộp chữ nhật", { A: [0, y, 0], B: [0, 0, 0], C: [x, 0, 0], D: [x, y, 0], "A'": [0, y, tall(z, x)], "B'": [0, 0, tall(z, x)], "C'": [x, 0, tall(z, x)], "D'": [x, y, tall(z, x)] },
        { solid: [["B", "C"], ["C", "D"], ["B", "B'"], ["C", "C'"], ["D", "D'"], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"]], hidden: [["A", "B"], ["A", "D"], ["A", "A'"]], mark: [["A", "C'", 1], ["A", "C", 1]] })
    };
  }

  function triangularPrism(s) {
    if (!/lăng trụ/.test(s) || !/tam giác đều/.test(s)) return null;
    const a = find(s, ["cạnh đáy", "tam giác đều(?: abc)? cạnh", "\\bab"]), h = find(s, ["chiều cao", "đường cao", "cạnh bên", "\\baa'"]);
    if (!a || !h) return null;
    const x = a.v, z = h.v, u = a.a || h.a, S = x * x * Math.sqrt(3) / 4, V = S * z;
    return {
      type: "Lăng trụ tam giác đều ABC.A'B'C'",
      steps: [
        "Diện tích đáy $S=\\dfrac{\\sqrt3}{4}AB^2=" + tex(S, u, 2) + "$.",
        "Thể tích $V=S\\cdot AA'=" + tex(V, u, 3) + "$.",
        "Diện tích xung quanh $S_{xq}=3AB\\cdot AA'=" + tex(3 * x * z, u, 2) + "$.",
        "$A'C=\\sqrt{AC^2+AA'^2}=" + tex(Math.hypot(x, z), u, 1) + "$, góc giữa $A'C$ và đáy $" + deg(Math.atan2(z, x)) + "$."
      ],
      answer: "$V=" + tex(V, u, 3) + "$",
      fig: figure("Lăng trụ tam giác đều ABC.A'B'C'", { A: [0, x * .3, 0], B: [x * .8, -x * .55, 0], C: [x * 1.2, x * .3, 0], "A'": [0, x * .3, tall(z, x)], "B'": [x * .8, -x * .55, tall(z, x)], "C'": [x * 1.2, x * .3, tall(z, x)] },
        { solid: [["A", "B"], ["B", "C"], ["A", "A'"], ["B", "B'"], ["C", "C'"], ["A'", "B'"], ["B'", "C'"], ["C'", "A'"]], hidden: [["A", "C"]], mark: [["A'", "C", 1]] })
    };
  }

  const KINDS = [trapezoidPyramid, perpendicularPyramid, regularTetrahedron, regularPyramid, boxSolid, triangularPrism];
  window.MQSolve = function (input) {
    const text = plain(input), s = text.toLowerCase().replace(/[’′]/g, "'").replace(/\s+/g, " ");
    extra = parsePoints(s);
    for (const kind of KINDS) {
      const out = kind(s);
      if (out) return out;
    }
return construction(s) || base(text);
  };
})();
