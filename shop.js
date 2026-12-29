import { db } from "./firebase-config.js";
import { collection, doc, getDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const CONFIG = {
    storeName: "OFFTHREAD",
    whatsappNumbers: [
        "918838016064",
        "916385393811" // Add your second number here
    ],
    currency: "₹",
    heroPhotos: [] // your own pictures, e.g. ["photos/1.jpg", "photos/2.jpg"]. Empty = item photos
};
const $ = id => document.getElementById(id);
const state = { category: "All", size: "All", search: "" };
let products = [];
let cart = JSON.parse(localStorage.getItem("boxy_thrift_cart") || "[]");
let modalId = null;

const saveCart = () => localStorage.setItem("boxy_thrift_cart", JSON.stringify(cart));
const openCart = () => { $("drawer").classList.add("open"); $("overlay").classList.add("open"); };
const closeCart = () => { $("drawer").classList.remove("open"); $("overlay").classList.remove("open"); };
const closeModal = () => { $("modal").classList.remove("open"); modalId = null; };

// Items come from the database: when the owner adds one, it shows up here by itself
onSnapshot(query(collection(db, "products"), orderBy("createdAt", "desc")), snap => {
  products = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  if (!products.some(p => p.category === state.category)) state.category = "All";
  cart = cart.filter(id => products.some(p => p.id === id && !p.sold));
  saveCart(); renderHero(); renderChips(); renderProducts(); renderCart();
});

// Rolling photos behind the headline
function renderHero() {
  let pics = CONFIG.heroPhotos.length ? CONFIG.heroPhotos
    : products.filter(p => !p.sold).slice(0, 10).map(p => p.img);
  while (pics.length && pics.length < 8) pics = [...pics, ...pics]; // enough to fill wide screens
  $("heroRoll").style.animationDuration = pics.length * 6 + "s"; // bigger number = slower
  $("heroRoll").innerHTML = [...pics, ...pics].map(src => `<img src="${src}" alt="">`).join("");
}

function renderChips() {
  const cats = ["All", ...new Set(products.map(p => p.category))];
  $("chips").innerHTML = cats.map(c => `<button class="chip ${c === state.category ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}

function renderProducts() {
  const q = state.search.trim().toLowerCase();
  const list = products.filter(p =>
    (state.category === "All" || p.category === state.category) &&
    (state.size === "All" || p.size === state.size) &&
    (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
  $("grid").innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="thumb"><img src="${p.img}" alt="${p.name}" loading="lazy" data-view="${p.id}" /><span class="badge">${p.sold ? "Sold" : "Only 1 left"}</span></div>
      <div class="card-body">
        <div class="cat">${p.category}</div>
        <h3>${p.name}</h3>
        <p class="meta">Size ${p.size} · ${p.condition}</p>
        <div class="price-row">
          <span class="price">${CONFIG.currency}${p.price}</span>
          <button class="add-btn" data-add="${p.id}" ${p.sold ? "disabled" : ""}>Add</button>
        </div>
        <button class="view-btn" data-view="${p.id}">View photos & measurements</button>
      </div>
    </article>`).join("") : `<p class="empty">No products match your filters.</p>`;
}

function addToCart(id) {
  if (cart.includes(id)) return alert("This is a 1-of-1 item and is already in your cart.");
  cart.push(id); saveCart(); renderCart(); openCart();
}

function renderCart() {
  const items = cart.map(id => products.find(p => p.id === id)).filter(Boolean);
  $("cartCount").textContent = items.length;
  $("cartItems").innerHTML = items.length ? items.map(p => `
    <div class="cart-item">
      <img src="${p.img}" alt="${p.name}" />
      <div><h4>${p.name}</h4><p>Size ${p.size} · ${CONFIG.currency}${p.price}</p></div>
      <button class="remove-btn" data-remove="${p.id}">Remove</button>
    </div>`).join("") : `<p class="empty">Your cart is empty.</p>`;
  $("cartTotal").textContent = CONFIG.currency + items.reduce((s, p) => s + p.price, 0);
}

// Photos in the popup
let photos = [], photoAt = 0;

function showPhoto(n) {
  photoAt = (n + photos.length) % photos.length; // goes round from last to first
  $("modalImg").src = photos[photoAt];
  [...$("modalThumbs").children].forEach((t, i) => t.classList.toggle("on", i === photoAt));
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("hide", photos.length < 2));
}

// Extra photos load only when a customer opens the item
function loadPhotos(p) {
  photos = [p.img];
  $("modalThumbs").innerHTML = "";
  showPhoto(0);
  getDoc(doc(db, "products", p.id + "_more")).then(s => {
    if (modalId !== p.id || !s.exists()) return;
    photos = [p.img, ...s.data().imgs];
    $("modalThumbs").innerHTML = photos.map((src, i) => `<img src="${src}" alt="Photo ${i + 1}">`).join("");
    showPhoto(0);
  });
}

function openModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  modalId = id;
  $("modalImg").src = p.img; $("modalImg").alt = p.name;
  loadPhotos(p);
  $("modalCat").textContent = p.category;
  $("modalName").textContent = p.name;
  $("modalMeta").textContent = `Size ${p.size} · ${p.condition}`;
  $("modalMeasure").textContent = p.measure;
  $("modalFlaw").textContent = `Flaw: ${p.flaw}`;
  $("modalPrice").textContent = CONFIG.currency + p.price;
  $("modalAdd").disabled = !!p.sold;
  $("modal").classList.add("open");
}

function checkout() {
  const items = cart.map(id => products.find(p => p.id === id)).filter(Boolean);
  if (!items.length) return alert("Your cart is empty.");
  const total = items.reduce((s, p) => s + p.price, 0);
  const msg = [
    `Hi ${CONFIG.storeName}, I want to order:`,
    ...items.map((p, i) => `${i + 1}. ${p.name} — ${CONFIG.currency}${p.price} (Size ${p.size})`),
    `Total: ${CONFIG.currency}${total}`, "", "Name:", "Address:", "Phone:"
  ].join("\n");
  window.open(`https://wa.me/${CONFIG.whatsappNumbers[0].replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank");
}

$("search").oninput = e => { state.search = e.target.value; renderProducts(); };
$("sizeFilter").onchange = e => { state.size = e.target.value; renderProducts(); };
$("chips").onclick = e => { if (e.target.dataset.cat) { state.category = e.target.dataset.cat; renderChips(); renderProducts(); } };
$("grid").onclick = e => { const d = e.target.dataset; if (d.add) addToCart(d.add); if (d.view) openModal(d.view); };
$("cartItems").onclick = e => { const id = e.target.dataset.remove; if (id) { cart = cart.filter(x => x !== id); saveCart(); renderCart(); } };
$("openCart").onclick = openCart;
$("closeCart").onclick = closeCart;
$("overlay").onclick = closeCart;
$("checkoutBtn").onclick = checkout;
$("modalThumbs").onclick = e => {
  const i = [...$("modalThumbs").children].indexOf(e.target);
  if (i >= 0) showPhoto(i);
};
$("prevPhoto").onclick = () => showPhoto(photoAt - 1);
$("nextPhoto").onclick = () => showPhoto(photoAt + 1);
// swipe on phones
let startX = 0;
$("modalImg").ontouchstart = e => startX = e.touches[0].clientX;
$("modalImg").ontouchend = e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 40) showPhoto(photoAt + (dx < 0 ? 1 : -1));
};
$("modalClose").onclick = closeModal;
$("modal").onclick = e => { if (e.target === $("modal")) closeModal(); };
$("modalAdd").onclick = () => { if (modalId) { addToCart(modalId); closeModal(); } };
renderCart();

renderHero();