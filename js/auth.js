/* Authentication Controller */

const Auth = {
  login(email, password) {
    const employees = Database.getEmployees();
    const user = employees.find(e => e.email.toLowerCase() === email.toLowerCase() && e.password === password);

    if (!user) {
      return { success: false, message: 'Invalid email or password' };
    }

    if (user.status !== 'Active') {
      return { success: false, message: 'Your account is deactivated' };
    }

    // Set Session
    const sessionData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    Database.saveSession(sessionData);
    
    return { success: true, user: sessionData };
  },

  logout() {
    Database.clearSession();
    window.location.hash = '#/login';
    Toast.show('Logged out successfully', 'info');
  },

  getUser() {
    return Database.getSession();
  },

  isLoggedIn() {
    return !!this.getUser();
  },

  hasRole(role) {
    const user = this.getUser();
    return user && user.role === role;
  },

  // Check if current user is allowed to access page
  canAccess(route) {
    if (!this.isLoggedIn()) return false;
    const user = this.getUser();
    
    // Admin only routes
    const adminRoutes = ['#/dashboard', '#/products', '#/reports', '#/employees', '#/settings'];
    if (user.role === 'Cashier' && adminRoutes.includes(route)) {
      return false;
    }
    
    return true;
  }
};

window.Auth = Auth;
