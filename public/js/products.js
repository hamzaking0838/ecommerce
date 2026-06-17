/* ── State ──────────────────────────────────────────────────── */
let allProducts  = [];
let currentCat   = 'All';
let searchQuery  = '';

/* ── Init ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('home');
  loadCategories();
  loadProducts();

  const searchInput = document.getElementById('heroSearch');
  const searchBtn   = document.getElementById('searchBtn');
  if (searchInput) {
    searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') doSearch(); });
  }
  if (searchBtn) searchBtn.addEventListener('click', doSearch);
});

function doSearch() {
  searchQuery = document.getElementById('heroSearch')?.value.trim() || '';
  loadProducts();
}

/* ── Load Categories ─────────────────────────────────────────── */
async function loadCategories() {
  try {
    const res  = await fetch(`${API}/products/categories`);
    const data = await res.json();
    if (!data.success) return;
    renderFilterBar(data.categories);
  } catch (e) {
    console.error('Categories error:', e);
  }
}

function renderFilterBar(categories) {
  const bar = document.getElementById('filterBar');
  if (!bar) return;
  bar.innerHTML = categories.map(cat => `
    <button class="filter-btn ${cat === currentCat ? 'active' : ''}"
            onclick="filterByCategory('${cat}')">${cat}</button>
  `).join('');
}

function filterByCategory(cat) {
  currentCat = cat;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === cat);
  });
  loadProducts();
}

/* ── Load Products ───────────────────────────────────────────── */
async function loadProducts() {
  showSkeletons();
  try {
    const params = new URLSearchParams();
    if (currentCat && currentCat !== 'All') params.set('category', currentCat);
    if (searchQuery) params.set('search', searchQuery);

    const res  = await fetch(`${API}/products?${params}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed');
    allProducts = data.products;
    renderProducts(allProducts);
  } catch (e) {
    document.getElementById('productsGrid').innerHTML = `
      <div class="no-results">
        <div class="icon">⚠️</div>
        <h3>Could not load products</h3>
        <p>Make sure the server is running at <code>http://localhost:4000</code></p>
      </div>`;
  }
}

function showSkeletons() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = Array(8).fill('<div class="skeleton skeleton-card"></div>').join('');
}

/* ── Render Products ─────────────────────────────────────────── */
function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="icon">🔍</div>
        <h3>No products found</h3>
        <p>Try a different search or category</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map(p => productCard(p)).join('');
}

function productCard(p) {
  const stockClass = p.stock === 0 ? 'out' : p.stock < 5 ? 'low' : '';
  const stockText  = p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? `Only ${p.stock} left` : `${p.stock} in stock`;
  return `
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
        <div class="product-stock ${stockClass}">${stockText}</div>
        <div class="product-card-footer">
          <span class="product-price">${formatPrice(p.price)}</span>
          <button class="btn-add-cart"
                  onclick="event.stopPropagation(); quickAddToCart(${p.id})"
                  ${p.stock === 0 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>
            ${p.stock === 0 ? 'Sold Out' : '+ Cart'}
          </button>
        </div>
      </div>
    </div>`;
}

function quickAddToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (product) addToCart(product, 1);
}
