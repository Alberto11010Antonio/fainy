
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin.js carregado');
    
    // Verificar autenticação
    const userRole = localStorage.getItem('userRole');
    console.log('User role:', userRole);
    
    if (userRole !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    // Inicializar
    console.log('Carregando dashboard...');
    loadDashboard();
    
    // Atualizar nome do admin
    const adminName = localStorage.getItem('userName') || 'Administrador';
    document.getElementById('adminName').textContent = adminName;
    console.log('Admin name:', adminName);

    // Configurar navegação
    setupNavigation();
    
    // Configurar event listeners globais
    setupGlobalListeners();
    
    console.log('Admin inicializado com sucesso');
});

function setupNavigation() {
    console.log('Configurando navegação...');
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            console.log('Menu clicado:', href);
            
            if (href === 'index.html') {
                localStorage.clear();
                window.location.href = 'index.html';
                return;
            }
            
            e.preventDefault();
            const page = this.getAttribute('data-page');
            console.log('Página a carregar:', page);
            
            // Atualizar menu ativo
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Carregar página
            switch(page) {
                case 'dashboard':
                    loadDashboard();
                    break;
                case 'haircuts':
                    loadHaircuts();
                    break;
                case 'paintings':
                    loadPaintings();
                    break;
                case 'products':
                    loadProducts();
                    break;
                case 'employees':
                    loadEmployees();
                    break;
                case 'finances':
                    loadFinances();
                    break;
                case 'reports':
                    loadReports();
                    break;
                default:
                    loadDashboard();
            }
        });
    });
    
    console.log('Navegação configurada');
}

function setupGlobalListeners() {
    console.log('Configurando listeners globais...');
    
    // Delegar eventos para elementos dinâmicos
    document.addEventListener('click', function(e) {
        console.log('Click event:', e.target);
        
        // Adicionar imagem ao corte
        if (e.target.closest('.add-haircut-image')) {
            const button = e.target.closest('.add-haircut-image');
            const id = parseInt(button.dataset.id);
            console.log('Adicionar imagem ao corte:', id);
            showImageModal(id, 'haircut');
        }
        
        // Adicionar imagem à pintura
        if (e.target.closest('.add-painting-image')) {
            const button = e.target.closest('.add-painting-image');
            const id = parseInt(button.dataset.id);
            console.log('Adicionar imagem à pintura:', id);
            showImageModal(id, 'painting');
        }
        
        // Editar corte
        if (e.target.closest('.edit-haircut')) {
            const button = e.target.closest('.edit-haircut');
            const id = parseInt(button.dataset.id);
            console.log('Editar corte:', id);
            editHaircut(id);
        }
        
        // Excluir corte
        if (e.target.closest('.delete-haircut')) {
            const button = e.target.closest('.delete-haircut');
            const id = parseInt(button.dataset.id);
            console.log('Excluir corte:', id);
            deleteHaircut(id);
        }
        
        // Editar funcionário
        if (e.target.closest('.edit-employee')) {
            const button = e.target.closest('.edit-employee');
            const id = parseInt(button.dataset.id);
            console.log('Editar funcionário:', id);
            editEmployee(id);
        }
        
        // Ver histórico do funcionário
        if (e.target.closest('.view-history')) {
            const button = e.target.closest('.view-history');
            const id = parseInt(button.dataset.id);
            console.log('Ver histórico do funcionário:', id);
            viewEmployeeHistory(id);
        }
        
        // Excluir funcionário
        if (e.target.closest('.delete-employee')) {
            const button = e.target.closest('.delete-employee');
            const id = parseInt(button.dataset.id);
            console.log('Excluir funcionário:', id);
            deleteEmployee(id);
        }
        
        // Editar pintura
        if (e.target.closest('.edit-painting')) {
            const button = e.target.closest('.edit-painting');
            const id = parseInt(button.dataset.id);
            console.log('Editar pintura:', id);
            editPainting(id);
        }
        
        // Excluir pintura
        if (e.target.closest('.delete-painting')) {
            const button = e.target.closest('.delete-painting');
            const id = parseInt(button.dataset.id);
            console.log('Excluir pintura:', id);
            deletePainting(id);
        }
        
        // Editar produto
        if (e.target.closest('.edit-product')) {
            const button = e.target.closest('.edit-product');
            const id = parseInt(button.dataset.id);
            console.log('Editar produto:', id);
            editProduct(id);
        }
        
        // Excluir produto
        if (e.target.closest('.delete-product')) {
            const button = e.target.closest('.delete-product');
            const id = parseInt(button.dataset.id);
            console.log('Excluir produto:', id);
            deleteProduct(id);
        }
    });
    
    // Configurar evento para salvar imagem
    document.addEventListener('click', function(e) {
        if (e.target && e.target.id === 'saveImage') {
            console.log('Salvar imagem clicado');
            saveImage();
        }
    });
    
    console.log('Listeners globais configurados');
}

// ========== FUNÇÕES DO DASHBOARD ==========
function loadDashboard() {
    console.log('Carregando dashboard...');
    
    try {
        const data = db.getData();
        console.log('Dados carregados:', data);
        
        const haircuts = data.haircuts || [];
        const paintings = data.paintings || [];
        const products = data.products || [];
        const employees = data.employees || [];
        const transactions = data.transactions || [];
        const finances = data.finances || { totalRevenue: 0, expenses: 0, profit: 0 };
        
        console.log('Estatísticas:', {
            haircuts: haircuts.length,
            paintings: paintings.length,
            products: products.length,
            employees: employees.length,
            transactions: transactions.length,
            finances: finances
        });
        const content = `
            <div class="row">
                <div class="col-md-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3><i class="fas fa-money-bill-wave text-warning"></i></h3>
                            <h4>kz ${finances.totalRevenue?.toFixed(2) || '0.00'}</h4>
                            <p >Receita Total</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3><i class="fas fa-user-friends text-warning"></i></h3>
                            <h4>${employees.length}</h4>
                            <p >Funcionários</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3><i class="fas fa-cut text-warning"></i></h3>
                            <h4>${haircuts.length}</h4>
                            <p >Cortes</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3><i class="fas fa-box text-warning"></i></h3>
                            <h4>${products.length}</h4>
                            <p >Produtos</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="row mt-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">Últimas Transações</div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-hover ">
                                    <thead>
                                        <tr>
                                            <th>Cliente</th>
                                            <th>Valor</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody >
                                        ${transactions.slice(-5).map(t => `
                                            <tr class=" border-secondary bg-secondary">
                                                <td>${t.client || 'N/A'}</td>
                                                <td>kz ${(t.total || 0).toFixed(2)}</td>
                                                <td><span class="${t.status === 'Pago' ? 'status-paid' : 'status-pending'}">${t.status || 'N/A'}</span></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">Funcionários Ativos</div>
                        <div class="card-body">
                            <div class="list-group">
                                ${employees.map(e => `
                                    <div class="list-group-item border-secondary bg-secondary">
                                        <div class="d-flex justify-content-between">
                                            <div>
                                                <h6 class="mb-1">${e.name || 'N/A'}</h6>
                                                <small>${e.position || 'N/A'}</small>
                                            </div>
                                            <span class="">kz ${(e.salary || 0).toFixed(2)}</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                <div> badge badge-warning  bg-dark </div>
            </div>
            
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        console.log('Dashboard carregado com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        showError('Erro ao carregar dashboard. Verifique o console para mais detalhes.');
    }
}

// ========== FUNÇÕES DOS CORTES ==========
function loadHaircuts() {
    console.log('Carregando cortes...');
    
    try {
        const haircuts = db.getHaircuts();
        console.log('Cortes encontrados:', haircuts);
        
        const content = `
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span>Gerenciar Cortes</span>
                    <button class="btn btn-primary" id="addHaircutBtn">
                        <i class="fas fa-plus"></i> Adicionar Corte
                    </button>
                </div>
                <div class="card-body">
                    ${haircuts.length > 0 ? `
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Preço</th>
                                        <th>Foto</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${haircuts.map(h => `
                                        <tr>
                                            <td>${h.name || 'N/A'}</td>
                                            <td>kz ${(h.price || 0).toFixed(2)}</td>
                                            <td>
                                                ${h.image ? 
                                                    `<img src="${h.image}" alt="${h.name}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded">` : 
                                                    `<button class="btn btn-sm btn-outline-primary add-haircut-image" data-id="${h.id}">
                                                        <i class="fas fa-camera"></i> Adicionar Foto
                                                    </button>`
                                                }
                                            </td>
                                            <td>
                                                <button class="btn btn-sm btn-warning edit-haircut" data-id="${h.id}">
                                                    <i class="fas fa-edit"></i>
                                                </button>
                                                <button class="btn btn-sm btn-danger delete-haircut" data-id="${h.id}">
                                                    <i class="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : `
                        <div class="text-center py-5">
                            <i class="fas fa-cut fa-3x text-muted mb-3"></i>
                            <h4>Nenhum corte cadastrado</h4>
                            <p>Adicione seu primeiro corte usando o botão acima.</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        
        // Adicionar evento ao botão de adicionar corte
        const addBtn = document.getElementById('addHaircutBtn');
        if (addBtn) {
            addBtn.addEventListener('click', showAddHaircutModal);
            console.log('Botão de adicionar corte configurado');
        }
        
        console.log('Cortes carregados com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar cortes:', error);
        showError('Erro ao carregar cortes. Verifique o console para mais detalhes.');
    }
}

function showAddHaircutModal() {
    console.log('Mostrando modal de adicionar corte');
    
    const modalHTML = `
        <div class="modal fade" id="addHaircutModal" tabindex="-1" role="dialog">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Adicionar Novo Corte</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="haircutForm">
                            <div class="form-group">
                                <label for="haircutName">Nome do Corte</label>
                                <input type="text" class="form-control" id="haircutName" required>
                            </div>
                            <div class="form-group">
                                <label for="haircutPrice">Preço (kz)</label>
                                <input type="number" class="form-control" id="haircutPrice" step="0.01" min="0" required>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="saveHaircutBtn">Salvar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal existente
    const existingModal = document.getElementById('addHaircutModal');
    if (existingModal) existingModal.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal
    $('#addHaircutModal').modal('show');
    
    // Configurar evento do botão salvar
    const saveBtn = document.getElementById('saveHaircutBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveHaircut);
        console.log('Botão salvar corte configurado');
    }
}

function saveHaircut() {
    console.log('Salvando corte...');
    
    const name = document.getElementById('haircutName').value;
    const price = parseFloat(document.getElementById('haircutPrice').value);
    
    if (name && price && price > 0) {
        db.addHaircut({ 
            name, 
            price, 
            image: '' 
        });
        
        $('#addHaircutModal').modal('hide');
        loadHaircuts();
        showNotification('Corte adicionado com sucesso!', 'success');
    } else {
        showNotification('Preencha todos os campos corretamente!', 'error');
    }
}

// ========== FUNÇÕES DAS PINTURAS ==========
function loadPaintings() {
    console.log('Carregando pinturas...');
    
    try {
        const paintings = db.getPaintings();
        console.log('Pinturas encontradas:', paintings);
        
        const content = `
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span>Gerenciar Pinturas</span>
                    <button class="btn btn-primary" id="addPaintingBtn">
                        <i class="fas fa-plus"></i> Adicionar Pintura
                    </button>
                </div>
                <div class="card-body">
                    ${paintings.length > 0 ? `
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Preço</th>
                                        <th>Foto</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${paintings.map(p => `
                                        <tr>
                                            <td>${p.name || 'N/A'}</td>
                                            <td>kz ${(p.price || 0).toFixed(2)}</td>
                                            <td>
                                                ${p.image ? 
                                                    `<img src="${p.image}" alt="${p.name}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded">` : 
                                                    `<button class="btn btn-sm btn-outline-primary add-painting-image" data-id="${p.id}">
                                                        <i class="fas fa-camera"></i> Adicionar Foto
                                                    </button>`
                                                }
                                            </td>
                                            <td>
                                                <button class="btn btn-sm btn-warning edit-painting" data-id="${p.id}">
                                                    <i class="fas fa-edit"></i>
                                                </button>
                                                <button class="btn btn-sm btn-danger delete-painting" data-id="${p.id}">
                                                    <i class="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : `
                        <div class="text-center py-5">
                            <i class="fas fa-paint-brush fa-3x text-muted mb-3"></i>
                            <h4>Nenhuma pintura cadastrada</h4>
                            <p>Adicione sua primeira pintura usando o botão acima.</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        
        // Adicionar eventos aos botões
        const addBtn = document.getElementById('addPaintingBtn');
        if (addBtn) {
            addBtn.addEventListener('click', showAddPaintingModal);
            console.log('Botão de adicionar pintura configurado');
        }
        
        console.log('Pinturas carregadas com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar pinturas:', error);
        showError('Erro ao carregar pinturas. Verifique o console para mais detalhes.');
    }
}

function showAddPaintingModal() {
    console.log('Mostrando modal de adicionar pintura');
    
    const modalHTML = `
        <div class="modal fade" id="addPaintingModal" tabindex="-1" role="dialog">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Adicionar Nova Pintura</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="paintingForm">
                            <div class="form-group">
                                <label for="paintingName">Nome da Pintura</label>
                                <input type="text" class="form-control" id="paintingName" required>
                            </div>
                            <div class="form-group">
                                <label for="paintingPrice">Preço (kz)</label>
                                <input type="number" class="form-control" id="paintingPrice" step="0.01" min="0" required>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="savePaintingBtn">Salvar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal existente
    const existingModal = document.getElementById('addPaintingModal');
    if (existingModal) existingModal.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal
    $('#addPaintingModal').modal('show');
    
    // Configurar evento do botão salvar
    const saveBtn = document.getElementById('savePaintingBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', savePainting);
        console.log('Botão salvar pintura configurado');
    }
}

function savePainting() {
    console.log('Salvando pintura...');
    
    const name = document.getElementById('paintingName').value;
    const price = parseFloat(document.getElementById('paintingPrice').value);
    
    if (name && price && price > 0) {
        const data = db.getData();
        const newId = data.paintings.length > 0 ? Math.max(...data.paintings.map(p => p.id)) + 1 : 1;
        
        data.paintings.push({ 
            id: newId, 
            name, 
            price, 
            image: '' 
        });
        
        db.saveData(data);
        
        $('#addPaintingModal').modal('hide');
        loadPaintings();
        showNotification('Pintura adicionada com sucesso!', 'success');
    } else {
        showNotification('Preencha todos os campos corretamente!', 'error');
    }
}

// ========== FUNÇÕES DOS PRODUTOS ==========
function loadProducts() {
    console.log('Carregando produtos...');
    
    try {
        const products = db.getProducts();
        console.log('Produtos encontrados:', products);
        
        const content = `
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span>Gerenciar Produtos</span>
                    <button class="btn btn-primary" id="addProductBtn">
                        <i class="fas fa-plus"></i> Adicionar Produto
                    </button>
                </div>
                <div class="card-body">
                    ${products.length > 0 ? `
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Quantidade</th>
                                        <th>Preço</th>
                                        <th>Categoria</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${products.map(p => `
                                        <tr>
                                            <td>${p.name || 'N/A'}</td>
                                            <td>${p.quantity || 0}</td>
                                            <td>kz ${(p.price || 0).toFixed(2)}</td>
                                            <td>${p.category || 'N/A'}</td>
                                            <td>
                                                <button class="btn btn-sm btn-warning edit-product" data-id="${p.id}">
                                                    <i class="fas fa-edit"></i>
                                                </button>
                                                <button class="btn btn-sm btn-danger delete-product" data-id="${p.id}">
                                                    <i class="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : `
                        <div class="text-center py-5">
                            <i class="fas fa-box fa-3x text-muted mb-3"></i>
                            <h4>Nenhum produto cadastrado</h4>
                            <p>Adicione seu primeiro produto usando o botão acima.</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        
        // Adicionar eventos aos botões
        const addBtn = document.getElementById('addProductBtn');
        if (addBtn) {
            addBtn.addEventListener('click', showAddProductModal);
            console.log('Botão de adicionar produto configurado');
        }
        
        console.log('Produtos carregados com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        showError('Erro ao carregar produtos. Verifique o console para mais detalhes.');
    }
}

function showAddProductModal() {
    console.log('Mostrando modal de adicionar produto');
    
    const modalHTML = `
        <div class="modal fade" id="addProductModal" tabindex="-1" role="dialog">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Adicionar Novo Produto</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="productForm">
                            <div class="form-group">
                                <label for="productName">Nome do Produto</label>
                                <input type="text" class="form-control" id="productName" required>
                            </div>
                            <div class="form-group">
                                <label for="productQuantity">Quantidade</label>
                                <input type="number" class="form-control" id="productQuantity" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="productPrice">Preço (kz)</label>
                                <input type="number" class="form-control" id="productPrice" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="productCategory">Categoria</label>
                                <select class="form-control" id="productCategory">
                                    <option value="Pomada">Pomada</option>
                                    <option value="Gel">Gel</option>
                                    <option value="Shampoo">Shampoo</option>
                                    <option value="Condicionador">Condicionador</option>
                                    <option value="Outros">Outros</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="saveProductBtn">Salvar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    // Remover modal existente
    const existingModal = document.getElementById('addProductModal');
    if (existingModal) existingModal.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal
    $('#addProductModal').modal('show');
    
    // Configurar evento do botão salvar
    const saveBtn = document.getElementById('saveProductBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveProduct);
        console.log('Botão salvar produto configurado');
    }
}

function saveProduct() {
    console.log('Salvando produto...');
    
    const name = document.getElementById('productName').value;
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value;
    
    if (name && quantity >= 0 && price && price >= 0) {
        const data = db.getData();
        const newId = data.products.length > 0 ? Math.max(...data.products.map(p => p.id)) + 1 : 1;
        
        data.products.push({
            id: newId,
            name: name,
            quantity: quantity,
            price: price,
            category: category
        });
        
        db.saveData(data);
        
        $('#addProductModal').modal('hide');
        loadProducts();
        showNotification('Produto adicionado com sucesso!', 'success');
    } else {
        showNotification('Preencha todos os campos corretamente!', 'error');
    }
}

// ========== FUNÇÕES DOS FUNCIONÁRIOS ==========
function loadEmployees() {
    console.log('Carregando funcionários...');
    
    try {
        const employees = db.getEmployees();
        console.log('Funcionários encontrados:', employees);
        
        const content = `
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span>Gerenciar Funcionários</span>
                    <button class="btn btn-primary" id="addEmployeeBtn">
                        <i class="fas fa-plus"></i> Adicionar Funcionário
                    </button>
                </div>
                <div class="card-body">
                    ${employees.length > 0 ? `
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Cargo</th>
                                        <th>Salário</th>
                                        <th>Status</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${employees.map(e => `
                                        <tr>
                                            <td>${e.name || 'N/A'}</td>
                                            <td>${e.position || 'N/A'}</td>
                                            <td>kz ${(e.salary || 0).toFixed(2)}</td>
                                            <td>
                                                <span class="badge ${e.status === 'Ativo' ? 'badge-success' : e.status === 'Inativo' ? 'badge-danger' : 'badge-warning'}">
                                                    ${e.status || 'Ativo'}
                                                </span>
                                            </td>
                                            <td>
                                                <button class="btn btn-sm btn-warning edit-employee" data-id="${e.id}">
                                                    <i class="fas fa-edit"></i>
                                                </button>
                                                <button class="btn btn-sm btn-info view-history" data-id="${e.id}">
                                                    <i class="fas fa-history"></i>
                                                </button>
                                                <button class="btn btn-sm btn-danger delete-employee" data-id="${e.id}">
                                                    <i class="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : `
                        <div class="text-center py-5">
                            <i class="fas fa-users fa-3x text-muted mb-3"></i>
                            <h4>Nenhum funcionário cadastrado</h4>
                            <p>Adicione seu primeiro funcionário usando o botão acima.</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        
        // Adicionar eventos aos botões
        const addBtn = document.getElementById('addEmployeeBtn');
        if (addBtn) {
            addBtn.addEventListener('click', showAddEmployeeModal);
            console.log('Botão de adicionar funcionário configurado');
        }
        
        console.log('Funcionários carregados com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar funcionários:', error);
        showError('Erro ao carregar funcionários. Verifique o console para mais detalhes.');
    }
}

function showAddEmployeeModal() {
    console.log('Mostrando modal de adicionar funcionário');
    
    const modalHTML = `
        <div class="modal fade" id="addEmployeeModal" tabindex="-1" role="dialog">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Adicionar Novo Funcionário</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="employeeForm">
                            <div class="form-group">
                                <label for="employeeName">Nome Completo</label>
                                <input type="text" class="form-control" id="employeeName" required>
                            </div>
                            <div class="form-group">
                                <label for="employeePosition">Cargo</label>
                                <select class="form-control" id="employeePosition" required>
                                    <option value="">Selecione um cargo</option>
                                    <option value="Barbeiro">Barbeiro</option>
                                    <option value="Auxiliar">Auxiliar</option>
                                    <option value="Recepcionista">Recepcionista</option>
                                    <option value="Gerente">Gerente</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="employeeSalary">Salário (kz)</label>
                                <input type="number" class="form-control" id="employeeSalary" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="employeeEmail">E-mail</label>
                                <input type="email" class="form-control" id="employeeEmail">
                            </div>
                            <div class="form-group">
                                <label for="employeePhone">Telefone</label>
                                <input type="tel" class="form-control" id="employeePhone">
                            </div>
                            <div class="form-group">
                                <label for="employeeStatus">Status</label>
                                <select class="form-control" id="employeeStatus">
                                    <option value="Ativo" selected>Ativo</option>
                                    <option value="Inativo">Inativo</option>
                                    <option value="Férias">Férias</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="saveEmployeeBtn">Salvar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal existente
    const existingModal = document.getElementById('addEmployeeModal');
    if (existingModal) existingModal.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal
    $('#addEmployeeModal').modal('show');
    
    // Configurar evento do botão salvar
    const saveBtn = document.getElementById('saveEmployeeBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveEmployee);
        console.log('Botão salvar funcionário configurado');
    }
}

function saveEmployee() {
    console.log('Salvando funcionário...');
    
    const name = document.getElementById('employeeName').value;
    const position = document.getElementById('employeePosition').value;
    const salary = parseFloat(document.getElementById('employeeSalary').value);
    const email = document.getElementById('employeeEmail').value;
    const phone = document.getElementById('employeePhone').value;
    const status = document.getElementById('employeeStatus').value;
    
    if (name && position && salary && salary > 0) {
        const data = db.getData();
        const newId = data.employees.length > 0 ? Math.max(...data.employees.map(e => e.id)) + 1 : 1;
        
        const newEmployee = {
            id: newId,
            name: name,
            position: position,
            salary: salary,
            email: email || '',
            phone: phone || '',
            hireDate: new Date().toISOString().split('T')[0],
            status: status || 'Ativo'
        };
        
        data.employees.push(newEmployee);
        db.saveData(data);
        
        $('#addEmployeeModal').modal('hide');
        loadEmployees();
        showNotification('Funcionário adicionado com sucesso!', 'success');
    } else {
        showNotification('Preencha todos os campos obrigatórios!', 'error');
    }
}

function editEmployee(id) {
    console.log('Editando funcionário:', id);
    
    const data = db.getData();
    const employee = data.employees.find(e => e.id === id);
    
    if (!employee) {
        showNotification('Funcionário não encontrado!', 'error');
        return;
    }
    
    const modalHTML = `
        <div class="modal fade" id="editEmployeeModal" tabindex="-1" role="dialog">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Editar Funcionário</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="editEmployeeForm">
                            <div class="form-group">
                                <label for="editEmployeeName">Nome Completo</label>
                                <input type="text" class="form-control" id="editEmployeeName" value="${employee.name || ''}" required>
                            </div>
                            <div class="form-group">
                                <label for="editEmployeePosition">Cargo</label>
                                <select class="form-control" id="editEmployeePosition" required>
                                    <option value="Barbeiro" ${employee.position === 'Barbeiro' ? 'selected' : ''}>Barbeiro</option>
                                    <option value="Auxiliar" ${employee.position === 'Auxiliar' ? 'selected' : ''}>Auxiliar</option>
                                    <option value="Recepcionista" ${employee.position === 'Recepcionista' ? 'selected' : ''}>Recepcionista</option>
                                    <option value="Gerente" ${employee.position === 'Gerente' ? 'selected' : ''}>Gerente</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="editEmployeeSalary">Salário (kz)</label>
                                <input type="number" class="form-control" id="editEmployeeSalary" value="${employee.salary || 0}" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="editEmployeeEmail">E-mail</label>
                                <input type="email" class="form-control" id="editEmployeeEmail" value="${employee.email || ''}">
                            </div>
                            <div class="form-group">
                                <label for="editEmployeePhone">Telefone</label>
                                <input type="tel" class="form-control" id="editEmployeePhone" value="${employee.phone || ''}">
                            </div>
                            <div class="form-group">
                                <label for="editEmployeeStatus">Status</label>
                                <select class="form-control" id="editEmployeeStatus">
                                    <option value="Ativo" ${employee.status === 'Ativo' ? 'selected' : ''}>Ativo</option>
                                    <option value="Inativo" ${employee.status === 'Inativo' ? 'selected' : ''}>Inativo</option>
                                    <option value="Férias" ${employee.status === 'Férias' ? 'selected' : ''}>Férias</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="updateEmployeeBtn">Atualizar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal existente
    const existingModal = document.getElementById('editEmployeeModal');
    if (existingModal) existingModal.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal
    $('#editEmployeeModal').modal('show');
    
    // Configurar evento do botão atualizar
    const updateBtn = document.getElementById('updateEmployeeBtn');
    if (updateBtn) {
        updateBtn.addEventListener('click', function() {
            updateEmployee(id);
        });
        console.log('Botão atualizar funcionário configurado');
    }
}

function updateEmployee(id) {
    console.log('Atualizando funcionário:', id);
    
    const name = document.getElementById('editEmployeeName').value;
    const position = document.getElementById('editEmployeePosition').value;
    const salary = parseFloat(document.getElementById('editEmployeeSalary').value);
    const email = document.getElementById('editEmployeeEmail').value;
    const phone = document.getElementById('editEmployeePhone').value;
    const status = document.getElementById('editEmployeeStatus').value;
    
    if (name && position && salary && salary > 0) {
        const data = db.getData();
        const employee = data.employees.find(e => e.id === id);
        
        if (employee) {
            employee.name = name;
            employee.position = position;
            employee.salary = salary;
            employee.email = email || '';
            employee.phone = phone || '';
            employee.status = status;
            
            db.saveData(data);
            
            $('#editEmployeeModal').modal('hide');
            loadEmployees();
            showNotification('Funcionário atualizado com sucesso!', 'success');
        }
    } else {
        showNotification('Preencha todos os campos obrigatórios!', 'error');
    }
}

function deleteEmployee(id) {
    console.log('Excluindo funcionário:', id);
    
    if (confirm('Tem certeza que deseja excluir este funcionário?')) {
        const data = db.getData();
        const employee = data.employees.find(e => e.id === id);
        
        if (employee) {
            // Verificar se o funcionário tem transações associadas
            const employeeTransactions = data.transactions.filter(t => t.employee === employee.name);
            
            if (employeeTransactions.length > 0) {
                if (!confirm(`Este funcionário tem ${employeeTransactions.length} transações associadas. Deseja realmente excluí-lo? As transações permanecerão no sistema.`)) {
                    return;
                }
            }
            
            data.employees = data.employees.filter(e => e.id !== id);
            db.saveData(data);
            
            loadEmployees();
            showNotification('Funcionário excluído com sucesso!', 'success');
        }
    }
}

function viewEmployeeHistory(id) {
    console.log('Vendo histórico do funcionário:', id);
    
    const data = db.getData();
    const employee = data.employees.find(e => e.id === id);
    
    if (!employee) {
        showNotification('Funcionário não encontrado!', 'error');
        return;
    }
    
    const employeeTransactions = data.transactions.filter(t => t.employee === employee.name);
    
    let historyContent = '';
    
    if (employeeTransactions.length > 0) {
        const totalSales = employeeTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
        const totalCount = employeeTransactions.length;
        const paidCount = employeeTransactions.filter(t => t.status === 'Pago').length;
        
        historyContent = `
            <div class="card mb-3">
                <div class="card-header bg-info text-white">
                    <h5 class="mb-0">Histórico de ${employee.name}</h5>
                </div>
                <div class="card-body">
                    <div class="row mb-4">
                        <div class="col-md-3">
                            <div class="card bg-dark">
                                <div class="card-body text-center">
                                    <h6>Total de Vendas</h6>
                                    <h3>${totalCount}</h3>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-dark">
                                <div class="card-body text-center">
                                    <h6>Valor Total</h6>
                                    <h3 class="text-success">kz ${totalSales.toFixed(2)}</h3>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-dark">
                                <div class="card-body text-center">
                                    <h6>Pagas</h6>
                                    <h3 class="text-success">${paidCount}</h3>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-dark">
                                <div class="card-body text-center">
                                    <h6>Em Espera</h6>
                                    <h3 class="text-warning">${totalCount - paidCount}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <h5>Últimas Transações</h5>
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Cliente</th>
                                    <th>Serviços</th>
                                    <th>Valor</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${employeeTransactions.slice(-10).reverse().map(t => `
                                    <tr>
                                        <td>${t.date || 'N/A'}</td>
                                        <td>${t.client || 'N/A'}</td>
                                        <td>
                                            ${t.haircut > 0 ? '<span class="badge badge-primary">Corte</span>' : ''}
                                            ${t.painting > 0 ? '<span class="badge badge-info">Pintura</span>' : ''}
                                        </td>
                                        <td>kz ${(t.total || 0).toFixed(2)}</td>
                                        <td><span class="${t.status === 'Pago' ? 'status-paid' : 'status-pending'}">${t.status || 'N/A'}</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    } else {
        historyContent = `
            <div class="card">
                <div class="card-body text-center py-5">
                    <i class="fas fa-history fa-3x text-muted mb-3"></i>
                    <h4>Nenhum histórico encontrado</h4>
                    <p>${employee.name} ainda não realizou nenhuma venda.</p>
                </div>
            </div>
        `;
    }
    
    document.getElementById('contentArea').innerHTML = historyContent;
    
    // Adicionar botão de voltar
    const backButton = document.createElement('button');
    backButton.className = 'btn btn-secondary mb-3';
    backButton.innerHTML = '<i class="fas fa-arrow-left"></i> Voltar para Funcionários';
    backButton.onclick = loadEmployees;
    
    document.getElementById('contentArea').insertAdjacentElement('afterbegin', backButton);
}

// ========== FUNÇÕES DAS FINANÇAS ==========
function loadFinances() {
    console.log('Carregando finanças...');
    
    try {
        const data = db.getData();
        const transactions = data.transactions || [];
        const finances = data.finances || { totalRevenue: 0, expenses: 0, profit: 0 };
        
        const content = `
            <div class="row">
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-header">Resumo Financeiro</div>
                        <div class="card-body">
                            <div class="mb-3">
                                <h6>Receita Total</h6>
                                <h3 class="text-success">kz ${finances.totalRevenue?.toFixed(2) || '0.00'}</h3>
                            </div>
                            <div class="mb-3">
                                <h6>Despesas</h6>
                                <h3 class="text-danger">kz ${finances.expenses?.toFixed(2) || '0.00'}</h3>
                            </div>
                            <div>
                                <h6>Lucro</h6>
                                <h3 class="text-warning">kz ${finances.profit?.toFixed(2) || '0.00'}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header">Transações Recentes</div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>Data</th>
                                            <th>Cliente</th>
                                            <th>Serviço</th>
                                            <th>Valor</th>
                                            <th>Pagamento</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${transactions.slice(-10).map(t => `
                                            <tr>
                                                <td>${t.date || 'N/A'}</td>
                                                <td>${t.client || 'N/A'}</td>
                                                <td>${t.haircut > 0 ? 'Corte' : ''} ${t.painting > 0 ? 'Pintura' : ''}</td>
                                                <td>kz ${(t.total || 0).toFixed(2)}</td>
                                                <td>${t.payment || 'N/A'}</td>
                                                <td><span class="${t.status === 'Pago' ? 'status-paid' : 'status-pending'}">${t.status || 'N/A'}</span></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        console.log('Finanças carregadas com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar finanças:', error);
        showError('Erro ao carregar finanças. Verifique o console para mais detalhes.');
    }
}

// ========== FUNÇÕES DOS RELATÓRIOS ==========
function loadReports() {
    console.log('Carregando relatórios...');
    
    try {
        const data = db.getData();
        const content = `
            <div class="card">
                <div class="card-header">Relatórios</div>
                <div class="card-body">
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-header">Resumo do Mês</div>
                                <div class="card-body">
                                    <h5>Total de Vendas: ${data.transactions?.length || 0}</h5>
                                    <h5>Receita Total: kz ${data.finances?.totalRevenue?.toFixed(2) || '0.00'}</h5>
                                    <h5>Lucro: kz ${data.finances?.profit?.toFixed(2) || '0.00'}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-header">Top Funcionários</div>
                                <div class="card-body">
                                    ${getTopEmployees()}
                                </div>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-warning" id="exportReportBtn">
                        <i class="fas fa-file-export"></i> Exportar Relatório
                    </button>
                </div>
            </div>
        `;
        
        document.getElementById('contentArea').innerHTML = content;
        
        // Adicionar evento ao botão de exportar
        const exportBtn = document.getElementById('exportReportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', generateReport);
            console.log('Botão exportar relatório configurado');
        }
        
        console.log('Relatórios carregados com sucesso');
        
    } catch (error) {
        console.error('Erro ao carregar relatórios:', error);
        showError('Erro ao carregar relatórios. Verifique o console para mais detalhes.');
    }
}

function getTopEmployees() {
    try {
        const data = db.getData();
        const employeeSales = {};
        
        data.transactions?.forEach(t => {
            if (!employeeSales[t.employee]) {
                employeeSales[t.employee] = 0;
            }
            employeeSales[t.employee] += t.total || 0;
        });
        
        const topEmployees = Object.entries(employeeSales)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
        
        if (topEmployees.length === 0) {
            return '<p>Nenhuma venda registrada ainda.</p>';
        }
        
        return topEmployees.map(([name, total], index) => `
            <div class="mb-2">
                <strong>${index + 1}. ${name}</strong>
                <span class="float-right">kz ${total.toFixed(2)}</span>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Erro ao obter top funcionários:', error);
        return '<p>Erro ao carregar dados.</p>';
    }
}

function generateReport() {
    console.log('Gerando relatório...');
    
    try {
        const data = db.getData();
        const report = `
            RELATÓRIO BARBEARIA GOLD
            ========================
            Data: ${new Date().toLocaleDateString()}
            
            RESUMO FINANCEIRO:
            - Receita Total: kz ${data.finances?.totalRevenue?.toFixed(2) || '0.00'}
            - Despesas: kz ${data.finances?.expenses?.toFixed(2) || '0.00'}
            - Lucro: kz ${data.finances?.profit?.toFixed(2) || '0.00'}
            
            ESTATÍSTICAS:
            - Total de Cortes: ${data.haircuts?.length || 0}
            - Total de Pinturas: ${data.paintings?.length || 0}
            - Total de Produtos: ${data.products?.length || 0}
            - Total de Funcionários: ${data.employees?.length || 0}
            - Total de Transações: ${data.transactions?.length || 0}
            
            ÚLTIMAS TRANSAÇÕES:
            ${data.transactions?.slice(-5).map(t => `
                ${t.date || 'N/A'} - ${t.client || 'N/A'} - kz ${(t.total || 0).toFixed(2)} - ${t.status || 'N/A'}
            `).join('')}
        `;
        
        // Criar e baixar arquivo
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relatorio_barbearia_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Relatório exportado com sucesso!', 'success');
        
    } catch (error) {
        console.error('Erro ao gerar relatório:', error);
        showNotification('Erro ao gerar relatório!', 'error');
    }
}

// ========== FUNÇÕES AUXILIARES ==========

function showImageModal(id, type) {
    console.log('Mostrando modal de imagem para:', type, id);
    
    window.currentEditingId = id;
    window.currentEditingType = type;
    
    $('#imageModal').modal('show');
}

function saveImage() {
    console.log('Salvando imagem...');
    
    const fileInput = document.getElementById('imageUpload');
    const file = fileInput.files[0];
    
    if (!file) {
        showNotification('Selecione uma imagem primeiro!', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        const data = db.getData();
        
        if (window.currentEditingType === 'haircut') {
            const haircut = data.haircuts.find(h => h.id === window.currentEditingId);
            if (haircut) {
                haircut.image = imageData;
                db.saveData(data);
                loadHaircuts();
                showNotification('Foto do corte salva com sucesso!', 'success');
            }
        } else if (window.currentEditingType === 'painting') {
            const painting = data.paintings.find(p => p.id === window.currentEditingId);
            if (painting) {
                painting.image = imageData;
                db.saveData(data);
                loadPaintings();
                showNotification('Foto da pintura salva com sucesso!', 'success');
            }
        }
        
        $('#imageModal').modal('hide');
        fileInput.value = '';
        window.currentEditingId = null;
        window.currentEditingType = null;
    };
    
    reader.onerror = function() {
        showNotification('Erro ao ler a imagem!', 'error');
    };
    
    reader.readAsDataURL(file);
}

function showNotification(message, type) {
    console.log('Notificação:', type, message);
    
    // Remover notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) existingNotification.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
    `;
    notification.innerHTML = `
        ${message}
        <button type="button" class="close" data-dismiss="alert">
            <span>&times;</span>
        </button>
    `;
    
    document.body.appendChild(notification);
    
    // Remover automaticamente após 3 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

function showError(message) {
    const errorContent = `
        <div class="alert alert-danger">
            <h4><i class="fas fa-exclamation-triangle"></i> Erro</h4>
            <p>${message}</p>
            <button class="btn btn-warning" onclick="loadDashboard()">
                <i class="fas fa-redo"></i> Tentar Novamente
            </button>
            <button class="btn btn-secondary" onclick="clearAndReload()">
                <i class="fas fa-trash"></i> Limpar Dados e Recarregar
            </button>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = errorContent;
}

function clearAndReload() {
    if (confirm('Isso irá limpar todos os dados. Tem certeza?')) {
        localStorage.clear();
        location.reload();
    }
}

// Exportar funções globais
window.loadDashboard = loadDashboard;
window.loadHaircuts = loadHaircuts;
window.loadPaintings = loadPaintings;
window.loadProducts = loadProducts;
window.loadEmployees = loadEmployees;
window.loadFinances = loadFinances;
window.loadReports = loadReports;
window.clearAndReload = clearAndReload;