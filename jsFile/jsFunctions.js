/* =============================================================
   jsFunctions.js  —  CoreMart Shared JavaScript
   Functions: toggleMenu, toggleDarkMode, filterProducts,
              addToCart, updateQty, removeFromCart,
              renderCart, renderCompare
============================================================= */

/* ── NAV HAMBURGER ────────────────────────────────────────── */
function toggleMenu() {
  const menu = document.getElementById('nav-menu');
  if (menu) menu.classList.toggle('open');
}

/* ── DARK MODE ────────────────────────────────────────────── */
function toggleDarkMode() {
  const root = document.documentElement;
  const isDark = root.getAttribute('data-theme') === 'dark';
  root.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = isDark ? '🌙 Dark' : '☀️ Light';
}

/* Apply saved theme on every page load */
(function applyTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
})();

/* ── CART HELPERS (localStorage) ──────────────────────────── */
function getCart() {
  return JSON.parse(localStorage.getItem('cm_cart') || '[]');
}
function saveCart(cart) {
  localStorage.setItem('cm_cart', JSON.stringify(cart));
}

/* Add product to cart */
function addToCart(id, name, price) {
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price: parseFloat(price), qty: 1 });
  }
  saveCart(cart);
  showToast(`${name} added to cart!`);
  updateCartBadge();
}

/* Update quantity */
function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart(cart);
  renderCart();
}

/* Remove from cart */
function removeFromCart(id) {
  let cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCart();
  updateCartBadge();
}

/* Render cart table */
function renderCart() {
  const tbody = document.getElementById('cart-body');
  const totalEl = document.getElementById('cart-total');
  const subtotalEl = document.getElementById('cart-subtotal');
  const taxEl = document.getElementById('cart-tax');
  if (!tbody) return;

  const cart = getCart();
  if (cart.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-empty">Your cart is empty.</td></tr>';
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  let subtotal = 0;
  tbody.innerHTML = cart.map(item => {
    const line = item.price * item.qty;
    subtotal += line;
    return `<tr>
      <td style="white-space:normal">${item.name}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>
        <button class="tiny-button" onclick="updateQty('${item.id}', -1)">−</button>
        <span style="margin:0 8px">${item.qty}</span>
        <button class="tiny-button" onclick="updateQty('${item.id}', 1)">+</button>
      </td>
      <td>$${line.toFixed(2)}</td>
      <td><button class="tiny-button border-button" onclick="removeFromCart('${item.id}')">✕</button></td>
    </tr>`;
  }).join('');

  const tax = subtotal * 0.08;
  if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toFixed(2);
  if (taxEl)      taxEl.textContent      = '$' + tax.toFixed(2);
  if (totalEl)    totalEl.textContent    = '$' + (subtotal + tax).toFixed(2);
}

/* Cart badge count in nav */
function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const total = getCart().reduce((sum, i) => sum + i.qty, 0);
  badge.textContent = total > 0 ? total : '';
}

/* ── PRODUCT FILTER ───────────────────────────────────────── */
function filterProducts() {
  const cat   = document.getElementById('filter-cat')?.value   || 'all';
  const brand = document.getElementById('filter-brand')?.value || 'all';
  const price = parseFloat(document.getElementById('filter-price')?.value || 999999);

  document.querySelectorAll('.product-card').forEach(card => {
    const cardCat   = card.dataset.cat   || '';
    const cardBrand = card.dataset.brand || '';
    const cardPrice = parseFloat(card.dataset.price || 0);

    const matchCat   = cat   === 'all' || cardCat   === cat;
    const matchBrand = brand === 'all' || cardBrand === brand;
    const matchPrice = cardPrice <= price;

    card.style.display = (matchCat && matchBrand && matchPrice) ? 'flex' : 'none';
  });
}

/* Reset filters */
function resetFilters() {
  ['filter-cat','filter-brand','filter-price'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = el.options ? 'all' : '';
  });
  document.querySelectorAll('.product-card').forEach(c => c.style.display = 'flex');
}

/* ── TOAST NOTIFICATION ───────────────────────────────────── */
function showToast(msg) {
  let toast = document.getElementById('cm-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'cm-toast';
    toast.style.cssText = `
      position:fixed; bottom:28px; right:28px; z-index:9999;
      background:var(--brand-accent-color); color:#fff;
      padding:13px 22px; border-radius:8px;
      font-family:'Inter',sans-serif; font-size:0.9rem; font-weight:600;
      box-shadow:0 6px 20px rgba(0,0,0,0.2);
      transition:opacity 0.4s ease; opacity:0;`;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2600);
}

/* ── COMPARE TABLE ────────────────────────────────────────── */
function renderCompare() {
  const tbody = document.getElementById('compare-body');
  if (!tbody) return;
  const products = [
    { name:'Intel Core i9-13900K', cat:'CPU', brand:'Intel', price:'$579', cores:'24', freq:'3.0 GHz', tdp:'125W', socket:'LGA1700', score:'98' },
    { name:'AMD Ryzen 9 7950X',    cat:'CPU', brand:'AMD',   price:'$549', cores:'16', freq:'4.5 GHz', tdp:'170W', socket:'AM5',    score:'95' },
    { name:'NVIDIA RTX 4090',      cat:'GPU', brand:'NVIDIA',price:'$1599',cores:'—',  freq:'2.23GHz', tdp:'450W', socket:'PCIe 4', score:'100' },
  ];
  const specs = ['name','cat','brand','price','cores','freq','tdp','socket','score'];
  const labels = ['Product','Category','Brand','Price','Cores / CUs','Base Freq','TDP','Socket / Slot','Score'];
  tbody.innerHTML = specs.map((s,i) =>
    `<tr>
      <td><strong>${labels[i]}</strong></td>
      ${products.map(p => `<td>${p[s]}</td>`).join('')}
    </tr>`
  ).join('');
}

/* Run on load */
window.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCart();
  renderCompare();
});
