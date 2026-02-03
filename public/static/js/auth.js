// Authentication
let currentUser = null;

const AUTH_USERS = {
    'admin@sigac.pt': { password: 'admin123', nome: 'Administrador', role: 'admin' },
    'recepcao@sigac.pt': { password: 'recepcao123', nome: 'Receção', role: 'recepcao' },
    'contabilidade@sigac.pt': { password: 'contab123', nome: 'Contabilidade', role: 'contabilidade' }
};

function login(email, password) {
    const user = AUTH_USERS[email];
    if (user && user.password === password) {
        currentUser = { email, nome: user.nome, role: user.role };
        localStorage.setItem('sigac_user', JSON.stringify(currentUser));
        return true;
    }
    return false;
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
