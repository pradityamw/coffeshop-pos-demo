/* SPA Router and Navigation Controller */

const Router = {
  routes: {},
  currentRoute: '',

  init() {
    window.addEventListener('hashchange', () => this.handleRouting());
    this.handleRouting();
  },

  register(route, viewObject) {
    this.routes[route] = viewObject;
  },

  handleRouting() {
    let hash = window.location.hash || '#/dashboard';
    
    // Auth route guards
    const isLoggedIn = Auth.isLoggedIn();

    if (!isLoggedIn) {
      // Not logged in, force Login page
      hash = '#/login';
      if (window.location.hash !== '#/login') {
        window.location.hash = '#/login';
        return;
      }
    } else {
      // Logged in, block login screen
      if (hash === '#/login') {
        const user = Auth.getUser();
        hash = user.role === 'Owner' ? '#/dashboard' : '#/pos';
        window.location.hash = hash;
        return;
      }

      // Cashier route guard
      if (!Auth.canAccess(hash)) {
        Toast.show('Access Denied: Owner Privileges Required', 'danger');
        hash = '#/pos';
        window.location.hash = '#/pos';
        return;
      }
    }

    this.currentRoute = hash;
    this.renderView(hash);
    this.updateSidebarUI(hash);
  },

  renderView(hash) {
    const appContainer = document.getElementById('app-container');
    const viewContainer = document.getElementById('app-view');
    
    // Close mobile sidebar if open on navigation
    appContainer.classList.remove('sidebar-open');

    // Auth screen check
    if (hash === '#/login') {
      appContainer.classList.add('auth-mode');
    } else {
      appContainer.classList.remove('auth-mode');
      this.renderUserProfile();
    }

    const view = this.routes[hash];
    if (view) {
      // Render view shell
      viewContainer.innerHTML = view.render();
      // Initialize view actions/listeners
      if (typeof view.init === 'function') {
        view.init();
      }
    } else {
      viewContainer.innerHTML = `
        <div class="text-center" style="margin-top: 100px;">
          <h2 style="font-size: 48px; color: var(--color-primary)">404</h2>
          <p style="color: var(--text-muted); margin-bottom: 24px;">Page not found</p>
          <a href="#/dashboard" class="btn btn-primary">Go to Dashboard</a>
        </div>
      `;
    }
    
    // Re-trigger Lucide Icons rendering if script is loaded
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  renderUserProfile() {
    const user = Auth.getUser();
    if (!user) return;

    // Set header role name
    const headerTitle = document.getElementById('header-title');
    if (headerTitle) {
      const pageNames = {
        '#/dashboard': 'Dashboard Overview',
        '#/pos': 'Point of Sale (POS)',
        '#/products': 'Products Inventory',
        '#/reports': 'Sales Reports & Analytics',
        '#/employees': 'Employee Directory',
        '#/settings': 'System Settings'
      };
      headerTitle.textContent = pageNames[this.currentRoute] || 'CoffeePOS Pro';
    }

    // Set user profile footer in sidebar
    const userAvatar = document.querySelector('.user-avatar');
    const userName = document.querySelector('.user-name');
    const userRole = document.querySelector('.user-role');

    if (userName) userName.textContent = user.name;
    if (userRole) userRole.textContent = user.role;
    if (userAvatar) {
      userAvatar.textContent = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    // Adapt sidebar for Cashier (hide settings, reports, employees, dashboard)
    const sidebarMenu = document.querySelector('.sidebar-menu');
    if (sidebarMenu) {
      const ownerItems = sidebarMenu.querySelectorAll('.owner-only');
      ownerItems.forEach(item => {
        if (user.role === 'Cashier') {
          item.classList.add('d-none');
        } else {
          item.classList.remove('d-none');
        }
      });
    }
  },

  updateSidebarUI(hash) {
    const menuLinks = document.querySelectorAll('.sidebar-menu .menu-item');
    menuLinks.forEach(item => {
      const link = item.querySelector('a');
      if (link && link.getAttribute('href') === hash) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
};

window.Router = Router;
