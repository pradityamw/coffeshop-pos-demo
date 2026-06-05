/* LocalStorage Database and Seeder Layer */

const DB_KEY = 'coffee_pos_db';

// Simple SVG Data URL generator for premium, self-contained product images
function generateProductSvg(color, initials, category = 'Coffee') {
  let iconPath = '';
  
  if (category === 'Coffee') {
    iconPath = `
      <!-- Cup body -->
      <path d="M30,35 L70,35 C70,55 63,65 50,65 C37,65 30,55 30,35 Z" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" />
      <!-- Handle -->
      <path d="M70,42 C76,42 78,48 70,52" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" />
      <!-- Plate -->
      <path d="M25,73 L75,73" stroke="white" stroke-width="4" stroke-linecap="round" />
      <!-- Steam -->
      <path d="M42,20 C42,15 46,15 46,10" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" />
      <path d="M50,23 C50,18 54,18 54,13" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" />
      <path d="M58,20 C58,15 62,15 62,10" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" />
    `;
  } else if (category === 'Non Coffee') {
    iconPath = `
      <!-- Glass body -->
      <path d="M35,25 L40,70 C40,75 60,75 60,70 L65,25 Z" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" />
      <!-- Straw -->
      <path d="M45,10 L45,30 L55,50" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" />
      <!-- Liquid lines -->
      <line x1="38" y1="45" x2="62" y2="45" stroke="white" stroke-width="2.5" stroke-dasharray="2 3" />
      <!-- Whipped cream top -->
      <path d="M35,25 C35,20 40,15 50,15 C60,15 65,20 65,25 Z" fill="rgba(255,255,255,0.2)" />
    `;
  } else if (category === 'Tea') {
    iconPath = `
      <!-- Mug body -->
      <rect x="34" y="28" width="32" height="36" rx="6" fill="none" stroke="white" stroke-width="4" />
      <!-- Handle -->
      <path d="M34,36 C27,36 27,48 34,48" fill="none" stroke="white" stroke-width="3.5" />
      <!-- Tea bag string -->
      <path d="M50,22 L50,32" fill="none" stroke="white" stroke-width="2.5" />
      <!-- Tag -->
      <rect x="47" y="32" width="6" height="8" fill="white" rx="1" />
      <!-- Plate -->
      <path d="M28,70 L72,70" stroke="white" stroke-width="3.5" stroke-linecap="round" />
    `;
  } else if (category === 'Dessert') {
    iconPath = `
      <!-- Cake slice triangle -->
      <path d="M30,55 L70,35 L70,60 L30,60 Z" fill="none" stroke="white" stroke-width="3.5" stroke-linejoin="round" />
      <!-- Frosting waves -->
      <path d="M30,55 Q50,45 70,35" fill="none" stroke="white" stroke-width="3.5" />
      <!-- Cherry on top -->
      <circle cx="70" cy="30" r="4" fill="white" />
      <path d="M70,26 C72,20 78,20 78,20" fill="none" stroke="white" stroke-width="2" />
    `;
  } else if (category === 'Food') {
    iconPath = `
      <!-- Cloche cover -->
      <path d="M30,55 C30,35 70,35 70,55 Z" fill="none" stroke="white" stroke-width="4" />
      <!-- Handle -->
      <circle cx="50" cy="31" r="4" fill="white" />
      <!-- Serving Plate -->
      <path d="M22,60 L78,60 C80,60 80,63 78,63 L22,63 C20,63 20,60 22,60 Z" fill="white" />
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
    <defs>
      <linearGradient id="grad-${initials}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
        <stop offset="100%" style="stop-color:rgba(0,0,0,0.35);" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#grad-${initials})" rx="18"/>
    
    <!-- Pattern Background -->
    <g opacity="0.06">
      <circle cx="10" cy="10" r="1.5" fill="white"/>
      <circle cx="30" cy="10" r="1.5" fill="white"/>
      <circle cx="50" cy="10" r="1.5" fill="white"/>
      <circle cx="70" cy="10" r="1.5" fill="white"/>
      <circle cx="90" cy="10" r="1.5" fill="white"/>
      <circle cx="20" cy="30" r="1.5" fill="white"/>
      <circle cx="40" cy="30" r="1.5" fill="white"/>
      <circle cx="60" cy="30" r="1.5" fill="white"/>
      <circle cx="80" cy="30" r="1.5" fill="white"/>
      <circle cx="10" cy="50" r="1.5" fill="white"/>
      <circle cx="30" cy="50" r="1.5" fill="white"/>
      <circle cx="70" cy="50" r="1.5" fill="white"/>
      <circle cx="90" cy="50" r="1.5" fill="white"/>
      <circle cx="20" cy="70" r="1.5" fill="white"/>
      <circle cx="40" cy="70" r="1.5" fill="white"/>
      <circle cx="60" cy="70" r="1.5" fill="white"/>
      <circle cx="80" cy="70" r="1.5" fill="white"/>
    </g>

    <g transform="translate(0, -5)">
      ${iconPath}
    </g>
    
    <text x="50" y="85" fill="white" font-family="'Plus Jakarta Sans', sans-serif" font-size="9" font-weight="800" text-anchor="middle" letter-spacing="1" opacity="0.9">${initials}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const Database = {
  data: null,

  init() {
    const rawData = localStorage.getItem(DB_KEY);
    if (rawData) {
      try {
        this.data = JSON.parse(rawData);
      } catch (e) {
        console.error("Failed to parse database. Re-seeding...", e);
        this.seed();
      }
    } else {
      this.seed();
    }
  },

  seed() {
    const defaultSettings = {
      storeName: 'CoffeePOS',
      storeAddress: '456 Beans Avenue, Grinder District, Espresso City',
      storePhone: '+62 812-3456-7890',
      taxPercentage: 10,
      currency: '$',
      footerMessage: 'Thank you for your visit! Follow us on Instagram @coffeepos.pro',
      logo: ''
    };

    const defaultEmployees = [
      { id: 'emp_1', name: 'Jhon Owner', email: 'owner@coffee.com', phone: '+628123456701', role: 'Owner', status: 'Active', password: '123456' },
      { id: 'emp_2', name: 'Sarah Cashier', email: 'cashier@coffee.com', phone: '+628123456702', role: 'Cashier', status: 'Active', password: '123456' },
      { id: 'emp_3', name: 'Alex Cashier', email: 'alex@coffee.com', phone: '+628123456703', role: 'Cashier', status: 'Active', password: '123456' }
    ];

    // Seed 20 beautiful, realistic products
    const defaultProducts = [
      // Coffee
      { id: 'prod_1', name: 'Espresso Single', category: 'Coffee', price: 2.50, stock: 150, image: generateProductSvg('#3E2723', 'ESP', 'Coffee') },
      { id: 'prod_2', name: 'Caffè Americano', category: 'Coffee', price: 3.00, stock: 200, image: generateProductSvg('#4E342E', 'AME', 'Coffee') },
      { id: 'prod_3', name: 'Caffè Latte', category: 'Coffee', price: 4.00, stock: 120, image: generateProductSvg('#8D6E63', 'LAT', 'Coffee') },
      { id: 'prod_4', name: 'Cappuccino', category: 'Coffee', price: 4.00, stock: 110, image: generateProductSvg('#A1887F', 'CAP', 'Coffee') },
      { id: 'prod_5', name: 'Caramel Macchiato', category: 'Coffee', price: 4.75, stock: 95, image: generateProductSvg('#D7CCC8', 'MAC', 'Coffee') },
      { id: 'prod_6', name: 'Spanish Latte', category: 'Coffee', price: 4.50, stock: 80, image: generateProductSvg('#BCAAA4', 'SPA', 'Coffee') },
      
      // Non Coffee
      { id: 'prod_7', name: 'Signature Chocolate', category: 'Non Coffee', price: 4.00, stock: 100, image: generateProductSvg('#5D4037', 'CHO', 'Non Coffee') },
      { id: 'prod_8', name: 'Matcha Latte', category: 'Non Coffee', price: 4.50, stock: 90, image: generateProductSvg('#2E7D32', 'MAT', 'Non Coffee') },
      { id: 'prod_9', name: 'Red Velvet Latte', category: 'Non Coffee', price: 4.25, stock: 85, image: generateProductSvg('#C62828', 'VEL', 'Non Coffee') },
      { id: 'prod_10', name: 'Taro Sweet Latte', category: 'Non Coffee', price: 4.00, stock: 75, image: generateProductSvg('#6A1B9A', 'TAR', 'Non Coffee') },
      
      // Tea
      { id: 'prod_11', name: 'Classic Earl Grey', category: 'Tea', price: 3.00, stock: 150, image: generateProductSvg('#E65100', 'EGY', 'Tea') },
      { id: 'prod_12', name: 'Jasmine Blossom Tea', category: 'Tea', price: 3.00, stock: 140, image: generateProductSvg('#F57C00', 'JAS', 'Tea') },
      { id: 'prod_13', name: 'Peach Iced Tea', category: 'Tea', price: 3.50, stock: 110, image: generateProductSvg('#FFB74D', 'PCH', 'Tea') },
      
      // Dessert
      { id: 'prod_14', name: 'Butter Croissant', category: 'Dessert', price: 3.25, stock: 45, image: generateProductSvg('#FFB300', 'CRO', 'Dessert') },
      { id: 'prod_15', name: 'Chocolate Muffin', category: 'Dessert', price: 3.50, stock: 30, image: generateProductSvg('#4E342E', 'MUF', 'Dessert') },
      { id: 'prod_16', name: 'Blueberry Cheesecake', category: 'Dessert', price: 5.50, stock: 20, image: generateProductSvg('#1565C0', 'CHK', 'Dessert') },
      { id: 'prod_17', name: 'Tiramisu Slice', category: 'Dessert', price: 5.00, stock: 15, image: generateProductSvg('#8D6E63', 'TIR', 'Dessert') },
      
      // Food
      { id: 'prod_18', name: 'Spaghetti Bolognese', category: 'Food', price: 7.50, stock: 40, image: generateProductSvg('#D84315', 'BOL', 'Food') },
      { id: 'prod_19', name: 'Club Toast Sandwich', category: 'Food', price: 6.00, stock: 50, image: generateProductSvg('#F9A825', 'SAN', 'Food') },
      { id: 'prod_20', name: 'Ceasar Chicken Salad', category: 'Food', price: 6.50, stock: 35, image: generateProductSvg('#558B2F', 'SAL', 'Food') }
    ];

    // Seed 30 realistic transactions spread over the past 30 days
    const defaultTransactions = [];
    const methods = ['Cash', 'QRIS', 'Debit Card', 'Credit Card'];
    const cashiers = [
      { name: 'Sarah Cashier', id: 'emp_2' },
      { name: 'Alex Cashier', id: 'emp_3' }
    ];
    
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - 30); // Start 30 days ago

    for (let i = 1; i <= 30; i++) {
      // Formulate random date within these 30 days
      const txDate = new Date(baseDate.getTime());
      txDate.setDate(txDate.getDate() + i);
      txDate.setHours(8 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0);

      // Invoice Number
      const formattedDate = txDate.toISOString().slice(0, 10).replace(/-/g, '');
      const invoiceNum = `INV-${formattedDate}-${String(i).padStart(3, '0')}`;

      // Pick random cashier
      const cashier = cashiers[Math.floor(Math.random() * cashiers.length)];

      // Pick 1 to 4 items
      const numItems = 1 + Math.floor(Math.random() * 4);
      const items = [];
      let subtotal = 0;
      
      // Shuffle products temporarily to avoid duplicate items in one invoice
      const shuffledProds = [...defaultProducts].sort(() => 0.5 - Math.random());
      
      for (let j = 0; j < numItems; j++) {
        const prod = shuffledProds[j];
        const qty = 1 + Math.floor(Math.random() * 3);
        const itemTotal = prod.price * qty;
        subtotal += itemTotal;

        items.push({
          productId: prod.id,
          name: prod.name,
          category: prod.category,
          price: prod.price,
          quantity: qty,
          total: itemTotal,
          note: Math.random() > 0.8 ? 'Less ice' : ''
        });
      }

      const tax = parseFloat((subtotal * (defaultSettings.taxPercentage / 100)).toFixed(2));
      const grandTotal = parseFloat((subtotal + tax).toFixed(2));
      const payMethod = methods[Math.floor(Math.random() * methods.length)];
      
      // Amount Paid
      let amountReceived = grandTotal;
      if (payMethod === 'Cash') {
        const billOptions = [5, 10, 20, 50, 100];
        amountReceived = billOptions.find(b => b >= grandTotal) || (Math.ceil(grandTotal / 10) * 10);
      }

      defaultTransactions.push({
        invoice: invoiceNum,
        date: txDate.toISOString(),
        cashierId: cashier.id,
        cashierName: cashier.name,
        customerName: Math.random() > 0.5 ? ['Alice', 'Bob', 'Charlie', 'David', 'Eve', 'Frank'][Math.floor(Math.random() * 6)] : 'Walk-in Customer',
        items: items,
        subtotal: subtotal,
        tax: tax,
        total: grandTotal,
        paymentMethod: payMethod,
        amountReceived: amountReceived,
        change: parseFloat((amountReceived - grandTotal).toFixed(2)),
        status: 'Completed'
      });
    }

    this.data = {
      settings: defaultSettings,
      employees: defaultEmployees,
      products: defaultProducts,
      transactions: defaultTransactions,
      session: null
    };

    this.save();
  },

  save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this.data));
  },

  // Settings Queries
  getSettings() {
    return this.data.settings;
  },

  saveSettings(newSettings) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.save();
    return this.data.settings;
  },

  // Auth Session Queries
  getSession() {
    return this.data.session;
  },

  saveSession(sessionData) {
    this.data.session = sessionData;
    this.save();
  },

  clearSession() {
    this.data.session = null;
    this.save();
  },

  // Products Queries
  getProducts() {
    return this.data.products;
  },

  saveProduct(product) {
    if (product.id) {
      // Edit
      const index = this.data.products.findIndex(p => p.id === product.id);
      if (index !== -1) {
        // Retain original image if no new image uploaded
        if (!product.image) {
          product.image = this.data.products[index].image;
        }
        this.data.products[index] = { ...this.data.products[index], ...product };
      }
    } else {
      // Create
      product.id = 'prod_' + Date.now();
      if (!product.image) {
        // Generate SVG based on category or default
        product.image = generateProductSvg('#8C6239', product.name.slice(0, 3).toUpperCase(), product.category);
      }
      this.data.products.push(product);
    }
    this.save();
    return product;
  },

  deleteProduct(id) {
    this.data.products = this.data.products.filter(p => p.id !== id);
    this.save();
  },

  adjustStock(id, qtySold) {
    const prod = this.data.products.find(p => p.id === id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - qtySold);
      this.save();
    }
  },

  // Transactions Queries
  getTransactions() {
    return this.data.transactions;
  },

  saveTransaction(tx) {
    // Deduct stock for all items
    tx.items.forEach(item => {
      this.adjustStock(item.productId, item.quantity);
    });

    this.data.transactions.unshift(tx); // Add to beginning
    this.save();
    return tx;
  },

  // Employees Queries
  getEmployees() {
    return this.data.employees;
  },

  saveEmployee(employee) {
    if (employee.id) {
      // Edit
      const index = this.data.employees.findIndex(e => e.id === employee.id);
      if (index !== -1) {
        this.data.employees[index] = { ...this.data.employees[index], ...employee };
      }
    } else {
      // Create
      employee.id = 'emp_' + Date.now();
      this.data.employees.push(employee);
    }
    this.save();
    return employee;
  },

  deleteEmployee(id) {
    this.data.employees = this.data.employees.filter(e => e.id !== id);
    this.save();
  }
};

// Auto initialize on load
Database.init();
window.Database = Database;
