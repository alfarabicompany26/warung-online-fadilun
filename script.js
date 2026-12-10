// ============================================
// WARUNG ONLINE FADILUN — PENGATURAN TOKO
// Nomor WhatsApp dipertahankan dari file sebelumnya.
// Format nomor: kode negara tanpa tanda +.
// ============================================
const STORE_CONFIG = {
  whatsappNumber: "6285772575490",
  storeName: "Warung Online Fadilun"
};

// Tambahkan produk baru dengan menyalin salah satu objek di bawah.
const products = [
  {
    id: 1,
    name: "Madu Arsyad Original",
    category: "Madu Murni",
    price: 50000,
    emoji: "🍯",
    image: "images/madu1.jpg",
    tag: "Favorit",
    description: "Madu pilihan dengan cita rasa khas."
  },
  {
    id: 2,
    name: "Kerupuk Rajungan Cilamaya",
    category: "Kerupuk",
    price: 25000,
    emoji: "🦀",
    image: "images/kerupuk1.jpg",
    tag: "Produk Lokal",
    description: "Kerupuk rajungan renyah untuk teman santai."
  },
  {
    id: 3,
    name: "Terasi Maknyos Cilamaya",
    category: "Bumbu & Terasi",
    price: 25000,
    emoji: "🦀",
    image: "images/terasi1.jpg",
    tag: "Produk Lokal",
    description: "Terasi khas Cilamaya untuk melengkapi masakan."
  }
];

let cart = [];
let activeCategory = "Semua";
let searchTerm = "";

const $ = (selector) => document.querySelector(selector);
const rupiah = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(value);

function renderProducts() {
  const filtered = products.filter((product) => {
    const categoryMatch = activeCategory === "Semua" || product.category === activeCategory;
    const searchMatch = `${product.name} ${product.category} ${product.description}`
      .toLowerCase().includes(searchTerm);
    return categoryMatch && searchMatch;
  });

  $("#productGrid").innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-art">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <img class="product-image" src="${product.image}" alt="${product.name}"
          onerror="this.remove(); this.nextElementSibling.hidden=false">
        <span class="product-emoji" hidden aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-bottom">
          <span class="product-price">${rupiah(product.price)}</span>
          <button class="add-btn" data-add="${product.id}" aria-label="Tambah ${product.name} ke keranjang">+</button>
        </div>
      </div>
    </article>
  `).join("");

  $("#emptyState").hidden = filtered.length !== 0;
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartSubtotal").textContent = rupiah(subtotal);

  if (!cart.length) {
    $("#cartItems").innerHTML = `<div class="cart-empty"><span>🧺</span>Keranjang masih kosong.<br>Yuk, pilih produk favoritmu!</div>`;
    return;
  }

  $("#cartItems").innerHTML = cart.map((item) => `
    <div class="cart-line">
      <div class="cart-thumb">
        <img src="${item.image}" alt="" onerror="this.remove(); this.nextElementSibling.hidden=false">
        <span hidden>${item.emoji}</span>
      </div>
      <div>
        <h4>${item.name}</h4><small>${rupiah(item.price)}</small>
        <div class="qty-controls">
          <button data-qty="${item.id}" data-change="-1" aria-label="Kurangi jumlah">−</button>
          <b>${item.qty}</b>
          <button data-qty="${item.id}" data-change="1" aria-label="Tambah jumlah">+</button>
        </div>
      </div>
      <button class="remove-btn" data-remove="${item.id}">Hapus</button>
    </div>
  `).join("");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("show");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.remove("show");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function whatsappLink(message) {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

$("#productGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((item) => item.id === Number(button.dataset.add));
  if (!product) return;
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  renderCart();
  showToast(`${product.name} ditambahkan ke keranjang`);
});

$("#cartItems").addEventListener("click", (event) => {
  const qtyButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove]");

  if (qtyButton) {
    const item = cart.find((product) => product.id === Number(qtyButton.dataset.qty));
    if (item) {
      item.qty += Number(qtyButton.dataset.change);
      if (item.qty <= 0) cart = cart.filter((product) => product.id !== item.id);
    }
    renderCart();
  }

  if (removeButton) {
    cart = cart.filter((product) => product.id !== Number(removeButton.dataset.remove));
    renderCart();
    showToast("Produk dihapus dari keranjang");
  }
});

$("#cartOpen").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#drawerBackdrop").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Keranjang masih kosong");
    return;
  }
  const lines = cart.map((item) => `• ${item.name} (${item.qty} x ${rupiah(item.price)}) = ${rupiah(item.qty * item.price)}`);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const message = `Halo ${STORE_CONFIG.storeName}, saya ingin memesan:\n\n${lines.join("\n")}\n\n*Total: ${rupiah(total)}*\n\nMohon info ketersediaan produk dan ongkir. Terima kasih.`;
  window.open(whatsappLink(message), "_blank", "noopener");
});

$("#filterRow").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip === button);
  });
  renderProducts();
});

$("#searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

$("#searchFocus").addEventListener("click", () => {
  $("#searchInput").focus();
  $("#produk").scrollIntoView({ behavior: "smooth" });
});

$("#contactWa").href = whatsappLink(`Halo ${STORE_CONFIG.storeName}, saya ingin bertanya tentang produk.`);
$("#year").textContent = new Date().getFullYear();

$("#menuToggle").addEventListener("click", () => {
  const isOpen = $("#mainNav").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
  $("#menuToggle").textContent = isOpen ? "×" : "☰";
});

$("#mainNav").addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  $("#mainNav").classList.remove("open");
  $("#menuToggle").setAttribute("aria-expanded", "false");
  $("#menuToggle").textContent = "☰";
});

renderProducts();
renderCart();
