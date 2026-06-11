// admin.js

// Check admin access
async function checkAdmin() {
    const response = await fetch('/api/session');
    const data = await response.json();
    if (!data.loggedIn || !data.user.isAdmin) {
        showToast('Access denied. Admins only.');
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        return false;
    }
    return true;
}

// ── USERS TABLE ──────────────────────────────────────────────
async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        if (!response.ok) throw new Error('Failed to load users');
        const users = await response.json();
        renderUsers(users);
    } catch (error) {
        console.error('Error loading users:', error);
        document.querySelector('#usersTable').innerHTML = `
            <tr><td colspan="6" style="text-align:center; color:#AA333C;">Failed to load users.</td></tr>`;
    }
}

function renderUsers(users) {
    const tbody = document.querySelector('#usersTable');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#6b7c5a;">No users found.</td></tr>`;
        return;
    }

    users.forEach((user, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${escapeHTML(user.phone || '—')}</td>
            <td><span style="color: ${user.isAdmin ? '#3C5227' : '#9AAB64'}; font-weight: bold;">
                ${user.isAdmin ? 'Admin' : 'Active'}
            </span></td>
            <td>
                <button class="btn-act btn-delete" onclick="deleteUser('${user._id}', '${escapeHTML(user.name)}')">🗑 Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function deleteUser(id, name) {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
        const response = await fetch(`/api/user/${id}`, { method: 'DELETE' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to delete');
        showToast(`${name} has been deleted.`);
        loadUsers();
    } catch (error) {
        showToast('Failed to delete user: ' + error.message);
    }
}

// ── TIPS TABLE ───────────────────────────────────────────────
async function loadTips() {
    try {
        const response = await fetch('/api/tips/all');
        if (!response.ok) throw new Error('Failed to load tips');
        const tips = await response.json();
        renderTips(tips);
    } catch (error) {
        console.error('Error loading tips:', error);
        document.querySelector('#tipsTable').innerHTML = `
            <tr><td colspan="6" style="text-align:center; color:#AA333C;">Failed to load tips.</td></tr>`;
    }
}

function renderTips(tips) {
    const tbody = document.querySelector('#tipsTable');
    tbody.innerHTML = '';

    if (tips.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#6b7c5a;">No tips found.</td></tr>`;
        return;
    }

    tips.forEach((tip, index) => {
        const statusColor = tip.status === 'approved' ? '#9AAB64' : tip.status === 'pending' ? '#c4824a' : '#AA333C';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(tip.title)}</td>
            <td>${escapeHTML(tip.submittedBy || 'User')}</td>
            <td>${escapeHTML(tip.createdAt || '—')}</td>
            <td><span style="color: ${statusColor}; font-weight: bold;">${capitalize(tip.status)}</span></td>
            <td>
                ${tip.status !== 'approved' ? `<button class="btn-act btn-approve" onclick="updateTipStatus('${tip._id}', 'approved')">✓ Approve</button>` : ''}
                ${tip.status !== 'removed' ? `<button class="btn-act btn-remove" onclick="updateTipStatus('${tip._id}', 'removed')">🗑 Remove</button>` : ''}
                ${tip.status === 'removed' ? `<button class="btn-act btn-approve" onclick="updateTipStatus('${tip._id}', 'approved')">↺ Restore</button>` : ''}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function updateTipStatus(id, status) {
    try {
        const response = await fetch(`/api/tips/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update tip');
        showToast(`Tip ${status} successfully!`);
        loadTips();
    } catch (error) {
        showToast('Failed to update tip: ' + error.message);
    }
}

// ── HELPERS ──────────────────────────────────────────────────
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showToast(message) {
    const existing = document.getElementById('fz-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'fz-toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed; bottom: 30px; right: 30px;
        background: #3C5227; color: #FBD3AC;
        padding: 12px 20px; border-radius: 10px;
        font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
        box-shadow: 0 4px 16px rgba(0,0,0,0.2);
        z-index: 9999; opacity: 0;
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '1'; }, 10);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => { toast.remove(); }, 300);
    }, 2500);
}

// ── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
    const isAdmin = await checkAdmin();
    if (!isAdmin) return;
    loadUsers();
    loadTips();
});