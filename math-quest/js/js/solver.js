/* Bộ giải bài tập chạy ngay trên trình duyệt: không API, không gửi dữ liệu đi đâu.
   MQSolve(đề) trả về { type, steps: [...], answer } (công thức LaTeX trong $...$) hoặc { error }. */
(function () {
  "use strict";
  const EPS = 1e-9;
  const FUNS = ["sqrt", "sin", "cos", "tan", "cot", "ln", "log", "abs", "exp"];

  /* ---------- chuẩn hóa & phân tích biểu thức ---------- */
  const SUP = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
  function clean(s) {
    return String(s).toLowerCase()
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(c => SUP[c]).join(""))
      .replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/([\d)x])\s*:(?=\s*[\d(x])/g, "$1/")
      .replace(/≤|=</g, "<=").replace(/≥|=>/g, ">=")
      .replace(/√/g, "sqrt").replace(/π/g, "pi").replace(/\btg\b/g, "tan").replace(/\bcotg\b/g, "cot")
      .replace(/(\d),(\d)/g, "$1.$2");
  }
  function parse(src) {
    const t = src.match(/\d+(?:\.\d+)?|sqrt|sin|cos|tan|cot|log|ln|abs|exp|pi|[a-z]|[-+*/^()°]|\S/g) || [];
    let i = 0;
    const fail = () => { throw new Error("syntax"); };
    const startsAtom = k => k !== undefined && (/^[\d(a-z]/.test(k));
    function expr() { let a = term(); while (t[i] === "+" || t[i] === "-") { const op = t[i++]; a = { op, a, b: term() }; } return a; }
    function term() {
      let a = unary();
      for (;;) {
        if (t[i] === "*" || t[i] === "/") { const op = t[i++]; a = { op, a, b: unary() }; }
        else if (startsAtom(t[i])) a = { op: "*", a, b: power() };
        else return a;
      }
    }
    function unary() { if (t[i] === "-") { i++; return { op: "neg", a: unary() }; } if (t[i] === "+") { i++; return unary(); } return power(); }
    function power() { let a = atom(); if (t[i] === "°") { i++; a = { op: "*", a, b: { n: Math.PI / 180, deg: a.n } }; } if (t[i] === "^") { i++; a = { op: "^", a, b: unary() }; } return a; }
    function atom() {
      const k = t[i++];
      if (k === undefined) fail();
      if (/^\d/.test(k)) return { n: +k };
      if (k === "(") { const a = expr(); if (t[i++] !== ")") fail(); return a; }
      if (FUNS.includes(k)) {
        let p = null; if (t[i] === "^") { i++; p = atom(); }
        const arg = t[i] === "(" ? atom() : power();
        const f = { op: "f", f: k, a: arg };
        return p ? { op: "^", a: f, b: p } : f;
      }
      if (k === "pi") return { n: Math.PI, c: "\\pi" };
      if (k === "e") return { n: Math.E, c: "e" };
      if (k === "x" || k === "y") return { v: k };
      return fail();
    }
    const out = expr(); if (i < t.length) fail(); return out;
  }
  function evaluate(n, env) {
    if (n.n !== undefined) return n.n;
    if (n.v) { if (!env || env[n.v] === undefined) throw new Error("var"); return env[n.v]; }
    if (n.op === "neg") return -evaluate(n.a, env);
    if (n.op === "f") { const x = evaluate(n.a, env); return { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: v => 1 / Math.tan(v), ln: Math.log, log: Math.log10, abs: Math.abs, exp: Math.exp }[n.f](x); }
    const a = evaluate(n.a, env), b = evaluate(n.b, env);
    return n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : n.op === "/" ? a / b : Math.pow(a, b);
  }

  /* ---------- đa thức theo x ---------- */
  const trim = p => { while (p.length > 1 && Math.abs(p[p.length - 1]) < EPS) p.pop(); return p; };
  const add = (a, b, s = 1) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + s * (b[i] || 0)));
  const mul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => r[i + j] += x * y)); return trim(r); };
  function poly(n) {
    if (n.n !== undefined) return [n.n];
    if (n.v) return n.v === "x" ? [0, 1] : null;
    if (n.op === "neg") { const a = poly(n.a); return a && a.map(v => -v); }
    if (n.op === "f") { try { return [evaluate(n)]; } catch (e) { return null; } }
    const a = poly(n.a), b = poly(n.b); if (!a || !b) return null;
    if (n.op === "+") return add(a, b);
    if (n.op === "-") return add(a, b, -1);
    if (n.op === "*") return mul(a, b);
    if (n.op === "/") return b.length === 1 && Math.abs(b[0]) > EPS ? a.map(v => v / b[0]) : null;
    if (b.length !== 1) return null;
    if (a.length === 1) return [Math.pow(a[0], b[0])];
    if (!Number.isInteger(b[0]) || b[0] < 0 || b[0] > 8) return null;
    let r = [1]; for (let i = 0; i < b[0]; i++) r = mul(r, a); return r;
  }

  /* ---------- hiển thị số & đa thức ---------- */
  function frac(x) {
    for (let d = 1; d <= 1000; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9 * Math.max(1, Math.abs(x * d))) return [n, d]; }
    return null;
  }
  function num(x) {
    if (!isFinite(x)) return "\\text{không xác định}";
    const f = frac(x);
    if (!f) return String(+x.toFixed(4)).replace(".", "{,}");
    if (f[1] === 1) return String(f[0] || 0);
    return (f[0] < 0 ? "-" : "") + "\\dfrac{" + Math.abs(f[0]) + "}{" + f[1] + "}";
  }
  const par = x => x < 0 ? "(" + num(x) + ")" : num(x);
  function show(p, v = "x") {
    let s = "";
    for (let i = p.length - 1; i >= 0; i--) {
      const c = p[i]; if (Math.abs(c) < EPS) continue;
      const m = Math.abs(c), body = i === 0 ? "" : i === 1 ? v : v + "^{" + i + "}";
      s += (c < 0 ? "-" : s ? "+" : "") + (Math.abs(m - 1) < EPS && body ? "" : num(m)) + body;
    }
    return s || "0";
  }
  const at = (p, x) => p.reduceRight((s, c) => s * x + c, 0);
  /* √n = k√m */
  function rootParts(n) { let k = 1; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; break; } return [k, n / (k * k)]; }

  /* ---------- nghiệm ---------- */
  function quadRoots(c, b, a) {
    const D = b * b - 4 * a * c;
    if (D < -EPS) return { D, roots: [] };
    if (Math.abs(D) < EPS) return { D: 0, roots: [{ x: -b / (2 * a), tex: num(-b / (2 * a)) }] };
    const s = Math.sqrt(D), vals = [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y);
    let roots = vals.map(x => ({ x, tex: num(x) }));
    if (!frac(s) && [a, b, D].every(v => Math.abs(v - Math.round(v)) < EPS)) {
      const [k, m] = rootParts(Math.round(D));
      let p = Math.round(-b), q = Math.round(2 * a), r = k;
      const g = (x, y) => y ? g(y, x % y) : Math.abs(x);
      const d = g(g(p, q), r) * Math.sign(q); p /= d; q /= d; r = Math.abs(r / d);
      const tx = sign => { const root = (r === 1 ? "" : r) + "\\sqrt{" + m + "}", top = (p ? p + sign : sign === "-" ? "-" : "") + root; return q === 1 ? top : "\\dfrac{" + top + "}{" + q + "}"; };
      roots = [{ x: vals[0], tex: tx("-") }, { x: vals[1], tex: tx("+") }];
    }
    return { D, roots };
  }
  function rationalRoot(p) {
    if (Math.abs(p[0]) < EPS) return 0;
    const lead = p[p.length - 1];
    for (let q = 1; q <= 12; q++) for (let n = 1; n <= 200; n++) for (const x of [n / q, -n / q])
      if (Math.abs(at(p, x)) < 1e-7 * Math.max(1, Math.abs(lead))) return x;
    return null;
  }
  const divide = (p, r) => { const q = new Array(p.length - 1); let c = 0; for (let i = p.length - 1; i > 0; i--) { c = p[i] + c * r; q[i - 1] = c; } return q; };

  function solvePoly(p, steps) {
    const roots = [];
    const push = r => { if (!roots.some(o => Math.abs(o.x - r.x) < 1e-7)) roots.push(r); };
    let q = p.slice();
    while (q.length > 3) {
      const r = rationalRoot(q); if (r === null) return null;
      q = trim(divide(q, r)); push({ x: r, tex: num(r) });
      steps.push("Nhẩm được nghiệm $x=" + num(r) + "$, chia đa thức được $(x-" + par(r) + ")(" + show(q) + ")=0$.");
    }
    if (q.length === 2) { const x = -q[0] / q[1]; push({ x, tex: num(x) }); }
    if (q.length === 3) {
      const { D, roots: rs } = quadRoots(q[0], q[1], q[2]);
      steps.push("Tam thức $" + show(q) + "$ có $a=" + num(q[2]) + ",\\ b=" + num(q[1]) + ",\\ c=" + num(q[0]) + "$.");
      steps.push("$\\Delta=b^2-4ac=" + par(q[1]) + "^2-4\\cdot" + par(q[2]) + "\\cdot" + par(q[0]) + "=" + num(D) + "$" + (D < 0 ? " $<0$ nên vô nghiệm." : D === 0 ? " nên có nghiệm kép." : " $>0$ nên có hai nghiệm phân biệt."));
      rs.forEach(push);
    }
    return roots.sort((a, b) => a.x - b.x);
  }
  const rootList = rs => rs.map((r, i) => "x" + (rs.length > 1 ? "_{" + (i + 1) + "}" : "") + "=" + r.tex).join(",\\ ");

  function equation(l, r) {
    const p = add(l, r, -1), steps = ["Chuyển về dạng $" + show(p) + "=0$."];
    if (p.length === 1) return { type: "Phương trình", steps, answer: Math.abs(p[0]) < EPS ? "Phương trình nghiệm đúng với mọi $x$." : "Phương trình vô nghiệm." };
    if (p.length === 2) {
      steps.push("Phương trình bậc nhất: $" + show([0, p[1]]) + "=" + num(-p[0]) + "$.");
      return { type: "Phương trình bậc nhất", steps, answer: "$x=" + num(-p[0] / p[1]) + "$" };
    }
    const rs = solvePoly(p, steps); if (!rs) return null;
    return { type: p.length === 3 ? "Phương trình bậc hai" : "Phương trình bậc " + (p.length - 1), steps, answer: rs.length ? "$" + rootList(rs) + "$" : "Phương trình vô nghiệm." };
  }

  function inequality(l, r, op) {
    const p = add(l, r, -1), tex = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" }[op];
    const ok = v => op === "<" ? v < -EPS : op === ">" ? v > EPS : op === "<=" ? v <= EPS : v >= -EPS;
    const eq = op.includes("="), steps = ["Chuyển về dạng $" + show(p) + tex + "0$."];
    if (p.length > 4) return null;
    let roots = [];
    if (p.length > 1) { roots = solvePoly(p, steps); if (!roots) return null; }
    if (roots.length) steps.push("Nghiệm của vế trái: $" + rootList(roots) + "$. Xét dấu trên từng khoảng.");
    else steps.push("Vế trái không đổi dấu, dấu của nó trùng dấu hệ số cao nhất.");
    const xs = roots.map(o => o.x), parts = [];
    /* đi lần lượt: khoảng, điểm, khoảng, ... rồi gộp các phần thỏa mãn liền nhau */
    for (let i = 0; i <= xs.length; i++) {
      const mid = !xs.length ? 0 : i === 0 ? xs[0] - 1 : i === xs.length ? xs[i - 1] + 1 : (xs[i - 1] + xs[i]) / 2;
      parts.push({ good: ok(at(p, mid)), from: i === 0 ? null : roots[i - 1], to: i === xs.length ? null : roots[i] });
      if (i < xs.length) parts.push({ good: eq, point: roots[i] });
    }
    const sets = [];
    for (let i = 0; i < parts.length; i++) {
      if (!parts[i].good) continue;
      let j = i; while (j + 1 < parts.length && parts[j + 1].good) j++;
      const a = parts[i], b = parts[j], lo = a.point || a.from, hi = b.point || b.to;
      if (a.point && i === j) sets.push("\\{" + a.point.tex + "\\}");
      else sets.push((a.point ? "[" : "(") + (lo ? lo.tex : "-\\infty") + ";" + (hi ? hi.tex : "+\\infty") + (b.point ? "]" : ")"));
      i = j;
    }
    const all = sets.length === 1 && sets[0] === "(-\\infty;+\\infty)";
    return { type: "Bất phương trình", steps, answer: !sets.length ? "Bất phương trình vô nghiệm." : "Tập nghiệm $S=" + (all ? "\\mathbb{R}" : sets.join("\\cup ")) + "$" };
  }

  /* hệ hai phương trình bậc nhất hai ẩn */
  function linear(n) {
    const f = (x, y) => evaluate(n, { x, y }), c = f(0, 0), a = f(1, 0) - c, b = f(0, 1) - c;
    const straight = [[2, 3], [-1, 5], [4, -2]].every(([x, y]) => Math.abs(f(x, y) - (a * x + b * y + c)) < 1e-7);
    return straight ? [a, b, c] : null;
  }
  function system(eqs) {
    const rows = eqs.map(e => { const s = e.split("="); if (s.length !== 2) return null; const v = linear({ op: "-", a: parse(s[0]), b: parse(s[1]) }); return v && [v[0], v[1], -v[2]]; });
    if (rows.some(r => !r)) return null;
    const [[a, b, c], [d, e, f]] = rows;
    const line = (p, q, r) => (p ? (p === 1 ? "" : p === -1 ? "-" : num(p)) + "x" : "") + (q ? (q < 0 ? "-" : p ? "+" : "") + (Math.abs(q) === 1 ? "" : num(Math.abs(q))) + "y" : "") + "=" + num(r);
    const D = a * e - b * d, Dx = c * e - b * f, Dy = a * f - c * d;
    const steps = ["Hệ: $\\begin{cases}" + line(a, b, c) + "\\\\" + line(d, e, f) + "\\end{cases}$", "Tính định thức: $D=" + num(D) + ",\\ D_x=" + num(Dx) + ",\\ D_y=" + num(Dy) + "$."];
    if (Math.abs(D) < EPS) return { type: "Hệ phương trình", steps, answer: Math.abs(Dx) < EPS && Math.abs(Dy) < EPS ? "Hệ có vô số nghiệm." : "Hệ vô nghiệm." };
    steps.push("Áp dụng $x=\\dfrac{D_x}{D},\\ y=\\dfrac{D_y}{D}$.");
    return { type: "Hệ phương trình", steps, answer: "$(x;y)=\\left(" + num(Dx / D) + ";" + num(Dy / D) + "\\right)$" };
  }

  /* ---------- đạo hàm ---------- */
  const N = n => ({ n });
  const isN = (e, v) => e.n !== undefined && !e.c && (v === undefined || Math.abs(e.n - v) < EPS);
  function simp(e) {
    if (!e.op) return e;
    if (e.op === "neg") { const a = simp(e.a); return isN(a) ? N(-a.n) : a.op === "neg" ? a.a : { op: "neg", a }; }
    if (e.op === "f") return { op: "f", f: e.f, a: simp(e.a) };
    const a = simp(e.a), b = simp(e.b), op = e.op;
    if (isN(a) && isN(b) && !(op === "/" && !frac(a.n / b.n))) return N(evaluate({ op, a, b }));
    if (op === "+") return isN(a, 0) ? b : isN(b, 0) ? a : b.op === "neg" ? { op: "-", a, b: b.a } : isN(b) && b.n < 0 ? { op: "-", a, b: N(-b.n) } : { op, a, b };
    if (op === "-") return isN(b, 0) ? a : isN(a, 0) ? simp({ op: "neg", a: b }) : { op, a, b };
    if (op === "*") {
      if (isN(a, 0) || isN(b, 0)) return N(0);
      if (isN(a, 1)) return b; if (isN(b, 1)) return a;
      if (isN(a, -1)) return simp({ op: "neg", a: b }); if (isN(b, -1)) return simp({ op: "neg", a });
      if (isN(b)) return simp({ op, a: b, b: a });
      if (isN(a) && b.op === "*" && isN(b.a)) return simp({ op, a: N(a.n * b.a.n), b: b.b });
      if (a.op === "neg") return simp({ op: "neg", a: { op, a: a.a, b } });
      if (b.op === "neg") return simp({ op: "neg", a: { op, a, b: b.a } });
    }
    if (op === "/") { if (isN(a, 0)) return N(0); if (isN(b, 1)) return a; }
    if (op === "^") { if (isN(b, 1)) return a; if (isN(b, 0)) return N(1); }
    return { op, a, b };
  }
  const hasX = e => e.v ? true : e.op ? hasX(e.a) || (e.b ? hasX(e.b) : false) : false;
  function diff(e) {
    if (!hasX(e)) return N(0);
    if (e.v) return N(1);
    const a = e.a, b = e.b, M = (x, y) => ({ op: "*", a: x, b: y }), F = (f, x) => ({ op: "f", f, a: x }), Q = (x, y) => ({ op: "/", a: x, b: y }), P = (x, y) => ({ op: "^", a: x, b: y });
    if (e.op === "neg") return { op: "neg", a: diff(a) };
    if (e.op === "+" || e.op === "-") return { op: e.op, a: diff(a), b: diff(b) };
    if (e.op === "*") { if (!hasX(a)) return M(a, diff(b)); if (!hasX(b)) return M(b, diff(a)); return { op: "+", a: M(diff(a), b), b: M(a, diff(b)) }; }
    if (e.op === "/") { if (!hasX(b)) return Q(diff(a), b); return Q({ op: "-", a: M(diff(a), b), b: M(a, diff(b)) }, P(b, N(2))); }
    if (e.op === "^") {
      if (!hasX(b)) return M(M(b, P(a, simp({ op: "-", a: b, b: N(1) }))), diff(a));
      if (!hasX(a)) return M(a.c === "e" ? e : M(e, F("ln", a)), diff(b));
      throw new Error("syntax");
    }
    const u = diff(a);
    if (e.f === "sin") return M(u, F("cos", a));
    if (e.f === "cos") return { op: "neg", a: M(u, F("sin", a)) };
    if (e.f === "tan") return Q(u, P(F("cos", a), N(2)));
    if (e.f === "cot") return { op: "neg", a: Q(u, P(F("sin", a), N(2))) };
    if (e.f === "ln") return Q(u, a);
    if (e.f === "log") return Q(u, M(a, F("ln", N(10))));
    if (e.f === "exp") return M(u, e);
    if (e.f === "sqrt") return Q(u, M(N(2), e));
    throw new Error("syntax");
  }
  function toTex(e) {
    if (e.c) return e.c;
    if (e.n !== undefined) return e.deg !== undefined ? "^\\circ" : num(e.n);
    if (e.v) return e.v;
    const wrap = (x, cond) => cond ? "\\left(" + toTex(x) + "\\right)" : toTex(x);
    const low = x => x.op === "+" || x.op === "-" || x.op === "neg" || (x.n !== undefined && x.n < 0);
    if (e.op === "neg") return "-" + wrap(e.a, e.a.op === "+" || e.a.op === "-");
    if (e.op === "+") return toTex(e.a) + "+" + toTex(e.b);
    if (e.op === "-") return toTex(e.a) + "-" + wrap(e.b, low(e.b));
    if (e.op === "*") { const b = wrap(e.b, low(e.b)); return wrap(e.a, low(e.a) && !(e.a.n !== undefined)) + (/^(\d|\\dfrac)/.test(b) ? "\\cdot " : " ") + b; }
    if (e.op === "/") return "\\dfrac{" + toTex(e.a) + "}{" + toTex(e.b) + "}";
    if (e.op === "^") { if (e.a.op === "f" && e.a.f !== "sqrt" && e.a.f !== "exp") return "\\" + e.a.f + "^{" + toTex(e.b) + "}\\left(" + toTex(e.a.a) + "\\right)"; return wrap(e.a, !!e.a.op) + "^{" + toTex(e.b) + "}"; }
    if (e.f === "sqrt") return "\\sqrt{" + toTex(e.a) + "}";
    if (e.f === "abs") return "\\left|" + toTex(e.a) + "\\right|";
    if (e.f === "exp") return "e^{" + toTex(e.a) + "}";
    return "\\" + e.f + "\\left(" + toTex(e.a) + "\\right)";
  }
  function derivative(src) {
    const e = parse(src), p = poly(e);
    const d = p ? show(p.length > 1 ? p.slice(1).map((c, i) => c * (i + 1)) : [0]) : toTex(simp(diff(e)));
    return { type: "Đạo hàm", steps: ["Hàm số: $y=" + (p ? show(p) : toTex(e)) + "$.", "Dùng $(x^n)'=nx^{n-1}$, quy tắc tổng, tích, thương và hàm hợp."], answer: "$y'=" + d + "$" };
  }

  /* ---------- nguyên hàm, tích phân đa thức ---------- */
  function integral(src, from, to) {
    const p = poly(parse(src)); if (!p) return null;
    const F = trim([0, ...p.map((c, i) => c / (i + 1))]);
    const steps = ["Dùng $\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C$.", "Một nguyên hàm: $F(x)=" + show(F) + "$."];
    if (from === undefined) return { type: "Nguyên hàm", steps, answer: "$\\int\\left(" + show(p) + "\\right)dx=" + show(F) + "+C$" };
    const a = evaluate(parse(from)), b = evaluate(parse(to));
    steps.push("Công thức Newton – Leibniz: $F(" + num(b) + ")-F(" + num(a) + ")=" + num(at(F, b)) + "-" + par(at(F, a)) + "$.");
    return { type: "Tích phân", steps, answer: "$\\int_{" + num(a) + "}^{" + num(b) + "}\\left(" + show(p) + "\\right)dx=" + num(at(F, b) - at(F, a)) + "$" };
  }

  /* ---------- cấp số ---------- */
  function sequence(s, geo) {
    const get = re => { const m = s.match(re); return m ? evaluate(parse(m[1])) : null; };
    const u1 = get(/u_?1\s*=\s*(-?[\d./]+)/), d = get(geo ? /q\s*=\s*(-?[\d./]+)/ : /d\s*=\s*(-?[\d./]+)/), n = get(/n\s*=\s*(\d+)/);
    if (u1 === null || d === null || n === null || n < 1) return null;
    const un = geo ? u1 * Math.pow(d, n - 1) : u1 + (n - 1) * d;
    const sum = geo ? (Math.abs(d - 1) < EPS ? n * u1 : u1 * (1 - Math.pow(d, n)) / (1 - d)) : n * (u1 + un) / 2;
    return { type: geo ? "Cấp số nhân" : "Cấp số cộng", steps: [geo ? "Số hạng tổng quát: $u_n=u_1q^{n-1}$; tổng: $S_n=\\dfrac{u_1(1-q^n)}{1-q}$." : "Số hạng tổng quát: $u_n=u_1+(n-1)d$; tổng: $S_n=\\dfrac{n(u_1+u_n)}{2}$.", "Thay $u_1=" + num(u1) + ",\\ " + (geo ? "q" : "d") + "=" + num(d) + ",\\ n=" + n + "$."], answer: "$u_{" + n + "}=" + num(un) + ",\\quad S_{" + n + "}=" + num(sum) + "$" };
  }

  const UNKNOWN = { error: "Mình chưa giải được dạng này. Hãy viết đề theo một trong các mẫu bên dưới." };
  window.MQSolve = function (input) {
    try {
      let s = clean(input).trim().replace(/[.?]+$/, "");
      if (!s) return { error: "Hãy nhập đề bài." };
      if (s.length > 300) return UNKNOWN;
      if (/cấp số (cộng|nhân)/.test(s)) return sequence(s, /cấp số nhân/.test(s)) || UNKNOWN;
      const lead = /^\s*(giải|tính|tìm|giúp|cho|hệ|bất|phương trình|biểu thức|nghiệm|của|hàm số|hàm|số|y\s*=|f\s*\(x\)\s*=|:|\s)+/;
      let m;
      if ((m = s.match(/(?:tích phân)(.*?)từ\s+(\S+)\s+đến\s+(\S+)\s*$/))) return integral(m[1].replace(lead, "").replace(/dx\s*$/, ""), m[2], m[3]) || UNKNOWN;
      if ((m = s.match(/(?:nguyên hàm|tích phân)(.*)$/))) return integral(m[1].replace(lead, "").replace(/dx\s*$/, ""), undefined) || UNKNOWN;
      if ((m = s.match(/đạo hàm(.*)$/))) return derivative(m[1].replace(lead, ""));
      s = s.replace(lead, "").replace(/^(phương trình|bất phương trình|hệ phương trình)\s*:?/, "").trim();
      const eqs = s.split(/[;\n]|\bvà\b/).map(x => x.trim()).filter(Boolean);
      if (eqs.length === 2 && eqs.every(e => e.includes("="))) return system(eqs) || UNKNOWN;
      if ((m = s.match(/^(.+?)(<=|>=|<|>)(.+)$/))) { const l = poly(parse(m[1])), r = poly(parse(m[3])); return (l && r && inequality(l, r, m[2])) || UNKNOWN; }
      const sides = s.split("=");
      if (sides.length === 2 && sides[1].trim()) { const l = poly(parse(sides[0])), r = poly(parse(sides[1])); return (l && r && equation(l, r)) || UNKNOWN; }
      const e = parse(sides[0]);
      if (hasX(e)) { const p = poly(e); if (!p) return UNKNOWN; const r = equation(p, [0]); if (r) r.steps.unshift("Đề không có dấu bằng nên mình giải $" + show(p) + "=0$."); return r || UNKNOWN; }
      const v = evaluate(e);
      if (!isFinite(v)) return { error: "Biểu thức không xác định (ví dụ chia cho 0 hoặc căn của số âm)." };
      return { type: "Tính giá trị", steps: ["Thực hiện theo thứ tự: trong ngoặc, lũy thừa, nhân chia, cộng trừ." + (/sin|cos|tan|cot/.test(s) && !s.includes("°") ? " Góc được hiểu theo radian (ghi thêm ° nếu là độ)." : "")], answer: "$" + toTex(e) + (frac(v) ? "=" : "\\approx ") + num(Math.abs(v) < 1e-12 ? 0 : v) + "$" };
    } catch (e) { return UNKNOWN; }
  };
})();
