/* Toast Notifications Controller */

const Toast = {
  container: null,

  init() {
    if (this.container) return;
    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    
    // Inject toast container styling directly or rely on main css
    const style = document.createElement('style');
    style.textContent = `
      #toast-container {
        position: fixed;
        bottom: 24px;
        right: 24px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        z-index: 9999;
        pointer-events: none;
      }
      .toast-notification {
        display: flex;
        align-items: center;
        gap: 12px;
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-lg);
        padding: 14px 20px;
        border-radius: var(--radius-md);
        color: var(--text-main);
        font-family: var(--font-sans);
        font-size: 14px;
        font-weight: 500;
        pointer-events: auto;
        min-width: 280px;
        max-width: 400px;
        transform: translateY(20px);
        opacity: 0;
        animation: toast-slide-in 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        border-left: 4px solid var(--color-primary);
      }
      .toast-notification.success {
        border-left-color: var(--color-success);
      }
      .toast-notification.warning {
        border-left-color: var(--color-warning);
      }
      .toast-notification.danger {
        border-left-color: var(--color-danger);
      }
      .toast-notification.info {
        border-left-color: var(--color-info);
      }
      .toast-icon {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .toast-close {
        margin-left: auto;
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 2px;
        border-radius: var(--radius-xs);
        display: flex;
        align-items: center;
      }
      .toast-close:hover {
        background-color: var(--bg-hover);
        color: var(--text-main);
      }
      @keyframes toast-slide-in {
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      @keyframes toast-slide-out {
        to {
          transform: translateY(20px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(this.container);
  },

  show(message, type = 'success', duration = 3000) {
    this.init();
    
    const notification = document.createElement('div');
    notification.className = `toast-notification ${type}`;
    
    // Choose icon based on type
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === 'danger') {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    } else if (type === 'warning') {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-info)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    notification.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-message">${message}</div>
      <button class="toast-close">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    `;

    // Setup manual dismiss
    const closeBtn = notification.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => this.dismiss(notification));

    this.container.appendChild(notification);

    // Auto dismiss
    setTimeout(() => {
      this.dismiss(notification);
    }, duration);
  },

  dismiss(notification) {
    if (!notification.parentNode) return;
    notification.style.animation = 'toast-slide-out 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards';
    notification.addEventListener('animationend', (e) => {
      if (e.animationName === 'toast-slide-out') {
        notification.remove();
      }
    });
  }
};
window.Toast = Toast;
