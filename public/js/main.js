/* ── Constants ─────────────────────────────────────────────── */
const API = 'http://localhost:4000/api';

/* ── Local Storage Helpers ──────────────────────────────────── */
function getCart() {
  try { return JSON.parse(localStorage.getItem('sz_cart') || '[]'); }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem('sz_cart', JSON.stringify(cart));
  updateCartBadge();
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('sz_user') || 'null'); }
  catch { return null; }
}
function getToken() {
  return localStorage.getItem('sz_token') || null;
}

/* ── Cart Operations ─────────────────────────────────────────── */
function addToCart(product, quantity = 1) {
  const cart = getCart();
  const idx  = cart.findIndex(i => i.product_id === product.id);
  if (idx >= 0) {
    cart[idx].quantity += quantity;
  } else {
    cart.push({
      product_id: product.id,
      name:       product.name,
      price:      parseFloat(product.price),
      image_url:  product.image_url,
      quantity
    });
  }
  saveCart(cart);
  showToast(`"${product.name}" added to cart! 🛒`, 'success');
}

function updateCartBadge() {
  const cart  = getCart();
  const total = cart.reduce((s, i) => s + i.quantity, 0);
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = total;
    el.classList.toggle('show', total > 0);
  });
}

/* ── Toast Notification ──────────────────────────────────────── */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ── Logout ─────────────────────────────────────────────────── */
function logout() {
  localStorage.removeItem('sz_user');
  localStorage.removeItem('sz_token');
  showToast('Logged out successfully', 'info');
  setTimeout(() => window.location.href = '/login.html', 800);
}

/* ── Render Navbar ───────────────────────────────────────────── */
function renderNavbar(activePage = '') {
  const user = getCurrentUser();
  const cart = getCart();
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const nav = document.getElementById('navbar');
  if (!nav) return;

  nav.innerHTML = `
    <nav class="navbar">
      <a href="/index.html" class="navbar-logo">
        <span>🛒</span> ShopZone
      </a>
      <div class="navbar-links">
        <a href="/index.html" ${activePage==='home'?'class="active"':''}>Home</a>
        <a href="/index.html" ${activePage==='products'?'class="active"':''}>Products</a>
        <a href="/cart.html" ${activePage==='cart'?'class="active"':''}>Cart</a>
        ${user ? `<a href="/orders.html" ${activePage==='orders'?'class="active"':''}>My Orders</a>` : ''}
      </div>
      <div class="navbar-right">
        <a href="/cart.html" class="cart-btn">
          🛒 Cart
          <span class="cart-badge ${cartCount>0?'show':''}">${cartCount}</span>
        </a>
        ${user
          ? `<div class="user-chip"><div class="avatar">${user.name[0].toUpperCase()}</div>${user.name.split(' ')[0]}</div>
             <button class="btn-logout" onclick="logout()">Logout</button>`
          : `<a href="/login.html" class="btn-nav-login">Login</a>
             <a href="/register.html" class="btn-nav-primary">Register</a>`
        }
      </div>
    </nav>
  `;
}

/* ── Stars helper ────────────────────────────────────────────── */
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

/* ── Format price ────────────────────────────────────────────── */
function formatPrice(price) {
  return `$${parseFloat(price).toFixed(2)}`;
}

/* ── Auth guard: redirect if not logged in ────────────────────── */
function requireAuth(redirectTo = '/login.html') {
  if (!getCurrentUser()) {
    showToast('Please login to continue', 'warning');
    setTimeout(() => window.location.href = redirectTo, 800);
    return false;
  }
  return true;
}

/* ── Init on load ───────────────────────────────────────── */
updateCartBadge();
loadChatbot();

/* ── Load Chatbot Global Widget ──────────────────────────────── */
function loadChatbot() {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/css/chatbot.css?v=3';
  document.head.appendChild(css);
  
  const script = document.createElement('script');
  script.src = '/js/chatbot.js?v=3';
  document.body.appendChild(script);
}
