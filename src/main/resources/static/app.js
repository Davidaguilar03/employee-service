document.addEventListener('DOMContentLoaded', () => {
    loadEmployees();

    document.getElementById('employee-form').addEventListener('submit', async function (event) {
        event.preventDefault();

        const payload = {
            firstName: document.getElementById('emp-first-name').value.trim(),
            lastName: document.getElementById('emp-last-name').value.trim(),
            email: document.getElementById('emp-email').value.trim(),
            phone: document.getElementById('emp-phone').value.trim() || null,
            department: document.getElementById('emp-department').value.trim(),
            position: document.getElementById('emp-position').value.trim(),
            salary: Number(document.getElementById('emp-salary').value),
            hireDate: document.getElementById('emp-hire-date').value
        };

        try {
            await request('/api/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            showFeedback('Employee created successfully', false);
            this.reset();
            await loadEmployees();
        } catch (error) {
            showFeedback(error.message, true);
        }
    });
});

async function loadEmployees() {
    try {
        const employees = await request('/api/employees');
        updateUI(employees);
    } catch (error) {
        showFeedback(error.message, true);
    }
}

function updateUI(employees) {
    const tbody = document.querySelector('#employee-table tbody');
    tbody.innerHTML = '';

    employees.forEach(emp => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${emp.employeeCode}</td>
            <td>${emp.firstName}</td>
            <td>${emp.lastName}</td>
            <td>${emp.email}</td>
            <td>${emp.phone ?? ''}</td>
            <td>${emp.department}</td>
            <td>${emp.position}</td>
            <td>${Number(emp.salary).toFixed(2)}</td>
            <td>${emp.hireDate}</td>
            <td>
                <div class="actions">
                    <button type="button" class="btn-danger" onclick="deleteEmployee('${emp.id}')">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function deleteEmployee(id) {
    try {
        await request(`/api/employees/${id}`, { method: 'DELETE' });
        showFeedback('Employee deleted', false);
        await loadEmployees();
    } catch (error) {
        showFeedback(error.message, true);
    }
}

async function request(url, options = {}) {
    const response = await fetch(url, options);
    if (response.status === 204) {
        return null;
    }
    const body = response.headers.get('content-type')?.includes('application/json')
        ? await response.json()
        : null;
    if (!response.ok) {
        throw new Error(body?.message || 'Request failed');
    }
    return body;
}

function showFeedback(message, isError) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.classList.remove('success', 'error');
    feedback.classList.add(isError ? 'error' : 'success');
}
