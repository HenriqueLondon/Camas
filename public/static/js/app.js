// Main application logic
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAuth()) { window.location.href = 'login.html'; return; }
    initApp();
});

function initApp() {
    setupUser();
    setupNavigation();
    setupModals();
    setupForms();
    loadDashboard();
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('pt-PT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function setupUser() {
    document.getElementById('userName').textContent = currentUser.nome;
    document.getElementById('userRole').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('userAvatar').textContent = currentUser.nome.charAt(0);
    document.getElementById('logoutBtn').addEventListener('click', logout);
    if (!isAdmin()) {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }
}

function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.dataset.view;
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.getElementById('view-' + view).classList.add('active');
            loadView(view);
        });
    });
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });
}

function setupModals() {
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    document.getElementById('modalOverlay').addEventListener('click', function(e) {
        if (e.target === this) closeAllModals();
    });
    document.getElementById('btnNovoRegisto')?.addEventListener('click', () => openModal('modalAdminRegisto'));
    document.getElementById('btnNovoUtilizador')?.addEventListener('click', () => openModal('modalUtilizador'));
}

function setupForms() {
    // Admin form - gender change updates rooms
    document.querySelectorAll('input[name="genero"]').forEach(radio => {
        radio.addEventListener('change', function() {
            updateRoomOptions(this.value);
        });
    });
    document.getElementById('alunoQuarto')?.addEventListener('change', function() {
        updateBedOptions(this.value);
    });
    document.getElementById('alunoTipoDuracao')?.addEventListener('change', function() {
        document.getElementById('rowValorPagar').style.display = this.value === 'Curta' ? 'block' : 'none';
    });
    document.getElementById('formAdminRegisto')?.addEventListener('submit', handleAdminSubmit);
    document.getElementById('formRececao')?.addEventListener('submit', handleReceptionSubmit);
    document.getElementById('formUtilizador')?.addEventListener('submit', handleUserSubmit);
    document.getElementById('btnSearchNif')?.addEventListener('click', handleNifSearch);
}

function updateRoomOptions(gender) {
    const select = document.getElementById('alunoQuarto');
    select.innerHTML = '<option value="">Selecionar quarto...</option>';
    const rooms = appData.rooms.filter(r => r.genero === gender && r.estado !== 'manutencao');
    rooms.forEach(room => {
        const occ = getOccupancyForRoom(room.numero, appData.students);
        select.innerHTML += `<option value="${room.numero}">${room.numero} (${occ}/3)</option>`;
    });
}

function updateBedOptions(roomNumber) {
    const select = document.getElementById('alunoCama');
    select.innerHTML = '<option value="">Selecionar cama...</option>';
    const available = getAvailableBeds(roomNumber, appData.students, appData.rooms);
    available.forEach(bed => {
        select.innerHTML += `<option value="${bed}">Cama ${bed}</option>`;
    });
}

async function handleAdminSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    await API.createStudent(data);
    await API.addLog('Criar Aluno', `${data.nome} registado`);
    showToast('Aluno registado com sucesso!');
    closeAllModals();
    form.reset();
    loadView('ocupacao');
}

async function handleReceptionSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    await API.updateStudent(parseInt(data.id), data);
    await API.addLog('Atualizar Receção', `Dados de ${data.id} atualizados`);
    showToast('Dados atualizados!');
    closeAllModals();
    form.reset();
}

async function handleUserSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    await API.createUser(data);
    await API.addLog('Criar Utilizador', `${data.nome} criado`);
    showToast('Utilizador criado!');
    closeAllModals();
    form.reset();
    loadView('utilizadores');
}

async function handleNifSearch() {
    const nif = document.getElementById('searchNif').value;
    const student = await API.searchByNif(nif);
    if (student) {
        document.getElementById('rececaoAlunoId').value = student.id;
        document.getElementById('rececaoNome').value = student.nome;
        document.getElementById('rececaoNif').value = student.contribuinte;
        document.getElementById('rececaoTelefone').value = student.telefone || '';
        document.getElementById('rececaoMorada').value = student.morada || '';
        document.getElementById('rowValorRecebido').style.display = student.tipo_duracao === 'Curta' ? 'block' : 'none';
        showToast('Aluno encontrado!', 'info');
    } else {
        showToast('Aluno não encontrado', 'error');
    }
}

function loadView(view) {
    switch(view) {
        case 'dashboard': loadDashboard(); break;
        case 'ocupacao': loadOccupancy(); break;
        case 'quartos': loadRooms(); break;
        case 'alunos': loadStudents(); break;
        case 'relatorios': loadReports(); break;
        case 'historico': loadHistory(); break;
        case 'utilizadores': loadUsers(); break;
        case 'limpeza': loadCleaning(); break;
    }
}

function loadDashboard() {
    const students = appData.students;
    const rooms = appData.rooms;
    document.getElementById('statTotalAlunos').textContent = students.length;
    document.getElementById('statQuartosOcupados').textContent = rooms.filter(r => r.estado === 'ocupado').length;
    document.getElementById('statPagamentosPendentes').textContent = students.filter(s => !s.pagamento_confirmado && s.tipo_duracao === 'Curta').length;
    document.getElementById('statCheckInsHoje').textContent = students.filter(s => s.data_entrada === new Date().toISOString().split('T')[0]).length;
    
    const femRooms = rooms.filter(r => r.genero === 'F');
    const mascRooms = rooms.filter(r => r.genero === 'M');
    const femOcc = Math.round((students.filter(s => s.genero === 'F').length / (femRooms.length * 3)) * 100) || 0;
    const mascOcc = Math.round((students.filter(s => s.genero === 'M').length / (mascRooms.length * 3)) * 100) || 0;
    document.getElementById('progressFeminina').style.width = femOcc + '%';
    document.getElementById('occupancyFeminina').textContent = femOcc + '%';
    document.getElementById('progressMasculina').style.width = mascOcc + '%';
    document.getElementById('occupancyMasculina').textContent = mascOcc + '%';
}

function loadOccupancy() {
    const students = appData.students;
    ['tabelaFeminina', 'tabelaMasculina'].forEach((id, i) => {
        const gender = i === 0 ? 'F' : 'M';
        const tbody = document.getElementById(id);
        const filtered = students.filter(s => s.genero === gender);
        tbody.innerHTML = filtered.length ? filtered.map(s => `
            <tr>
                <td>${s.quarto}</td>
                <td>${s.cama}</td>
                <td>${s.nome}</td>
                <td>${s.curso}</td>
                <td>${formatDate(s.data_entrada)}</td>
                <td>${formatDate(s.data_saida)}</td>
                <td><span class="badge ${s.checkin ? 'badge-green' : 'badge-yellow'}">${s.checkin ? 'Check-in' : 'Pendente'}</span></td>
                <td class="table-actions">
                    <button class="btn btn-small btn-secondary" onclick="openReceptionModal(${s.id})">Receção</button>
                </td>
            </tr>
        `).join('') : '<tr><td colspan="8" style="text-align:center;color:#888;">Sem registos</td></tr>';
    });
}

function loadRooms() {
    const grid = document.getElementById('roomsGrid');
    grid.innerHTML = appData.rooms.map(r => {
        const occ = getOccupancyForRoom(r.numero, appData.students);
        return `
        <div class="room-card">
            <div class="room-card-header">
                <span class="room-number">Quarto ${r.numero}</span>
                <span class="room-gender ${r.genero === 'F' ? 'feminine' : 'masculine'}">${r.genero === 'F' ? 'Feminino' : 'Masculino'}</span>
            </div>
            <div class="room-card-body">
                <div class="room-beds">
                    ${r.camas.map(c => {
                        const occupied = appData.students.find(s => s.quarto === r.numero && s.cama === c);
                        return `<div class="room-bed"><span class="bed-label">Cama ${c}</span><span class="bed-status ${occupied ? 'occupied' : 'available'}">${occupied ? occupied.nome : 'Disponível'}</span></div>`;
                    }).join('')}
                </div>
            </div>
            <div class="room-card-footer">
                <span class="room-occupancy">${occ}/3 ocupadas</span>
                <span class="room-status ${r.estado}">${r.estado}</span>
            </div>
        </div>`;
    }).join('');
}

function loadStudents() {
    const tbody = document.getElementById('tabelaAlunos');
    tbody.innerHTML = appData.students.map(s => `
        <tr>
            <td>${s.nome}</td>
            <td>${s.contribuinte}</td>
            <td>${s.curso}</td>
            <td><span class="badge ${s.tipo_duracao === 'Longa' ? 'badge-blue' : 'badge-purple'}">${s.tipo_duracao}</span></td>
            <td>${s.quarto}-${s.cama}</td>
            <td><span class="badge ${s.checkin ? 'badge-green' : 'badge-yellow'}">${s.checkin ? 'Ativo' : 'Pendente'}</span></td>
            <td><button class="btn btn-small btn-secondary" onclick="showStudentDetails(${s.id})">Ver</button></td>
        </tr>
    `).join('');
}

function loadReports() {
    const tbody = document.getElementById('tabelaRelatorios');
    tbody.innerHTML = appData.students.map(s => `
        <tr>
            <td>${s.nome}</td>
            <td>${s.contribuinte}</td>
            <td>${s.curso}</td>
            <td>${formatDate(s.data_entrada)}</td>
            <td>${formatDate(s.data_saida)}</td>
            <td>${s.valor ? s.valor + '€' : '-'}</td>
            <td><span class="badge ${s.pagamento_confirmado ? 'badge-green' : 'badge-yellow'}">${s.pagamento_confirmado ? 'Pago' : 'Pendente'}</span></td>
        </tr>
    `).join('');
}

function loadHistory() {
    const tbody = document.getElementById('tabelaHistorico');
    tbody.innerHTML = appData.logs.map(l => `
        <tr><td>${l.data}</td><td>${l.utilizador}</td><td>${l.acao}</td><td>${l.detalhes}</td></tr>
    `).join('');
}

function loadUsers() {
    const tbody = document.getElementById('tabelaUtilizadores');
    tbody.innerHTML = appData.users.map(u => `
        <tr>
            <td>${u.nome}</td>
            <td>${u.email}</td>
            <td><span class="badge badge-${u.role === 'admin' ? 'purple' : u.role === 'recepcao' ? 'blue' : 'green'}">${u.role}</span></td>
            <td><span class="badge ${u.ativo ? 'badge-green' : 'badge-gray'}">${u.ativo ? 'Ativo' : 'Inativo'}</span></td>
            <td><button class="btn btn-small btn-secondary">Editar</button></td>
        </tr>
    `).join('');
}

function loadCleaning() {
    const preview = document.getElementById('cleaningPreview');
    const genders = [{ g: 'F', label: 'Ala Feminina', cls: 'feminine' }, { g: 'M', label: 'Ala Masculina', cls: 'masculine' }];
    preview.innerHTML = genders.map(({ g, label, cls }) => {
        const rooms = appData.rooms.filter(r => r.genero === g);
        return `<div class="cleaning-wing">
            <div class="cleaning-wing-header ${cls}">${label}</div>
            ${rooms.map(r => {
                const students = appData.students.filter(s => s.quarto === r.numero);
                return `<div class="cleaning-room">
                    <div class="cleaning-room-title">Quarto ${r.numero}</div>
                    ${r.camas.map(c => {
                        const st = students.find(s => s.cama === c);
                        return `<div class="cleaning-bed"><span>Cama ${c}</span><span>${st ? st.nome + ' - Saída: ' + formatDate(st.data_saida) : 'Vago'}</span></div>`;
                    }).join('')}
                </div>`;
            }).join('')}
        </div>`;
    }).join('');
}

function openReceptionModal(studentId) {
    const student = appData.students.find(s => s.id === studentId);
    if (student) {
        document.getElementById('rececaoAlunoId').value = student.id;
        document.getElementById('rececaoNome').value = student.nome;
        document.getElementById('rececaoNif').value = student.contribuinte || '';
        document.getElementById('rececaoTelefone').value = student.telefone || '';
        document.getElementById('rececaoMorada').value = student.morada || '';
        document.getElementById('rowValorRecebido').style.display = student.tipo_duracao === 'Curta' ? 'block' : 'none';
        openModal('modalRececao');
    }
}

function showStudentDetails(studentId) {
    const s = appData.students.find(st => st.id === studentId);
    if (s) {
        document.getElementById('detalhesAlunoContent').innerHTML = `
            <div class="detail-item"><span class="detail-label">Nome</span><span class="detail-value">${s.nome}</span></div>
            <div class="detail-item"><span class="detail-label">NIF</span><span class="detail-value">${s.contribuinte}</span></div>
            <div class="detail-item"><span class="detail-label">Email</span><span class="detail-value">${s.email || '-'}</span></div>
            <div class="detail-item"><span class="detail-label">Telefone</span><span class="detail-value">${s.telefone || '-'}</span></div>
            <div class="detail-item"><span class="detail-label">Curso</span><span class="detail-value">${s.curso}</span></div>
            <div class="detail-item"><span class="detail-label">Tipo</span><span class="detail-value">${s.tipo_duracao}</span></div>
            <div class="detail-item"><span class="detail-label">Quarto/Cama</span><span class="detail-value">${s.quarto}-${s.cama}</span></div>
            <div class="detail-item"><span class="detail-label">Check-in</span><span class="detail-value">${formatDate(s.data_entrada)}</span></div>
        `;
        openModal('modalDetalhesAluno');
    }
}
