// js/database.js
class BarberShopDB {
    constructor() {
        this.initDB();
    }

    initDB() {
        if (!localStorage.getItem('barbershop_data')) {
            const initialData = {
                haircuts: [
                    { id: 1, name: 'Corte Social', price: 30, image: '' },
                    { id: 2, name: 'Degradê', price: 35, image: '' },
                    { id: 3, name: 'Militar', price: 25, image: '' }
                ],
                paintings: [
                    { id: 1, name: 'Pintura Completa', price: 50, image: '' },
                    { id: 2, name: 'Tons de Cinza', price: 40, image: '' },
                    { id: 3, name: 'Reflexos', price: 45, image: '' }
                ],
                products: [
                    { id: 1, name: 'Pomada', quantity: 20, price: 25, category: 'Pomada' },
                    { id: 2, name: 'Gel', quantity: 15, price: 18, category: 'Gel' },
                    { id: 3, name: 'Shampoo', quantity: 30, price: 35, category: 'Shampoo' }
                ],
                employees: [
                    { id: 1, name: 'Alberto António', position: 'Barbeiro', salary: 1800, email: 'alberto@barbearia.com', phone: '(+244) 99999-9999', hireDate: '2024-01-01', status: 'Ativo' },
                    { id: 2, name: 'João Santos', position: 'Barbeiro', salary: 1600, email: 'joao@barbearia.com', phone: '(+244) 98888-8888', hireDate: '2024-01-15', status: 'Ativo' }
                ],
                transactions: [
                    { 
                        id: 1, 
                        client: 'Cliente 1', 
                        haircut: 30, 
                        painting: 0, 
                        products: 0, 
                        total: 30, 
                        payment: 'Dinheiro', 
                        status: 'Pago', 
                        date: '2024-01-01', 
                        employee: 'Alberto António' 
                    },
                    { 
                        id: 2, 
                        client: 'Cliente 2', 
                        haircut: 35, 
                        painting: 40, 
                        products: 0, 
                        total: 75, 
                        payment: 'Cartão', 
                        status: 'Pago', 
                        date: '2024-01-02', 
                        employee: 'João Santos' 
                    }
                ],
                finances: {
                    totalRevenue: 105,
                    expenses: 50,
                    profit: 55
                }
            };
            localStorage.setItem('barbershop_data', JSON.stringify(initialData));
        }
    }

    getData() {
        const data = localStorage.getItem('barbershop_data');
        return data ? JSON.parse(data) : this.initDB();
    }

    saveData(data) {
        localStorage.setItem('barbershop_data', JSON.stringify(data));
    }

    // Métodos para Haircuts
    getHaircuts() {
        return this.getData().haircuts || [];
    }

    addHaircut(haircut) {
        const data = this.getData();
        haircut.id = data.haircuts.length > 0 ? Math.max(...data.haircuts.map(h => h.id)) + 1 : 1;
        data.haircuts.push(haircut);
        this.saveData(data);
    }

    updateHaircut(id, updatedHaircut) {
        const data = this.getData();
        const index = data.haircuts.findIndex(h => h.id === id);
        if (index !== -1) {
            data.haircuts[index] = { ...data.haircuts[index], ...updatedHaircut };
            this.saveData(data);
        }
    }

    // Métodos para Paintings
    getPaintings() {
        return this.getData().paintings || [];
    }

    // Métodos para Products
    getProducts() {
        return this.getData().products || [];
    }

    // Métodos para Employees
    getEmployees() {
        return this.getData().employees || [];
    }

    // Métodos para Transactions
    getTransactions() {
        return this.getData().transactions || [];
    }

    addTransaction(transaction) {
        const data = this.getData();
        transaction.id = data.transactions.length > 0 ? Math.max(...data.transactions.map(t => t.id)) + 1 : 1;
        transaction.date = new Date().toISOString().split('T')[0];
        data.transactions.push(transaction);
        
        // Atualizar finanças
        data.finances.totalRevenue += transaction.total;
        data.finances.profit = data.finances.totalRevenue - data.finances.expenses;
        
        this.saveData(data);
        return transaction.id;
    }
}

const db = new BarberShopDB();