// Register and login forms
const authForm = document.getElementById('auth-form');
const authMessage = document.getElementById('auth-message');

authForm.addEventListener('submit', async event => {
  event.preventDefault();
  const body = Object.fromEntries([...authForm.querySelectorAll('input')].map(input => [input.id, input.value]));
  try {
    const response = await fetch(`/api/auth/${authForm.dataset.mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.name);
    authMessage.className = 'alert alert-success mt-3';
    authMessage.textContent = `Welcome, ${data.name}! Redirecting...`;
    setTimeout(() => { location.href = cart.length ? 'cart.html' : 'index.html'; }, 1500);
  } catch (error) {
    authMessage.className = 'alert alert-danger mt-3';
    authMessage.textContent = error.message;
  }
});
