const SHIPPING = 50;
const fmt = (n) => `${n.toLocaleString("ar-EG")} ج.م`;
const $ = (id) => document.getElementById(id);

let cart = JSON.parse(localStorage.getItem("cart") || "{}");
let activeCategory = "الكل";

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function renderFilters() {
  const cats = ["الكل", ...new Set(PRODUCTS.map((p) => p.category))];
  $("filters").innerHTML = cats
    .map((c) => `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
}

function renderProducts() {
  const q = $("search").value.trim();
  const list = PRODUCTS.filter(
    (p) => (activeCategory === "الكل" || p.category === activeCategory) && p.name.includes(q)
  );
  $("noResults").hidden = list.length > 0;
  $("productGrid").innerHTML = list
    .map(
      (p) => `
    <div class="card">
      ${p.oldPrice ? `<span class="badge">خصم ${Math.round((1 - p.price / p.oldPrice) * 100)}%</span>` : ""}
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <div class="card-body">
        <small>${p.category}</small>
        <h3>${p.name}</h3>
        <div class="price">${fmt(p.price)} ${p.oldPrice ? `<del>${fmt(p.oldPrice)}</del>` : ""}</div>
        <button class="btn btn-primary full" data-add="${p.id}">أضف للسلة</button>
      </div>
    </div>`
    )
    .join("");
}

function cartTotal() {
  return Object.entries(cart).reduce((s, [id, qty]) => s + PRODUCTS.find((p) => p.id == id).price * qty, 0);
}

function renderCart() {
  const entries = Object.entries(cart);
  $("cartCount").textContent = entries.reduce((s, [, q]) => s + q, 0);
  $("cartTotal").textContent = fmt(cartTotal());
  $("checkoutBtn").disabled = entries.length === 0;
  $("cartItems").innerHTML = entries.length
    ? entries
        .map(([id, qty]) => {
          const p = PRODUCTS.find((x) => x.id == id);
          return `
      <div class="cart-item">
        <img src="${p.image}" alt="">
        <div class="ci-info">
          <strong>${p.name}</strong>
          <span>${fmt(p.price)}</span>
          <div class="qty">
            <button data-inc="${id}">+</button><span>${qty}</span><button data-dec="${id}">−</button>
          </div>
        </div>
        <button class="icon-btn" data-remove="${id}">🗑️</button>
      </div>`;
        })
        .join("")
    : `<p class="empty">السلة فاضية</p>`;
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1800);
}

const openCart = () => document.body.classList.add("cart-open");
const closeCart = () => document.body.classList.remove("cart-open");

document.addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.cat) { activeCategory = d.cat; renderFilters(); renderProducts(); }
  if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; saveCart(); toast("✔ اتضاف للسلة"); }
  if (d.inc) { cart[d.inc]++; saveCart(); }
  if (d.dec) { if (--cart[d.dec] <= 0) delete cart[d.dec]; saveCart(); }
  if (d.remove) { delete cart[d.remove]; saveCart(); }
});

$("search").addEventListener("input", renderProducts);
$("openCart").onclick = openCart;
$("closeCart").onclick = closeCart;
$("overlay").onclick = closeCart;
$("checkoutBtn").onclick = () => {
  closeCart();
  $("checkoutTotal").textContent = fmt(cartTotal() + SHIPPING);
  $("checkoutModal").hidden = false;
};
$("closeCheckout").onclick = () => ($("checkoutModal").hidden = true);
$("checkoutForm").onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const orderNo = Math.floor(100000 + Math.random() * 900000);
  $("orderMsg").textContent = `رقم الطلب: ${orderNo} — هنتواصل معاك على ${data.phone} لتأكيد الطلب.`;
  $("checkoutModal").hidden = true;
  $("successModal").hidden = false;
  cart = {};
  saveCart();
  e.target.reset();
};
$("closeSuccess").onclick = () => ($("successModal").hidden = true);
$("year").textContent = new Date().getFullYear();

renderFilters();
renderProducts();
renderCart();
