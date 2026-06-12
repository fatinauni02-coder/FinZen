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

// manageaccount.js

// Get current user from localStorage
function getCurrentUser() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return JSON.parse(user);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Load user profile
async function loadUserProfile() {
    const user = getCurrentUser();
    if (!user) return;

    try {
        const response = await fetch(`/api/user/${user.id}`);

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('user');
            window.location.href = 'login.html';
            return;
        }

        if (!response.ok) throw new Error('Failed to load profile');

        const data = await response.json();

        document.getElementById('displayName').textContent = data.name || 'Not set';
        const profilePicImg = document.getElementById('profilePicImg');
        if (profilePicImg && data.profilePic) profilePicImg.src = data.profilePic;
        document.getElementById('displayEmail').textContent = data.email || 'Not set';
        document.getElementById('displayPhone').textContent = data.phone || 'Not set';
        document.getElementById('displayMemberSince').textContent = `Member since: ${data.joinDate || 'Unknown'}`;
        const displayBio = document.getElementById('displayBio');
        if (displayBio) displayBio.textContent = data.bio || '';
        const editBio = document.getElementById('editBio');
        if (editBio) editBio.value = data.bio || '';

        document.getElementById('editFullname').value = data.name || '';
        document.getElementById('editEmail').value = data.email || '';
        document.getElementById('editPhone').value = data.phone || '';

        localStorage.setItem('user', JSON.stringify({ ...user, ...data }));

    } catch (error) {
        console.error('Error loading profile:', error);
        alert('Error loading profile data: ' + error.message);
    }
}

// Update profile
async function updateProfile(event) {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) return;

    const name = document.getElementById('editFullname').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const bio = document.getElementById('editBio') ? document.getElementById('editBio').value.trim() : '';

    if (!name || !email) {
        alert('Please fill in name and email fields');
        return;
    }

    if (!isValidEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }

    const btn = event.submitter;
    btn.textContent = 'Updating...';
    btn.disabled = true;

    try {
        const response = await fetch(`/api/user/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, phone, bio })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || 'Update failed');

        alert('Profile updated successfully!');
        await loadUserProfile();

    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Failed to update profile: ' + error.message);
    } finally {
        btn.textContent = 'Update Profile';
        btn.disabled = false;
    }
}

// Change password
async function changePassword(event) {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) return;

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all password fields');
        return;
    }

    if (newPassword.length < 8) {
        alert('Password must be at least 8 characters');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('New passwords do not match');
        return;
    }

    const btn = event.submitter;
    btn.textContent = 'Changing...';
    btn.disabled = true;

    try {
        const response = await fetch(`/api/user/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: newPassword })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || 'Failed to change password');

        alert('Password changed successfully!');
        document.getElementById('changePasswordForm').reset();

    } catch (error) {
        console.error('Error changing password:', error);
        alert('Failed to change password: ' + error.message);
    } finally {
        btn.textContent = 'Change Password';
        btn.disabled = false;
    }
}

// Delete account
async function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;

    const confirmed = confirm('WARNING: This will permanently delete your account. This cannot be undone. Are you sure?');
    if (!confirmed) return;

    const input = prompt('Type "DELETE" to confirm:');
    if (input !== 'DELETE') {
        alert('Account deletion cancelled');
        return;
    }

    const btn = document.getElementById('deleteAccountBtn');
    btn.innerHTML = 'Deleting...';
    btn.disabled = true;

    try {
        const response = await fetch(`/api/user/${user.id}`, { method: 'DELETE' });
        const data = await response.json();

        if (!response.ok) throw new Error(data.error || 'Delete failed');

        // Logout first then redirect
        await fetch('/api/logout', { method: 'POST' });
        localStorage.removeItem('user');
        window.location.href = 'index.html';

    } catch (error) {
        console.error('Error deleting account:', error);
        alert('Failed to delete account: ' + error.message);
        btn.innerHTML = '<i class="bi bi-trash"></i> Delete My Account';
        btn.disabled = false;
    }
}

// Logout
window.logout = async function () {
    if (confirm('Are you sure you want to logout?')) {
        try {
            await fetch('/api/logout', { method: 'POST' });
        } catch (error) {}
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    }
}


// Update profile picture
async function updateProfilePic() {
    const user = getCurrentUser();
    if (!user) return;

    const url = document.getElementById('profilePicUrl').value.trim();
    if (!url) {
        showToast('Please paste an image URL first.');
        return;
    }

    try {
        const response = await fetch(`/api/user/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profilePic: url })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to update');

        // Update display immediately
        const profilePicImg = document.getElementById('profilePicImg');
        if (profilePicImg) profilePicImg.src = url;
        document.getElementById('profilePicUrl').value = '';

        // Update localStorage
        const updatedUser = { ...user, profilePic: url };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        showToast('Profile picture updated!');
    } catch (error) {
        showToast('Failed to update profile picture: ' + error.message);
    }
}

// Delete profile picture (reset to default)
async function deleteProfilePic() {
    const user = getCurrentUser();
    if (!user) return;

    if (!confirm('Remove your profile picture?')) return;

    const defaultPic = 'https://randomuser.me/api/portraits/lego/1.jpg';

    try {
        const response = await fetch(`/api/user/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profilePic: defaultPic })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to delete');

        const profilePicImg = document.getElementById('profilePicImg');
        if (profilePicImg) profilePicImg.src = defaultPic;

        const updatedUser = { ...user, profilePic: defaultPic };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        showToast('Profile picture removed.');
    } catch (error) {
        showToast('Failed to remove profile picture: ' + error.message);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('user')) {
        window.location.href = 'login.html';
        return;
    }

    loadUserProfile();

    document.getElementById('editProfileForm')?.addEventListener('submit', updateProfile);
    document.getElementById('changePasswordForm')?.addEventListener('submit', changePassword);
    document.getElementById('deleteAccountBtn')?.addEventListener('click', deleteAccount);
});