/* Hình minh họa cho câu hỏi hình học ở trang AI. Bọc lại window.MQSolve (sau js/assistant.js),
   thêm result.fig = SVG. Màu nằm trong css/style.css (.fig). */
(function () {
  "use strict";
  const base = window.MQSolve;

  const line = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c || "e"}"/>`;
  const dash = (x1, y1, x2, y2) => line(x1, y1, x2, y2, "h");
  const poly = (pts, c) => `<polygon points="${pts}" class="${c || "f"}"/>`;
  const text = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.5" class="d"/>`;
  /* nửa elip: trên (hidden = nét đứt) hoặc dưới */
  const arc = (cx, cy, rx, ry, top, c) => `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 ${top ? 1 : 0} ${cx + rx} ${cy}" class="${c || (top ? "h" : "a")}"/>`;
  const right = (x, y, dx, dy) => `<path d="M${x + dx} ${y}V${y + dy}H${x}" class="a"/>`; // dấu góc vuông

  /* v: nhãn số đo (nếu người hỏi cho số), d: chữ mặc định */
  const DRAW = {
    circle: v => `<circle cx="120" cy="90" r="68" class="s"/>` + line(120, 90, 188, 90, "m") + dot(120, 90) + text(154, 82, v.r || "r") + text(110, 106, "O"),
    sphere: v => `<circle cx="120" cy="90" r="68" class="s"/>` + arc(120, 90, 68, 20, true) + arc(120, 90, 68, 20, false) + line(120, 90, 188, 90, "m") + dot(120, 90) + text(154, 82, v.r || "r") + text(110, 86, "O"),
    cylinder: v => `<path d="M60 40V140A60 18 0 0 0 180 140V40Z" class="f"/><ellipse cx="120" cy="40" rx="60" ry="18" class="s"/>` + arc(120, 140, 60, 18, true) + arc(120, 140, 60, 18, false) + line(60, 40, 60, 140) + line(180, 40, 180, 140) + dash(120, 40, 120, 140) + line(120, 40, 180, 40, "m") + dot(120, 40) + dot(120, 140) + text(148, 35, v.r || "r") + text(127, 95, v.h || "h"),
    cone: v => `<path d="M120 20L60 140A60 18 0 0 0 180 140Z" class="f"/>` + arc(120, 140, 60, 18, true) + arc(120, 140, 60, 18, false) + line(120, 20, 60, 140) + line(120, 20, 180, 140) + dash(120, 20, 120, 140) + dash(120, 140, 180, 140) + right(120, 140, 9, -9) + dot(120, 140) + text(147, 136, v.r || "r") + text(126, 92, v.h || "h") + text(160, 78, "l"),
    pyramid4: v => poly("40,142 150,142 200,108 116,20") + dash(40, 142, 90, 108) + dash(90, 108, 200, 108) + dash(116, 20, 90, 108) + line(40, 142, 150, 142) + line(150, 142, 200, 108) + line(116, 20, 40, 142) + line(116, 20, 150, 142) + line(116, 20, 200, 108) + dash(116, 20, 120, 125) + dot(120, 125) + text(116, 14, "S") + text(28, 150, "A") + text(150, 157, "B") + text(204, 108, "C") + text(76, 106, "D") + text(108, 84, "h"),
    pyramid3: () => poly("40,130 130,160 200,115 115,20") + line(40, 130, 130, 160) + line(130, 160, 200, 115) + dash(40, 130, 200, 115) + line(115, 20, 40, 130) + line(115, 20, 130, 160) + line(115, 20, 200, 115) + dash(115, 20, 120, 132) + dot(120, 132) + text(111, 14, "S") + text(27, 134, "A") + text(127, 175, "B") + text(204, 118, "C") + text(105, 88, "h"),
    frustum: () => poly("40,145 150,145 200,115 160,45 100,45 80,62") + dash(40, 145, 90, 115) + dash(90, 115, 200, 115) + dash(90, 115, 100, 45) + line(40, 145, 150, 145) + line(150, 145, 200, 115) + poly("80,62 135,62 160,45 100,45", "s") + line(40, 145, 80, 62) + line(150, 145, 135, 62) + line(200, 115, 160, 45) + dash(120, 54, 120, 130) + dot(120, 54) + dot(120, 130) + text(126, 98, "h") + text(108, 42, "S'") + text(128, 140, "S"),
    prism: () => poly("50,145 130,165 190,125 190,45 110,25 50,65") + poly("50,65 130,85 190,45 110,25", "s") + line(50, 65, 50, 145) + line(130, 85, 130, 165) + line(190, 45, 190, 125) + line(50, 145, 130, 165) + line(130, 165, 190, 125) + dash(50, 145, 110, 105) + dash(110, 105, 190, 125) + dash(110, 25, 110, 105) + text(198, 90, "h") + text(112, 142, "B"),
    box: (v, cube) => {
      const w = cube ? 90 : 130, x = cube ? 55 : 35, y = 60, t = 90, k = 45, q = 35;
      return poly(`${x},${y} ${x + k},${y - q} ${x + w + k},${y - q} ${x + w + k},${y - q + t} ${x + w},${y + t} ${x},${y + t}`) +
        dash(x, y + t, x + k, y + t - q) + dash(x + k, y + t - q, x + w + k, y + t - q) + dash(x + k, y - q, x + k, y + t - q) +
        `<rect x="${x}" y="${y}" width="${w}" height="${t}" class="o"/>` + line(x, y, x + k, y - q) + line(x + w, y, x + w + k, y - q) + line(x + k, y - q, x + w + k, y - q) + line(x + w + k, y - q, x + w + k, y - q + t) + line(x + w, y + t, x + w + k, y - q + t) +
        text(x + w / 2 - 4, y + t + 17, v.a || "a") + text(x + w + k / 2 + 6, y + t - q / 2 + 10, v.b || (cube ? v.a || "a" : "b")) + text(x + w + k + 6, y + 14, v.c || (cube ? v.a || "a" : "c"));
    },
    cube: v => DRAW.box(v, true),
    square: v => `<rect x="60" y="20" width="120" height="120" class="s"/>` + right(60, 140, 10, -10) + text(116, 158, v.a || "a") + text(187, 84, v.a || "a"),
    rect: v => `<rect x="35" y="40" width="170" height="95" class="s"/>` + right(35, 135, 10, -10) + text(116, 153, v.a || "a") + text(212, 91, v.b || "b"),
    equilateral: v => poly("50,150 190,150 120,29", "s") + text(116, 167, v.a || "a") + text(70, 88, v.a || "a") + text(162, 88, v.a || "a"),
    triangle: v => poly("35,145 205,145 95,30", "s") + (v.c ? text(116, 162, v.a) + text(160, 82, v.b) + text(40, 84, v.c) : dash(95, 30, 95, 145) + right(95, 145, 10, -10) + text(101, 95, v.h || "h") + text(130, 162, v.a || "a")) + text(91, 22, "A") + text(20, 152, "B") + text(209, 152, "C"),
    trapezoid: () => poly("30,140 210,140 165,45 75,45", "s") + dash(75, 45, 75, 140) + right(75, 140, 10, -10) + text(116, 38, "a") + text(116, 158, "b") + text(81, 96, "h"),
    rhombus: () => poly("30,90 120,30 210,90 120,150", "s") + dash(30, 90, 210, 90) + dash(120, 30, 120, 150) + right(120, 90, 10, -10) + text(150, 84, "d₁") + text(126, 122, "d₂") + text(60, 52, "a"),
    parallelogram: () => poly("30,140 165,140 210,45 75,45", "s") + dash(75, 45, 75, 140) + right(75, 140, 10, -10) + text(120, 158, "a") + text(194, 100, "b") + text(81, 96, "h")
  };

  /* hình cụ thể đứng trước hình chung */
  const SHAPES = [
    [/hình tròn|đường tròn/, "circle", "Hình tròn"],
    [/(hình|khối|mặt) cầu/, "sphere", "Hình cầu"],
    [/lăng trụ/, "prism", "Lăng trụ tam giác"],
    [/(hình|khối) trụ/, "cylinder", "Hình trụ"],
    [/(hình|khối) nón/, "cone", "Hình nón"],
    [/chóp cụt/, "frustum", "Chóp cụt"],
    [/tứ diện|chóp tam giác/, "pyramid3", "Hình chóp tam giác (tứ diện)"],
    [/chóp/, "pyramid4", "Hình chóp tứ giác S.ABCD"],
    [/lập phương/, "cube", "Hình lập phương"],
    [/hộp chữ nhật|hình hộp/, "box", "Hình hộp chữ nhật"],
    [/hình vuông/, "square", "Hình vuông"],
    [/chữ nhật/, "rect", "Hình chữ nhật"],
    [/tam giác đều/, "equilateral", "Tam giác đều"],
    [/tam giác/, "triangle", "Tam giác"],
    [/hình thang/, "trapezoid", "Hình thang"],
    [/hình thoi/, "rhombus", "Hình thoi"],
    [/bình hành/, "parallelogram", "Hình bình hành"]
  ];

  function labels(kind, s) {
    const n = (s.replace(/(\d),(\d)/g, "$1.$2").match(/\d+(?:\.\d+)?/g) || []).map(x => x.replace(".", ","));
    const [a, b, c] = n;
    if (!a) return {};
    if (kind === "circle" || kind === "sphere") return { r: "r = " + a };
    if (kind === "triangle") return c ? { a, b, c } : b ? { a, h: b } : {};
    if (kind === "cube" || kind === "square") return { a };
    return { a, b, c };
  }

  window.MQSolve = function (input) {
    const out = base(input);
    const s = String(input).toLowerCase();
    const shape = SHAPES.find(x => x[0].test(s));
    if (!shape || out.error) return out;
    const [, kind, name] = shape;
    const v = out.answer ? labels(kind, s) : {};
    out.fig = `<figure class="fig"><svg viewBox="0 0 240 180" role="img" aria-label="Hình minh họa: ${name}">${DRAW[kind](v)}</svg><figcaption>Hình minh họa: ${name}</figcaption></figure>`;
    return out;
  };
})();
