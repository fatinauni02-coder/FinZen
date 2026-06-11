// Check if already logged in
	  fetch('/api/session')
	    .then(res => res.json())
	    .then(data => {
	        if (data.loggedIn) {
	            window.location.href = 'dashboard.html';
	        }
	    });
	  
	  // Login form handler
	  document.getElementById('loginForm').addEventListener('submit', async function(e) {
	    e.preventDefault();
	    
	    const email = document.getElementById('loginEmail').value;
	    const password = document.getElementById('password').value;
	    const errorDiv = document.getElementById('errorMessage');
	    
	    try {
	        const response = await fetch('/api/login', {
	            method: 'POST',
	            headers: { 'Content-Type': 'application/json' },
	            body: JSON.stringify({ email, password })
	        });
	        
	        const data = await response.json();
	        
	        if (response.ok) {
	            // Store user info in localStorage for frontend use
	            localStorage.setItem('user', JSON.stringify(data.user));
	            window.location.href = 'dashboard.html';
	        } else {
	            errorDiv.textContent = data.error || 'Login failed';
	            errorDiv.style.display = 'block';
	        }
	    } catch (error) {
	        errorDiv.textContent = 'Network error. Please try again.';
	        errorDiv.style.display = 'block';
	    }
	  });