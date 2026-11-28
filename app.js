const PHONE = "201040127611";
const BASE_PRICE = 30;
const DISCOUNTS = { "second-bac-js": { old: 50, price: 40 } };
const LABELS = {
  grade: { first: "الصف الأول الثانوي", second: "الصف الثاني الثانوي" },
  track: { bac: "بكالوريا" },
  lang: { python: "بايثون Python", js: "جافا سكريبت JavaScript" },
  offer: { yes: "أيوه (هجيب 3 من صحابي)", no: "لا" },
};
const $ = (id) => document.getElementById(id);

let state = JSON.parse(localStorage.getItem("order") || "{}");
if (state.track && !LABELS.track[state.track]) delete state.track;

function save() {
  localStorage.setItem("order", JSON.stringify(state));
  render();
}

function render() {
  const needsTrack = state.grade === "second";
  if (!needsTrack) delete state.track;

  document.querySelectorAll(".option[data-grades]").forEach((b) => {
    const allowed = b.dataset.grades.split(" ").includes(state.grade);
    b.hidden = !allowed;
    if (!allowed && state[b.dataset.field] === b.dataset.value) delete state[b.dataset.field];
  });

  document.querySelectorAll(".option").forEach((b) => {
    b.classList.toggle("selected", state[b.dataset.field] === b.dataset.value);
  });

  $("step-track").hidden = !needsTrack;
  $("step-lang").hidden = !state.grade || (needsTrack && !state.track);
  $("langNum").textContent = needsTrack ? "3" : "2";
  if ($("step-lang").hidden) delete state.lang;

  $("step-offer").hidden = !state.lang;
  $("offerNum").textContent = needsTrack ? "4" : "3";
  if ($("step-offer").hidden) delete state.offer;

  const done = state.lang && state.offer;
  $("summary").hidden = !done;
  if (!done) return;

  const rows = [["الصف", LABELS.grade[state.grade]]];
  if (needsTrack) rows.push(["النظام", LABELS.track[state.track]]);
  rows.push(["اللغة", LABELS.lang[state.lang]]);
  rows.push(["عرض الصحاب", LABELS.offer[state.offer]]);

  $("summaryList").innerHTML = rows.map(([k, v]) => `<li><span>${k}</span><strong>${v}</strong></li>`).join("");

  const deal = DISCOUNTS[[state.grade, state.track, state.lang].filter(Boolean).join("-")];
  const price = deal ? deal.price : BASE_PRICE;
  const free = state.offer === "yes";
  $("price").innerHTML = free
    ? `<span class="sale">عرض الصحاب</span> السعر: <del>${price} ج.م</del> <strong>مجانًا</strong>`
    : deal
    ? `<span class="sale">خصم!</span> السعر: <del>${deal.old} ج.م</del> <strong>${price} ج.م</strong>`
    : `السعر: <strong>${price} ج.م</strong>`;

  const msg = [
    "السلام عليكم، عايز أطلب حل المنصة:",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    free ? "السعر: مجانًا بعرض الصحاب (هجيب 3 من صحابي)" : `السعر: ${price} ج.م`,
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

function syncGallery() {
  const open = location.hash === "#guarantees";
  $("guarantees").hidden = !open;
  document.body.classList.toggle("no-scroll", open);
  if (!open) $("guarantees").querySelector("video").pause();
}
window.addEventListener("hashchange", syncGallery);
window.addEventListener("popstate", syncGallery);
$("closeGallery").addEventListener("click", (e) => {
  e.preventDefault();
  if (history.state?.fromSite) history.back();
  else { history.replaceState(null, "", location.pathname + location.search); syncGallery(); }
});
document.querySelector(".btn-guarantee").addEventListener("click", (e) => {
  e.preventDefault();
  history.pushState({ fromSite: true }, "", "#guarantees");
  syncGallery();
});
$("galleryOrder").addEventListener("click", (e) => {
  e.preventDefault();
  $("closeGallery").click();
  setTimeout(() => $("summary").scrollIntoView({ behavior: "smooth", block: "center" }), 150);
});
$("guarantees").addEventListener("click", (e) => {
  if (e.target.matches(".gallery-grid img")) {
    $("lightbox").querySelector("img").src = e.target.src;
    $("lightbox").hidden = false;
  }
});
$("lightbox").addEventListener("click", () => ($("lightbox").hidden = true));

render();
syncGallery();
