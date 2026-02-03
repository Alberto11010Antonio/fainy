// js/funcionario.js
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    if (localStorage.getItem('userRole') !== 'funcionario') {
        window.location.href = 'index.html';
        return;
    }

    // Inicializar
    loadClientsPage();
    
    // Atualizar nome do funcionário
    document.getElementById('funcionarioName').textContent = localStorage.getItem('userName') || 'Funcionário';

    // Configurar navegação
    setupNavigation();
});

function setupNavigation() {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href') === 'index.html') return;
            
            e.preventDefault();
            const page = this.getAttribute('data-page');
            
            // Atualizar menu ativo
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Carregar página
            switch(page) {
                case 'clients':
                    loadClientsPage();
                    break;
                case 'services':
                    loadServices();
                    break;
                case 'queue':
                    loadQueue();
                    break;
                case 'sales':
                    loadSales();
                    break;
            }
        });
    });
}

function loadClientsPage() {
    const haircuts = db.getHaircuts();
    const paintings = db.getPaintings();
    
    const content = `
        <div class="row">
            <div class="col-md-8">
                <div class="card">
                    <div class="card-header">Novo Cliente</div>
                    <div class="card-body">
                        <form id="clientForm">
                            <div class="form-group">
                                <label for="clientName">Nome do Cliente</label>
                                <input type="text" class="form-control" id="clientName" placeholder="Opcional para vendas rápidas">
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label for="haircutSelect">Corte</label>
                                        <select class="form-control" id="haircutSelect" onchange="updatePrice()">
                                            <option value="">Selecione um corte</option>
                                            ${haircuts.map(h => `
                                                <option value="${h.id}" data-price="${h.price}">${h.name} - kz ${h.price.toFixed(2)}</option>
                                            `).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label for="paintingSelect">Pintura</label>
                                        <select class="form-control" id="paintingSelect" onchange="updatePrice()">
                                            <option value="">Selecione uma pintura</option>
                                            ${paintings.map(p => `
                                                <option value="${p.id}" data-price="${p.price}">${p.name} - kz ${p.price.toFixed(2)}</option>
                                            `).join('')}
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="paymentMethod">Método de Pagamento</label>
                                <select class="form-control" id="paymentMethod" required>
                                    <option value="Dinheiro">Dinheiro</option>
                                    <option value="Cartão">Cartão</option>
                                    <option value="PIX">PIX</option>
                                    <option value="Transferência">Transferência</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Status do Pagamento</label>
                                <div>
                                    <div class="form-check form-check-inline">
                                        <input class="form-check-input" type="radio" name="paymentStatus" id="paid" value="Pago" checked>
                                        <label class="form-check-label" for="paid">Pago</label>
                                    </div>
                                    <div class="form-check form-check-inline">
                                        <input class="form-check-input" type="radio" name="paymentStatus" id="pending" value="Espera">
                                        <label class="form-check-label" for="pending">Espera</label>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <h4>Total: <span id="totalPrice" class="text-warning">kz 0.00</span></h4>
                            </div>
                            
                            <div class="d-flex gap-2">
                                <button type="submit" class="btn btn-primary flex-grow-1">
                                    <i class="fas fa-save"></i> Salvar e Gerar Fatura
                                </button>
                                <button type="button" class="btn btn-success" onclick="saveQuickSale()">
                                    <i class="fas fa-bolt"></i> Venda Rápida
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card">
                    <div class="card-header">Preços Atuais</div>
                    <div class="card-body">
                        <h6>Cortes:</h6>
                        <ul class="list-group list-group-flush">
                            ${haircuts.map(h => `
                                <li class="list-group-item bg-dark text-light d-flex justify-content-between">
                                    <span>${h.name}</span>
                                    <span class="badge badge-warning">kz ${h.price.toFixed(2)}</span>
                                </li>
                            `).join('')}
                        </ul>
                        
                        <h6 class="mt-3">Pinturas:</h6>
                        <ul class="list-group list-group-flush">
                            ${paintings.map(p => `
                                <li class="list-group-item bg-dark text-light d-flex justify-content-between">
                                    <span>${p.name}</span>
                                    <span class="badge badge-warning">kz ${p.price.toFixed(2)}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = content;
    
    // Configurar evento do formulário
    const form = document.getElementById('clientForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveClient();
        });
    }
}

// Atualizar preço total
function updatePrice() {
    const haircutSelect = document.getElementById('haircutSelect');
    const paintingSelect = document.getElementById('paintingSelect');
    const totalSpan = document.getElementById('totalPrice');
    
    let total = 0;
    
    if (haircutSelect && haircutSelect.value) {
        const haircutPrice = parseFloat(haircutSelect.selectedOptions[0].getAttribute('data-price'));
        total += haircutPrice;
    }
    
    if (paintingSelect && paintingSelect.value) {
        const paintingPrice = parseFloat(paintingSelect.selectedOptions[0].getAttribute('data-price'));
        total += paintingPrice;
    }
    
    if (totalSpan) {
        totalSpan.textContent = `kz ${total.toFixed(2)}`;
    }
}

// Salvar cliente e gerar fatura
function saveClient() {
    const clientName = document.getElementById('clientName').value;
    const haircutId = document.getElementById('haircutSelect').value;
    const paintingId = document.getElementById('paintingSelect').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const paymentStatus = document.querySelector('input[name="paymentStatus"]:checked').value;
    
    const data = db.getData();
    
    // Encontrar serviços selecionados
    const haircut = data.haircuts.find(h => h.id === parseInt(haircutId));
    const painting = data.paintings.find(p => p.id === parseInt(paintingId));
    
    const haircutPrice = haircut ? haircut.price : 0;
    const paintingPrice = painting ? painting.price : 0;
    const total = haircutPrice + paintingPrice;
    
    if (total === 0) {
        showNotification('Selecione pelo menos um serviço!', 'error');
        return;
    }
    
    // Criar transação
    const transaction = {
        client: clientName || 'Cliente Sem Nome',
        haircut: haircutPrice,
        painting: paintingPrice,
        products: 0,
        total: total,
        payment: paymentMethod,
        status: paymentStatus,
        funcionario: localStorage.getItem('userName') || 'Funcionário'
    };
    
    db.addTransaction(transaction);
    
    // Gerar fatura
    generateInvoice(transaction, haircut, painting);
    
    // Limpar formulário
    document.getElementById('clientForm').reset();
    updatePrice();
    
    showNotification('Venda registrada com sucesso!', 'success');
}

// Venda rápida (sem nome)
function saveQuickSale() {
    const haircutId = document.getElementById('haircutSelect').value;
    const paintingId = document.getElementById('paintingSelect').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    const data = db.getData();
    
    // Encontrar serviços selecionados
    const haircut = data.haircuts.find(h => h.id === parseInt(haircutId));
    const painting = data.paintings.find(p => p.id === parseInt(paintingId));
    
    const haircutPrice = haircut ? haircut.price : 0;
    const paintingPrice = painting ? painting.price : 0;
    const total = haircutPrice + paintingPrice;
    
    if (total === 0) {
        showNotification('Selecione pelo menos um serviço!', 'error');
        return;
    }
    
    // Criar transação
    const transaction = {
        client: 'Venda Rápida',
        haircut: haircutPrice,
        painting: paintingPrice,
        products: 0,
        total: total,
        payment: paymentMethod,
        status: 'Pago',
        funcionario: localStorage.getItem('userName') || 'Funcionário'
    };
    
    db.addTransaction(transaction);
    
    // Gerar fatura
    generateInvoice(transaction, haircut, painting);
    
    // Limpar seleções
    document.getElementById('haircutSelect').value = '';
    document.getElementById('paintingSelect').value = '';
    updatePrice();
    
    showNotification('Venda rápida registrada com sucesso!', 'success');
}

// Gerar fatura
function generateInvoice(transaction, haircut, painting) {
    const invoiceHTML = `
        <div class="invoice">
            <div class="invoice-header text-center">
                <h2 class="text-dark">Barbearia feliz</h2>
                <p class="text-dark">Fatura #${transaction.id}</p>
                <p class="text-dark">Data: ${new Date().toLocaleDateString('pt-BR')}</p>
                <hr>
            </div>
            
            <div class="row mb-4">
                <div class="col-md-6">
                    <h5 class="text-dark">Cliente:</h5>
                    <p class="text-dark">${transaction.client}</p>
                </div>
                <div class="col-md-6 text-right">
                    <h5 class="text-dark">Atendente:</h5>
                    <p class="text-dark">${transaction.funcionario}</p>
                </div>
            </div>
            
            <div class="invoice-items">
                <table class="table table-bordered">
                    <thead class="thead-dark">
                        <tr>
                            <th class="text-dark">Descrição</th>
                            <th class="text-dark">Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${haircut ? `
                            <tr>
                                <td class="text-dark">Corte: ${haircut.name}</td>
                                <td class="text-dark">kz ${haircut.price.toFixed(2)}</td>
                            </tr>
                        ` : ''}
                        ${painting ? `
                            <tr>
                                <td class="text-dark">Pintura: ${painting.name}</td>
                                <td class="text-dark">kz ${painting.price.toFixed(2)}</td>
                            </tr>
                        ` : ''}
                        <tr>
                            <td class="text-dark"><strong>Total</strong></td>
                            <td class="text-dark"><strong>kz ${transaction.total.toFixed(2)}</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="row mt-4">
                <div class="col-md-6">
                    <p class="text-dark"><strong>Método de Pagamento:</strong> ${transaction.payment}</p>
                </div>
                <div class="col-md-6 text-right">
                    <p class="text-dark"><strong>Status:</strong> 
                        <span class="${transaction.status === 'Pago' ? 'status-paid' : 'status-pending'}">
                            ${transaction.status}
                        </span>
                    </p>
                </div>
            </div>
            
            <div class="text-center mt-4">
                <p class="text-muted">Obrigado pela sua preferência!</p>
                <p class="text-muted">Volte sempre!</p>
            </div>
        </div>
    `;
    
    document.getElementById('invoiceContent').innerHTML = invoiceHTML;
    $('#invoiceModal').modal('show');
}

// Imprimir fatura
function printInvoice() {
    const printContent = document.getElementById('invoiceContent').innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    
    // Recarregar a página atual
    const currentPage = document.querySelector('.menu-item.active').getAttribute('data-page');
    switch(currentPage) {
        case 'clients':
            loadClientsPage();
            break;
        case 'services':
            loadServices();
            break;
        case 'queue':
            loadQueue();
            break;
        case 'sales':
            loadSales();
            break;
    }
}

// Carregar serviços disponíveis
function loadServices() {
    const haircuts = db.getHaircuts();
    const paintings = db.getPaintings();
    
    const content = `
        <div class="row">
            <div class="col-12 mb-4">
                <div class="card">
                    <div class="card-header">
                        <h4 class="mb-0">Serviços Disponíveis</h4>
                    </div>
                    <div class="card-body">
                        <p class="mb-0">Clique em um serviço para venda rápida</p>
                    </div>
                </div>
            </div>
            
            <div class="col-12">
                <h4 class="text-warning mb-3">Cortes de Cabelo</h4>
            </div>
            
            ${haircuts.map(h => `
                <div class="col-md-4 mb-4">
                    <div class="card service-card" onclick="quickServiceSelection('haircut', ${h.id})" style="cursor: pointer;">
                        <div class="card-body text-center">
                            ${h.image ? 
                                `<img src="${h.image}" alt="${h.name}" class="img-fluid mb-3 rounded" style="max-height: 150px; width: 100%; object-fit: cover;">` :
                                `<div class="mb-3 service-placeholder" style="height: 150px; background: var(--light-black); display: flex; align-items: center; justify-content: center; border-radius: 8px;">
                                    <i class="fas fa-cut fa-3x text-warning"></i>
                                </div>`
                            }
                            <h5>${h.name}</h5>
                            <h4 class="text-warning">kz ${h.price.toFixed(2)}</h4>
                            <button class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-shopping-cart"></i> Selecionar
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
            
            <div class="col-12 mt-4">
                <h4 class="text-warning mb-3">Pinturas</h4>
            </div>
            
            ${paintings.map(p => `
                <div class="col-md-4 mb-4">
                    <div class="card service-card" onclick="quickServiceSelection('painting', ${p.id})" style="cursor: pointer;">
                        <div class="card-body text-center">
                            ${p.image ? 
                                `<img src="${p.image}" alt="${p.name}" class="img-fluid mb-3 rounded" style="max-height: 150px; width: 100%; object-fit: cover;">` :
                                `<div class="mb-3 service-placeholder" style="height: 150px; background: var(--light-black); display: flex; align-items: center; justify-content: center; border-radius: 8px;">
                                    <i class="fas fa-paint-brush fa-3x text-warning"></i>
                                </div>`
                            }
                            <h5>${p.name}</h5>
                            <h4 class="text-warning">kz ${p.price.toFixed(2)}</h4>
                            <button class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-shopping-cart"></i> Selecionar
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = content;
}

// Seleção rápida de serviço
function quickServiceSelection(type, id) {
    const data = db.getData();
    let service, serviceName, price;
    
    if (type === 'haircut') {
        service = data.haircuts.find(h => h.id === id);
        serviceName = 'Corte: ' + service.name;
    } else {
        service = data.paintings.find(p => p.id === id);
        serviceName = 'Pintura: ' + service.name;
    }
    
    price = service.price;
    
    // Criar transação rápida
    const transaction = {
        client: 'Venda Rápida',
        haircut: type === 'haircut' ? price : 0,
        painting: type === 'painting' ? price : 0,
        products: 0,
        total: price,
        payment: 'Dinheiro',
        status: 'Pago',
        funcionario: localStorage.getItem('userName') || 'Funcionário'
    };
    
    db.addTransaction(transaction);
    
    // Gerar fatura simples
    const invoiceHTML = `
        <div class="invoice">
            <div class="invoice-header text-center">
                <h2 class="text-dark">Barbearia feliz</h2>
                <p class="text-dark">Fatura Rápida #${transaction.id}</p>
                <p class="text-dark">${new Date().toLocaleDateString('pt-BR')}</p>
                <hr>
            </div>
            
            <div class="text-center mb-4">
                <h4 class="text-dark">${serviceName}</h4>
                <h1 class="text-warning">kz ${price.toFixed(2)}</h1>
            </div>
            
            <div class="text-center">
                <p class="text-muted">Venda rápida - Pago em Dinheiro</p>
                <p class="text-muted">Atendente: ${transaction.funcionario}</p>
            </div>
        </div>
    `;
    
    document.getElementById('invoiceContent').innerHTML = invoiceHTML;
    $('#invoiceModal').modal('show');
    
    showNotification('Serviço vendido com sucesso!', 'success');
}

// Carregar fila de espera
function loadQueue() {
    const transactions = db.getTransactions();
    const waiting = transactions.filter(t => t.status === 'Espera');
    const currentUser = localStorage.getItem('userName');
    
    // Filtrar apenas as transações do usuário atual
    const userWaiting = waiting.filter(t => t.funcionario === currentUser);
    
    const content = `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <span>Sua Fila de Espera</span>
                <span class="badge badge-warning">${userWaiting.length} cliente(s)</span>
            </div>
            <div class="card-body">
                ${userWaiting.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Serviço</th>
                                    <th>Valor</th>
                                    <th>Data</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${userWaiting.map(t => `
                                    <tr>
                                        <td>${t.client}</td>
                                        <td>
                                            ${t.haircut > 0 ? '<span class="badge badge-primary mr-1">Corte</span>' : ''}
                                            ${t.painting > 0 ? '<span class="badge badge-info">Pintura</span>' : ''}
                                        </td>
                                        <td>kz ${t.total.toFixed(2)}</td>
                                        <td>${t.date}</td>
                                        <td>
                                            <button class="btn btn-sm btn-success" onclick="markAsPaid(${t.id})">
                                                <i class="fas fa-check"></i> Receber Pagamento
                                            </button>
                                            <button class="btn btn-sm btn-danger" onclick="cancelTransaction(${t.id})">
                                                <i class="fas fa-times"></i> Cancelar
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="text-center py-5">
                        <i class="fas fa-clock fa-3x text-muted mb-3"></i>
                        <h4>Nenhum cliente em espera</h4>
                        <p>Todos os pagamentos estão em dia!</p>
                    </div>
                `}
            </div>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = content;
}

// Marcar como pago
function markAsPaid(id) {
    const data = db.getData();
    const transaction = data.transactions.find(t => t.id === id);
    
    if (transaction) {
        transaction.status = 'Pago';
        db.saveData(data);
        
        showNotification('Pagamento recebido com sucesso!', 'success');
        loadQueue();
    }
}

// Cancelar transação
function cancelTransaction(id) {
    if (confirm('Tem certeza que deseja cancelar esta transação?')) {
        const data = db.getData();
        data.transactions = data.transactions.filter(t => t.id !== id);
        db.saveData(data);
        
        showNotification('Transação cancelada com sucesso!', 'success');
        loadQueue();
    }
}

// Carregar vendas
function loadSales() {
    const transactions = db.getTransactions();
    const user = localStorage.getItem('userName');
    const userSales = transactions.filter(t => t.funcionario === user);
    
    const totalSales = userSales.reduce((sum, t) => sum + t.total, 0);
    const totalCount = userSales.length;
    const paidCount = userSales.filter(t => t.status === 'Pago').length;
    const waitingCount = userSales.filter(t => t.status === 'Espera').length;
    
    const content = `
        <div class="row">
            <div class="col-md-3">
                <div class="card">
                    <div class="card-body text-center">
                        <h3><i class="fas fa-chart-line text-warning"></i></h3>
                        <h4>${totalCount}</h4>
                        <p class="text-muted">Total de Vendas</p>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card">
                    <div class="card-body text-center">
                        <h3><i class="fas fa-money-bill-wave text-warning"></i></h3>
                        <h4>kz ${totalSales.toFixed(2)}</h4>
                        <p class="text-muted">Total Vendido</p>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card">
                    <div class="card-body text-center">
                        <h3><i class="fas fa-check-circle text-success"></i></h3>
                        <h4>${paidCount}</h4>
                        <p class="text-muted">Pagas</p>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card">
                    <div class="card-body text-center">
                        <h3><i class="fas fa-clock text-warning"></i></h3>
                        <h4>${waitingCount}</h4>
                        <p class="text-muted">Em Espera</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="card mt-4">
            <div class="card-header">Suas Últimas Vendas</div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Cliente</th>
                                <th>Serviços</th>
                                <th>Valor</th>
                                <th>Pagamento</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${userSales.slice(-10).reverse().map(t => `
                                <tr>
                                    <td>${t.date}</td>
                                    <td>${t.client}</td>
                                    <td>
                                        ${t.haircut > 0 ? '<span class="badge badge-primary mr-1">Corte</span>' : ''}
                                        ${t.painting > 0 ? '<span class="badge badge-info">Pintura</span>' : ''}
                                    </td>
                                    <td>kz ${t.total.toFixed(2)}</td>
                                    <td>${t.payment}</td>
                                    <td>
                                        <span class="${t.status === 'Pago' ? 'status-paid' : 'status-pending'}">
                                            ${t.status}
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = content;
}

// Função de notificação
function showNotification(message, type) {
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

// Exportar funções globais
window.updatePrice = updatePrice;
window.saveClient = saveClient;
window.saveQuickSale = saveQuickSale;
window.generateInvoice = generateInvoice;
window.printInvoice = printInvoice;
window.quickServiceSelection = quickServiceSelection;
window.markAsPaid = markAsPaid;
window.cancelTransaction = cancelTransaction;
window.loadClientsPage = loadClientsPage;
window.loadServices = loadServices;
window.loadQueue = loadQueue;
window.loadSales = loadSales;