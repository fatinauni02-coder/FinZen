// profile.js

const userNameDisplay = document.querySelector("#userName");
const userEmailDisplay = document.querySelector("#userEmail");
const userPhoneDisplay = document.querySelector("#userPhone");
const financialSummaryDisplay = document.querySelector("#financialSummary");

const nameInput = document.querySelector("#nameInput");
const emailInput = document.querySelector("#emailInput");
const phoneInput = document.querySelector("#phoneInput");
const passwordInput = document.querySelector("#passwordInput");
const bioInput = document.querySelector("#bioInput");
const userBioDisplay = document.querySelector("#userBio");

const profileForm = document.querySelector("#profileForm");

// Get current user from localStorage (set during login)
function getCurrentUser() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return JSON.parse(user);
}

// Load profile data from backend
async function loadProfile() {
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

        userNameDisplay.textContent = data.name || 'Not set';
        // Update profile picture
        const profilePicImg = document.getElementById('profilePicImg');
        if (profilePicImg && data.profilePic) profilePicImg.src = data.profilePic;
        userEmailDisplay.textContent = data.email || 'Not set';
        userPhoneDisplay.textContent = data.phone || 'Not set';
        if (userBioDisplay) userBioDisplay.textContent = data.bio || '';
        if (bioInput) bioInput.value = data.bio || '';
        // Fetch real savings and goals data
        try {
            const goalsRes = await fetch("/api/goals");
            const goals = await goalsRes.json();
            const totalSaved = Array.isArray(goals) ? goals.reduce((sum, g) => sum + (g.saved || 0), 0) : 0;
            const activeGoals = Array.isArray(goals) ? goals.filter(g => g.saved < g.target).length : 0;
            financialSummaryDisplay.textContent = `Savings: RM${totalSaved.toFixed(2)} | Active Goals: ${activeGoals}`;
        } catch (err) {
            financialSummaryDisplay.textContent = 'Savings: RM0 | Active Goals: 0';
        }

        nameInput.value = data.name || '';
        emailInput.value = data.email || '';
        phoneInput.value = data.phone || '';

        localStorage.setItem('user', JSON.stringify({ ...user, ...data }));

    } catch (error) {
        console.error('Failed to load profile:', error);
        userNameDisplay.textContent = 'Error loading profile';
        userEmailDisplay.textContent = 'Please check your connection';
    }
}

// Update profile
profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const user = getCurrentUser();
    if (!user) return;

    const updateData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        bio: bioInput ? bioInput.value.trim() : ''
    };

    if (passwordInput.value.trim()) {
        if (passwordInput.value.trim().length < 8) {
            alert('Password must be at least 8 characters');
            return;
        }
        updateData.password = passwordInput.value.trim();
    }

    const btn = profileForm.querySelector('button[type="submit"]');
    btn.textContent = 'Updating...';
    btn.disabled = true;

    try {
        const response = await fetch(`/api/user/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error || 'Update failed');

        passwordInput.value = '';
        await loadProfile();
        alert('Profile updated successfully!');

    } catch (error) {
        console.error('Failed to update profile:', error);
        alert('Failed to update profile: ' + error.message);
    } finally {
        btn.textContent = 'Update Profile';
        btn.disabled = false;
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('user')) {
        window.location.href = 'login.html';
        return;
    }
    loadProfile();
});