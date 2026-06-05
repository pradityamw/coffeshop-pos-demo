/* Login View and Form Event Handlers */

const LoginView = {
  render() {
    return `
      <div class="login-wrapper">
        <div class="login-card">
          <div class="login-logo">
            <div class="login-logo-icon">☕</div>
            <h2 class="login-title">CoffeePOS Pro</h2>
            <p class="login-subtitle">Sign in to manage your cafe dashboard & POS</p>
          </div>
          
          <form class="login-form" id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Email Address</label>
              <input type="email" id="login-email" class="form-control" placeholder="name@coffee.com" required autocomplete="email">
            </div>
            
            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <input type="password" id="login-password" class="form-control" placeholder="••••••" required autocomplete="current-password">
            </div>
            
            <button type="submit" class="btn btn-primary" style="margin-top: 8px;">
              <span>Sign In</span>
            </button>
          </form>

          <div class="demo-accounts">
            <h4 class="demo-title">Demo Credentials</h4>
            <div class="demo-btn-group">
              <button class="demo-btn" onclick="LoginView.quickFill('owner@coffee.com', '123456')">
                <span>Owner Account</span>
              </button>
              <button class="demo-btn" onclick="LoginView.quickFill('cashier@coffee.com', '123456')">
                <span>Cashier Account</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      const result = Auth.login(email, password);
      
      if (result.success) {
        Toast.show(`Welcome back, ${result.user.name}!`, 'success');
        // Redirect to dashboard (Owner) or POS (Cashier)
        const redirectHash = result.user.role === 'Owner' ? '#/dashboard' : '#/pos';
        window.location.hash = redirectHash;
      } else {
        Toast.show(result.message, 'danger');
      }
    });
  },

  quickFill(email, password) {
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    if (emailInput && passInput) {
      emailInput.value = email;
      passInput.value = password;
      
      // Auto submit for convenience
      const form = document.getElementById('login-form');
      if (form) {
        form.requestSubmit();
      }
    }
  }
};

// Register in router
Router.register('#/login', LoginView);
