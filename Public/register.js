// Check if already logged in
	  fetch('/api/session')
	    .then(res => res.json())
	    .then(data => {
	        if (data.loggedIn) {
	            window.location.href = 'index.html';
	        }
	    });
	  
	  // Register form handler
	  document.getElementById('registerForm').addEventListener('submit', async function(e) {
	    e.preventDefault();
	    
	    const name = document.getElementById('myName').value;
	    const email = document.getElementById('myEmail').value;
	    const password = document.getElementById('myPassword').value;
	    const confirmPassword = document.getElementById('myConfirmPassword').value;
	    const errorDiv = document.getElementById('errorMessage');
	    const successDiv = document.getElementById('successMessage');
	    
	    // Hide previous messages
	    errorDiv.style.display = 'none';
	    successDiv.style.display = 'none';
	    
	    // Validate
	    if (!name || !email || !password || !confirmPassword) {
	        errorDiv.textContent = 'Please fill in all fields';
	        errorDiv.style.display = 'block';
	        return;
	    }
	    
	    if (password.length < 8) {
	        errorDiv.textContent = 'Password must be at least 8 characters';
	        errorDiv.style.display = 'block';
	        return;
	    }
	    
	    if (password !== confirmPassword) {
	        errorDiv.textContent = 'Passwords do not match';
	        errorDiv.style.display = 'block';
	        return;
	    }
	    
	    try {
	        const response = await fetch('/api/register', {
	            method: 'POST',
	            headers: { 'Content-Type': 'application/json' },
	            body: JSON.stringify({ name, email, password })
	        });
	        
	        const data = await response.json();
	        
	        if (response.ok) {
	            successDiv.textContent = data.message || 'Registration successful! Redirecting to login...';
	            successDiv.style.display = 'block';
	            
	            // Clear form
	            document.getElementById('registerForm').reset();
	            
	            // Redirect to login after 2 seconds
	            setTimeout(() => {
	                window.location.href = 'login.html';
	            }, 2000);
	        } else {
	            errorDiv.textContent = data.error || 'Registration failed';
	            errorDiv.style.display = 'block';
	        }
	    } catch (error) {
	        errorDiv.textContent = 'Network error. Please try again.';
	        errorDiv.style.display = 'block';
	    }
	  });