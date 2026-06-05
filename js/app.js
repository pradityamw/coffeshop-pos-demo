/* Master Entry Application Setup and Global Event Controllers */

// Start SPA Hash Router on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
  // Setup theme
  const savedTheme = localStorage.getItem('coffee_pos_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  // Dynamic Store Logo Name initial mount
  const settings = Database.getSettings();
  const logoText = document.querySelector('.logo-text');
  if (logoText && settings.storeName) {
    if (settings.storeName.toLowerCase().endsWith('pro')) {
      logoText.innerHTML = settings.storeName.replace(/pro$/i, '<span>Pro</span>');
    } else {
      logoText.innerHTML = `${settings.storeName} <span>Pro</span>`;
    }
  }

  // Run Router Init
  Router.init();
});

/* Light / Dark Mode theme controls */
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('coffee_pos_theme', newTheme);
  updateThemeIcon(newTheme);
  
  Toast.show(`Switched to ${newTheme} mode`, 'info', 1000);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-icon');
  if (!icon) return;
  
  if (theme === 'dark') {
    icon.setAttribute('data-lucide', 'sun');
  } else {
    icon.setAttribute('data-lucide', 'moon');
  }
  
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

/* Sidebar Collapsing/Toggling for Desktop and Mobile */
function toggleMobileSidebar() {
  const container = document.getElementById('app-container');
  if (container) {
    if (window.innerWidth > 1024) {
      container.classList.toggle('sidebar-closed');
    } else {
      container.classList.toggle('sidebar-open');
    }
  }
}

/* POS Keyboard Shortcuts Modal Guide */
function showShortcutGuide() {
  const modal = document.getElementById('shortcut-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

function closeShortcutGuide(e) {
  if (e.target === document.getElementById('shortcut-modal')) {
    document.getElementById('shortcut-modal').classList.remove('active');
  }
}

/* Reusable Confirm Dialog Modal Operations */
let confirmCallback = null;

function showConfirmModal(title, bodyText, callback) {
  const modal = document.getElementById('confirm-modal');
  const titleEl = document.getElementById('confirm-modal-title');
  const bodyEl = document.getElementById('confirm-modal-body');
  const confirmBtn = document.getElementById('confirm-modal-btn');

  if (modal && titleEl && bodyEl && confirmBtn) {
    titleEl.textContent = title;
    bodyEl.textContent = bodyText;
    confirmCallback = callback;
    
    // Bind event handler cleanly
    confirmBtn.onclick = () => {
      if (typeof confirmCallback === 'function') {
        confirmCallback();
      }
    };
    
    modal.classList.add('active');
  }
}

function closeConfirmModalDirect() {
  const modal = document.getElementById('confirm-modal');
  if (modal) {
    modal.classList.remove('active');
    confirmCallback = null;
  }
}

function closeConfirmModal(e) {
  if (e.target === document.getElementById('confirm-modal')) {
    closeConfirmModalDirect();
  }
}
