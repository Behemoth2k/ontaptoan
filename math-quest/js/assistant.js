/* Mở rộng cho trang AI: thêm dạng tính và trả lời câu hỏi lý thuyết từ bài học trong app.
   Chạy hoàn toàn trên trình duyệt. Bọc lại window.MQSolve của js/solver.js. */
(function () {
  "use strict";
  const base = window.MQSolve;
  const num = x => Number.isInteger(x) ? String(x) : String(+x.toFixed(4)).replace(".", "{,}");
  const calc = (type, steps, answer) => ({ type, steps, answer });
  const say = (type, lines, extra) => Object.assign({ type, steps: lines, plain: true }, extra);
  const nums = s => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const factor = n => { const out = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; } if (n > 1) out.push(n); return out; };
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const powers = list => { const m = {}; list.forEach(p => m[p] = (m[p] || 0) + 1); return Object.entries(m).map(([p, k]) => k > 1 ? p + "^{" + k + "}" : p).join("\\cdot "); };

  const table = n => Array.from({ length: 10 }, (_, i) => "$" + n + "\\times " + (i + 1) + "=" + n * (i + 1) + "$");

  function extras(s) {
    let m;
    if (/^(xin chào|chào|hello|hi|alo)\b/.test(s)) return say("Xin chào", ["Mình giúp được: giải phương trình, đạo hàm, tích phân, bảng cửu chương, hình học cơ bản và giải thích lý thuyết Toán 11. Bạn hỏi đi!"]);
    if (/cửu chương/.test(s)) {
      const n = nums(s)[0];
      if (n !== undefined && Number.isInteger(n) && n >= 1 && n <= 100) return say("Bảng cửu chương " + n, table(n));
      return say("Bảng cửu chương 2 đến 9", [2, 3, 4, 5, 6, 7, 8, 9].map(k => "**Bảng " + k + ":** " + table(k).join(" · ")));
    }
    /* phép tính nói bằng lời: "7 nhân 8 bằng mấy", "7 x 8" */
    const words = s.replace(/bằng (mấy|bao nhiêu)|là bao nhiêu|=\s*$/g, "").trim();
    if ((m = words.match(/^(?:tính\s+)?(-?\d+(?:\.\d+)?)\s*(x|×|nhân|cộng|trừ|chia)\s*(-?\d+(?:\.\d+)?)$/))) {
      const a = +m[1], b = +m[3], op = { "x": "\\times", "×": "\\times", "nhân": "\\times", "cộng": "+", "trừ": "-", "chia": ":" }[m[2]];
      if (op === ":" && b === 0) return say("Phép chia", ["Không thể chia cho $0$."]);
      const v = op === "+" ? a + b : op === "-" ? a - b : op === ":" ? a / b : a * b;
      return calc("Phép tính", [], "$" + num(a) + op + " " + (b < 0 ? "(" + num(b) + ")" : num(b)) + "=" + num(v) + "$");
    }
    if ((m = s.match(/(\d+(?:\.\d+)?)\s*%\s*(?:của)\s*(\d+(?:\.\d+)?)/))) return calc("Phần trăm", ["Lấy số đó nhân với phần trăm rồi chia $100$."], "$" + num(+m[2]) + "\\times\\dfrac{" + num(+m[1]) + "}{100}=" + num(+m[2] * +m[1] / 100) + "$");

    const n = nums(s), ints = n.length && n.every(v => Number.isInteger(v) && v > 0 && v <= 1e12);
    if (/ước chung lớn nhất|ưcln|ucln|bội chung nhỏ nhất|bcnn/.test(s) && ints && n.length >= 2) {
      const lcm = /bội chung|bcnn/.test(s), v = n.reduce((a, b) => lcm ? a / gcd(a, b) * b : gcd(a, b));
      return calc(lcm ? "Bội chung nhỏ nhất" : "Ước chung lớn nhất", n.map(k => "Phân tích: $" + k + "=" + (k > 1 ? powers(factor(k)) : "1") + "$"), "$" + (lcm ? "BCNN" : "ƯCLN") + "(" + n.join(",") + ")=" + v + "$");
    }
    if (/nguyên tố|thừa số/.test(s) && ints && n.length === 1 && n[0] > 1) {
      const f = factor(n[0]);
      return calc(/thừa số/.test(s) ? "Phân tích thừa số" : "Số nguyên tố", ["Thử chia lần lượt cho các số nguyên tố $2,3,5,7,\\dots$"], f.length === 1 ? "$" + n[0] + "$ là số nguyên tố." : "$" + n[0] + "=" + powers(f) + "$, không phải số nguyên tố.");
    }
    /* giai thừa, tổ hợp, chỉnh hợp */
    if ((m = s.match(/^(?:tính\s+)?(\d+)\s*!$/)) && +m[1] <= 170) return calc("Giai thừa", ["$n!=1\\cdot2\\cdot3\\cdots n$"], "$" + m[1] + "!=" + fact(+m[1]) + "$");
    let c = null;
    if ((m = s.match(/(?:^|\s)([ca])\s*\(\s*(\d+)\s*[,;]\s*(\d+)\s*\)/))) c = { kind: m[1], n: +m[2], k: +m[3] };
    else if ((m = s.match(/(tổ hợp|chỉnh hợp)\s+chập\s+(\d+)\s+của\s+(\d+)/))) c = { kind: m[1] === "tổ hợp" ? "c" : "a", n: +m[3], k: +m[2] };
    if (c && c.k <= c.n && c.n <= 100) {
      let v = 1; for (let i = 0; i < c.k; i++) v = c.kind === "c" ? v * (c.n - i) / (i + 1) : v * (c.n - i);
      return calc(c.kind === "c" ? "Tổ hợp" : "Chỉnh hợp", [c.kind === "c" ? "$C_n^k=\\dfrac{n!}{k!(n-k)!}$" : "$A_n^k=\\dfrac{n!}{(n-k)!}$"], "$" + c.kind.toUpperCase() + "_{" + c.n + "}^{" + c.k + "}=" + Math.round(v) + "$");
    }
    /* thống kê */
    if (/^(tính\s+)?(số\s+)?(trung bình( cộng)?|trung vị)/.test(s)) {
      const list = (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      if (list.length >= 2) {
        if (/trung vị/.test(s)) { const a = [...list].sort((x, y) => x - y), h = a.length >> 1; return calc("Trung vị", ["Sắp xếp: $" + a.map(num).join(";\\ ") + "$."], "$M_e=" + num(a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2) + "$"); }
        const sum = list.reduce((a, b) => a + b, 0);
        return calc("Số trung bình", ["Tổng $=" + num(sum) + "$, có $" + list.length + "$ số."], "$\\bar x=" + num(sum / list.length) + "$");
      }
    }
    const geo = geometry(s, n) || geoFormula(s); if (geo) return geo;
    /* mũ, lôgarit, lượng giác cơ bản */
    if ((m = s.match(/^(?:giải\s+)?(?:phương trình\s+)?(\d+(?:\.\d+)?)\s*\^\s*x\s*=\s*(\d+(?:\.\d+)?)$/))) {
      const a = +m[1], b = +m[2];
      if (a > 0 && a !== 1 && b > 0) { const v = Math.log(b) / Math.log(a), r = Math.abs(v - Math.round(v)) < 1e-9; return calc("Phương trình mũ", ["$a^x=b \\Leftrightarrow x=\\log_a b$ (với $b>0$)."], "$x=\\log_{" + num(a) + "}" + num(b) + (r ? "=" + Math.round(v) : "\\approx " + num(v)) + "$"); }
    }
    if ((m = s.match(/^(?:giải\s+)?(?:phương trình\s+)?log_?\s*(\d*)\s*\(\s*x\s*\)\s*=\s*(-?\d+(?:\.\d+)?)$/))) {
      const a = +(m[1] || 10), b = +m[2];
      if (a > 1) return calc("Phương trình lôgarit", ["Điều kiện $x>0$. $\\log_a x=b \\Leftrightarrow x=a^b$."], "$x=" + a + "^{" + num(b) + "}=" + num(Math.pow(a, b)) + "$");
    }
    if ((m = s.match(/^(?:giải\s+)?(?:phương trình\s+)?(sin|cos|tan)\s*\(?\s*x\s*\)?\s*=\s*(.+)$/))) return trig(m[1], m[2]);
    return null;
  }

  function geometry(s, n) {
    if (!/diện tích|chu vi|thể tích/.test(s) || !n.length || n.some(v => v <= 0)) return null;
    const [a, b, c] = n, P = "\\pi", area = /diện tích/.test(s), vol = /thể tích/.test(s);
    const one = (type, formula, value) => calc(type, ["Công thức: $" + formula + "$."], "$" + value + "$");
    if (/hình tròn|đường tròn/.test(s) && !vol) return area ? one("Diện tích hình tròn", "S=\\pi r^2", "S=" + num(a * a) + P + "\\approx " + num(Math.PI * a * a)) : one("Chu vi hình tròn", "C=2\\pi r", "C=" + num(2 * a) + P + "\\approx " + num(2 * Math.PI * a));
    if (/cầu/.test(s)) return vol ? one("Thể tích khối cầu", "V=\\dfrac{4}{3}\\pi r^3", "V\\approx " + num(4 / 3 * Math.PI * a ** 3)) : one("Diện tích mặt cầu", "S=4\\pi r^2", "S=" + num(4 * a * a) + P + "\\approx " + num(4 * Math.PI * a * a));
    if (/lập phương/.test(s) && vol) return one("Thể tích hình lập phương", "V=a^3", "V=" + num(a ** 3));
    if (/hộp chữ nhật/.test(s) && vol && c) return one("Thể tích hình hộp chữ nhật", "V=abc", "V=" + num(a * b * c));
    if (/hình vuông/.test(s) && !vol) return area ? one("Diện tích hình vuông", "S=a^2", "S=" + num(a * a)) : one("Chu vi hình vuông", "C=4a", "C=" + num(4 * a));
    if (/chữ nhật/.test(s) && !vol && b) return area ? one("Diện tích hình chữ nhật", "S=ab", "S=" + num(a * b)) : one("Chu vi hình chữ nhật", "C=2(a+b)", "C=" + num(2 * (a + b)));
    if (/tam giác/.test(s) && area) {
      if (c) { if (a + b <= c || a + c <= b || b + c <= a) return say("Tam giác", ["Ba độ dài này không tạo thành tam giác."]); const p = (a + b + c) / 2; return one("Diện tích tam giác (Heron)", "S=\\sqrt{p(p-a)(p-b)(p-c)}", "p=" + num(p) + ",\\ S=" + num(Math.sqrt(p * (p - a) * (p - b) * (p - c)))); }
      if (b) return one("Diện tích tam giác", "S=\\dfrac12 ah", "S=" + num(a * b / 2));
    }
    return null;
  }

  /* Hỏi công thức mà không cho số: [mẫu nhận hình, tên, {đại lượng: công thức}, chú thích, ví dụ]. Hình cụ thể đứng trước. */
  const SHAPES = [
    [/hình tròn|đường tròn/, "hình tròn", { "diện tích": "S=\\pi r^2", "chu vi": "C=2\\pi r" }, "$r$ là bán kính.", "diện tích hình tròn bán kính 5"],
    [/(hình|khối|mặt) cầu/, "hình cầu", { "diện tích": "S=4\\pi r^2", "thể tích": "V=\\dfrac{4}{3}\\pi r^3" }, "$r$ là bán kính.", "thể tích khối cầu bán kính 3"],
    [/lăng trụ/, "lăng trụ", { "thể tích": "V=B\\cdot h" }, "$B$ là diện tích đáy, $h$ là chiều cao."],
    [/(hình|khối) trụ/, "hình trụ", { "diện tích": "S_{xq}=2\\pi rh,\\quad S_{tp}=2\\pi r(r+h)", "thể tích": "V=\\pi r^2h" }, "$r$ là bán kính đáy, $h$ là chiều cao."],
    [/(hình|khối) nón/, "hình nón", { "diện tích": "S_{xq}=\\pi rl,\\quad S_{tp}=\\pi r(r+l)", "thể tích": "V=\\dfrac13\\pi r^2h" }, "$r$ là bán kính đáy, $h$ là chiều cao, $l$ là đường sinh."],
    [/chóp cụt/, "chóp cụt", { "thể tích": "V=\\dfrac{h}{3}\\left(S+\\sqrt{SS'}+S'\\right)" }, "$S, S'$ là diện tích hai đáy, $h$ là chiều cao."],
    [/chóp/, "hình chóp", { "thể tích": "V=\\dfrac13 B\\cdot h" }, "$B$ là diện tích đáy, $h$ là chiều cao."],
    [/lập phương/, "hình lập phương", { "diện tích": "S_{tp}=6a^2", "thể tích": "V=a^3" }, "$a$ là cạnh.", "thể tích hình lập phương cạnh 4"],
    [/hộp chữ nhật/, "hình hộp chữ nhật", { "diện tích": "S_{tp}=2(ab+bc+ca)", "thể tích": "V=abc" }, "$a, b, c$ là ba kích thước.", "thể tích hình hộp chữ nhật 2 3 4"],
    [/hình vuông/, "hình vuông", { "diện tích": "S=a^2", "chu vi": "C=4a" }, "$a$ là cạnh.", "diện tích hình vuông cạnh 6"],
    [/chữ nhật/, "hình chữ nhật", { "diện tích": "S=ab", "chu vi": "C=2(a+b)" }, "$a, b$ là chiều dài và chiều rộng.", "chu vi hình chữ nhật 3 5"],
    [/tam giác đều/, "tam giác đều", { "diện tích": "S=\\dfrac{a^2\\sqrt3}{4}", "chu vi": "C=3a" }, "$a$ là cạnh."],
    [/tam giác/, "tam giác", { "diện tích": "S=\\dfrac12 ah=\\dfrac12 ab\\sin C=\\sqrt{p(p-a)(p-b)(p-c)}", "chu vi": "C=a+b+c" }, "$h$ là chiều cao ứng với cạnh $a$, $p$ là nửa chu vi.", "diện tích tam giác 3 4 5"],
    [/hình thang/, "hình thang", { "diện tích": "S=\\dfrac{(a+b)h}{2}" }, "$a, b$ là hai đáy, $h$ là chiều cao."],
    [/hình thoi/, "hình thoi", { "diện tích": "S=\\dfrac12 d_1d_2", "chu vi": "C=4a" }, "$d_1, d_2$ là hai đường chéo, $a$ là cạnh."],
    [/bình hành/, "hình bình hành", { "diện tích": "S=ah", "chu vi": "C=2(a+b)" }, "$h$ là chiều cao ứng với cạnh $a$."]
  ];
  function geoFormula(s, any) {
    const wanted = ["diện tích", "chu vi", "thể tích"].filter(k => s.includes(k));
    if (!wanted.length && !any) return null;
    const shape = SHAPES.find(x => x[0].test(s)); if (!shape) return null;
    const [, name, all, note, example] = shape;
    const keys = wanted.filter(k => all[k]).length ? wanted.filter(k => all[k]) : Object.keys(all);
    const lines = keys.map(k => "**" + k[0].toUpperCase() + k.slice(1) + ":** $" + all[k] + "$");
    lines.push(note);
    if (example) lines.push("Muốn tính ra số, hãy hỏi kèm số đo, ví dụ: " + example + ".");
    return say("Công thức " + name, lines);
  }

  const ANGLES =["0", "\\dfrac{\\pi}{6}", "\\dfrac{\\pi}{4}", "\\dfrac{\\pi}{3}", "\\dfrac{\\pi}{2}", "\\dfrac{2\\pi}{3}", "\\dfrac{3\\pi}{4}", "\\dfrac{5\\pi}{6}", "\\pi"];
  const RAD = [0, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 5 / 6, 1].map(k => k * Math.PI);
  function trig(f, rhs) {
    const txt = rhs.replace(/√/g, "sqrt").replace(/\s+/g, "").replace(/sqrt(\d+)/g, "sqrt($1)");
    if (!/^-?(\d+(\.\d+)?|sqrt\(\d+\))(\/(\d+|sqrt\(\d+\)))?$/.test(txt)) return null;
    const val = t => t.startsWith("-") ? -val(t.slice(1)) : t.startsWith("sqrt") ? Math.sqrt(+t.slice(5, -1)) : +t;
    const [p, q] = txt.split("/"), m = val(p) / (q ? val(q) : 1);
    const show = txt.replace(/sqrt\((\d+)\)/g, "\\sqrt{$1}");
    if (f !== "tan" && Math.abs(m) > 1) return calc("Phương trình lượng giác", ["Vì $-1\\le\\" + f + " x\\le 1$."], "Phương trình vô nghiệm.");
    let i = RAD.findIndex((r, k) => Math.abs(Math[f](r) - m) < 1e-9 && !(f === "tan" && k === 4));
    let angle = i >= 0 ? ANGLES[i] : null;
    if (f !== "cos" && m < 0) { const j = RAD.findIndex((r, k) => k < 4 && Math.abs(Math[f](r) + m) < 1e-9); if (j >= 0) angle = "-" + ANGLES[j]; }
    const al = angle || "\\arc" + f + "\\left(" + show + "\\right)";
    const sol = f === "sin" ? "x=" + al + "+k2\\pi\\ \\text{hoặc}\\ x=\\pi-\\left(" + al + "\\right)+k2\\pi" : f === "cos" ? "x=\\pm " + al + "+k2\\pi" : "x=" + al + "+k\\pi";
    return calc("Phương trình lượng giác", [angle ? "Vì $\\" + f + "\\left(" + angle + "\\right)=" + show + "$." : "Giá trị này không thuộc góc đặc biệt nên dùng hàm ngược."], "$" + sol + "\\ (k\\in\\mathbb{Z})$");
  }

  /* ---------- câu hỏi lý thuyết: tìm bài học khớp nhất ---------- */
  const norm = s => String(s).toLowerCase().replace(/lôgarit/g, "logarit").replace(/véc[ -]?tơ|vecto|vector/g, "vectơ").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  function lookup(q) {
    const text = " " + norm(q) + " ";
    let best = null, top = 0;
    for (const l of (window.MQ_DATA || { LESSONS: [] }).LESSONS) {
      const title = norm(l.title).split(" ");
      const pairs = title.length > 1 ? title.slice(1).map((w, i) => title[i] + " " + w) : title;
      const hit = pairs.filter(p => text.includes(" " + p + " ")).length;
      if (!hit) continue;
      const score = hit * 10 + hit / pairs.length * 9 + (text.includes(" " + title.join(" ") + " ") ? 30 : 0);
      if (score > top) { top = score; best = l; }
    }
    if (best) return best;
    /* "vectơ là gì": không trùng tên bài thì tìm khái niệm trong tên bài rồi trong lý thuyết */
    const asked = norm(q).match(/^(?:định nghĩa |khái niệm |công thức (?:tính )?)?(.+?)(?: là gì| là sao| thế nào)?$/);
    if (!asked || !/là gì|định nghĩa|khái niệm|công thức/.test(norm(q)) || asked[1].length < 3) return null;
    const key = " " + asked[1] + " ", all = (window.MQ_DATA || { LESSONS: [] }).LESSONS;
    return all.find(l => (" " + norm(l.title) + " ").includes(key)) || all.find(l => (" " + norm(l.intro + " " + l.theory.join(" ")) + " ").includes(key)) || null;
  }

  window.MQSolve = function (input) {
    const raw = String(input).trim();
    if (!raw) return { error: "Hãy nhập câu hỏi hoặc đề bài." };
    if (raw.length <= 300) {
      const s = raw.toLowerCase().replace(/(\d),(\d)(?![\d,])/g, (m, a, b) => /trung|chung|bcnn|ucln|ưcln|\b[ca]\s*\(/i.test(raw) ? m : a + "." + b).replace(/[.?]+$/, "").trim();
      const x = extras(s); if (x) return x;
      const r = base(raw); if (!r.error) return r;
      const l = lookup(raw);
      if (l) {
        const formulas = l.formulas.map(f => "$" + f + "$");
        return say(l.title + " (lớp " + l.grade + ")", [l.intro, ...l.theory, ...formulas, "**Ghi nhớ:** " + l.note], { lesson: l.id });
      }
      const g = geoFormula(s, true); if (g) return g;
      if (/không xác định/.test(r.error)) return r;
    }
    return { error: "Mình chưa trả lời được câu này. Mình chỉ biết Toán trong phạm vi bài học và các dạng ở bên dưới." };
  };
})();
