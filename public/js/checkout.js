document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('cart');
  if (!requireAuth()) return;

  const cart = getCart();
  if (!cart.length) {
    showToast('Your cart is empty!', 'warning');
    setTimeout(() => window.location.href = '/cart.html', 1000);
    return;
  }
  renderOrderSummary(cart);
  setupForm();
});

function renderOrderSummary(cart) {
  const { subtotal, tax, total } = calcTotals(cart);
  const container = document.getElementById('checkoutSummary');
  if (!container) return;

  container.innerHTML = `
    <h2>🧾 Order Summary</h2>
    <div style="display:flex;flex-direction:column;gap:.6rem;margin-bottom:1.25rem">
      ${cart.map(item => `
        <div style="display:flex;align-items:center;gap:.75rem">
          <img src="${item.image_url}" style="width:48px;height:48px;border-radius:8px;object-fit:cover"
               onerror="this.src='https://via.placeholder.com/48?text=?'">
          <div style="flex:1">
            <div style="font-size:.85rem;font-weight:600">${item.name}</div>
            <div style="font-size:.78rem;color:var(--text3)">× ${item.quantity}</div>
          </div>
          <div style="font-size:.9rem;font-weight:700">${formatPrice(item.price * item.quantity)}</div>
        </div>`).join('')}
    </div>
    <div class="divider"></div>
    <div class="summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="summary-row"><span>Tax (8%)</span><span>${formatPrice(tax)}</span></div>
    <div class="summary-row"><span>Shipping</span><span style="color:var(--success)">FREE</span></div>
    <div class="divider"></div>
    <div class="summary-row total"><span>Total</span><span>${formatPrice(total)}</span></div>`;
}

function calcTotals(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax      = subtotal * 0.08;
  const total    = subtotal + tax;
  return { subtotal, tax, total };
}

function setupForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  // Pre-fill with user info
  const user = getCurrentUser();
  if (user) {
    const nameEl = form.querySelector('#fullName');
    if (nameEl) nameEl.value = user.name || '';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('#placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Placing Order...';

    const address = [
      form.querySelector('#addressLine').value,
      form.querySelector('#city').value,
      form.querySelector('#state').value,
      form.querySelector('#zip').value
    ].filter(Boolean).join(', ');

    const cart  = getCart();
    const items = cart.map(i => ({ product_id: i.product_id, quantity: i.quantity }));

    try {
      const res  = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ items, shipping_address: address })
      });
      const data = await res.json();

      if (data.success) {
        saveCart([]);
        showToast(`Order #${data.order_id} placed successfully! 🎉`, 'success');
        document.getElementById('orderConfirmation').style.display = 'block';
        document.getElementById('confirmedOrderId').textContent = `#${data.order_id}`;
        document.getElementById('confirmedTotal').textContent    = formatPrice(data.total * 1.08);
        form.style.display = 'none';
      } else {
        showToast(data.message || 'Order failed', 'error');
        btn.disabled = false;
        btn.textContent = '✅ Place Order';
      }
    } catch {
      showToast('Network error. Please try again.', 'error');
      btn.disabled = false;
      btn.textContent = '✅ Place Order';
    }
  });
}
