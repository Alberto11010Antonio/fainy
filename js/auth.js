// js/auth.js
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            
            // Credenciais simples para demonstração
            if (role === 'admin' && username === 'admin' && password === 'admin') {
                localStorage.setItem('userRole', 'admin');
                localStorage.setItem('userName', 'Administrador');
                window.location.href = 'admin.html';
            } else if (role === 'funcionario' && username === 'funcionario' && password === '123') {
                localStorage.setItem('userRole', 'funcionario');
                localStorage.setItem('userName', 'Funcionário');
                window.location.href = 'funcionario.html';
            } else {
                alert('Credenciais inválidas! Use admin/admin para administrador ou funcionario/123 para funcionário.');
            }
        });
    }
    
    // Verificar autenticação nas outras páginas
    const currentPage = window.location.pathname.split('/').pop();
    const userRole = localStorage.getItem('userRole');
    
    if (currentPage !== 'index.html' && currentPage !== '' && !userRole) {
        window.location.href = 'index.html';
    }
});