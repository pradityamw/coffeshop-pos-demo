/* POS View Controller and Keyboard Shortcuts */

const POSView = {
  cart: [],
  activeCategory: 'All',
  searchQuery: '',
  selectedPayMethod: 'Cash',
  receiptData: null, // Stores active completed receipt detail

  render() {
    return `
      <div class="pos-wrapper">
        
        <!-- Left Pane: Catalog -->
        <div class="pos-catalog">
          <div class="catalog-actions">
            <!-- Search bar -->
            <div class="search-input-wrapper">
              <i data-lucide="search"></i>
              <input type="text" id="pos-search" class="form-control" placeholder="Search product name..." oninput="POSView.handleSearch(event)">
            </div>
            
            <!-- Category Tabs Scroll -->
            <div class="category-tabs" id="pos-categories">
              <!-- Rendered via JS -->
            </div>
          </div>

          <!-- Product Cards Grid -->
          <div class="products-grid" id="pos-products-grid">
            <!-- Rendered via JS -->
          </div>
        </div>

        <!-- Right Pane: Cart Summary -->
        <div class="pos-cart-panel">
          <div class="cart-header">
            <span class="cart-title">
              <i data-lucide="shopping-bag" style="color: var(--color-primary);"></i>
              Active Order
            </span>
            <button class="cart-clear-btn" onclick="POSView.confirmClearCart()">
              <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
              Clear (F2)
            </button>
          </div>

          <div class="cart-items-container" id="pos-cart-items">
            <!-- Rendered via JS -->
          </div>

          <!-- Cart calculations and pay button -->
          <div class="cart-summary">
            <div class="summary-row">
              <span>Subtotal</span>
              <span id="pos-subtotal">$0.00</span>
            </div>
            <div class="summary-row">
              <span id="pos-tax-label">Tax (10%)</span>
              <span id="pos-tax">$0.00</span>
            </div>
            <div class="summary-row total">
              <span>Grand Total</span>
              <span id="pos-total">$0.00</span>
            </div>
            
            <button class="btn btn-primary" style="margin-top: 12px; font-size: 15px; padding: 14px;" onclick="POSView.openCheckoutModal()">
              <i data-lucide="credit-card"></i>
              <span>Pay Now (F8)</span>
            </button>
          </div>
        </div>

      </div>

      <!-- Checkout Payment Overlay Modal -->
      <div id="checkout-modal" class="modal-overlay" onclick="POSView.closeCheckoutModal(event)">
        <div class="modal-container" style="max-width: 520px;">
          <div class="modal-header">
            <h3 class="modal-title">Payment Checkout</h3>
            <button class="modal-close" onclick="document.getElementById('checkout-modal').classList.remove('active')">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body" style="padding: 20px;">
            <div style="display: flex; flex-direction: column; gap: 16px;">
              
              <!-- Total Label -->
              <div style="text-align: center; padding: 12px; background-color: var(--bg-hover); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
                <div style="font-size: 13px; color: var(--text-muted); font-weight: 500;">TOTAL PAYABLE AMOUNT</div>
                <div style="font-size: 28px; font-weight: 800; color: var(--color-primary);" id="checkout-payable-total">$0.00</div>
              </div>

              <!-- Customer Name Input -->
              <div class="form-group">
                <label class="form-label">Customer Name</label>
                <input type="text" id="checkout-cust-name" class="form-control" placeholder="Walk-in Customer">
              </div>

              <!-- Payment Method selection -->
              <div>
                <label class="form-label" style="display: block; margin-bottom: 8px;">Select Payment Method</label>
                <div class="payment-methods">
                  <button class="payment-method-btn active" id="pay-method-Cash" onclick="POSView.setPayMethod('Cash')">
                    <i data-lucide="banknote"></i>
                    <span>Cash</span>
                  </button>
                  <button class="payment-method-btn" id="pay-method-QRIS" onclick="POSView.setPayMethod('QRIS')">
                    <i data-lucide="qr-code"></i>
                    <span>QRIS (Scan)</span>
                  </button>
                  <button class="payment-method-btn" id="pay-method-Debit" onclick="POSView.setPayMethod('Debit Card')">
                    <i data-lucide="credit-card"></i>
                    <span>Debit Card</span>
                  </button>
                  <button class="payment-method-btn" id="pay-method-Credit" onclick="POSView.setPayMethod('Credit Card')">
                    <i data-lucide="wallet"></i>
                    <span>Credit Card</span>
                  </button>
                </div>
              </div>

              <!-- Dynamic Payment Details -->
              <div id="payment-dynamic-area">
                <!-- Cash detail area -->
                <div id="pay-area-Cash" class="pay-detail-pane">
                  <div class="form-group">
                    <label class="form-label">Cash Received Amount</label>
                    <input type="number" step="0.01" id="checkout-cash-received" class="form-control" style="font-size: 18px; font-weight: 700; text-align: right;" oninput="POSView.calculateCashChange()">
                  </div>
                  <!-- Quick money helpers -->
                  <div class="quick-cash-grid" id="checkout-quick-cash">
                    <!-- Added via JS -->
                  </div>
                  <!-- Change labels -->
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 14px; padding: 12px; background-color: var(--color-primary-light); border-radius: var(--radius-sm);">
                    <span style="font-weight: 600; font-size: 13px; color: var(--color-primary);">Change Cash Back:</span>
                    <span style="font-size: 20px; font-weight: 800; color: var(--color-primary);" id="checkout-change">$0.00</span>
                  </div>
                </div>

                <!-- QRIS mock code area -->
                <div id="pay-area-QRIS" class="pay-detail-pane d-none" style="text-align: center; padding: 12px 0;">
                  <div style="background-color: white; border: 1px solid var(--border-color); display: inline-block; padding: 16px; border-radius: var(--radius-md);">
                    <!-- Dynamic simulated QR Code -->
                    <div id="simulated-qris-code"></div>
                  </div>
                  <p style="font-size: 12px; color: var(--text-muted); margin-top: 10px;">Dummy QRIS Code. System automatically completes transaction on scanner simulation.</p>
                </div>

                <!-- Card details area -->
                <div id="pay-area-Card" class="pay-detail-pane d-none" style="text-align: center; padding: 24px 0;">
                  <div style="display: inline-flex; align-items: center; gap: 12px; color: var(--color-info); background-color: var(--color-info-light); padding: 16px 24px; border-radius: var(--radius-md);">
                    <i data-lucide="loader-2" class="lucide-spin" style="width: 20px; height: 20px;"></i>
                    <span style="font-weight: 600; font-size: 14px;">Awaiting card chip insert/swipe on terminal...</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="document.getElementById('checkout-modal').classList.remove('active')">Cancel</button>
            <button class="btn btn-primary" onclick="POSView.submitPaymentOrder()">Complete Purchase</button>
          </div>
        </div>
      </div>

      <!-- Receipt Success Thermal Screen Modal -->
      <div id="receipt-modal" class="modal-overlay" onclick="POSView.closeReceiptModal(event)">
        <div class="modal-container" style="max-width: 440px;">
          <div class="modal-header">
            <h3 class="modal-title">Transaction Completed</h3>
            <button class="modal-close" onclick="POSView.closeReceiptModalDirect()">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 16px;">
            
            <!-- Receipt Size Switcher -->
            <div style="display: flex; gap: 10px; justify-content: center;">
              <button class="btn btn-secondary" id="receipt-size-58" onclick="POSView.setReceiptSize('58')" style="padding: 8px 16px; font-size: 12px;">58mm Receipt</button>
              <button class="btn btn-primary" id="receipt-size-80" onclick="POSView.setReceiptSize('80')" style="padding: 8px 16px; font-size: 12px;">80mm Receipt</button>
            </div>

            <!-- Receipt Scroll Paper Preview -->
            <div class="receipt-preview-container">
              <div class="receipt-preview-paper width-80mm" id="receipt-paper-target">
                <!-- Rendered dynamically -->
              </div>
            </div>

          </div>
          <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center;">
            <button class="btn btn-secondary" onclick="POSView.closeReceiptModalDirect()">Back to POS</button>
            <button class="btn btn-primary" onclick="POSView.printReceipt()">
              <i data-lucide="printer"></i>
              Print Invoice
            </button>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    this.cart = [];
    this.activeCategory = 'All';
    this.searchQuery = '';
    this.selectedPayMethod = 'Cash';

    this.renderCategories();
    this.renderCatalog();
    this.renderCart();
    
    // Bind POS Keyboard Shortcuts
    document.removeEventListener('keydown', this.handleShortcuts);
    document.addEventListener('keydown', this.handleShortcuts);
  },

  handleShortcuts(e) {
    // Only intercept if we are on the POS route
    if (window.location.hash !== '#/pos') return;

    if (e.key === 'F1') {
      e.preventDefault();
      showShortcutGuide();
    } else if (e.key === 'F2') {
      e.preventDefault();
      POSView.confirmClearCart();
    } else if (e.key === 'F8') {
      e.preventDefault();
      POSView.openCheckoutModal();
    } else if (e.key === 'Escape') {
      // Close open modals
      document.getElementById('shortcut-modal').classList.remove('active');
      document.getElementById('checkout-modal').classList.remove('active');
      document.getElementById('receipt-modal').classList.remove('active');
      closeConfirmModalDirect();
    }
  },

  renderCategories() {
    const products = Database.getProducts();
    const categories = ['All', ...new Set(products.map(p => p.category))];
    const catContainer = document.getElementById('pos-categories');
    
    if (catContainer) {
      catContainer.innerHTML = categories.map(cat => `
        <button class="category-tab ${cat === this.activeCategory ? 'active' : ''}" onclick="POSView.setCategory('${cat}')">
          ${cat}
        </button>
      `).join('');
    }
  },

  setCategory(cat) {
    this.activeCategory = cat;
    this.renderCategories();
    this.renderCatalog();
  },

  handleSearch(e) {
    this.searchQuery = e.target.value.toLowerCase().trim();
    this.renderCatalog();
  },

  renderCatalog() {
    const products = Database.getProducts();
    const grid = document.getElementById('pos-products-grid');
    if (!grid) return;

    let filtered = products;

    // Filter category
    if (this.activeCategory !== 'All') {
      filtered = filtered.filter(p => p.category === this.activeCategory);
    }

    // Filter search query
    if (this.searchQuery) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(this.searchQuery));
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px 0; color: var(--text-muted);">
          <i data-lucide="inbox" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width: 1.5;"></i>
          <p>No products match your filter options</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    grid.innerHTML = filtered.map(prod => {
      const isLowStock = prod.stock <= 5;
      const stockBadge = prod.stock === 0 
        ? `<span class="product-pos-stock low-stock">SOLD OUT</span>`
        : `<span class="product-pos-stock ${isLowStock ? 'low-stock' : ''}">Qty: ${prod.stock}</span>`;

      return `
        <div class="product-pos-card" onclick="POSView.addToCart('${prod.id}')">
          <div class="product-pos-image">
            <img src="${prod.image}" alt="${prod.name}">
            ${stockBadge}
          </div>
          <div class="product-pos-name">${prod.name}</div>
          <div class="product-pos-footer">
            <span class="product-pos-price">${currency}${prod.price.toFixed(2)}</span>
            <span class="product-pos-add-badge">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>
            </span>
          </div>
        </div>
      `;
    }).join('');
  },

  addToCart(id) {
    const products = Database.getProducts();
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    // Check if out of stock
    if (prod.stock <= 0) {
      Toast.show('Item is out of stock!', 'danger');
      return;
    }

    const cartItem = this.cart.find(item => item.productId === id);
    if (cartItem) {
      // Validate stock
      if (cartItem.quantity >= prod.stock) {
        Toast.show(`Cannot exceed available stock (${prod.stock})`, 'warning');
        return;
      }
      cartItem.quantity += 1;
    } else {
      this.cart.push({
        productId: prod.id,
        name: prod.name,
        category: prod.category,
        price: prod.price,
        quantity: 1,
        note: ''
      });
    }

    Toast.show(`${prod.name} added to cart`, 'success', 1000);
    this.renderCart();
  },

  updateQty(productId, adjustment) {
    const item = this.cart.find(i => i.productId === productId);
    if (!item) return;

    const products = Database.getProducts();
    const prod = products.find(p => p.id === productId);

    if (adjustment > 0 && item.quantity >= prod.stock) {
      Toast.show(`Cannot exceed available stock (${prod.stock})`, 'warning');
      return;
    }

    item.quantity += adjustment;
    if (item.quantity <= 0) {
      this.cart = this.cart.filter(i => i.productId !== productId);
    }
    
    this.renderCart();
  },

  updateNote(productId, val) {
    const item = this.cart.find(i => i.productId === productId);
    if (item) {
      item.note = val;
    }
  },

  deleteItem(productId) {
    this.cart = this.cart.filter(i => i.productId !== productId);
    this.renderCart();
  },

  confirmClearCart() {
    if (this.cart.length === 0) return;
    
    showConfirmModal('Clear Active Cart', 'Are you sure you want to empty the active cart?', () => {
      this.cart = [];
      this.renderCart();
      Toast.show('Cart cleared', 'info');
      closeConfirmModalDirect();
    });
  },

  renderCart() {
    const cartContainer = document.getElementById('pos-cart-items');
    if (!cartContainer) return;

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    if (this.cart.length === 0) {
      cartContainer.innerHTML = `
        <div style="text-align: center; margin-top: 60px; color: var(--text-muted);">
          <i data-lucide="shopping-cart" style="width: 48px; height: 48px; stroke-width: 1.5; margin-bottom: 12px; color: var(--border-color);"></i>
          <p style="font-size: 13px;">Your cart is currently empty</p>
        </div>
      `;
      
      document.getElementById('pos-subtotal').textContent = `${currency}0.00`;
      document.getElementById('pos-tax').textContent = `${currency}0.00`;
      document.getElementById('pos-total').textContent = `${currency}0.00`;
      
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    cartContainer.innerHTML = this.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-row">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${currency}${(item.price * item.quantity).toFixed(2)}</div>
        </div>
        <div class="cart-item-controls">
          <div class="cart-qty-adjuster">
            <button class="qty-btn" onclick="POSView.updateQty('${item.productId}', -1)">-</button>
            <div class="qty-val">${item.quantity}</div>
            <button class="qty-btn" onclick="POSView.updateQty('${item.productId}', 1)">+</button>
          </div>
          <div class="cart-item-actions">
            <input type="text" class="cart-note-input" placeholder="Add custom note..." value="${item.note}" oninput="POSView.updateNote('${item.productId}', this.value)">
            <button class="cart-delete-btn" onclick="POSView.deleteItem('${item.productId}')">
              <i data-lucide="x" style="width: 16px; height: 16px;"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Totals calculations
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = settings.taxPercentage || 10;
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;

    document.getElementById('pos-tax-label').textContent = `Tax (${taxRate}%)`;
    document.getElementById('pos-subtotal').textContent = `${currency}${subtotal.toFixed(2)}`;
    document.getElementById('pos-tax').textContent = `${currency}${tax.toFixed(2)}`;
    document.getElementById('pos-total').textContent = `${currency}${total.toFixed(2)}`;

    if (window.lucide) window.lucide.createIcons();
  },

  openCheckoutModal() {
    if (this.cart.length === 0) {
      Toast.show('Cannot checkout an empty cart!', 'warning');
      return;
    }

    const settings = Database.getSettings();
    const currency = settings.currency || '$';
    
    // Sum total
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = settings.taxPercentage || 10;
    const total = parseFloat((subtotal + (subtotal * (taxRate / 100))).toFixed(2));

    // Update checkout elements
    document.getElementById('checkout-payable-total').textContent = `${currency}${total.toFixed(2)}`;
    document.getElementById('checkout-cust-name').value = '';
    
    // Set default payment method Cash
    this.setPayMethod('Cash');

    // Populate Cash specific numeric quick options
    const cashInput = document.getElementById('checkout-cash-received');
    cashInput.value = total;
    
    const quickCashContainer = document.getElementById('checkout-quick-cash');
    const bills = [total, Math.ceil(total / 5) * 5, Math.ceil(total / 10) * 10, Math.ceil(total / 20) * 20, 50, 100].filter(b => b >= total);
    // Unique bill items
    const uniqueBills = [...new Set(bills)].slice(0, 6);

    quickCashContainer.innerHTML = uniqueBills.map(bill => `
      <button class="quick-cash-btn" onclick="POSView.fillCashAmount(${bill})">
        ${currency}${bill.toFixed(2)}
      </button>
    `).join('');

    this.calculateCashChange();

    document.getElementById('checkout-modal').classList.add('active');
  },

  setPayMethod(method) {
    this.selectedPayMethod = method;

    // Toggle active classes on buttons
    const methods = ['Cash', 'QRIS', 'Debit', 'Credit'];
    methods.forEach(m => {
      const btn = document.getElementById(`pay-method-${m}`);
      if (m === method.split(' ')[0]) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Toggle active detail panel
    document.getElementById('pay-area-Cash').classList.add('d-none');
    document.getElementById('pay-area-QRIS').classList.add('d-none');
    document.getElementById('pay-area-Card').classList.add('d-none');

    if (method === 'Cash') {
      document.getElementById('pay-area-Cash').classList.remove('d-none');
    } else if (method === 'QRIS') {
      document.getElementById('pay-area-QRIS').classList.remove('d-none');
      // Draw simulated QR
      this.drawSimulatedQR();
    } else {
      document.getElementById('pay-area-Card').classList.remove('d-none');
    }
  },

  fillCashAmount(amt) {
    const cashInput = document.getElementById('checkout-cash-received');
    cashInput.value = amt.toFixed(2);
    this.calculateCashChange();
  },

  calculateCashChange() {
    const settings = Database.getSettings();
    const currency = settings.currency || '$';
    
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = settings.taxPercentage || 10;
    const total = parseFloat((subtotal + (subtotal * (taxRate / 100))).toFixed(2));

    const cashInput = document.getElementById('checkout-cash-received');
    const cashReceived = parseFloat(cashInput.value) || 0;
    const change = Math.max(0, cashReceived - total);

    document.getElementById('checkout-change').textContent = `${currency}${change.toFixed(2)}`;
  },

  drawSimulatedQR() {
    const qrDiv = document.getElementById('simulated-qris-code');
    const invoiceNum = `QR-${Date.now()}`;
    // Simple modern SVG of QR simulation
    qrDiv.innerHTML = `
      <svg width="150" height="150" viewBox="0 0 100 100" style="display: block;">
        <rect width="100" height="100" fill="white" />
        <rect x="5" y="5" width="25" height="25" fill="black" />
        <rect x="10" y="10" width="15" height="15" fill="white" />
        <rect x="12" y="12" width="11" height="11" fill="black" />
        
        <rect x="70" y="5" width="25" height="25" fill="black" />
        <rect x="75" y="10" width="15" height="15" fill="white" />
        <rect x="77" y="12" width="11" height="11" fill="black" />
        
        <rect x="5" y="70" width="25" height="25" fill="black" />
        <rect x="10" y="75" width="15" height="15" fill="white" />
        <rect x="12" y="77" width="11" height="11" fill="black" />
        
        <rect x="40" y="40" width="20" height="20" fill="black" />
        <rect x="45" y="45" width="10" height="10" fill="white" />
        
        <!-- Custom matrix noise -->
        <rect x="45" y="10" width="10" height="5" fill="black"/>
        <rect x="35" y="20" width="5" height="15" fill="black"/>
        <rect x="55" y="25" width="10" height="10" fill="black"/>
        <rect x="75" y="45" width="5" height="20" fill="black"/>
        <rect x="45" y="70" width="15" height="5" fill="black"/>
        <rect x="80" y="80" width="15" height="15" fill="black"/>
        <rect x="85" y="85" width="5" height="5" fill="white"/>
        
        <text x="50" y="97" font-size="5" font-family="monospace" text-anchor="middle" fill="gray">COFFEEPOS-QRIS</text>
      </svg>
    `;
  },

  submitPaymentOrder() {
    const settings = Database.getSettings();
    const cashier = Auth.getUser();

    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = settings.taxPercentage || 10;
    const tax = parseFloat((subtotal * (taxRate / 100)).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));

    const custName = document.getElementById('checkout-cust-name').value.trim() || 'Walk-in Customer';
    
    let cashReceived = total;
    if (this.selectedPayMethod === 'Cash') {
      const cashInput = document.getElementById('checkout-cash-received');
      cashReceived = parseFloat(cashInput.value) || 0;
      if (cashReceived < total) {
        Toast.show('Amount received is less than total payable!', 'danger');
        return;
      }
    }

    const change = parseFloat(Math.max(0, cashReceived - total).toFixed(2));

    // Generate Invoice Number
    const d = new Date();
    const formattedDate = d.toISOString().slice(0, 10).replace(/-/g, '');
    const invoiceNum = `INV-${formattedDate}-${String(Math.floor(100 + Math.random() * 900))}`;

    const newTx = {
      invoice: invoiceNum,
      date: d.toISOString(),
      cashierId: cashier.id,
      cashierName: cashier.name,
      customerName: custName,
      items: this.cart.map(item => ({
        productId: item.productId,
        name: item.name,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity,
        note: item.note
      })),
      subtotal: subtotal,
      tax: tax,
      total: total,
      paymentMethod: this.selectedPayMethod,
      amountReceived: cashReceived,
      change: change,
      status: 'Completed'
    };

    // Save transaction to LocalStorage
    Database.saveTransaction(newTx);
    
    // Store in global memory for receipt rendering
    this.receiptData = newTx;

    Toast.show('Order paid successfully!', 'success');

    // Close checkout modal, render POS card inventories again
    document.getElementById('checkout-modal').classList.remove('active');
    
    this.renderCatalog();
    this.cart = [];
    this.renderCart();

    // Trigger Print Receipt preview modal
    this.openReceiptModal();
  },

  openReceiptModal() {
    this.setReceiptSize('80'); // Default to 80mm roll preview
    document.getElementById('receipt-modal').classList.add('active');
  },

  setReceiptSize(size) {
    const size58 = document.getElementById('receipt-size-58');
    const size80 = document.getElementById('receipt-size-80');
    const paper = document.getElementById('receipt-paper-target');

    if (size === '58') {
      size58.className = 'btn btn-primary';
      size80.className = 'btn btn-secondary';
      paper.className = 'receipt-preview-paper width-58mm';
    } else {
      size58.className = 'btn btn-secondary';
      size80.className = 'btn btn-primary';
      paper.className = 'receipt-preview-paper width-80mm';
    }

    this.renderReceiptPaper(size);
  },

  renderReceiptPaper(size) {
    const tx = this.receiptData;
    if (!tx) return;

    const settings = Database.getSettings();
    const currency = settings.currency || '$';
    
    const paper = document.getElementById('receipt-paper-target');
    const printArea = document.getElementById('receipt-print-area');

    const txDate = new Date(tx.date);
    const dateStr = txDate.toLocaleDateString() + ' ' + txDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Logo render checking
    const logoHtml = settings.logo 
      ? `<img src="${settings.logo}" class="receipt-logo-img" alt="Logo">`
      : `<div class="receipt-logo-placeholder">☕</div>`;

    // Internal receipt barcode & QR helpers
    const barcodeHtml = (() => {
      let bars = '';
      let position = 10;
      const text = tx.invoice;
      for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        const binary = (code % 16).toString(2).padStart(4, '0');
        for (let b = 0; b < binary.length; b++) {
          const width = binary[b] === '1' ? 3 : 1;
          bars += `<rect x="${position}" y="3" width="${width}" height="22" fill="black" />`;
          position += width + 1;
        }
        bars += `<rect x="${position}" y="3" width="1" height="22" fill="black" />`;
        position += 2;
      }
      const totalWidth = position + 10;
      return `
        <svg width="100%" height="38" viewBox="0 0 ${totalWidth} 38" xmlns="http://www.w3.org/2000/svg" style="display: block; margin: 8px auto 4px auto;">
          <rect width="100%" height="100%" fill="white" />
          <g>${bars}</g>
          <text x="${totalWidth / 2}" y="34" font-size="8" font-family="'Courier New', Courier, monospace" text-anchor="middle" fill="black">${text}</text>
        </svg>
      `;
    })();

    const qrHtml = `
      <svg width="55" height="55" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="display: block; margin: 8px auto 0 auto;">
        <rect width="100" height="100" fill="white" />
        <rect x="5" y="5" width="22" height="22" fill="black" />
        <rect x="9" y="9" width="14" height="14" fill="white" />
        <rect x="11" y="11" width="10" height="10" fill="black" />
        <rect x="73" y="5" width="22" height="22" fill="black" />
        <rect x="77" y="9" width="14" height="14" fill="white" />
        <rect x="79" y="11" width="10" height="10" fill="black" />
        <rect x="5" y="73" width="22" height="22" fill="black" />
        <rect x="9" y="77" width="14" height="14" fill="white" />
        <rect x="11" y="79" width="10" height="10" fill="black" />
        <rect x="75" y="75" width="10" height="10" fill="black" />
        <rect x="77" y="77" width="6" height="6" fill="white" />
        <rect x="79" y="79" width="2" height="2" fill="black" />
        <rect x="32" y="6" width="6" height="6" fill="black" />
        <rect x="42" y="12" width="12" height="4" fill="black" />
        <rect x="60" y="8" width="6" height="6" fill="black" />
        <rect x="32" y="22" width="6" height="4" fill="black" />
        <rect x="48" y="24" width="8" height="6" fill="black" />
        <rect x="62" y="20" width="4" height="8" fill="black" />
        <rect x="8" y="32" width="6" height="6" fill="black" />
        <rect x="18" y="36" width="8" height="8" fill="black" />
        <rect x="32" y="32" width="14" height="14" fill="black" />
        <rect x="36" y="36" width="6" height="6" fill="white" />
        <rect x="52" y="32" width="6" height="10" fill="black" />
        <rect x="64" y="34" width="8" height="8" fill="black" />
        <rect x="78" y="32" width="12" height="6" fill="black" />
        <rect x="32" y="52" width="6" height="6" fill="black" />
        <rect x="42" y="50" width="8" height="8" fill="black" />
        <rect x="58" y="48" width="10" height="12" fill="black" />
        <rect x="72" y="52" width="6" height="6" fill="black" />
        <rect x="82" y="48" width="8" height="8" fill="black" />
        <rect x="32" y="64" width="12" height="6" fill="black" />
        <rect x="50" y="66" width="6" height="6" fill="black" />
        <rect x="62" y="64" width="8" height="4" fill="black" />
        <rect x="76" y="66" width="12" height="6" fill="black" />
        <rect x="32" y="78" width="6" height="12" fill="black" />
        <rect x="44" y="82" width="8" height="6" fill="black" />
        <rect x="56" y="78" width="12" height="10" fill="black" />
      </svg>
    `;

    const htmlContent = `
      <div class="receipt-header">
        ${logoHtml}
        <div class="receipt-shop-name">${settings.storeName}</div>
        <div style="font-size: 10px; color: #555;">${settings.storeAddress}</div>
        <div style="font-size: 10px; color: #555;">Tel: ${settings.storePhone}</div>
      </div>

      <div class="receipt-divider"></div>

      <div class="receipt-metadata">
        <div>Invoice: ${tx.invoice}</div>
        <div>Date: ${dateStr}</div>
        <div>Cashier: ${tx.cashierName}</div>
        <div>Customer: ${tx.customerName}</div>
      </div>

      <div class="receipt-divider"></div>

      <table class="receipt-items-table">
        <tbody>
          ${tx.items.map(item => {
            const noteRow = item.note ? `<tr><td colspan="2" style="font-size: 9px; font-style: italic; color: #666; padding-left: 8px;">* ${item.note}</td></tr>` : '';
            return `
              <tr>
                <td>${item.name} x${item.quantity}</td>
                <td style="text-align: right;">${currency}${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
              ${noteRow}
            `;
          }).join('')}
        </tbody>
      </table>

      <div class="receipt-divider"></div>

      <div class="receipt-summary-block">
        <div class="receipt-summary-row">
          <span>Subtotal:</span>
          <span>${currency}${tx.subtotal.toFixed(2)}</span>
        </div>
        <div class="receipt-summary-row">
          <span>Tax (${settings.taxPercentage}%):</span>
          <span>${currency}${tx.tax.toFixed(2)}</span>
        </div>
        <div class="receipt-summary-row bold">
          <span>Grand Total:</span>
          <span>${currency}${tx.total.toFixed(2)}</span>
        </div>
        <div class="receipt-divider" style="border-top-style: dotted;"></div>
        <div class="receipt-summary-row">
          <span>Payment Method:</span>
          <span>${tx.paymentMethod}</span>
        </div>
        <div class="receipt-summary-row">
          <span>Paid:</span>
          <span>${currency}${tx.amountReceived.toFixed(2)}</span>
        </div>
        <div class="receipt-summary-row">
          <span>Change:</span>
          <span>${currency}${tx.change.toFixed(2)}</span>
        </div>
      </div>

      <div class="receipt-divider"></div>

      <!-- Simulated Barcode & QR Code -->
      <div style="text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; margin-top: 4px;">
        ${barcodeHtml}
        ${qrHtml}
      </div>

      <div class="receipt-divider" style="border-top-style: dotted; margin-top: 10px;"></div>

      <div class="receipt-footer">
        <p>${settings.footerMessage}</p>
        <p style="margin-top: 4px; font-size: 9px; color: #888;">Powered by CoffeePOS Pro</p>
      </div>
    `;

    // Write to preview pane and printable div wrapper
    paper.innerHTML = htmlContent;
    
    printArea.className = size === '58' ? 'width-58mm' : 'width-80mm';
    printArea.innerHTML = htmlContent;
  },

  printReceipt() {
    window.print();
  },

  closeReceiptModalDirect() {
    document.getElementById('receipt-modal').classList.remove('active');
    this.receiptData = null;
  },

  closeCheckoutModal(e) {
    if (e.target === document.getElementById('checkout-modal')) {
      document.getElementById('checkout-modal').classList.remove('active');
    }
  },

  closeReceiptModal(e) {
    if (e.target === document.getElementById('receipt-modal')) {
      this.closeReceiptModalDirect();
    }
  }
};

Router.register('#/pos', POSView);
