/* Reports View and Excel/PDF Export Controllers */

const ReportsView = {
  activeRange: 'weekly', // daily, weekly, monthly, custom
  paymentFilter: 'All',
  searchQuery: '',
  charts: {},
  filteredTxs: [], // Cache for filtered records

  render() {
    return `
      <div class="reports-wrapper">
        
        <!-- Filter Parameter Controls -->
        <div class="reports-filter-bar">
          <div class="filter-inputs-group">
            <select id="report-range-select" class="form-control" onchange="ReportsView.handleRangeChange(event)">
              <option value="daily">Today (Daily)</option>
              <option value="weekly" selected>Past 7 Days (Weekly)</option>
              <option value="monthly">Past 30 Days (Monthly)</option>
              <option value="custom">Custom Date Range</option>
            </select>

            <div id="custom-dates-wrapper" class="d-none" style="display: inline-flex; align-items: center; gap: 8px;">
              <input type="date" id="report-start-date" class="form-control" onchange="ReportsView.handleCustomDateChange()">
              <span style="font-size: 13px; color: var(--text-muted);">to</span>
              <input type="date" id="report-end-date" class="form-control" onchange="ReportsView.handleCustomDateChange()">
            </div>
          </div>

          <!-- Export Actions -->
          <div class="export-btn-group">
            <button class="btn btn-secondary" onclick="ReportsView.exportExcel()" style="border-color: #2e7d32; color: #2e7d32; background-color: var(--color-success-light);">
              <i data-lucide="file-text"></i>
              <span>Export Excel</span>
            </button>
            <button class="btn btn-primary" onclick="ReportsView.exportPDF()">
              <i data-lucide="file-down"></i>
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        <!-- KPI Metrics Grid -->
        <div class="dashboard-kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon sales">
              <i data-lucide="trending-up"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Gross Revenue</span>
              <span class="kpi-value" id="rep-kpi-rev">$0.00</span>
              <span class="kpi-subtext">Sales after tax included</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon txs">
              <i data-lucide="shopping-cart"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Transaction Count</span>
              <span class="kpi-value" id="rep-kpi-count">0</span>
              <span class="kpi-subtext">Completed invoices</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon info">
              <i data-lucide="dollar-sign"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Average Order Value</span>
              <span class="kpi-value" id="rep-kpi-aov">$0.00</span>
              <span class="kpi-subtext">Avg revenue per purchase</span>
            </div>
          </div>
        </div>

        <!-- Analytical Charts -->
        <div class="reports-charts-container">
          <div class="chart-card">
            <h3 class="chart-title" id="rep-chart-trend-title">Revenue Trend</h3>
            <div class="chart-canvas-container">
              <canvas id="rep-chart-trend"></canvas>
            </div>
          </div>
          <div class="chart-card">
            <h3 class="chart-title">Top Category Split</h3>
            <div class="chart-canvas-container">
              <canvas id="rep-chart-category"></canvas>
            </div>
          </div>
        </div>

        <!-- Order Ledger Section -->
        <div class="dashboard-table-card">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 16px;">
            <h3 class="table-title" style="margin-bottom: 0;">Order History & Invoices</h3>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <div class="search-input-wrapper" style="width: 200px;">
                <i data-lucide="search"></i>
                <input type="text" id="rep-order-search" class="form-control" placeholder="Search Invoice..." oninput="ReportsView.handleOrderSearch(event)">
              </div>
              <select id="rep-order-payment" class="form-control" style="width: 140px;" onchange="ReportsView.handlePaymentFilter(event)">
                <option value="All">All Payments</option>
                <option value="Cash">Cash</option>
                <option value="QRIS">QRIS</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Credit Card">Credit Card</option>
              </select>
            </div>
          </div>
          <div class="table-container">
            <table class="pos-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date & Time</th>
                  <th>Customer</th>
                  <th>Total Payable</th>
                  <th>Payment Method</th>
                  <th style="width: 150px; text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody id="reports-table-rows">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- Invoice Detail Overlay Modal -->
      <div id="order-detail-modal" class="modal-overlay" onclick="ReportsView.closeDetailModal(event)">
        <div class="modal-container" style="max-width: 460px;">
          <div class="modal-header">
            <h3 class="modal-title">Invoice Information</h3>
            <button class="modal-close" onclick="document.getElementById('order-detail-modal').classList.remove('active')">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body" style="padding: 24px;">
            <div id="invoice-detail-content">
              <!-- Rendered via JS -->
            </div>
          </div>
          <div class="modal-footer" id="invoice-detail-footer">
            <!-- Reprint action loaded via JS -->
          </div>
        </div>
      </div>
    `;
  },

  init() {
    this.activeRange = 'weekly';
    this.paymentFilter = 'All';
    this.searchQuery = '';
    
    // Set custom date fields to today's defaults
    const today = new Date().toISOString().split('T')[0];
    const prevWeek = new Date();
    prevWeek.setDate(prevWeek.getDate() - 7);
    const prevWeekStr = prevWeek.toISOString().split('T')[0];

    // Wait until DOM is mounted before populating values
    setTimeout(() => {
      const startInput = document.getElementById('report-start-date');
      const endInput = document.getElementById('report-end-date');
      if (startInput && endInput) {
        startInput.value = prevWeekStr;
        endInput.value = today;
      }
      this.refreshReports();
    }, 50);
  },

  handleRangeChange(e) {
    this.activeRange = e.target.value;
    const customWrapper = document.getElementById('custom-dates-wrapper');
    if (this.activeRange === 'custom') {
      customWrapper.classList.remove('d-none');
    } else {
      customWrapper.classList.add('d-none');
    }
    this.refreshReports();
  },

  handleCustomDateChange() {
    this.refreshReports();
  },

  handleOrderSearch(e) {
    this.searchQuery = e.target.value.toUpperCase().trim();
    this.renderOrderTable();
  },

  handlePaymentFilter(e) {
    this.paymentFilter = e.target.value;
    this.renderOrderTable();
  },

  refreshReports() {
    this.filterTransactions();
    this.calculateReportMetrics();
    this.renderReportCharts();
    this.renderOrderTable();
  },

  filterTransactions() {
    const allTxs = Database.getTransactions();
    
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    let startDate = new Date();
    let endDate = new Date();

    if (this.activeRange === 'daily') {
      startDate = new Date(todayStr);
      endDate = new Date(todayStr + 'T23:59:59');
    } else if (this.activeRange === 'weekly') {
      startDate.setDate(startDate.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
    } else if (this.activeRange === 'monthly') {
      startDate.setDate(startDate.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
    } else if (this.activeRange === 'custom') {
      const startVal = document.getElementById('report-start-date').value;
      const endVal = document.getElementById('report-end-date').value;
      startDate = startVal ? new Date(startVal + 'T00:00:00') : new Date(0);
      endDate = endVal ? new Date(endVal + 'T23:59:59') : new Date();
    }

    this.filteredTxs = allTxs.filter(tx => {
      const d = new Date(tx.date);
      return d >= startDate && d <= endDate;
    });
  },

  calculateReportMetrics() {
    const totalRevenue = this.filteredTxs.reduce((sum, t) => sum + t.total, 0);
    const count = this.filteredTxs.length;
    const aov = count > 0 ? totalRevenue / count : 0;

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    document.getElementById('rep-kpi-rev').textContent = `${currency}${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('rep-kpi-count').textContent = count;
    document.getElementById('rep-kpi-aov').textContent = `${currency}${aov.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },

  renderReportCharts() {
    if (this.charts.trend) this.charts.trend.destroy();
    if (this.charts.category) this.charts.category.destroy();

    // 1. Trend Chart Aggregator
    const datesMap = {};
    const categoriesMap = { Coffee: 0, 'Non Coffee': 0, Tea: 0, Dessert: 0, Food: 0 };
    
    // Sort transactions chronologically for rendering trend curves
    const chronoTxs = [...this.filteredTxs].reverse();

    chronoTxs.forEach(tx => {
      const dateLabel = new Date(tx.date).toLocaleDateString([], { month: 'short', day: 'numeric' });
      datesMap[dateLabel] = (datesMap[dateLabel] || 0) + tx.total;
      
      tx.items.forEach(item => {
        if (categoriesMap[item.category] !== undefined) {
          categoriesMap[item.category] += item.total;
        }
      });
    });

    const trendLabels = Object.keys(datesMap);
    const trendData = Object.values(datesMap);

    const trendCtx = document.getElementById('rep-chart-trend').getContext('2d');
    this.charts.trend = new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: trendLabels.length > 0 ? trendLabels : ['No Data'],
        datasets: [{
          label: 'Revenue',
          data: trendData.length > 0 ? trendData : [0],
          borderColor: '#8C6239',
          backgroundColor: 'rgba(140, 98, 57, 0.08)',
          fill: true,
          tension: 0.3,
          borderWidth: 3,
          pointBackgroundColor: '#8C6239'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(0,0,0,0.03)' } },
          x: { grid: { display: false } }
        }
      }
    });

    // 2. Category Distribution Chart
    const catLabels = Object.keys(categoriesMap);
    const catData = Object.values(categoriesMap);

    const catCtx = document.getElementById('rep-chart-category').getContext('2d');
    this.charts.category = new Chart(catCtx, {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{
          data: catData,
          backgroundColor: ['#5D4037', '#2E7D32', '#FFB74D', '#FFB300', '#D84315']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10 } }
        },
        cutout: '70%'
      }
    });
  },

  renderOrderTable() {
    const tbody = document.getElementById('reports-table-rows');
    if (!tbody) return;

    let items = this.filteredTxs;

    if (this.paymentFilter !== 'All') {
      items = items.filter(tx => tx.paymentMethod === this.paymentFilter);
    }

    if (this.searchQuery) {
      items = items.filter(tx => tx.invoice.includes(this.searchQuery));
    }

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    if (items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="color: var(--text-muted); padding: 32px 0;">No sales invoices match filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.map(tx => {
      const d = new Date(tx.date);
      const formattedDate = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <tr>
          <td style="font-weight: 700; color: var(--color-primary);">${tx.invoice}</td>
          <td>${formattedDate}</td>
          <td>${tx.customerName}</td>
          <td style="font-weight: 600;">${currency}${tx.total.toFixed(2)}</td>
          <td><span class="badge badge-info">${tx.paymentMethod}</span></td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 8px;">
              <button class="table-action-btn" onclick="ReportsView.openDetailModal('${tx.invoice}')" title="View Details">
                <i data-lucide="eye" style="width: 15px; height: 15px;"></i>
              </button>
              <button class="table-action-btn" onclick="ReportsView.reprintReceiptDirect('${tx.invoice}')" title="Reprint Receipt">
                <i data-lucide="printer" style="width: 15px; height: 15px;"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  },

  openDetailModal(invoice) {
    const allTxs = Database.getTransactions();
    const tx = allTxs.find(t => t.invoice === invoice);
    if (!tx) return;

    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    const d = new Date(tx.date);
    const dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString();

    const body = document.getElementById('invoice-detail-content');
    body.innerHTML = `
      <div class="invoice-detail-grid">
        <span class="invoice-detail-title">Invoice Code:</span>
        <span class="invoice-detail-val" style="color: var(--color-primary);">${tx.invoice}</span>
        
        <span class="invoice-detail-title">Transaction Date:</span>
        <span class="invoice-detail-val">${dateStr}</span>
        
        <span class="invoice-detail-title">Cashier Staff:</span>
        <span class="invoice-detail-val">${tx.cashierName}</span>
        
        <span class="invoice-detail-title">Customer Name:</span>
        <span class="invoice-detail-val">${tx.customerName}</span>
      </div>

      <table class="invoice-detail-items-table">
        <thead>
          <tr>
            <th>Item Details</th>
            <th style="text-align: center; width: 60px;">Qty</th>
            <th style="text-align: right; width: 100px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${tx.items.map(item => {
            const noteCell = item.note ? `<div style="font-size: 10px; font-style: italic; color: var(--text-muted);">* Note: ${item.note}</div>` : '';
            return `
              <tr>
                <td>
                  <div style="font-weight: 600;">${item.name}</div>
                  ${noteCell}
                </td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right; font-weight: 600;">${currency}${item.total.toFixed(2)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <div style="margin-top: 16px; border-top: 1px solid var(--border-color); padding-top: 12px; display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Subtotal</span>
          <span>${currency}${tx.subtotal.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Tax (${settings.taxPercentage}%)</span>
          <span>${currency}${tx.tax.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 15px; border-top: 1px dashed var(--border-color); padding-top: 8px;">
          <span>Grand Total</span>
          <span style="color: var(--color-primary);">${currency}${tx.total.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 4px; font-size: 12px; color: var(--text-muted);">
          <span>Payment Method:</span>
          <span style="font-weight: 600; color: var(--text-main);">${tx.paymentMethod}</span>
        </div>
      </div>
    `;

    const footer = document.getElementById('invoice-detail-footer');
    footer.innerHTML = `
      <button class="btn btn-secondary" onclick="document.getElementById('order-detail-modal').classList.remove('active')">Close Details</button>
      <button class="btn btn-primary" onclick="ReportsView.reprintReceiptDirect('${tx.invoice}')">
        <i data-lucide="printer"></i>
        <span>Reprint (Receipt)</span>
      </button>
    `;

    if (window.lucide) window.lucide.createIcons();
    document.getElementById('order-detail-modal').classList.add('active');
  },

  reprintReceiptDirect(invoice) {
    // Hide detail modal if active
    document.getElementById('order-detail-modal').classList.remove('active');
    
    const allTxs = Database.getTransactions();
    const tx = allTxs.find(t => t.invoice === invoice);
    if (!tx) return;

    // Load inside POSView print parameters
    POSView.receiptData = tx;
    POSView.openReceiptModal();
  },

  closeDetailModal(e) {
    if (e.target === document.getElementById('order-detail-modal')) {
      document.getElementById('order-detail-modal').classList.remove('active');
    }
  },

  exportExcel() {
    if (this.filteredTxs.length === 0) {
      Toast.show('No data to export!', 'warning');
      return;
    }

    const settings = Database.getSettings();

    // 1. SUMMARY SHEET
    const totalRevenue = this.filteredTxs.reduce((sum, t) => sum + t.total, 0);
    const totalSub = this.filteredTxs.reduce((sum, t) => sum + t.subtotal, 0);
    const totalTax = this.filteredTxs.reduce((sum, t) => sum + t.tax, 0);
    
    const summaryData = [
      ['Report Summary', ''],
      ['Store Name', settings.storeName],
      ['Generated Period', this.activeRange.toUpperCase()],
      ['Transaction Count', this.filteredTxs.length],
      ['Total Subtotal', totalSub],
      ['Total Tax Collected', totalTax],
      ['Gross Revenue', totalRevenue],
      ['Average Order Value (AOV)', this.filteredTxs.length > 0 ? (totalRevenue / this.filteredTxs.length) : 0]
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);

    // 2. TRANSACTIONS SHEET
    const txsHeader = [['Invoice', 'Date', 'Customer', 'Cashier', 'Subtotal', 'Tax', 'Total', 'Payment Method']];
    const txsRows = this.filteredTxs.map(tx => [
      tx.invoice,
      tx.date,
      tx.customerName,
      tx.cashierName,
      tx.subtotal,
      tx.tax,
      tx.total,
      tx.paymentMethod
    ]);
    const wsTxs = XLSX.utils.aoa_to_sheet([...txsHeader, ...txsRows]);

    // 3. PRODUCT BREAKDOWN SHEET
    const productsSold = {};
    this.filteredTxs.forEach(tx => {
      tx.items.forEach(item => {
        if (!productsSold[item.name]) {
          productsSold[item.name] = { category: item.category, qty: 0, revenue: 0 };
        }
        productsSold[item.name].qty += item.quantity;
        productsSold[item.name].revenue += item.total;
      });
    });

    const prodHeader = [['Product Name', 'Category', 'Quantity Sold', 'Revenue ($)']];
    const prodRows = Object.keys(productsSold).map(name => [
      name,
      productsSold[name].category,
      productsSold[name].qty,
      productsSold[name].revenue
    ]);
    const wsProducts = XLSX.utils.aoa_to_sheet([...prodHeader, ...prodRows]);

    // Construct book and write
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
    XLSX.utils.book_append_sheet(wb, wsTxs, 'Transactions Ledger');
    XLSX.utils.book_append_sheet(wb, wsProducts, 'Product Sales');

    XLSX.writeFile(wb, `Sales_Report_${this.activeRange}.xlsx`);
    Toast.show('Excel file exported successfully!', 'success');
  },

  exportPDF() {
    if (this.filteredTxs.length === 0) {
      Toast.show('No data to export!', 'warning');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const settings = Database.getSettings();
    const currency = settings.currency || '$';

    const totalRevenue = this.filteredTxs.reduce((sum, t) => sum + t.total, 0);
    const count = this.filteredTxs.length;
    const aov = count > 0 ? totalRevenue / count : 0;

    // PDF Style Configurations
    doc.setFont('helvetica', 'normal');
    
    // Title Banner
    doc.setFillColor(140, 98, 57); // Coffee color primary
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(settings.storeName, 15, 18);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('COFFEEPOS PRO - BUSINESS SALES REPORT', 15, 26);
    doc.text(`Period Range: ${this.activeRange.toUpperCase()} (${new Date().toLocaleDateString()})`, 15, 32);

    // Summary Widgets (Rectangles)
    doc.setDrawColor(220, 220, 220);
    doc.setFillColor(245, 235, 230);
    doc.roundedRect(15, 48, 55, 28, 3, 3, 'FD');
    doc.roundedRect(77, 48, 55, 28, 3, 3, 'FD');
    doc.roundedRect(140, 48, 55, 28, 3, 3, 'FD');

    doc.setTextColor(140, 98, 57);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`${currency}${totalRevenue.toFixed(2)}`, 20, 64);
    doc.text(`${count}`, 82, 64);
    doc.text(`${currency}${aov.toFixed(2)}`, 145, 64);

    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('TOTAL GROSS REVENUE', 20, 55);
    doc.text('TOTAL TRANSACTIONS', 82, 55);
    doc.text('AVERAGE ORDER VALUE', 145, 55);

    // Sub Title
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Ledger Transactions Summary', 15, 88);

    // Table Header Grid
    doc.setFillColor(230, 230, 230);
    doc.rect(15, 93, 180, 8, 'F');
    doc.setFontSize(9);
    doc.text('Invoice Code', 18, 98);
    doc.text('Date', 52, 98);
    doc.text('Customer', 92, 98);
    doc.text('Method', 142, 98);
    doc.text('Total', 182, 98);

    // Loop through transactions
    let yCoord = 107;
    doc.setFont('helvetica', 'normal');
    const tableLimit = this.filteredTxs.slice(0, 12); // Limit page height items

    tableLimit.forEach(tx => {
      if (yCoord > 270) return; // Guard for page boundaries

      const txDate = new Date(tx.date).toLocaleDateString();
      doc.text(tx.invoice, 18, yCoord);
      doc.text(txDate, 52, yCoord);
      doc.text(tx.customerName.slice(0, 20), 92, yCoord);
      doc.text(tx.paymentMethod, 142, yCoord);
      doc.text(`${currency}${tx.total.toFixed(2)}`, 182, yCoord);
      
      // Horizontal separator line
      doc.setDrawColor(240, 240, 240);
      doc.line(15, yCoord + 3, 195, yCoord + 3);
      yCoord += 10;
    });

    if (this.filteredTxs.length > 12) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`* Displaying first 12 records of ${this.filteredTxs.length} entries. Please export Excel for complete database log.`, 15, yCoord + 2);
    }

    doc.save(`Sales_Report_${this.activeRange}.pdf`);
    Toast.show('PDF document exported successfully!', 'success');
  }
};

Router.register('#/reports', ReportsView);
