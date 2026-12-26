/* Tóm tắt riêng cho đề cương dạng đề thi (ĐỀ SỐ / PHẦN / Câu n):
   đếm câu theo chủ đề và kèm kiến thức cần nhớ, thay vì chép lại câu chữ
   (công thức trong PDF đọc ra thường bị vỡ). Chạy hoàn toàn trên máy. */
(function () {
  "use strict";
  const OTHER = "Chưa xếp được chủ đề";

  function classify(t) {
    const has = re => re.test(t);
    if (has(/chóp|tứ diện|lăng trụ|hai hình bình hành|mặt phẳng(?! toạ| tọa)/)) {
      if (has(/thể tích/)) return "n11-thetich";
      if (has(/khoảng cách/)) return "n11-khoangcach";
      if (has(/vuông góc với|góc giữa|nhị diện/)) return "n11-goc";
      if (has(/hình chiếu|phép chiếu|vẽ đúng quy tắc/)) return "n11-chieu";
      if (has(/hai mặt phẳng song song/)) return "n11-ssmp";
      if (has(/thiết di[eệ]n|thiết điện|song song với (những |các )?(mặt phẳng|mp)|mặt phẳng nào sau đây\s+song song/)) return "n11-ssdtmp";
      if (has(/song song|chéo|vị trí tương đối/)) return "n11-ssduong";
      return "n11-dtmp";
    }
    if (has(/cấp số|công sai|công bội|mỗi năm[\s\S]*tăng thêm|tăng thêm[\s\S]*mỗi năm/)) return "t11-3";
    if (has(/dãy số/)) return "n11-dayso";
    if (has(/(^|[^a-zà-ỹ])(sin|cos|tan|cot)(?!h)|lượng giác|\brad\b|\(rad\)|cung tròn|vòng quay/)) {
      if (has(/phương trình/)) return "t11-2";
      if (has(/rút gọn|đơn giản biểu thức|khẳng định nào là đúng/)) return "t11-1";
      if (has(/hàm số|tập giá trị|giá trị (lớn|nhỏ) nhất|chu k|đồ thị|vòng quay|mô phỏng|độ cao|cây cầu/)) return "n11-hamluonggiac";
      if (has(/góc phần tư|đường tròn lượng giác|góc lượng giác|\brad\b|\(rad\)|cung/)) return "n11-gocluonggiac";
      return "t11-1";
    }
    const rules = [[/nguyên hàm/, "t12-3"], [/tích phân/, "t12-4"], [/tiệm cận/, "n12-tiemcan"], [/đồng biến|nghịch biến|cực trị|cực đại|cực tiểu/, "t12-1"],
      [/đạo hàm/, "t11-5"], [/liên tục/, "n11-lientuc"], [/giới hạn|\blim/, "t11-4"], [/l[ôo]garit|\blog/, "n11-logarit"], [/xác suất/, "t11-7"],
      [/mặt cầu/, "n12-matcau"], [/oxyz/, "t12-5"], [/vectơ|véc tơ|vecto/, "n10-vecto"], [/elip|hypebol|parabol.*tiêu/, "n10-conic"],
      [/đường tròn/, "n10-duongtron"], [/đường thẳng/, "n10-duongthang"], [/tổ hợp|chỉnh hợp|hoán vị/, "n10-tohop"],
      [/trung vị|số trung bình|tứ phân vị|\bmốt\b/, "n11-ghepnhom"], [/bất phương trình/, "n10-bpt"], [/tập hợp/, "t10-1"], [/hàm số bậc hai|parabol/, "t10-2"]];
    const r = rules.find(x => x[0].test(t));
    return r ? r[1] : "";
  }

  window.MQExam = function (raw, title) {
    const text = String(raw).normalize("NFKC").replace(/[\uE000-\uF8FF\u00ad\u200b]/g, " ").replace(/\s+/g, " ");
    const re = /ĐỀ (?:SỐ )?(\d{1,2})(?!\d)|PHẦN (IV|III|II|I)(?![IV\p{L}])|Câu (\d{1,3}) ?[:.]|-{3,} ?HẾT/gu;
    const questions = [];
    let de = "", part = "", cur = null, m;
    const close = end => { if (cur) { cur.text = text.slice(cur.from, end).toLowerCase(); questions.push(cur); cur = null; } };
    while ((m = re.exec(text))) {
      close(m.index);
      if (m[1]) { de = m[1]; part = ""; }
      else if (m[2]) part = m[2];
      else if (m[3]) cur = { de, part, n: +m[3], from: re.lastIndex };
    }
    close(text.length);
    if (questions.length < 6) return null;

    const lessons = (window.MQ_DATA || { LESSONS: [] }).LESSONS;
    const groups = new Map();
    questions.forEach(q => { const id = classify(q.text); if (!groups.has(id)) groups.set(id, []); groups.get(id).push(q); });

    const refs = list => {
      const byDe = new Map();
      list.forEach(q => { if (!byDe.has(q.de)) byDe.set(q.de, new Map()); const p = byDe.get(q.de); if (!p.has(q.part)) p.set(q.part, []); p.get(q.part).push(q.n); });
      return [...byDe].map(([d, parts]) => (d ? "Đề " + d + " — " : "") + [...parts].map(([p, ns]) => (p ? "phần " + p + ": " : "") + "câu " + ns.join(", ")).join(" · "));
    };
    const sections = [...groups].sort((a, b) => !a[0] - !b[0] || b[1].length - a[1].length).map(([id, list]) => {
      const l = lessons.find(x => x.id === id);
      const points = refs(list);
      if (l) points.push(...l.formulas.slice(0, 4).map(f => "Cần nhớ: $" + f + "$"), "Lưu ý: " + l.note);
      return { heading: (l ? l.title : OTHER) + " · " + list.length + " câu", points, lesson: l ? l.id : "", count: list.length };
    });

    const keywords = sections.filter(s => s.lesson).slice(0, 8).map(s => lessons.find(x => x.id === s.lesson).title);
    const exam = { de: new Set(questions.map(q => q.de).filter(Boolean)).size, cau: questions.length, chuDe: sections.filter(s => s.lesson).length };
    return { summary: { title, exam, stats: { chars: text.length, sentences: questions.length, sections: sections.length }, keywords, sections, formulas: [], defs: [] }, ai: "" };
  };
})();
