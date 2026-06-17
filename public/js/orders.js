document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('orders');
  if (!requireAuth()) return;
  loadOrders();
});

async function loadOrders() {
  const container = document.getElementById('ordersContainer');
  container.innerHTML = '<div class="spinner-wrap"><div class="spinner"></div></div>';

  try {
    const res  = await fetch(`${API}/orders/my`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const data = await res.json();

    if (!data.success) throw new Error(data.message);

    if (!data.orders.length) {
      container.innerHTML = `
        <div class="cart-empty">
          <div class="icon">📦</div>
          <h2>No orders yet</h2>
          <p>Place your first order and it will appear here.</p>
          <a href="/index.html" class="btn btn-primary btn-lg" style="margin-top:1.5rem">
            🛍️ Start Shopping
          </a>
        </div>`;
      return;
    }

    container.innerHTML = data.orders.map(order => orderCardHTML(order)).join('');

    // Load items for each order
    data.orders.forEach(order => loadOrderItems(order.id));

  } catch (e) {
    container.innerHTML = `
      <div class="alert alert-error">
        Failed to load orders: ${e.message}. Make sure you're logged in and the server is running.
      </div>`;
  }
}

function orderCardHTML(order) {
  const statusClass = `status-${order.status.toLowerCase()}`;
  const date = new Date(order.created_at).toLocaleDateString('en-US', {
    year:'numeric', month:'short', day:'numeric'
  });
  return `
    <div class="order-card" id="order-${order.id}">
      <div class="order-header">
        <div>
          <div class="order-id">Order <span>#${order.id}</span></div>
          <div class="order-date">${date}</div>
        </div>
        <span class="order-status ${statusClass}">${order.status}</span>
      </div>
      <div class="order-items-preview" id="thumbs-${order.id}">
        <div class="skeleton" style="width:56px;height:56px;border-radius:8px"></div>
      </div>
      <div class="order-footer">
        <span class="order-items-count">${order.item_count} item${order.item_count > 1 ? 's' : ''}</span>
        <div style="display:flex;align-items:center;gap:1rem">
          <span class="order-total">Total: <span>${formatPrice(order.total_amount)}</span></span>
          <button class="btn btn-outline btn-sm" onclick="toggleDetails(${order.id})">
            View Details
          </button>
        </div>
      </div>
      <div id="details-${order.id}" style="display:none"></div>
    </div>`;
}

async function loadOrderItems(orderId) {
  try {
    const res  = await fetch(`${API}/orders/${orderId}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const data = await res.json();
    if (!data.success) return;

    const items = data.order.items;
    // Render thumbnails
    const thumbsEl = document.getElementById(`thumbs-${orderId}`);
    if (thumbsEl) {
      thumbsEl.innerHTML = items.slice(0, 5).map(item => `
        <img class="order-item-thumb" src="${item.image_url}" alt="${item.name}"
             onerror="this.src='https://via.placeholder.com/56?text=?'">`).join('');
      if (items.length > 5) {
        thumbsEl.innerHTML += `
          <div style="width:56px;height:56px;border-radius:8px;background:var(--bg3);
               display:flex;align-items:center;justify-content:center;
               font-size:.8rem;color:var(--text3)">+${items.length-5}</div>`;
      }
    }

    // Render detail panel
    const detailEl = document.getElementById(`details-${orderId}`);
    if (detailEl) {
      detailEl.innerHTML = `
        <div class="order-items-list-detail">
          <div style="font-size:.85rem;font-weight:700;color:var(--text2);margin-bottom:.5rem">Items</div>
          ${items.map(item => `
            <div class="order-item-row">
              <img src="${item.image_url}" alt="${item.name}"
                   onerror="this.src='https://via.placeholder.com/50?text=?'">
              <div class="order-item-row-info">
                <div class="order-item-row-name">${item.name}</div>
                <div class="order-item-row-qty">Qty: ${item.quantity}</div>
              </div>
              <div class="order-item-row-price">${formatPrice(item.price_at_order * item.quantity)}</div>
            </div>`).join('')}
          <div style="padding-top:.5rem;border-top:1px solid var(--border);
               font-size:.82rem;color:var(--text3)">
            📍 ${data.order.shipping_address}
          </div>
        </div>`;
    }
  } catch { /* silently fail */ }
}

function toggleDetails(orderId) {
  const el  = document.getElementById(`details-${orderId}`);
  const btn = el.previousElementSibling.querySelector('button');
  if (el.style.display === 'none') {
    el.style.display = 'block';
    if (btn) btn.textContent = 'Hide Details';
  } else {
    el.style.display = 'none';
    if (btn) btn.textContent = 'View Details';
  }
}
