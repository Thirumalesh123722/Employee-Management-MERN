const employeeForm = document.getElementById('employee-form');
const nameInput = document.getElementById('name');
const departmentInput = document.getElementById('department');
const salaryInput = document.getElementById('salary');
const submitButton = document.getElementById('submit-button');
const resetButton = document.getElementById('reset-button');
const refreshButton = document.getElementById('refresh-button');
const employeesBody = document.getElementById('employees-body');
const totalCount = document.getElementById('total-count');
const departmentCounts = document.getElementById('department-counts');

let editingEmployeeId = null;
const baseApi = '/api/employees';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
};

const formatDate = (value) => {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const loadEmployees = async () => {
  employeesBody.innerHTML = '<tr><td colspan="6" class="empty-state">Loading employees...</td></tr>';

  try {
    const response = await fetch(baseApi);
    const employees = await response.json();

    if (!Array.isArray(employees) || employees.length === 0) {
      employeesBody.innerHTML = '<tr><td colspan="6" class="empty-state">No employees found.</td></tr>';
      totalCount.textContent = '0';
      departmentCounts.innerHTML = '<li>No department data available.</li>';
      return;
    }

    totalCount.textContent = employees.length;
    employeesBody.innerHTML = employees
      .map(
        (employee) => `
      <tr>
        <td>${employee.employeeId}</td>
        <td>${employee.name}</td>
        <td>${employee.department}</td>
        <td>${formatCurrency(employee.salary)}</td>
        <td>${formatDate(employee.createdAt)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-warning" type="button" data-id="${employee.employeeId}" data-action="edit">Edit</button>
            <button class="btn btn-danger" type="button" data-id="${employee.employeeId}" data-action="delete">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');

    await loadDepartmentCounts();
  } catch (error) {
    employeesBody.innerHTML = `<tr><td colspan="6" class="empty-state">Unable to load employees: ${error.message}</td></tr>`;
    totalCount.textContent = '0';
    departmentCounts.innerHTML = '<li>Error loading department counts</li>';
  }
};

const loadDepartmentCounts = async () => {
  departmentCounts.innerHTML = '<li>Loading department counts...</li>';
  try {
    const response = await fetch(`${baseApi}/department-count`);
    const result = await response.json();
    if (!Array.isArray(result) || result.length === 0) {
      departmentCounts.innerHTML = '<li>No department count data</li>';
      return;
    }

    departmentCounts.innerHTML = result
      .map((item) => `<li>${item._id}: ${item.totalEmployees}</li>`)
      .join('');
  } catch (error) {
    departmentCounts.innerHTML = `<li>Error: ${error.message}</li>`;
  }
};

const resetForm = () => {
  editingEmployeeId = null;
  employeeForm.reset();
  submitButton.textContent = 'Save Employee';
};

const populateForm = (employee) => {
  editingEmployeeId = employee.employeeId;
  nameInput.value = employee.name;
  departmentInput.value = employee.department;
  salaryInput.value = employee.salary;
  submitButton.textContent = 'Update Employee';
};

employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const employeeData = {
    name: nameInput.value.trim(),
    department: departmentInput.value,
    salary: Number(salaryInput.value)
  };

  if (!employeeData.name || !employeeData.department || !employeeData.salary) {
    return;
  }

  try {
    const method = editingEmployeeId ? 'PUT' : 'POST';
    const url = editingEmployeeId ? `${baseApi}/${editingEmployeeId}` : baseApi;

    await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(employeeData)
    });

    resetForm();
    await loadEmployees();
  } catch (error) {
    alert(`Could not save employee: ${error.message}`);
  }
});

resetButton.addEventListener('click', resetForm);
refreshButton.addEventListener('click', loadEmployees);

employeesBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const employeeId = button.dataset.id;
  const action = button.dataset.action;

  if (action === 'edit') {
    try {
      const response = await fetch(`${baseApi}/${employeeId}`);
      const employee = await response.json();
      populateForm(employee);
    } catch (error) {
      alert(`Could not load employee: ${error.message}`);
    }
    return;
  }

  if (action === 'delete') {
    const shouldDelete = confirm('Delete this employee?');
    if (!shouldDelete) return;

    try {
      await fetch(`${baseApi}/${employeeId}`, {
        method: 'DELETE'
      });
      await loadEmployees();
    } catch (error) {
      alert(`Could not delete employee: ${error.message}`);
    }
  }
});

window.addEventListener('DOMContentLoaded', loadEmployees);
