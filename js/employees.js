/* Employees Management CRUD Controller */

const EmployeesView = {
  searchQuery: '',

  render() {
    return `
      <div class="employees-wrapper">
        
        <!-- Actions header bar -->
        <div class="employees-actions-bar">
          <div class="search-input-wrapper" style="max-width: 340px;">
            <i data-lucide="search"></i>
            <input type="text" id="emp-search" class="form-control" placeholder="Search staff name..." oninput="EmployeesView.handleSearch(event)">
          </div>

          <button class="btn btn-primary" onclick="EmployeesView.openAddModal()">
            <i data-lucide="user-plus"></i>
            <span>Add Employee</span>
          </button>
        </div>

        <!-- Employees List Table -->
        <div class="table-container">
          <table class="pos-table">
            <thead>
              <tr>
                <th style="width: 60px;">Staff</th>
                <th>Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th>System Role</th>
                <th>Account Status</th>
                <th style="width: 120px; text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody id="employees-table-rows">
              <!-- Rendered via JS -->
            </tbody>
          </table>
        </div>

      </div>

      <!-- Add/Edit Employee Modal Overlay -->
      <div id="employee-modal" class="modal-overlay" onclick="EmployeesView.closeModal(event)">
        <div class="modal-container" style="max-width: 440px;">
          <div class="modal-header">
            <h3 class="modal-title" id="emp-modal-title">Add New Employee</h3>
            <button class="modal-close" onclick="document.getElementById('employee-modal').classList.remove('active')">
              <i data-lucide="x"></i>
            </button>
          </div>
          <form id="employee-form" onsubmit="EmployeesView.submitEmployee(event)">
            <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px;">
              <input type="hidden" id="form-emp-id">

              <!-- Employee Name -->
              <div class="form-group">
                <label class="form-label" for="form-emp-name">Full Name</label>
                <input type="text" id="form-emp-name" class="form-control" required placeholder="e.g. Michael Scott">
              </div>

              <!-- Email Address -->
              <div class="form-group">
                <label class="form-label" for="form-emp-email">Email Address</label>
                <input type="email" id="form-emp-email" class="form-control" required placeholder="michael@coffee.com">
              </div>

              <!-- Password (Defaulted for cashiers) -->
              <div class="form-group">
                <label class="form-label" for="form-emp-pass">Password</label>
                <input type="password" id="form-emp-pass" class="form-control" required placeholder="••••••" value="123456">
                <small style="font-size: 11px; color: var(--text-muted);">Default code for logging in is 123456</small>
              </div>

              <!-- Phone Number -->
              <div class="form-group">
                <label class="form-label" for="form-emp-phone">Phone Number</label>
                <input type="tel" id="form-emp-phone" class="form-control" required placeholder="+6281234...">
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
                <!-- System Role -->
                <div class="form-group">
                  <label class="form-label" for="form-emp-role">Role</label>
                  <select id="form-emp-role" class="form-control" required>
                    <option value="Cashier">Cashier</option>
                    <option value="Owner">Owner</option>
                  </select>
                </div>

                <!-- Account Status -->
                <div class="form-group">
                  <label class="form-label" for="form-emp-status">Status</label>
                  <select id="form-emp-status" class="form-control" required>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="document.getElementById('employee-modal').classList.remove('active')">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Employee</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  init() {
    this.searchQuery = '';
    this.renderEmployeesTable();
  },

  handleSearch(e) {
    this.searchQuery = e.target.value.toLowerCase().trim();
    this.renderEmployeesTable();
  },

  renderEmployeesTable() {
    const employees = Database.getEmployees();
    const currentUser = Auth.getUser();
    const tbody = document.getElementById('employees-table-rows');
    if (!tbody) return;

    let filtered = employees;

    if (this.searchQuery) {
      filtered = filtered.filter(e => e.name.toLowerCase().includes(this.searchQuery));
    }

    tbody.innerHTML = filtered.map(emp => {
      const initials = emp.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      const isCurrentUser = emp.id === currentUser.id;
      
      const roleBadge = emp.role === 'Owner' 
        ? `<span class="badge badge-success">${emp.role}</span>`
        : `<span class="badge badge-info">${emp.role}</span>`;
      
      const statusBadge = emp.status === 'Active'
        ? `<span class="badge badge-success">${emp.status}</span>`
        : `<span class="badge badge-danger">${emp.status}</span>`;

      // Prevent current owner from deleting themselves or changing status to inactive
      const deleteBtn = isCurrentUser 
        ? `<button class="table-action-btn" disabled style="opacity: 0.4;" title="Cannot delete yourself"><i data-lucide="trash-2" style="width: 16px; height: 16px;"></i></button>`
        : `<button class="table-action-btn delete" onclick="EmployeesView.confirmDelete('${emp.id}')" title="Delete Employee"><i data-lucide="trash-2" style="width: 16px; height: 16px;"></i></button>`;

      return `
        <tr>
          <td>
            <div class="employee-avatar-circle">${initials}</div>
          </td>
          <td style="font-weight: 700; color: var(--text-main);">${emp.name} ${isCurrentUser ? '<small style="color: var(--color-primary);">(You)</small>' : ''}</td>
          <td>${emp.email}</td>
          <td>${emp.phone}</td>
          <td>${roleBadge}</td>
          <td>${statusBadge}</td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 8px;">
              <button class="table-action-btn edit" onclick="EmployeesView.openEditModal('${emp.id}')" title="Edit Employee">
                <i data-lucide="edit-3" style="width: 16px; height: 16px;"></i>
              </button>
              ${deleteBtn}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  },

  openAddModal() {
    document.getElementById('form-emp-id').value = '';
    document.getElementById('form-emp-name').value = '';
    document.getElementById('form-emp-email').value = '';
    document.getElementById('form-emp-phone').value = '';
    document.getElementById('form-emp-role').value = 'Cashier';
    document.getElementById('form-emp-status').value = 'Active';
    document.getElementById('form-emp-pass').value = '123456';
    
    document.getElementById('emp-modal-title').textContent = 'Add New Employee';
    
    document.getElementById('employee-modal').classList.add('active');
  },

  openEditModal(id) {
    const employees = Database.getEmployees();
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    document.getElementById('form-emp-id').value = emp.id;
    document.getElementById('form-emp-name').value = emp.name;
    document.getElementById('form-emp-email').value = emp.email;
    document.getElementById('form-emp-phone').value = emp.phone;
    document.getElementById('form-emp-role').value = emp.role;
    document.getElementById('form-emp-status').value = emp.status;
    document.getElementById('form-emp-pass').value = emp.password;

    document.getElementById('emp-modal-title').textContent = 'Edit Employee';

    document.getElementById('employee-modal').classList.add('active');
  },

  submitEmployee(e) {
    e.preventDefault();

    const id = document.getElementById('form-emp-id').value;
    const name = document.getElementById('form-emp-name').value.trim();
    const email = document.getElementById('form-emp-email').value.toLowerCase().trim();
    const phone = document.getElementById('form-emp-phone').value.trim();
    const role = document.getElementById('form-emp-role').value;
    const status = document.getElementById('form-emp-status').value;
    const password = document.getElementById('form-emp-pass').value;

    const currentUser = Auth.getUser();
    if (id === currentUser.id && status === 'Inactive') {
      Toast.show('Cannot deactivate your own account!', 'danger');
      return;
    }

    const employee = {
      name,
      email,
      phone,
      role,
      status,
      password
    };

    if (id) {
      employee.id = id;
    }

    Database.saveEmployee(employee);
    Toast.show('Employee saved successfully!', 'success');
    
    document.getElementById('employee-modal').classList.remove('active');
    this.renderEmployeesTable();
  },

  confirmDelete(id) {
    const employees = Database.getEmployees();
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    showConfirmModal('Delete Employee', `Are you sure you want to remove "${emp.name}"? They will no longer be able to log in.`, () => {
      Database.deleteEmployee(id);
      Toast.show('Employee account deleted', 'warning');
      closeConfirmModalDirect();
      this.renderEmployeesTable();
    });
  },

  closeModal(e) {
    if (e.target === document.getElementById('employee-modal')) {
      document.getElementById('employee-modal').classList.remove('active');
    }
  }
};

Router.register('#/employees', EmployeesView);
