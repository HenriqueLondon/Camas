// Login page logic
document.addEventListener('DOMContentLoaded', function() {
    if (checkAuth()) {
        window.location.href = 'dashboard.html';
        return;
    }

    const form = document.getElementById('loginForm');
    const errorEl = document.getElementById('loginError');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (login(email, password)) {
            window.location.href = 'dashboard.html';
        } else {
            errorEl.textContent = 'Email ou password incorretos';
            errorEl.classList.remove('hidden');
        }
    });

    document.querySelectorAll('.demo-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.getElementById('email').value = this.dataset.email;
            document.getElementById('password').value = this.dataset.password;
        });
    });
});
