/* Dashboard View Controller & Sales Charts */

const DashboardView = {
  charts: {},

  render() {
    return `
      <div class="dashboard-wrapper">
        <!-- KPI Card Grid -->
        <div class="dashboard-kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon sales">
              <i data-lucide="dollar-sign"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Today's Sales</span>
              <span class="kpi-value" id="kpi-sales">$0.00</span>
              <span class="kpi-subtext">Total cash & electronic received</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon txs">
              <i data-lucide="receipt"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Transactions</span>
              <span class="kpi-value" id="kpi-transactions">0</span>
              <span class="kpi-subtext">Sales invoices processed today</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon bestseller">
              <i data-lucide="award"></i>
            </div>
            <div class="kpi-info">
              <span class="kpi-title">Best Seller</span>
              <span class="kpi-value" id="kpi-bestseller">None</span>
              <span class="kpi-subtext" id="kpi-bestseller-qty">0 units sold</span>
            </div>
          </div>
        </div>

        <!-- Charts Layout Section -->
        <div class="dashboard-charts-grid">
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">7-Day Sales Trend</h3>
              <span style="font-size: 12px; color: var(--text-muted);">Revenue ($)</span>
            </div>
            <div class="chart-canvas-container">
              <canvas id="salesTrendChart"></canvas>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Category Distribution</h3>
              <span style="font-size: 12px; color: var(--text-muted);">Sales Split</span>
            </div>
            <div class="chart-canvas-container">
              <canvas id="categoryDistributionChart"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Transactions Grid -->
        <div class="dashboard-table-card">
          <div class="table-header-row">
            <h3 class="table-title">Recent Transactions</h3>
            <a href="#/pos" class="btn btn-secondary btn-primary" style="padding: 6px 12px; font-size: 12px;">New Transaction</a>
          </div>
          <div class="table-container">
            <table class="pos-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Cashier</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody id="recent-tx-rows">
                <tr>
                  <td colspan="5" class="text-center" style="color: var(--text-muted);">No transactions found today</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    this.calculateKPIs();
    this.renderRecentTransactions();
    this.renderCharts();
  },

  calculateKPIs() {
    const transactions = Database.getTransactions();
    const settings = Database.getSettings();
    const currency = settings.currency || '$';
    
    // Filter transactions from today
    const todayStr = new Date().toISOString().split('T')[0];
    const todayTxs = transactions.filter(t => t.date.startsWith(todayStr));

    // Calculate today's sales and counts
    const todaySalesSum = todayTxs.reduce((sum, t) => sum + t.total, 0);
    const todayTxCount = todayTxs.length;

    // Calculate best selling product of ALL-TIME (or past month) for dashboard representation
    const productQuantities = {};
    transactions.forEach(t => {
      t.items.forEach(item => {
        productQuantities[item.name] = (productQuantities[item.name] || 0) + item.quantity;
      });
    });

    let bestSellerName = 'None';
    let bestSellerQty = 0;
    Object.keys(productQuantities).forEach(name => {
      if (productQuantities[name] > bestSellerQty) {
        bestSellerQty = productQuantities[name];
        bestSellerName = name;
      }
    });

    // Populate DOM elements
    document.getElementById('kpi-sales').textContent = `${currency}${todaySalesSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('kpi-transactions').textContent = todayTxCount;
    document.getElementById('kpi-bestseller').textContent = bestSellerName;
    document.getElementById('kpi-bestseller-qty').textContent = `${bestSellerQty} units sold`;
  },

  renderRecentTransactions() {
    const transactions = Database.getTransactions();
    const settings = Database.getSettings();
    const currency = settings.currency || '$';
    const tbody = document.getElementById('recent-tx-rows');
    
    // Pick first 5 transactions
    const recents = transactions.slice(0, 5);
    
    if (recents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color: var(--text-muted); padding: 24px;">No transactions completed yet</td></tr>`;
      return;
    }

    tbody.innerHTML = recents.map(tx => {
      const txDate = new Date(tx.date);
      const timeStr = txDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = txDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
      
      return `
        <tr>
          <td style="font-weight: 700; color: var(--color-primary);">${tx.invoice}</td>
          <td>${dateStr}, ${timeStr}</td>
          <td>${tx.cashierName}</td>
          <td style="font-weight: 600;">${currency}${tx.total.toFixed(2)}</td>
          <td><span class="badge badge-success">${tx.status || 'Completed'}</span></td>
        </tr>
      `;
    }).join('');
  },

  renderCharts() {
    const transactions = Database.getTransactions();
    
    // Clean old charts if exist to prevent overlay bugs
    if (this.charts.trend) this.charts.trend.destroy();
    if (this.charts.category) this.charts.category.destroy();

    // 1. Prepare 7-day Sales Trend Data
    const labels = [];
    const salesData = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      const displayLabel = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      
      const dayTotal = transactions
        .filter(t => t.date.startsWith(dayStr))
        .reduce((sum, t) => sum + t.total, 0);
      
      labels.push(displayLabel);
      salesData.push(dayTotal);
    }

    // Render Trend Line Chart
    const trendCtx = document.getElementById('salesTrendChart').getContext('2-digit' === '2-digit' ? '2d' : '2d');
    this.charts.trend = new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Revenue',
          data: salesData,
          borderColor: '#8C6239',
          backgroundColor: 'rgba(140, 98, 57, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointBackgroundColor: '#8C6239',
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: { color: '#888' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#888' }
          }
        }
      }
    });

    // 2. Prepare Category Distribution Data
    const categoryTotals = {
      'Coffee': 0,
      'Non Coffee': 0,
      'Tea': 0,
      'Dessert': 0,
      'Food': 0
    };

    transactions.forEach(t => {
      t.items.forEach(item => {
        if (categoryTotals[item.category] !== undefined) {
          categoryTotals[item.category] += item.total;
        }
      });
    });

    const catLabels = Object.keys(categoryTotals);
    const catData = Object.values(categoryTotals);

    // Render Category Distribution Doughnut Chart
    const catCtx = document.getElementById('categoryDistributionChart').getContext('2d');
    this.charts.category = new Chart(catCtx, {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{
          data: catData,
          backgroundColor: [
            '#5D4037', // Coffee
            '#2E7D32', // Non Coffee (Green Mint)
            '#FFB74D', // Tea (Orange)
            '#FFB300', // Dessert (Gold)
            '#D84315'  // Food (Red)
          ],
          borderWidth: 2,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              boxWidth: 12,
              font: { family: "'Plus Jakarta Sans', sans-serif" }
            }
          }
        },
        cutout: '65%'
      }
    });
  }
};

Router.register('#/dashboard', DashboardView);
