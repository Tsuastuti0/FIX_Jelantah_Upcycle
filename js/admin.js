// admin.js - Admin Panel Functionality

// Constants
const STORAGE_KEY_USERS = 'jelantah_users';
const STORAGE_KEY_PRODUCTS = 'jelantah_products';
const STORAGE_KEY_TRANSACTIONS = 'jelantah_transactions';
const STORAGE_KEY_REWARDS = 'jelantah_rewards';
const STORAGE_KEY_ADMIN_REWARDS = 'jelantah_admin_rewards';

// Initialize admin page
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAccess();
    loadDashboard();
    loadProductsManagement();
    loadUsersManagement();
    loadTransactions();
    loadRewardsManagement();
});

// Check if user is admin
function checkAdminAccess() {
    const currentUser = JSON.parse(sessionStorage.getItem('jelantah_current_user') || localStorage.getItem('jelantah_current_user') || 'null');
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Anda tidak memiliki akses ke halaman admin.');
        window.location.href = 'auth.html';
        return;
    }
    document.getElementById('adminUserEmail').textContent = currentUser.email;
}

// Show admin page
function showAdminPage(pageName) {
    // Update active tab
    document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    event.target.classList.add('active');

    // Show corresponding content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(pageName).classList.add('active');
}

// Load dashboard data
function loadDashboard() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');

    // Update stats
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalTransactions').textContent = transactions.length;

    // Calculate total revenue
    const totalRevenue = transactions.reduce((total, transaction) => {
        return total + (parseFloat(transaction.totalPrice) || 0);
    }, 0);
    document.getElementById('totalRevenue').textContent = `Rp ${numberWithCommas(totalRevenue)}`;

    // Count pending approvals
    const pendingProducts = products.filter(p => p.status === 'pending');
    document.getElementById('pendingApprovals').textContent = pendingProducts.length;

    // Load recent activities
    loadRecentActivities();
}

// Load recent activities
function loadRecentActivities() {
    const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');
    const recentTransactions = transactions.slice(-5).reverse();
    
    const activitiesContainer = document.getElementById('recentActivities');
    
    if (recentTransactions.length === 0) {
        activitiesContainer.innerHTML = '<p>Tidak ada aktivitas terbaru.</p>';
        return;
    }

    activitiesContainer.innerHTML = recentTransactions.map(transaction => `
        <div style="padding: 10px; border-bottom: 1px solid #eee; display: flex; justify-content: between; align-items: center;">
            <div style="flex: 1;">
                <strong>${escapeHtml(transaction.productName)}</strong>
                <br>
                <small>${escapeHtml(transaction.buyer)} → ${escapeHtml(transaction.seller)}</small>
            </div>
            <div style="text-align: right;">
                <div>${transaction.quantity}L</div>
                <div><strong>Rp ${numberWithCommas(transaction.totalPrice)}</strong></div>
                <small>${new Date(transaction.date).toLocaleDateString('id-ID')}</small>
            </div>
        </div>
    `).join('');
}

// Load products management
function loadProductsManagement() {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    
    // Pending products
    const pendingProducts = products.filter(p => p.status === 'pending');
    const pendingTable = document.getElementById('pendingProductsTable');
    
    if (pendingProducts.length === 0) {
        pendingTable.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">Tidak ada produk menunggu approval</td></tr>';
    } else {
        pendingTable.innerHTML = pendingProducts.map(product => `
            <tr>
                <td>${escapeHtml(product.productName)}</td>
                <td>${escapeHtml(product.seller)}</td>
                <td>Rp ${numberWithCommas(product.price)}/L</td>
                <td>${escapeHtml(product.location)}</td>
                <td>${new Date(product.createdAt).toLocaleDateString('id-ID')}</td>
                <td><span class="status-pending">Menunggu</span></td>
                <td>
                    <button class="btn-approve" onclick="approveProduct('${product.id}')">Approve</button>
                    <button class="btn-delete" onclick="rejectProduct('${product.id}')">Tolak</button>
                </td>
            </tr>
        `).join('');
    }

    // All products
    const approvedProducts = products.filter(p => p.status !== 'pending');
    const allProductsTable = document.getElementById('allProductsTable');
    
    if (approvedProducts.length === 0) {
        allProductsTable.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">Belum ada produk yang disetujui</td></tr>';
    } else {
        allProductsTable.innerHTML = approvedProducts.map(product => `
            <tr>
                <td>${escapeHtml(product.productName)}</td>
                <td>${escapeHtml(product.seller)}</td>
                <td>Rp ${numberWithCommas(product.price)}/L</td>
                <td>${numberWithCommas(product.quantity)}</td>
                <td>${escapeHtml(product.location)}</td>
                <td>
                    <span class="${product.status === 'approved' ? 'status-approved' : 'status-rejected'}">
                        ${product.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                    </span>
                </td>
                <td>
                    <button class="btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteProduct('${product.id}')">Hapus</button>
                </td>
            </tr>
        `).join('');
    }
}

// Load users management
function loadUsersManagement() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
    const usersTable = document.getElementById('usersTable');
    
    // Filter out admin users if needed
    const regularUsers = users.filter(user => user.role !== 'admin');
    
    if (regularUsers.length === 0) {
        usersTable.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">Tidak ada user terdaftar</td></tr>';
    } else {
        usersTable.innerHTML = regularUsers.map(user => `
            <tr>
                <td>${escapeHtml(user.name)}</td>
                <td>${escapeHtml(user.email)}</td>
                <td>${user.role === 'admin' ? 'Admin' : 'User'}</td>
                <td>${user.points || 0}</td>
                <td>${new Date(user.createdAt).toLocaleDateString('id-ID')}</td>
                <td>
                    <span class="${user.status === 'active' ? 'status-approved' : 'status-rejected'}">
                        ${user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                    </span>
                </td>
                <td>
                    ${user.status === 'active' ? 
                        `<button class="btn-delete" onclick="deactivateUser('${user.email}')">Nonaktifkan</button>` :
                        `<button class="btn-approve" onclick="activateUser('${user.email}')">Aktifkan</button>`
                    }
                </td>
            </tr>
        `).join('');
    }
}

// Load transactions
function loadTransactions() {
    const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');
    const transactionsTable = document.getElementById('transactionsTable');
    
    if (transactions.length === 0) {
        transactionsTable.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">Belum ada transaksi</td></tr>';
    } else {
        transactionsTable.innerHTML = transactions.map(transaction => `
            <tr>
                <td>${escapeHtml(transaction.id)}</td>
                <td>${escapeHtml(transaction.productName)}</td>
                <td>${escapeHtml(transaction.buyer)}</td>
                <td>${escapeHtml(transaction.seller)}</td>
                <td>${transaction.quantity}L</td>
                <td>Rp ${numberWithCommas(transaction.totalPrice)}</td>
                <td>${new Date(transaction.date).toLocaleDateString('id-ID')}</td>
                <td><span class="status-approved">Selesai</span></td>
            </tr>
        `).join('');
    }
}

// Load rewards management
function loadRewardsManagement() {
    const rewards = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_REWARDS) || getDefaultRewards());
    const rewardsTable = document.getElementById('rewardsTable');
    
    if (rewards.length === 0) {
        rewardsTable.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem;">Belum ada rewards</td></tr>';
    } else {
        rewardsTable.innerHTML = rewards.map(reward => `
            <tr>
                <td>${escapeHtml(reward.title)}</td>
                <td>${escapeHtml(reward.description)}</td>
                <td>${reward.cost} poin</td>
                <td>
                    <span class="${reward.status === 'active' ? 'status-approved' : 'status-rejected'}">
                        ${reward.status === 'active' ? 'Aktif' : 'Nonaktif'}
                    </span>
                </td>
                <td>
                    <button class="btn-edit" onclick="editReward('${reward.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteReward('${reward.id}')">Hapus</button>
                </td>
            </tr>
        `).join('');
    }
}

// Product management functions
function approveProduct(productId) {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex !== -1) {
        products[productIndex].status = 'approved';
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
        alert('Produk berhasil disetujui!');
        loadProductsManagement();
        loadDashboard();
    }
}

function rejectProduct(productId) {
    if (confirm('Apakah Anda yakin ingin menolak produk ini?')) {
        const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex !== -1) {
            products[productIndex].status = 'rejected';
            localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
            alert('Produk telah ditolak.');
            loadProductsManagement();
            loadDashboard();
        }
    }
}

function editProduct(productId) {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        const newPrice = prompt('Masukkan harga baru (per liter):', product.price);
        if (newPrice && !isNaN(newPrice)) {
            product.price = parseFloat(newPrice);
            localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
            alert('Harga produk berhasil diupdate!');
            loadProductsManagement();
        }
    }
}

function deleteProduct(productId) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
        const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
        const filteredProducts = products.filter(p => p.id !== productId);
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(filteredProducts));
        alert('Produk berhasil dihapus!');
        loadProductsManagement();
        loadDashboard();
    }
}

// User management functions
function deactivateUser(userEmail) {
    if (confirm('Apakah Anda yakin ingin menonaktifkan user ini?')) {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
        const userIndex = users.findIndex(u => u.email === userEmail);
        
        if (userIndex !== -1) {
            users[userIndex].status = 'inactive';
            localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
            alert('User berhasil dinonaktifkan!');
            loadUsersManagement();
        }
    }
}

function activateUser(userEmail) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
    const userIndex = users.findIndex(u => u.email === userEmail);
    
    if (userIndex !== -1) {
        users[userIndex].status = 'active';
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
        alert('User berhasil diaktifkan!');
        loadUsersManagement();
    }
}

// Reward management functions
function showAddRewardModal() {
    document.getElementById('rewardModalTitle').textContent = 'Tambah Reward Baru';
    document.getElementById('rewardForm').reset();
    document.getElementById('rewardId').value = '';
    document.getElementById('rewardModal').style.display = 'block';
}

function closeRewardModal() {
    document.getElementById('rewardModal').style.display = 'none';
}

function editReward(rewardId) {
    const rewards = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_REWARDS) || getDefaultRewards());
    const reward = rewards.find(r => r.id === rewardId);
    
    if (reward) {
        document.getElementById('rewardModalTitle').textContent = 'Edit Reward';
        document.getElementById('rewardId').value = reward.id;
        document.getElementById('rewardName').value = reward.title;
        document.getElementById('rewardDescription').value = reward.description;
        document.getElementById('rewardPoints').value = reward.cost;
        document.getElementById('rewardStatus').value = reward.status;
        document.getElementById('rewardModal').style.display = 'block';
    }
}

function deleteReward(rewardId) {
    if (confirm('Apakah Anda yakin ingin menghapus reward ini?')) {
        const rewards = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_REWARDS) || getDefaultRewards());
        const filteredRewards = rewards.filter(r => r.id !== rewardId);
        localStorage.setItem(STORAGE_KEY_ADMIN_REWARDS, JSON.stringify(filteredRewards));
        alert('Reward berhasil dihapus!');
        loadRewardsManagement();
    }
}

// Handle reward form submission
document.getElementById('rewardForm').addEventListener('submit', function(e) {
    e.preventDefault();
    saveReward();
});

function saveReward() {
    const rewardId = document.getElementById('rewardId').value;
    const name = document.getElementById('rewardName').value;
    const description = document.getElementById('rewardDescription').value;
    const points = parseInt(document.getElementById('rewardPoints').value);
    const status = document.getElementById('rewardStatus').value;

    const rewards = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_REWARDS) || getDefaultRewards());

    if (rewardId) {
        // Edit existing reward
        const rewardIndex = rewards.findIndex(r => r.id === rewardId);
        if (rewardIndex !== -1) {
            rewards[rewardIndex] = {
                ...rewards[rewardIndex],
                title: name,
                description: description,
                cost: points,
                status: status
            };
        }
    } else {
        // Add new reward
        const newReward = {
            id: 'reward_' + Date.now(),
            title: name,
            description: description,
            cost: points,
            status: status
        };
        rewards.push(newReward);
    }

    localStorage.setItem(STORAGE_KEY_ADMIN_REWARDS, JSON.stringify(rewards));
    closeRewardModal();
    loadRewardsManagement();
    alert('Reward berhasil disimpan!');
}

// Utility functions
function getDefaultRewards() {
    return [
        {
            id: 'voucher10k',
            title: 'Voucher Rp 10.000',
            description: 'Voucher belanja senilai Rp 10.000',
            cost: 100,
            status: 'active'
        },
        {
            id: 'voucher25k',
            title: 'Voucher Rp 25.000',
            description: 'Voucher belanja senilai Rp 25.000',
            cost: 250,
            status: 'active'
        },
        {
            id: 'voucher50k',
            title: 'Voucher Rp 50.000',
            description: 'Voucher belanja senilai Rp 50.000',
            cost: 500,
            status: 'active'
        }
    ];
}

function numberWithCommas(x) {
    if (x === undefined || x === null) return '';
    const n = typeof x === 'number' ? x : parseFloat(String(x).replace(/[^\d.-]/g, ''));
    if (isNaN(n)) return String(x);
    return n.toLocaleString('id-ID');
}

function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Logout
function logout() {
    sessionStorage.removeItem('jelantah_current_user');
    localStorage.removeItem('jelantah_current_user');
    window.location.href = 'auth.html';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('rewardModal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}