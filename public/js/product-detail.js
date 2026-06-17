let currentProduct = null;
let qty = 1;

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('products');
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { window.location.href = '/index.html'; return; }
  loadProduct(id);
});

async function loadProduct(id) {
  const container = document.getElementById('productDetailContent');
  container.innerHTML = '<div class="spinner-wrap"><div class="spinner"></div></div>';

  try {
    const [detailRes, relatedRes, reviewsRes] = await Promise.all([
      fetch(`${API}/products/${id}`),
      fetch(`${API}/products/${id}/related`),
      fetch(`${API}/reviews/product/${id}`)
    ]);
    const detailData  = await detailRes.json();
    const relatedData = await relatedRes.json();
    const reviewsData = await reviewsRes.ok ? await reviewsRes.json() : [];

    if (!detailData.success) throw new Error('Not found');
    currentProduct = detailData.product;
    renderDetail(currentProduct);
    if (relatedData.success && relatedData.products.length) {
      renderRelated(relatedData.products);
    }
    
    renderReviews(reviewsData);
    setupReviewForm(id);
  } catch (err) {
    console.error(err);
    container.innerHTML = `
      <div class="no-results" style="grid-column:1/-1">
        <div class="icon">😕</div>
        <h3>Product not found</h3>
        <a href="/index.html" class="btn btn-primary" style="margin-top:1rem">Back to Home</a>
      </div>`;
  }
}

function renderDetail(p) {
  document.title = `${p.name} — ShopZone`;
  const stockClass = p.stock === 0 ? 'out' : p.stock < 5 ? 'low' : '';
  const stockText  = p.stock === 0 ? 'Out of Stock' : `${p.stock} in stock`;

  document.getElementById('productDetailContent').innerHTML = `
    <div class="product-detail-grid">
      <div class="product-detail-img">
        <img src="${p.image_url}" alt="${p.name}"
             onerror="this.src='https://via.placeholder.com/600x450?text=No+Image'">
      </div>
      <div class="product-detail-info">
        <span class="product-detail-category">${p.category}</span>
        <h1 class="product-detail-name">${p.name}</h1>
        <div class="product-detail-rating">
          <span class="stars" style="font-size:1.1rem">${renderStars(p.rating)}</span>
          <span style="color:var(--text2);font-size:.9rem">${parseFloat(p.rating).toFixed(1)} / 5.0</span>
        </div>
        <div class="product-detail-price">${formatPrice(p.price)}</div>
        <p class="product-detail-desc">${p.description}</p>
        <div class="product-detail-stock">
          <span class="stock-indicator ${stockClass}"></span>
          <span style="color:var(--text2)">${stockText}</span>
        </div>
        ${p.stock > 0 ? `
        <div class="qty-selector">
          <label>Quantity:</label>
          <div class="qty-controls">
            <button onclick="changeQty(-1)">−</button>
            <input type="number" id="qtyInput" value="1" min="1" max="${p.stock}"
                   onchange="qty = Math.max(1, Math.min(${p.stock}, parseInt(this.value)||1)); this.value=qty">
            <button onclick="changeQty(1)">+</button>
          </div>
        </div>
        <div class="detail-actions">
          <button class="btn btn-primary btn-lg" onclick="addToCartDetail()">
            🛒 Add to Cart
          </button>
          <a href="/cart.html" class="btn btn-outline btn-lg">View Cart</a>
        </div>` : `
        <button class="btn btn-outline btn-lg" disabled>Out of Stock</button>`}
      </div>
    </div>`;
}

function changeQty(delta) {
  if (!currentProduct) return;
  qty = Math.max(1, Math.min(currentProduct.stock, qty + delta));
  const inp = document.getElementById('qtyInput');
  if (inp) inp.value = qty;
}

function addToCartDetail() {
  if (!currentProduct) return;
  addToCart(currentProduct, qty);
}

function renderRelated(products) {
  const section = document.getElementById('relatedSection');
  if (!section) return;
  section.innerHTML = `
    <div class="section-title"><span></span> Related Products</div>
    <div class="products-grid">
      ${products.map(p => `
        <div class="product-card" onclick="window.location.href='/product.html?id=${p.id}'">
          <div class="product-img-wrap">
            <img src="${p.image_url}" alt="${p.name}" loading="lazy"
                 onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
            <span class="product-category-badge">${p.category}</span>
          </div>
          <div class="product-card-body">
            <div class="product-card-name">${p.name}</div>
            <div class="product-rating">
              <span class="stars">${renderStars(p.rating)}</span>
              <span class="rating-val">${parseFloat(p.rating).toFixed(1)}</span>
            </div>
            <div class="product-card-footer">
              <span class="product-price">${formatPrice(p.price)}</span>
              <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart(${JSON.stringify(p).replace(/"/g,'&quot;')})">
                + Cart
              </button>
            </div>
          </div>
        </div>`).join('')}
    </div>`;
}

function renderReviews(reviews) {
  const container = document.getElementById('reviewsList');
  if (!container) return;
  
  if (reviews.length === 0) {
    container.innerHTML = '<p style="color:var(--text2)">No reviews yet. Be the first to review!</p>';
    return;
  }
  
  container.innerHTML = reviews.map(r => `
    <div style="background: var(--surface); padding: 1rem; border-radius: var(--radius); margin-bottom: 1rem; border: 1px solid var(--border);">
      <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
        <strong>${r.user_name}</strong>
        <span style="color:var(--text2); font-size:0.85rem;">${new Date(r.created_at).toLocaleDateString()}</span>
      </div>
      <div style="margin-bottom:0.5rem;"><span class="stars">${renderStars(r.rating)}</span></div>
      <p style="margin:0; color:var(--text2);">${r.comment || ''}</p>
    </div>
  `).join('');
}

function setupReviewForm(productId) {
  const token = getToken();
  if (token) {
    const prompt = document.getElementById('loginPrompt');
    if (prompt) prompt.style.display = 'none';
    const formCont = document.getElementById('reviewFormContainer');
    if (formCont) formCont.style.display = 'block';
  }
  
  const form = document.getElementById('reviewForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rating = document.getElementById('reviewRating').value;
      const comment = document.getElementById('reviewComment').value;
      
      try {
        const res = await fetch(`${API}/reviews/product/${productId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ rating, comment })
        });
        const data = await res.json();
        
        if (res.ok) {
          alert('Review submitted!');
          window.location.reload();
        } else {
          alert(data.message || 'Error submitting review');
        }
      } catch (err) {
        alert('Error submitting review');
      }
    });
  }
}

