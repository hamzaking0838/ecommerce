document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    showToast('Unauthorized access', 'error');
    window.location.href = '/login.html';
    return;
  }
  
  document.getElementById('adminLayout').style.display = 'grid';
  loadOrders();
});

function switchTab(tabId) {
  document.querySelectorAll('.admin-section').forEach(sec => sec.style.display = 'none');
  document.querySelectorAll('.admin-nav a').forEach(link => link.classList.remove('active'));
  
  document.getElementById(`sec-${tabId}`).style.display = 'block';
  document.querySelector(`a[href="#${tabId}"]`).classList.add('active');
  
  if (tabId === 'orders') loadOrders();
  if (tabId === 'products') loadProducts();
  if (tabId === 'users') loadUsers();
}

/* ── ORDERS ────────────────────────────────────────────── */
async function loadOrders() {
  const tbody = document.querySelector('#ordersTable tbody');
  tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Loading...</td></tr>';
  
  try {
    const res = await fetch(`${API}/admin/orders`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
    const data = await res.json();
    if (!data.success) throw new Error();
    
    tbody.innerHTML = data.orders.map(o => `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>
          <div style="font-weight:600">${o.customer_name}</div>
          <div style="font-size:.8rem;color:var(--text3)">${o.customer_email}</div>
        </td>
        <td style="font-weight:700;color:var(--accent)">${formatPrice(o.total_amount)}</td>
        <td>
          <select class="form-control" style="padding:.3rem .5rem; font-size:.8rem; width:120px;" 
                  onchange="updateOrderStatus(${o.id}, this.value)">
            <option value="Pending" ${o.status==='Pending'?'selected':''}>Pending</option>
            <option value="Processing" ${o.status==='Processing'?'selected':''}>Processing</option>
            <option value="Shipped" ${o.status==='Shipped'?'selected':''}>Shipped</option>
            <option value="Delivered" ${o.status==='Delivered'?'selected':''}>Delivered</option>
            <option value="Cancelled" ${o.status==='Cancelled'?'selected':''}>Cancelled</option>
          </select>
        </td>
        <td>${new Date(o.created_at).toLocaleDateString()}</td>
        <td>
          <button class="action-btn" onclick="alert('Order items view not fully implemented\\nAddress: ${o.shipping_address}')">View</button>
        </td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--danger)">Error loading orders</td></tr>';
  }
}

async function updateOrderStatus(id, status) {
  try {
    const res = await fetch(`${API}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) showToast('Order status updated', 'success');
    else showToast('Failed to update status', 'error');
  } catch {
    showToast('Network error', 'error');
  }
}

/* ── PRODUCTS ──────────────────────────────────────────── */
let currentProducts = [];

async function loadProducts() {
  const tbody = document.querySelector('#productsTable tbody');
  tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Loading...</td></tr>';
  
  try {
    const res = await fetch(`${API}/admin/products`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
    const data = await res.json();
    if (!data.success) throw new Error();
    
    currentProducts = data.products;
    tbody.innerHTML = data.products.map(p => `
      <tr>
        <td>
          <div class="flex-center">
            <img src="${p.image_url}" style="width:40px;height:40px;border-radius:6px;object-fit:cover" onerror="this.src='https://via.placeholder.com/40?text=?'">
            <span style="font-size:.8rem;color:var(--text3)">#${p.id}</span>
          </div>
        </td>
        <td style="font-weight:600;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</td>
        <td style="font-weight:700">${formatPrice(p.price)}</td>
        <td><span style="color:${p.stock===0?'var(--danger)':'inherit'}">${p.stock}</span></td>
        <td><span style="background:var(--card-hover);padding:.2rem .6rem;border-radius:50px;font-size:.8rem">${p.category}</span></td>
        <td>
          <div class="flex-center">
            <button class="action-btn" onclick="editProduct(${p.id})">Edit</button>
            <button class="action-btn action-btn-danger" onclick="deleteProduct(${p.id})">Del</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--danger)">Error loading products</td></tr>';
  }
}

// Modal Logic
function openProductModal() {
  document.getElementById('productForm').reset();
  document.getElementById('prodId').value = '';
  document.getElementById('productModalTitle').textContent = 'Add New Product';
  document.getElementById('productModalOverlay').classList.add('show');
}

function closeProductModal() {
  document.getElementById('productModalOverlay').classList.remove('show');
}

function editProduct(id) {
  const p = currentProducts.find(x => x.id === id);
  if (!p) return;
  
  document.getElementById('prodId').value = p.id;
  document.getElementById('prodName').value = p.name;
  document.getElementById('prodPrice').value = p.price;
  document.getElementById('prodStock').value = p.stock;
  document.getElementById('prodCategory').value = p.category;
  document.getElementById('prodImage').value = p.image_url || '';
  document.getElementById('prodDesc').value = p.description || '';
  
  document.getElementById('productModalTitle').textContent = 'Edit Product';
  document.getElementById('productModalOverlay').classList.add('show');
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('prodId').value;
  const payload = {
    name: document.getElementById('prodName').value,
    price: document.getElementById('prodPrice').value,
    stock: document.getElementById('prodStock').value,
    category: document.getElementById('prodCategory').value,
    image_url: document.getElementById('prodImage').value,
    description: document.getElementById('prodDesc').value
  };
  
  const method = id ? 'PUT' : 'POST';
  const url = id ? `${API}/admin/products/${id}` : `${API}/admin/products`;
  
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      closeProductModal();
      loadProducts();
    } else {
      showToast(data.message || 'Error saving product', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
});

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  try {
    const res = await fetch(`${API}/admin/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const data = await res.json();
    if (data.success) {
      showToast('Product deleted', 'success');
      loadProducts();
    } else {
      showToast(data.message || 'Cannot delete product', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

/* ── USERS ─────────────────────────────────────────────── */
async function loadUsers() {
  const tbody = document.querySelector('#usersTable tbody');
  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Loading...</td></tr>';
  
  try {
    const res = await fetch(`${API}/admin/users`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
    const data = await res.json();
    if (!data.success) throw new Error();
    
    tbody.innerHTML = data.users.map(u => `
      <tr>
        <td><strong>#${u.id}</strong></td>
        <td style="font-weight:600">${u.name}</td>
        <td style="color:var(--text2)">${u.email}</td>
        <td>
          <span style="padding:.2rem .6rem; border-radius:50px; font-size:.75rem; font-weight:700;
                background:${u.role==='admin'?'rgba(108,99,255,.15)':'rgba(255,255,255,.05)'};
                color:${u.role==='admin'?'var(--accent)':'var(--text2)'}">
            ${u.role.toUpperCase()}
          </span>
        </td>
        <td>${new Date(u.created_at).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--danger)">Error loading users</td></tr>';
  }
}
