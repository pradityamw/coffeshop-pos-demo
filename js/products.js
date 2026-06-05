/* Products Inventory CRUD Controller */

const ProductsView = {
  activeCategory: 'All',
  searchQuery: '',
  activeSort: 'name-asc',
  selectedImageBase64: '', // Base64 cache for form upload

  render() {
    return `
      <div class="products-wrapper">
        
        <!-- Filters & Actions Header bar -->
        <div class="products-actions-bar">
          <div class="action-filters-group">
            <div class="search-input-wrapper">
              <i data-lucide="search"></i>
              <input type="text" id="prod-search" class="form-control" placeholder="Search product by name..." oninput="ProductsView.handleSearch(event)">
            </div>
            
            <select id="prod-filter-cat" class="form-control" style="width: 160px;" onchange="ProductsView.handleCategoryFilter(event)">
              <option value="All">All Categories</option>
              <option value="Coffee">Coffee</option>
              <option value="Non Coffee">Non Coffee</option>
              <option value="Tea">Tea</option>
              <option value="Dessert">Dessert</option>
              <option value="Food">Food</option>
            </select>

            <select id="prod-sort" class="form-control" style="width: 180px;" onchange="ProductsView.handleSort(event)">
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-asc">Stock: Low to High</option>
              <option value="stock-desc">Stock: High to Low</option>
            </select>
          </div>

          <button class="btn btn-primary" onclick="ProductsView.openAddModal()">
            <i data-lucide="plus"></i>
            <span>Add Product</span>
          </button>
        </div>

        <!-- Inventory List Table -->
        <div class="table-container">
          <table class="pos-table">
            <thead>
              <tr>
                <th style="width: 80px;">Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th style="width: 120px;">Price</th>
                <th style="width: 120px;">Stock</th>
                <th style="width: 120px; text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody id="products-table-rows">
              <!-- Rendered via JS -->
            </tbody>
          </table>
        </div>

      </div>

      <!-- Add/Edit Product Modal Overlay -->
      <div id="product-form-modal" class="modal-overlay" onclick="ProductsView.closeModal(event)">
        <div class="modal-container">
          <div class="modal-header">
            <h3 class="modal-title" id="prod-modal-title">Add New Product</h3>
            <button class="modal-close" onclick="document.getElementById('product-form-modal').classList.remove('active')">
              <i data-lucide="x"></i>
            </button>
          </div>
          <form id="product-form" onsubmit="ProductsView.submitProduct(event)">
            <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px;">
              <input type="hidden" id="form-prod-id">

              <!-- Product Name -->
              <div class="form-group">
                <label class="form-label" for="form-prod-name">Product Name</label>
                <input type="text" id="form-prod-name" class="form-control" required placeholder="e.g. Hazelnut Frappe">
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
                <!-- Category selection -->
                <div class="form-group">
                  <label class="form-label" for="form-prod-cat">Category</label>
                  <select id="form-prod-cat" class="form-control" required>
                    <option value="Coffee">Coffee</option>
                    <option value="Non Coffee">Non Coffee</option>
                    <option value="Tea">Tea</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Food">Food</option>
                  </select>
                </div>

                <!-- Price Input -->
                <div class="form-group">
                  <label class="form-label" for="form-prod-price">Price ($)</label>
                  <input type="number" step="0.01" min="0" id="form-prod-price" class="form-control" required placeholder="0.00">
                </div>
              </div>

              <!-- Stock Input -->
              <div class="form-group">
                <label class="form-label" for="form-prod-stock">Stock Quantity</label>
                <input type="number" min="0" id="form-prod-stock" class="form-control" required placeholder="0">
              </div>

              <!-- Base64 Image Drag/Drop Box -->
              <div class="form-group">
                <label class="form-label">Product Image</label>
                <div class="image-upload-wrapper">
                  <div class="image-upload-preview" id="form-image-preview">
                    <i data-lucide="image" style="width: 28px; height: 28px; color: var(--text-muted);"></i>
                  </div>
                  <div>
                    <span style="font-size: 13px; font-weight: 600; color: var(--color-primary);">Click to upload file</span>
                    <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">JPG, PNG, WebP or SVG format</p>
                  </div>
                  <input type="file" id="form-image-file" class="image-upload-file" accept="image/*" onchange="ProductsView.handleImageUpload(event)">
                </div>
              </div>

            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="document.getElementById('product-form-modal').classList.remove('active')">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Product</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  init() {
    this.activeCategory = 'All';
    this.searchQuery = '';
    this.activeSort = 'name-asc';
    this.selectedImageBase64 = '';

    this.renderProductsTable();
  },

  handleSearch(e) {
    this.searchQuery = e.target.value.toLowerCase().trim();
    this.renderProductsTable();
  },

  handleCategoryFilter(e) {
    this.activeCategory = e.target.value;
    this.renderProductsTable();
  },

  handleSort(e) {
    this.activeSort = e.target.value;
    this.renderProductsTable();
  },

  renderProductsTable() {
    const products = Database.getProducts();
    const tbody = document.getElementById('products-table-rows');
    if (!tbody) return;

    let filtered = products;

    // Apply category filter
    if (this.activeCategory !== 'All') {
      filtered = filtered.filter(p => p.category === this.activeCategory);
    }

    // Apply search filter
    if (this.searchQuery) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(this.searchQuery));
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (this.activeSort === 'name-asc') return a.name.localeCompare(b.name);
      if (this.activeSort === 'name-desc') return b.name.localeCompare(a.name);
      if (this.activeSort === 'price-asc') return a.price - b.price;
      if (this.activeSort === 'price-desc') return b.price - a.price;
      if (this.activeSort === 'stock-asc') return a.stock - b.stock;
      if (this.activeSort === 'stock-desc') return b.stock - a.stock;
      return 0;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="color: var(--text-muted); padding: 48px 0;">
            <i data-lucide="archive" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width: 1.5; color: var(--border-color);"></i>
            <p>No products found matching active query</p>
          </td>
        </tr>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    tbody.innerHTML = filtered.map(prod => `
      <tr>
        <td>
          <div class="product-row-image">
            <img src="${prod.image}" alt="${prod.name}">
          </div>
        </td>
        <td style="font-weight: 700; color: var(--text-main);">${prod.name}</td>
        <td><span class="badge badge-info">${prod.category}</span></td>
        <td style="font-weight: 600;">${currency}${prod.price.toFixed(2)}</td>
        <td>
          <span style="font-weight: 700;" class="${prod.stock <= 5 ? 'badge badge-danger' : ''}">
            ${prod.stock} items
          </span>
        </td>
        <td style="text-align: right;">
          <div style="display: inline-flex; gap: 8px;">
            <button class="table-action-btn edit" onclick="ProductsView.openEditModal('${prod.id}')" title="Edit Product">
              <i data-lucide="edit-3" style="width: 16px; height: 16px;"></i>
            </button>
            <button class="table-action-btn delete" onclick="ProductsView.confirmDelete('${prod.id}')" title="Delete Product">
              <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (window.lucide) window.lucide.createIcons();
  },

  openAddModal() {
    this.selectedImageBase64 = '';
    document.getElementById('form-prod-id').value = '';
    document.getElementById('form-prod-name').value = '';
    document.getElementById('form-prod-price').value = '';
    document.getElementById('form-prod-stock').value = '';
    document.getElementById('form-prod-cat').value = 'Coffee';
    
    document.getElementById('prod-modal-title').textContent = 'Add New Product';
    
    // Reset image preview
    document.getElementById('form-image-preview').innerHTML = `<i data-lucide="image" style="width: 28px; height: 28px; color: var(--text-muted);"></i>`;
    if (window.lucide) window.lucide.createIcons();

    document.getElementById('product-form-modal').classList.add('active');
  },

  openEditModal(id) {
    const products = Database.getProducts();
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    this.selectedImageBase64 = '';
    document.getElementById('form-prod-id').value = prod.id;
    document.getElementById('form-prod-name').value = prod.name;
    document.getElementById('form-prod-price').value = prod.price;
    document.getElementById('form-prod-stock').value = prod.stock;
    document.getElementById('form-prod-cat').value = prod.category;

    document.getElementById('prod-modal-title').textContent = 'Edit Product';

    // Image preview
    document.getElementById('form-image-preview').innerHTML = `<img src="${prod.image}" alt="Preview">`;

    document.getElementById('product-form-modal').classList.add('active');
  },

  handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Verify size (limit to 1MB to avoid local storage overflow)
    if (file.size > 1024 * 1024) {
      Toast.show('Image size exceeds 1MB limit!', 'danger');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      this.selectedImageBase64 = evt.target.result;
      document.getElementById('form-image-preview').innerHTML = `<img src="${this.selectedImageBase64}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  },

  submitProduct(e) {
    e.preventDefault();

    const id = document.getElementById('form-prod-id').value;
    const name = document.getElementById('form-prod-name').value.trim();
    const price = parseFloat(document.getElementById('form-prod-price').value) || 0;
    const stock = parseInt(document.getElementById('form-prod-stock').value) || 0;
    const category = document.getElementById('form-prod-cat').value;

    const updatedProd = {
      name,
      price,
      stock,
      category
    };

    if (id) {
      updatedProd.id = id;
    }

    if (this.selectedImageBase64) {
      updatedProd.image = this.selectedImageBase64;
    }

    Database.saveProduct(updatedProd);
    Toast.show('Product saved successfully!', 'success');
    
    document.getElementById('product-form-modal').classList.remove('active');
    this.renderProductsTable();
  },

  confirmDelete(id) {
    const products = Database.getProducts();
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    showConfirmModal('Delete Product', `Are you sure you want to delete "${prod.name}"? This action is irreversible.`, () => {
      Database.deleteProduct(id);
      Toast.show('Product deleted', 'warning');
      closeConfirmModalDirect();
      this.renderProductsTable();
    });
  },

  closeModal(e) {
    if (e.target === document.getElementById('product-form-modal')) {
      document.getElementById('product-form-modal').classList.remove('active');
    }
  }
};

Router.register('#/products', ProductsView);
