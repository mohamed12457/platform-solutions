const PHONE = "201040127611";
const PRICE = 30;
const LABELS = {
  grade: { first: "الصف الأول الثانوي", second: "الصف الثاني الثانوي" },
  track: { bac: "بكالوريا", general: "عام" },
  lang: { python: "بايثون Python", js: "جافا سكريبت JavaScript" },
};
const $ = (id) => document.getElementById(id);

let state = JSON.parse(localStorage.getItem("order") || "{}");

function save() {
  localStorage.setItem("order", JSON.stringify(state));
  render();
}

function render() {
  const needsTrack = state.grade === "second";
  if (!needsTrack) delete state.track;

  document.querySelectorAll(".option").forEach((b) => {
    b.classList.toggle("selected", state[b.dataset.field] === b.dataset.value);
  });

  $("step-track").hidden = !needsTrack;
  $("step-lang").hidden = !state.grade || (needsTrack && !state.track);
  $("langNum").textContent = needsTrack ? "3" : "2";
  if ($("step-lang").hidden) delete state.lang;

  const done = state.grade && state.lang && (!needsTrack || state.track);
  $("summary").hidden = !done;
  if (!done) return;

  const rows = [["الصف", LABELS.grade[state.grade]]];
  if (needsTrack) rows.push(["النظام", LABELS.track[state.track]]);
  rows.push(["اللغة", LABELS.lang[state.lang]]);

  $("summaryList").innerHTML = rows.map(([k, v]) => `<li><span>${k}</span><strong>${v}</strong></li>`).join("");

  const msg = [
    "السلام عليكم، عايز أطلب حل المنصة:",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    `السعر: ${PRICE} ج.م`,
  ].join("\n");
  $("whatsappBtn").href = `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
}

document.querySelectorAll(".option").forEach((b) => {
  b.addEventListener("click", () => {
    state[b.dataset.field] = b.dataset.value;
    save();
    const next = [...document.querySelectorAll(".step:not([hidden]), .summary:not([hidden])")].find(
      (el) => el.compareDocumentPosition(b.closest("section")) & Node.DOCUMENT_POSITION_PRECEDING
    );
    next?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

$("resetBtn").addEventListener("click", () => {
  state = {};
  save();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

render();
