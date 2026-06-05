/* System Settings View Controller */

const SettingsView = {
  logoBase64Cache: '',

  render() {
    return `
      <div class="settings-wrapper">
        <form id="settings-form" onsubmit="SettingsView.submitSettings(event)">
          <div class="settings-grid-layout">
            
            <!-- Left Panel: Store Metadata -->
            <div class="settings-section-card">
              <h3 class="settings-title">Store Profile Information</h3>
              
              <!-- Store Name -->
              <div class="form-group">
                <label class="form-label" for="set-store-name">Store Name</label>
                <input type="text" id="set-store-name" class="form-control" required placeholder="CoffeePOS Pro Shop">
              </div>

              <!-- Phone Number -->
              <div class="form-group">
                <label class="form-label" for="set-store-phone">Contact Phone Number</label>
                <input type="tel" id="set-store-phone" class="form-control" required placeholder="+62 812-...">
              </div>

              <!-- Address -->
              <div class="form-group">
                <label class="form-label" for="set-store-address">Store Address</label>
                <textarea id="set-store-address" class="form-control" rows="3" required placeholder="Address of the cafe..."></textarea>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
                <!-- Currency Symbol -->
                <div class="form-group">
                  <label class="form-label" for="set-currency">Currency Symbol</label>
                  <select id="set-currency" class="form-control" required>
                    <option value="$">US Dollar ($)</option>
                    <option value="Rp">Rupiah (Rp)</option>
                    <option value="£">Pound (£)</option>
                    <option value="€">Euro (€)</option>
                    <option value="¥">Yen (¥)</option>
                  </select>
                </div>

                <!-- Tax Percentage -->
                <div class="form-group">
                  <label class="form-label" for="set-tax">Tax Percentage (%)</label>
                  <input type="number" min="0" max="100" id="set-tax" class="form-control" required placeholder="10">
                </div>
              </div>
            </div>

            <!-- Right Panel: Receipt Settings -->
            <div class="settings-section-card">
              <h3 class="settings-title">Receipt Design Configurations</h3>

              <!-- Logo File Selector -->
              <div class="form-group">
                <label class="form-label">Receipt Logo</label>
                <div class="image-upload-wrapper">
                  <div class="image-upload-preview" id="set-logo-preview" style="background-color: var(--bg-app);">
                    <i data-lucide="image" style="width: 28px; height: 28px; color: var(--text-muted);"></i>
                  </div>
                  <div>
                    <span style="font-size: 13px; font-weight: 600; color: var(--color-primary);">Upload Shop Logo</span>
                    <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Image will print centered on invoice</p>
                  </div>
                  <input type="file" id="set-logo-file" class="image-upload-file" accept="image/*" onchange="SettingsView.handleLogoUpload(event)">
                </div>
                <button type="button" class="btn btn-secondary" style="padding: 6px 12px; font-size: 11px; margin-top: 8px; width: fit-content;" onclick="SettingsView.clearLogo()">
                  <span>Remove Custom Logo</span>
                </button>
              </div>

              <!-- Footer Message -->
              <div class="form-group">
                <label class="form-label" for="set-footer-msg">Receipt Footer Message</label>
                <textarea id="set-footer-msg" class="form-control" rows="4" placeholder="Thank you for visiting..."></textarea>
              </div>
            </div>

          </div>

          <!-- Save Row -->
          <div style="margin-top: 24px; display: flex; justify-content: flex-end;">
            <button type="submit" class="btn btn-primary" style="font-size: 15px; padding: 12px 28px;">
              <i data-lucide="save"></i>
              <span>Save System Settings</span>
            </button>
          </div>
        </form>
      </div>
    `;
  },

  init() {
    const settings = Database.getSettings();
    this.logoBase64Cache = settings.logo || '';

    // Populate forms
    document.getElementById('set-store-name').value = settings.storeName;
    document.getElementById('set-store-phone').value = settings.storePhone;
    document.getElementById('set-store-address').value = settings.storeAddress;
    document.getElementById('set-currency').value = settings.currency || '$';
    document.getElementById('set-tax').value = settings.taxPercentage || 10;
    document.getElementById('set-footer-msg').value = settings.footerMessage || '';

    // Logo preview
    const preview = document.getElementById('set-logo-preview');
    if (this.logoBase64Cache) {
      preview.innerHTML = `<img src="${this.logoBase64Cache}" alt="Store Logo">`;
    } else {
      preview.innerHTML = `<i data-lucide="image" style="width: 28px; height: 28px; color: var(--text-muted);"></i>`;
    }

    if (window.lucide) window.lucide.createIcons();
  },

  handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 500 * 1024) { // Limit logo to 500KB to optimize LocalStorage space
      Toast.show('Logo size exceeds 500KB limit!', 'danger');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      this.logoBase64Cache = evt.target.result;
      document.getElementById('set-logo-preview').innerHTML = `<img src="${this.logoBase64Cache}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  },

  clearLogo() {
    this.logoBase64Cache = '';
    document.getElementById('set-logo-file').value = '';
    document.getElementById('set-logo-preview').innerHTML = `<i data-lucide="image" style="width: 28px; height: 28px; color: var(--text-muted);"></i>`;
    if (window.lucide) window.lucide.createIcons();
    Toast.show('Custom logo cleared. System will use default coffee icon.', 'info');
  },

  submitSettings(e) {
    e.preventDefault();

    const newSettings = {
      storeName: document.getElementById('set-store-name').value.trim(),
      storePhone: document.getElementById('set-store-phone').value.trim(),
      storeAddress: document.getElementById('set-store-address').value.trim(),
      currency: document.getElementById('set-currency').value,
      taxPercentage: parseInt(document.getElementById('set-tax').value) || 0,
      footerMessage: document.getElementById('set-footer-msg').value.trim(),
      logo: this.logoBase64Cache
    };

    Database.saveSettings(newSettings);
    
    // Dynamically update app name inside sidebar
    const logoText = document.querySelector('.logo-text');
    if (logoText) {
      if (newSettings.storeName.toLowerCase().endsWith('pro')) {
        logoText.innerHTML = newSettings.storeName.replace(/pro$/i, '<span>Pro</span>');
      } else {
        logoText.innerHTML = `${newSettings.storeName} <span>Pro</span>`;
      }
    }

    Toast.show('Settings saved successfully!', 'success');
  }
};

Router.register('#/settings', SettingsView);
