document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('cart');
  renderCart();
});

function renderCart() {
  const cart      = getCart();
  const container = document.getElementById('cartContainer');

  if (!cart.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Browse our products and add something you love!</p>
        <a href="/index.html" class="btn btn-primary btn-lg" style="margin-top:1.5rem">
          🛍️ Shop Now
        </a>
      </div>`;
    return;
  }

  const { subtotal, tax, total } = calcTotals(cart);

  container.innerHTML = `
    <div class="cart-container">
      <div>
        <div class="section-title"><span></span> Cart (${cart.length} item${cart.length > 1 ? 's' : ''})</div>
        <div class="cart-items-list" id="cartItemsList">
          ${cart.map(item => cartItemHTML(item)).join('')}
        </div>
      </div>
      <div class="cart-summary">
        <h3>🧾 Order Summary</h3>
        <div class="summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
        <div class="summary-row"><span>Tax (8%)</span><span>${formatPrice(tax)}</span></div>
        <div class="summary-row"><span>Shipping</span><span style="color:var(--success)">FREE</span></div>
        <div class="divider"></div>
        <div class="summary-row total"><span>Total</span><span>${formatPrice(total)}</span></div>
        <br>
        <a href="/checkout.html" class="btn btn-primary btn-full btn-lg">
          Proceed to Checkout →
        </a>
        <a href="/index.html" class="btn btn-outline btn-full" style="margin-top:.75rem">
          Continue Shopping
        </a>
        <button class="btn btn-danger btn-full" style="margin-top:.5rem" onclick="clearCart()">
          🗑️ Clear Cart
        </button>
      </div>
    </div>`;
}

function cartItemHTML(item) {
  return `
    <div class="cart-item" id="cart-item-${item.product_id}">
      <img class="cart-item-img" src="${item.image_url}"
           onerror="this.src='https://via.placeholder.com/80?text=?'"
           alt="${item.name}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)} each</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeItemQty(${item.product_id}, -1)">−</button>
        <span class="qty-display">${item.quantity}</span>
        <button class="qty-btn" onclick="changeItemQty(${item.product_id}, 1)">+</button>
      </div>
      <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
      <button class="remove-btn" title="Remove" onclick="removeItem(${item.product_id})">✕</button>
    </div>`;
}

function calcTotals(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax      = subtotal * 0.08;
  const total    = subtotal + tax;
  return { subtotal, tax, total };
}

function changeItemQty(productId, delta) {
  const cart = getCart();
  const idx  = cart.findIndex(i => i.product_id === productId);
  if (idx < 0) return;
  cart[idx].quantity = Math.max(1, cart[idx].quantity + delta);
  saveCart(cart);
  renderCart();
}

function removeItem(productId) {
  const cart = getCart().filter(i => i.product_id !== productId);
  saveCart(cart);
  showToast('Item removed from cart', 'info');
  renderCart();
}

function clearCart() {
  if (!confirm('Clear all items from cart?')) return;
  saveCart([]);
  showToast('Cart cleared', 'info');
  renderCart();
}
