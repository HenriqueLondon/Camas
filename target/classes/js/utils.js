// Utility functions
function formatDate(dateStr) {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-PT');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function openModal(modalId) {
    document.getElementById('modalOverlay').classList.add('active');
    document.getElementById(modalId).classList.add('active');
}

function closeAllModals() {
    document.getElementById('modalOverlay').classList.remove('active');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

function getOccupancyForRoom(roomNumber, students) {
    return students.filter(s => s.quarto === roomNumber).length;
}

function getAvailableBeds(roomNumber, students, rooms) {
    const room = rooms.find(r => r.numero === roomNumber);
    if (!room) return [];
    const occupiedBeds = students.filter(s => s.quarto === roomNumber).map(s => s.cama);
    return room.camas.filter(c => !occupiedBeds.includes(c));
}
