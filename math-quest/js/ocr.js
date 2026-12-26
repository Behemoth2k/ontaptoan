/* Dán (Ctrl+V) hoặc chọn ảnh đề bài ở trang Chatbot. Chữ đọc được đưa vào ô để người học kiểm lại rồi mới giải.
   Ảnh được xử lý ngay trên máy, không gửi đi đâu; lần đầu cần mạng để tải bộ đọc chữ Tesseract.js (Apache 2.0). */
(function () {
  "use strict";
  const SRC = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
  const CAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  let lib, reading = false, img = "", note = "", text = "";

  const bar = () => document.getElementById("solve-q");
  const grow = () => { const q = bar(); if (q) { q.style.height = "auto"; q.style.height = q.scrollHeight + q.offsetHeight - q.clientHeight + "px"; } };

  function info() {
    const box = document.querySelector(".ocr-info");
    if (!box) return;
    box.textContent = "";
    if (img) box.append(Object.assign(new Image(), { src: img, alt: "Ảnh đề bài đã dán" }));
    if (note) box.append(Object.assign(document.createElement("p"), { className: "small", textContent: note }));
  }

  /* đổi ô một dòng thành ô tự giãn (đề dài vẫn đọc được), thêm nút chọn ảnh nằm trong ô */
  function decorate() {
    const old = document.querySelector("input#solve-q");
    if (!old) return;
    const q = document.createElement("textarea");
    for (const a of old.attributes) if (a.name !== "value" && a.name !== "type") q.setAttribute(a.name, a.value);
    q.rows = 1; q.value = old.value;
    const wrap = document.createElement("div"); wrap.className = "ocr-bar";
    old.replaceWith(wrap);
    wrap.innerHTML = '<button type="button" class="ocr-pick" aria-label="Chọn ảnh đề bài" title="Chọn ảnh đề bài">' + CAMERA + '</button><input type="file" class="ocr-file" accept="image/*" hidden>';
    wrap.prepend(q);
    wrap.after(Object.assign(document.createElement("div"), { className: "ocr-info" }));
    wrap.nextElementSibling.setAttribute("aria-live", "polite");
    const label = document.querySelector('label[for="solve-q"]');
    if (label) label.textContent = "Câu hỏi hoặc đề bài: gõ, hoặc dán ảnh đề (Ctrl+V)";
    if (text && q.value !== text) text = "";
    info(); grow();
  }

  function load() {
    return lib || (lib = new Promise((ok, fail) => {
      const tag = document.createElement("script");
      tag.src = SRC;
      tag.onload = () => ok(window.Tesseract);
      tag.onerror = () => { lib = null; tag.remove(); fail(new Error("offline")); };
      document.head.append(tag);
    }));
  }

  /* chữ nhỏ hoặc nền tối đọc rất sai: phóng to và đổi về chữ đen nền trắng */
  async function prepare(file) {
    const bmp = await createImageBitmap(file), k = Math.min(3, Math.max(1, 1800 / bmp.width));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const pix = g.getImageData(0, 0, c.width, c.height), d = pix.data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i] = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];
    const dark = sum / (d.length / 4) < 110;
    for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = dark ? 255 - d[i] : d[i];
    g.putImageData(pix, 0, 0);
    return c;
  }

  const tidy = t => t.replace(/\s+/g, " ").trim()
    .replace(/\b(S[A-D])\s*(?:1L|_L|L_|L|1|T|⊥)\s*\((?=\s*[A-D]{3})/g, "$1 ⊥ (") // ký hiệu vuông góc hay bị đọc thành L, 1 hoặc T
    .replace(/\ba\s*(?:\\\/|\\|[vV])\s*([2357])(?!\d)/g, "a√$1")
    .replace(/(S[A-D]\s*=\s*)a\s*([2357])(?!\d)/g, "$1a√$2"); // // dấu căn hay bị đọc thành v, \ hoặc \/

  async function read(file) {
    if (!file || reading) return;
    reading = true;
    const url = new FileReader();
    url.onload = () => { img = url.result; info(); };
    url.readAsDataURL(file);
    note = "Đang đọc chữ trong ảnh… (lần đầu hơi lâu)"; info();
    try {
      const T = await load(), worker = await T.createWorker("vie");
      const { data } = await worker.recognize(await prepare(file));
      await worker.terminate();
      const found = tidy(data.text).slice(0, 1000), q = bar();
      if (!found) note = "Không đọc được chữ nào. Thử ảnh rõ và thẳng hơn.";
      else {
        if (q) { q.value = text = found; grow(); q.focus(); }
        note = "Đã đọc xong. Kiểm lại đề trong ô (hay sai ở √, ⊥, số mũ) rồi bấm giải."
          + (/sao cho/.test(found) && !/\d\s*\/\s*\d/.test(found) ? " Phân số trong ảnh không đọc được: gõ lại, ví dụ SN/SB = 1/3." : "");
      }
    } catch (e) {
      note = "Chưa đọc được ảnh: lần đầu cần có mạng. Bạn thử lại sau.";
    }
    reading = false; info();
  }

  document.addEventListener("paste", e => {
    if (!bar()) return;
    const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith("image/"));
    if (item) { e.preventDefault(); read(item.getAsFile()); }
  });
  document.addEventListener("click", e => { const b = e.target.closest(".ocr-pick"); if (b) b.nextElementSibling.click(); });
  document.addEventListener("change", e => { if (e.target.matches(".ocr-file")) { read(e.target.files[0]); e.target.value = ""; } });
  document.addEventListener("input", e => { if (e.target.id === "solve-q") grow(); });
  document.addEventListener("keydown", e => { if (e.target.id === "solve-q" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit(); } });
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  decorate();
})();
