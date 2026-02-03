// Authentication
let currentUser = null;

async function login(email, password) {
    const response = await fetch("https://localhost:8080/api/auth/login", {
        method: "POST",
        body: JSON.stringify(
        {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        }),
    });
    return response;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('sigac_user');
    window.location.href = 'login.html';
}

function checkAuth() {
    const stored = localStorage.getItem('sigac_user');
    if (stored) {
        currentUser = JSON.parse(stored);
        return true;
    }
    return false;
}

function isAdmin() {
    return currentUser?.role === 'admin';
}

function hasPermission(permission) {
    const permissions = {
        admin: ['all'],
        recepcao: ['ocupacao', 'alunos', 'historico', 'dashboard'],
        contabilidade: ['relatorios', 'historico', 'dashboard', 'alunos']
    };
    const userPerms = permissions[currentUser?.role] || [];
    return userPerms.includes('all') || userPerms.includes(permission);
}
