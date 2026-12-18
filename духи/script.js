/* ==========================================================
   ИНТРИГА ДЬЯВОЛА — скрипт лендинга
   ========================================================== */

/* ---------- ВСЕ ФОТО-СЛОТЫ ТУТ ----------
   Чтобы добавить своё фото, впишите путь или ссылку в поле src.
   Примеры:  src: "img/flacon.jpg"   или   src: "https://site.ru/photo.jpg"
   aspectRatio меняет пропорции слота, alt — описание для доступности. */
const MEDIA_SLOTS = [
  { id: "hero",       label: "ФОТО 1: Флакон (герой)",              aspectRatio: "4 / 5", src: "images.jpg", alt: "Тёмный флакон духов на фактурной поверхности" },
  { id: "contrast-1", label: "ФОТО 2: Текстура / кадр 1",           aspectRatio: "3 / 4", src: "https://images.unsplash.com/photo-1784239608832-a23eff7a2b4c?auto=format&fit=crop&w=1200&q=70", alt: "Текстура, кадр 1" },
  { id: "contrast-2", label: "ФОТО 3: Тень: флакон в дыму",           aspectRatio: "3 / 4", src: "images (1).jpg", alt: "Флакон духов в угольном дыму" },
  { id: "contrast-3", label: "ФОТО 4: Текстура / кадр 3",           aspectRatio: "3 / 4", src: "https://images.unsplash.com/photo-1778163407173-3985fb2776ec?auto=format&fit=crop&w=1200&q=70", alt: "Текстура, кадр 3" },
  { id: "note-top",   label: "ФОТО 5: Верхние ноты (османтус, белый чай)",                aspectRatio: "4 / 5", src: "https://images.unsplash.com/photo-1763088841151-95d7cceae928?auto=format&fit=crop&w=1200&q=70", alt: "Мелкие жёлтые цветы на ветке, как османтус" },
  { id: "note-heart", label: "ФОТО 6: Сердце (цветок апельсина, сандал)",              aspectRatio: "4 / 5", src: "https://images.unsplash.com/photo-1780172452577-1deacc305225?auto=format&fit=crop&w=1200&q=70", alt: "Белые цветы на ветке, как цветок апельсина" },
  { id: "note-base",  label: "ФОТО 7: База (сандал, древесные ноты)",                        aspectRatio: "4 / 5", src: "https://images.unsplash.com/photo-1782785425224-9c3c46dff82e?auto=format&fit=crop&w=1200&q=70", alt: "Тёмное дерево с рисунком волокон" },
  { id: "bottle",     label: "ФОТО 8: Флакон, другой ракурс",           aspectRatio: "4 / 5", src: "images3.jpg", alt: "Стеклянный флакон духов на тёмной ткани" },
  { id: "banner",     label: "ФОТО 9: Атмосферный кадр (баннер)",   aspectRatio: "4 / 5", src: "https://images.unsplash.com/photo-1783632537655-a9167cd8ad27?auto=format&fit=crop&w=1200&q=70", alt: "Атмосферный кадр" }
];

/* ---------- Аккорды (название и сила в %) ---------- */
const CHORDS = [
  { id: "powdery", name: "Пудровый",     value: 85 },
  { id: "vanilla", name: "Ванильный",    value: 80 },
  { id: "white",   name: "Белые цветы",  value: 78 },
  { id: "floral",  name: "Цветочный",    value: 65 },
  { id: "woody",   name: "Древесный",    value: 70 },
  { id: "musk",    name: "Мускусный",    value: 60 },
  { id: "spicy",   name: "Пряный",       value: 28 }
];
const CHORD_STATES = [
  { key: "have", label: "Есть" },
  { key: "had",  label: "Был" },
  { key: "want", label: "Хочу" }
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* безопасная работа с localStorage (может быть недоступен) */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }
};

/* ---------- Фото-слоты ---------- */
const previews = {}; // id -> временный blob-URL (только для предпросмотра)

function renderSlot(slot) {
  const el = $(`[data-slot="${slot.id}"]`);
  if (!el) return;
  const index = MEDIA_SLOTS.indexOf(slot) + 1;
  const src = previews[slot.id] || slot.src;

  el.style.setProperty("--ar", slot.aspectRatio);
  el.innerHTML = "";

  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = slot.alt;
    img.loading = "lazy";
    el.appendChild(img);
  } else {
    const label = document.createElement("div");
    label.className = "slot-label";
    label.textContent = slot.label;
    el.appendChild(label);
  }

  const num = document.createElement("span");
  num.className = "slot-num";
  num.textContent = `№ ${index}`;
  el.appendChild(num);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "slot-upload";
  btn.textContent = src ? "Заменить фото" : "Загрузить фото";
  btn.addEventListener("click", () => pickFile(slot));
  el.appendChild(btn);
}

const fileInput = $("#fileInput");
let currentSlot = null;

function pickFile(slot) {
  currentSlot = slot;
  fileInput.value = "";
  fileInput.click();
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file || !currentSlot || !file.type.startsWith("image/")) return;
  if (previews[currentSlot.id]) URL.revokeObjectURL(previews[currentSlot.id]);
  previews[currentSlot.id] = URL.createObjectURL(file);
  renderSlot(currentSlot);
});

MEDIA_SLOTS.forEach(renderSlot);

/* ---------- Режим фото ---------- */
const photoToggle = $("#photoToggle");
const photoPanel = $("#photoPanel");

photoToggle.addEventListener("click", () => {
  const on = photoToggle.getAttribute("aria-pressed") !== "true";
  photoToggle.setAttribute("aria-pressed", String(on));
  photoPanel.hidden = !on;
  document.body.classList.toggle("photo-mode", on);
});

$("#photoReset").addEventListener("click", () => {
  Object.keys(previews).forEach(id => { URL.revokeObjectURL(previews[id]); delete previews[id]; });
  MEDIA_SLOTS.forEach(renderSlot);
});

/* ---------- Раскрывающиеся карточки «+» ---------- */
$$(".plus").forEach(btn => {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    $(".plus-text", btn).textContent = open ? "Подробнее" : "Свернуть";
  });
});

/* ---------- Аккорды: полосы + «Есть / Был / Хочу» ---------- */
const CHORD_KEY = "devils-intrigue:chords";
const chordState = store.get(CHORD_KEY, {});
const chordList = $("#chordList");

CHORDS.forEach(chord => {
  const li = document.createElement("li");
  li.className = "chord reveal";
  li.innerHTML = `
    <span class="chord-name">${chord.name}</span>
    <div class="toggles" role="group" aria-label="Отметка для аккорда «${chord.name}»"></div>
    <div class="chord-bar" role="img" aria-label="Выраженность: ${chord.value}%"><i style="--v:${chord.value}%"></i></div>`;
  const group = $(".toggles", li);

  CHORD_STATES.forEach(state => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toggle";
    b.textContent = state.label;
    b.setAttribute("aria-pressed", String(chordState[chord.id] === state.key));
    b.addEventListener("click", () => {
      // повторный клик снимает отметку
      chordState[chord.id] = chordState[chord.id] === state.key ? null : state.key;
      store.set(CHORD_KEY, chordState);
      $$(".toggle", group).forEach((t, i) =>
        t.setAttribute("aria-pressed", String(chordState[chord.id] === CHORD_STATES[i].key))
      );
    });
    group.appendChild(b);
  });
  chordList.appendChild(li);
});

/* ---------- Появление при прокрутке ---------- */
$$(".section-head, .card, .grid-3:not(.cards) .slot, .hero-text, .banner-text").forEach(el => el.classList.add("reveal"));
const io = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } });
    }, { threshold: 0.15 })
  : null;
$$(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in-view"));

/* ---------- Модальное окно ---------- */
const modal = $("#modal");
const modalTitle = $("#modalTitle");
const modalBody = $("#modalBody");

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  if (typeof modal.showModal === "function") modal.showModal();
  else modal.setAttribute("open", "");
}
$("#modalClose").addEventListener("click", () => modal.close());
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); }); // клик по фону

/* ---------- Подбор (иконка поиска) ---------- */
const MOMENTS = {
  "День":   "Днём аромат звучит сдержанно: наносите немного — белые цветы и ваниль будут звучать тихо.",
  "Вечер":  "Вечер — лучшее время: тёплая база раскрывается полностью, и шлейф становится бархатным.",
  "Ночь":   "Ночью «Интрига дьявола» особенно загадочна: ваниль, дерево и мускус остаются рядом надолго."
};
$("#searchBtn").addEventListener("click", () => {
  openModal("Подбор момента", `
    <p>Когда вы хотите носить аромат?</p>
    <div class="choices">${Object.keys(MOMENTS).map(k => `<button type="button" class="choice" aria-pressed="false">${k}</button>`).join("")}</div>
    <p class="result" id="moment" aria-live="polite">Выберите время суток.</p>`);
  $$(".choice", modalBody).forEach(btn => btn.addEventListener("click", () => {
    $$(".choice", modalBody).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    $("#moment", modalBody).textContent = MOMENTS[btn.textContent];
  }));
});

/* ---------- Заявки (иконка корзины + форма) ---------- */
const REQ_KEY = "devils-intrigue:requests";
const requests = store.get(REQ_KEY, []);
const cartCount = $("#cartCount");

function updateCart() {
  cartCount.textContent = requests.length;
  cartCount.hidden = requests.length === 0;
}
updateCart();

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

$("#cartBtn").addEventListener("click", () => {
  if (!requests.length) {
    openModal("Ваша заявка", `<p>Пока пусто. Оставьте заявку на отливант или ранний доступ — мы свяжемся с вами.</p><a class="btn" href="#ritual" id="toForm">Перейти к форме</a>`);
    $("#toForm", modalBody).addEventListener("click", () => modal.close());
  } else {
    openModal("Ваша заявка", `<p>Отправлено заявок: ${requests.length}.</p>` +
      requests.map(r => `<p>— ${escapeHtml(r.type)}</p>`).join(""));
  }
});

const form = $("#requestForm");
const formError = $("#formError");

form.addEventListener("submit", e => {
  e.preventDefault();
  const data = new FormData(form);
  const name = (data.get("name") || "").toString().trim();
  const contact = (data.get("contact") || "").toString().trim();
  const type = data.get("type").toString();

  if (!name || !contact || !data.get("agree")) {
    formError.textContent = "Пожалуйста, укажите имя, контакт и подтвердите согласие.";
    formError.hidden = false;
    return;
  }
  formError.hidden = true;

  // Сейчас заявка сохраняется только в вашем браузере.
  // Чтобы получать заявки себе, подключите сервис форм (Formspree, Google Forms и т. д.)
  requests.push({ name, contact, type, date: new Date().toISOString() });
  store.set(REQ_KEY, requests);
  updateCart();
  form.reset();
  openModal("Заявка принята", `<p>Спасибо, ${escapeHtml(name)}. Мы свяжемся с вами по поводу: ${escapeHtml(type.toLowerCase())}.</p>`);
});

/* ---------- Год в футере ---------- */
$("#year").textContent = new Date().getFullYear();