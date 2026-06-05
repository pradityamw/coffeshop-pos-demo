# CoffeePOS Pro - Modern Cafe Point of Sale Demo

CoffeePOS Pro is a premium, modern, and fully responsive Point of Sale (POS) system designed for cafes, bakeries, and coffee shops. Built using HTML, Vanilla CSS, and Vanilla JavaScript, it offers a seamless and high-performance user experience without complex framework dependencies.

## Features

- **Point of Sale Interface:** Search products, filter by categories, and add items to the cart with custom order notes.
- **Responsive Layout:** Optimized for desktop and tablet screens (side-by-side catalog and checkout view) and mobile devices (stacked layout).
- **Collapsible Sidebar:** Hide or show the sidebar navigation menu on desktop with a smooth sliding transition to maximize catalog workspace.
- **Multiple Payment Options:** Supports Cash (with quick change calculator), QRIS (simulated scan), Debit Card, and Credit Card checkouts.
- **Thermal Invoice Generator:** Instantly renders and previews 58mm and 80mm invoices. Standardized for printing with browser headers and footers removed automatically.
- **Owner Dashboard & Reports:** Visual analytics (Gross Revenue, Transaction Count, Average Order Value) with interactive charts, plus PDF and Excel export options.
- **Dark/Light Mode:** Full styling support for dark and light theme options.
- **Local Database Persistence:** Store settings, products, transactions, and employee records in LocalStorage.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Icons:** Lucide Icons
- **Charts:** Chart.js
- **Exporting Libraries:** jsPDF (PDF export), SheetJS (Excel export)

## Getting Started

1. Clone this repository to your local machine.
2. Run a local development server. For example:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.
