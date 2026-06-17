document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();

  // If already logged in, redirect
  if (getCurrentUser()) {
    window.location.href = '/index.html';
    return;
  }

  const loginForm    = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Logging in...';

      const email    = loginForm.querySelector('#loginEmail').value.trim();
      const password = loginForm.querySelector('#loginPassword').value;

      try {
        const res  = await fetch(`${API}/users/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (data.success) {
          localStorage.setItem('sz_token', data.token);
          localStorage.setItem('sz_user', JSON.stringify({ name: data.name, email: data.email, userId: data.userId, role: data.role }));
          showToast(`Welcome back, ${data.name}! 👋`, 'success');
          
          let redirect = new URLSearchParams(window.location.search).get('redirect');
          if (!redirect) {
            redirect = data.role === 'admin' ? '/admin.html' : '/index.html';
          }
          setTimeout(() => window.location.href = redirect, 800);
        } else {
          showToast(data.message || 'Login failed', 'error');
          btn.disabled = false; btn.textContent = '🔑 Login';
        }
      } catch {
        showToast('Network error. Is the server running?', 'error');
        btn.disabled = false; btn.textContent = '🔑 Login';
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = registerForm.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Creating account...';

      const name     = registerForm.querySelector('#regName').value.trim();
      const email    = registerForm.querySelector('#regEmail').value.trim();
      const password = registerForm.querySelector('#regPassword').value;
      const phone    = registerForm.querySelector('#regPhone')?.value.trim() || '';
      const address  = registerForm.querySelector('#regAddress')?.value.trim() || '';

      if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'warning');
        btn.disabled = false; btn.textContent = '🚀 Create Account';
        return;
      }

      try {
        const res  = await fetch(`${API}/users/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone, address })
        });
        const data = await res.json();

        if (data.success) {
          localStorage.setItem('sz_token', data.token);
          localStorage.setItem('sz_user', JSON.stringify({ name: data.name, email: data.email, userId: data.userId }));
          showToast(`Welcome to ShopZone, ${data.name}! 🎉`, 'success');
          setTimeout(() => window.location.href = '/index.html', 900);
        } else {
          showToast(data.message || 'Registration failed', 'error');
          btn.disabled = false; btn.textContent = '🚀 Create Account';
        }
      } catch {
        showToast('Network error. Is the server running?', 'error');
        btn.disabled = false; btn.textContent = '🚀 Create Account';
      }
    });
  }
});

function togglePassword(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (inp.type === 'password') {
    inp.type = 'text';   btn.textContent = '🙈';
  } else {
    inp.type = 'password'; btn.textContent = '👁️';
  }
}
