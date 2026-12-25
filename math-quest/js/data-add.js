/* Thêm bài học mà không sửa js/data.js.
   MQ_ADD(khối, thứTự, bài): bài = [id, chủ đề, tên, mức độ, giới thiệu, [lý thuyết], [công thức], ghi nhớ,
   [[đề ví dụ, [bước giải], đáp số]], [[câu hỏi, [A,B,C,D], đáp án 0-3, giải thích]]]
   thứTự: danh sách id của cả khối theo đúng trình tự học. */
window.MQ_ADD = function (grade, order, rows) {
  const all = window.MQ_DATA.LESSONS;
  const added = rows.map(([id, chapter, title, level, intro, theory, formulas, note, examples, questions]) => ({
    id, grade, chapter, title, level, intro, theory, formulas, note,
    examples: examples.map(e => ({ q: e[0], steps: e[1], ans: e[2] })),
    questions: questions.map((q, i) => ({ id: id + "-q" + (i + 1), q: q[0], o: q[1], a: q[2], e: q[3] }))
  }));
  const pos = l => { const i = order.indexOf(l.id); return i < 0 ? order.length : i; };
  const mine = all.filter(l => l.grade === grade).concat(added).sort((a, b) => pos(a) - pos(b));
  const rest = all.filter(l => l.grade !== grade);
  all.splice(0, all.length, ...rest.concat(mine).sort((a, b) => a.grade - b.grade));
};
