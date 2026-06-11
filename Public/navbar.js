// navbar.js
document.addEventListener('DOMContentLoaded', function () {

  // Mobile toggle
  document.getElementById('navToggle').addEventListener('click', function () {
    document.getElementById('navLinks').classList.toggle('open');
  });

  function updateNavbar() {
    const user = JSON.parse(localStorage.getItem('user'));
    const navLinks = document.getElementById('navLinks');

    const links = {
      home:      navLinks.querySelector('a[href="index.html"]'),
      budget:    navLinks.querySelector('a[href="budget.html"]'),
      savings:   navLinks.querySelector('a[href="savings.html"]'),
      profile:   navLinks.querySelector('a[href="profile.html"]'),
      dashboard: navLinks.querySelector('a[href="dashboard.html"]'),
      admin:     navLinks.querySelector('a[href="admin.html"]'),
      login:     navLinks.querySelector('a[href="login.html"]')
    };

    if (!user) {
      // Not logged in — show only Home, Tips, Login
      if (links.home)      links.home.style.display      = '';
      if (links.budget)    links.budget.style.display    = 'none';
      if (links.savings)   links.savings.style.display   = 'none';
      if (links.profile)   links.profile.style.display   = 'none';
      if (links.dashboard) links.dashboard.style.display = 'none';
      if (links.admin)     links.admin.style.display     = 'none';
    } else {
      // Logged in — hide Home, show everything else
      if (links.home)      links.home.style.display      = 'none';
      if (links.budget)    links.budget.style.display    = '';
      if (links.savings)   links.savings.style.display   = '';
      if (links.profile)   links.profile.style.display   = '';
      if (links.dashboard) links.dashboard.style.display = '';
      if (links.admin)     links.admin.style.display     = user.isAdmin ? '' : 'none';

      // Swap Login → Logout
      if (links.login) {
        links.login.textContent = 'Logout';
        links.login.href = '#';
        links.login.classList.remove('btn-login');
        links.login.addEventListener('click', async function (e) {
          e.preventDefault();
          try { await fetch('/api/logout', { method: 'POST' }); } catch (error) {}
          localStorage.removeItem('user');
          window.location.href = 'index.html';
        });
      }
    }
  }

  async function checkSession() {
    try {
      const response = await fetch('/api/session');
      const data = await response.json();
      if (data.loggedIn) {
        localStorage.setItem('user', JSON.stringify(data.user));
      } else {
        localStorage.removeItem('user');
      }
    } catch (error) {}
    updateNavbar();
  }

  checkSession();
});