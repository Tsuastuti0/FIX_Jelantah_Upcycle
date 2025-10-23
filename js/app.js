// ---------- Auth helpers (Local Storage) ----------
const STORAGE_KEY_CURRENT = 'jelantah_current_user';
const STORAGE_KEY_USERS = 'jelantah_users';
const STORAGE_KEY_PRODUCTS = 'jelantah_products';
const STORAGE_KEY_TRANSACTIONS = 'jelantah_transactions';
const STORAGE_KEY_TRACKING = 'jelantah_tracking_codes';

function getCurrentUser() {
  try { 
    // Priority: sessionStorage (current session)
    const sessionUser = sessionStorage.getItem(STORAGE_KEY_CURRENT);
    if (sessionUser) return JSON.parse(sessionUser);
    
    // Fallback: localStorage (persistent login)
    return JSON.parse(localStorage.getItem(STORAGE_KEY_CURRENT) || 'null'); 
  }
  catch (e) { 
    console.warn('getCurrentUser parse error', e); 
    return null; 
  }
}

function setCurrentUser(userObj) {
  if (!userObj) {
    sessionStorage.removeItem(STORAGE_KEY_CURRENT);
    localStorage.removeItem(STORAGE_KEY_CURRENT);
  } else {
    // Save in sessionStorage (primary)
    sessionStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(userObj));
    // Backup in localStorage
    localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(userObj));
  }
}

// Initialize data storage
function initializeData() {
  if (!localStorage.getItem(STORAGE_KEY_PRODUCTS)) {
    const initialProducts = [
      {
        id: 'product1',
        productName: 'Minyak Jelantah Berkualitas Tinggi',
        price: 8000,
        location: 'Jakarta Selatan',
        description: 'Minyak jelantah dari rumah makan dengan kualitas terjamin, sudah disaring dan bebas kontaminan.',
        quantity: 50,
        seller: 'Rumah Makan Padang',
        qualityScore: 95,
        txHash: '0x1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x5y6z',
        createdAt: new Date().toISOString()
      },
      {
        id: 'product2',
        productName: 'Bulk Minyak Jelantah Restaurant',
        price: 6500,
        location: 'Jakarta Selatan',
        description: 'Minyak jelantah dalam jumlah besar dari restaurant chain, cocok untuk pengolahan biodiesel.',
        quantity: 200,
        seller: 'KFC Kemang',
        qualityScore: 88,
        txHash: '0x4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x5y6z1a2b',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(initialProducts));
  }

  if (!localStorage.getItem(STORAGE_KEY_TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEY_TRACKING)) {
    localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify([]));
  }
}

// Update header / points / user UI
function updateUserUI() {
  const u = getCurrentUser();
  const emailEl = document.getElementById('userEmail');
  const pointsEl = document.getElementById('userPoints');
  const welcomeRole = document.getElementById('welcomeRole');
  const logoutBtn = document.getElementById('logoutBtn');

  if (u && u.email) {
    if (emailEl) emailEl.textContent = u.email;
    if (pointsEl) pointsEl.textContent = `${u.points !== undefined ? u.points : 0} pts`;
    if (welcomeRole) welcomeRole.textContent = u.role || 'User';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
  } else {
    if (emailEl) emailEl.textContent = 'user@jelantah.com';
    if (pointsEl) pointsEl.textContent = '0 pts';
    if (welcomeRole) welcomeRole.textContent = 'User';
    if (logoutBtn) logoutBtn.style.display = 'none';
  }
}

// ---------- small utilities ----------
function numberWithCommas(x){
  if(x === undefined || x === null) return '';
  const n = typeof x === 'number' ? x : parseFloat(String(x).replace(/[^\d.-]/g,''));
  if (isNaN(n)) return String(x);
  return n.toLocaleString('id-ID');
}

function escapeHtml(s){ 
  if(!s) return ''; 
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); 
}

// Generate blockchain hash
function generateBlockchainHash() {
  return '0x' + Math.random().toString(16).substring(2, 64) + Math.random().toString(16).substring(2, 64);
}

// Generate tracking code
function generateTrackingCode() {
  return 'JC-' + new Date().getFullYear() + '-' + (Math.floor(Math.random() * 900000) + 100000);
}

// ---------- Page navigation ----------
// ---------- Page navigation ----------
function showPage(pageName){
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => p.classList.remove('active'));

  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(i => i.classList.remove('active'));

  const target = document.getElementById(pageName);
  if (!target) return;
  target.classList.add('active');

  // set nav active
  Array.from(navItems).forEach(item => {
    if (item.textContent.toLowerCase().includes(pageName.replace('-',' '))) {
      item.classList.add('active');
    }
  });

  // Load specific page content
  if (pageName === 'beli-minyak') loadProducts();
  if (pageName === 'tracking') updateMyTrackingCodes();
  if (pageName === 'beranda') {
    setTimeout(initializeCharts, 100);
    // Update stats
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');
    
    document.getElementById('totalTransactions').textContent = transactions.length;
    document.getElementById('activeSellers').textContent = new Set(products.map(p => p.seller)).size;
    
    const totalOilSold = transactions.reduce((sum, tx) => sum + (tx.quantity || 0), 0);
    document.getElementById('totalOilSold').textContent = numberWithCommas(totalOilSold) + 'L';
  }
}

// ---------- Logout ----------
function logout(){
  // Clear all storage
  setCurrentUser(null);
  
  // Redirect to auth page
  window.location.href = 'auth.html';
}

// ---------- Products: load & render ----------
let productsCache = [];

function loadProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  
  grid.innerHTML = '<p style="text-align:center;padding:2rem">⏳ Memuat produk...</p>';
  
  try {
    // Load from localStorage
    productsCache = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    
    grid.innerHTML = '';
    
    if (productsCache.length === 0) {
      grid.innerHTML = `<p style="color:#666; text-align:center; padding:2rem">Belum ada produk tersedia. Silakan daftarkan minyak jelantah di halaman Jual Minyak.</p>`;
      return;
    }
    
    // Render products
    productsCache.forEach(p => {
      const priceLabel = p.price ? `Rp ${numberWithCommas(p.price)}/L` : '-';
      const qualityScore = p.qualityScore || Math.floor(Math.random() * 20) + 80;
      const carbonCredits = (qualityScore / 100 * 5).toFixed(1);
      
      const el = document.createElement('div');
      el.className = 'product-card';
      el.dataset.location = p.location || '';
      el.dataset.grade = qualityScore > 90 ? 'A' : (qualityScore > 80 ? 'B' : 'C');
      el.innerHTML = `
      <div class="product-image">🛢️</div>
      <div class="product-info">
        <div class="seller-info">
          <div class="seller-avatar">${p.seller ? p.seller.substring(0, 2).toUpperCase() : 'SL'}</div>
          <div>
            <strong>${escapeHtml(p.seller || 'Seller')}</strong>
            <div style="font-size:0.8rem;color:#666">${escapeHtml(p.location || '')} • ⭐ ${(qualityScore / 20).toFixed(1)}</div>
          </div>
        </div>
        <div class="product-title">${escapeHtml(p.productName)}</div>
        <div class="quality-badges">
          <span class="badge">${p.quantity > 100 ? 'Bulk' : 'Standard'}</span>
          <span class="badge">Verified</span>
        </div>
        <div class="product-description">${escapeHtml(p.description)}</div>
        <div class="product-price">${priceLabel}</div>
        <div class="blockchain-info">
          <h4>🔗 Blockchain Info</h4>
          <p><strong>Hash:</strong> ${escapeHtml(String(p.txHash || generateBlockchainHash()).slice(0, 16))}...</p>
          <p><strong>Quality Score:</strong> ${qualityScore}/100</p>
          <p><strong>Carbon Credits:</strong> ${carbonCredits} kg CO₂</p>
        </div>
        <button class="btn-primary" onclick="buyProduct('${escapeHtml(p.id)}')">
          🛒 Beli Sekarang
        </button>
      </div>
`     ;
      grid.appendChild(el);
    });
  } catch (e) {
    console.error(e);
    grid.innerHTML = `<p style="color:red; text-align:center; padding:2rem">Gagal memuat produk: ${escapeHtml(e.message)}</p>`;
  }
}

// Filter products
function filterProducts() {
  const searchTerm = document.getElementById('searchFilter').value.toLowerCase();
  const productCards = document.querySelectorAll('.product-card');
  
  productCards.forEach(card => {
    const title = card.querySelector('.product-title').textContent.toLowerCase();
    const location = card.dataset.location.toLowerCase();
    const grade = card.dataset.grade.toLowerCase();
    
    if (title.includes(searchTerm) || location.includes(searchTerm) || grade.includes(searchTerm)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// Fungsi untuk mengelola upload file
document.addEventListener('DOMContentLoaded', function() {
  const fileInput = document.getElementById('fileInput');
  const fileUploadBtn = document.getElementById('fileUploadBtn');
  const fileUploadArea = document.getElementById('fileUploadArea');
  const filePreviewContainer = document.getElementById('filePreviewContainer');
  
  // Ketika tombol "Pilih Foto" diklik
  fileUploadBtn.addEventListener('click', function() {
    fileInput.click();
  });
  
  // Ketika area upload diklik
  fileUploadArea.addEventListener('click', function(e) {
    if (e.target !== fileUploadBtn) {
      fileInput.click();
    }
  });
  
  // Ketika file dipilih
  fileInput.addEventListener('change', function() {
    handleFiles(this.files);
  });
  
  // Drag and drop functionality
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, preventDefaults, false);
  });
  
  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }
  
  ['dragenter', 'dragover'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, highlight, false);
  });
  
  ['dragleave', 'drop'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, unhighlight, false);
  });
  
  function highlight() {
    fileUploadArea.classList.add('dragover');
  }
  
  function unhighlight() {
    fileUploadArea.classList.remove('dragover');
  }
  
  fileUploadArea.addEventListener('drop', handleDrop, false);
  
  function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
  }
  
  function handleFiles(files) {
    if (files.length > 0) {
      filePreviewContainer.innerHTML = '';
      filePreviewContainer.style.display = 'block';
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
          createFilePreview(file);
        }
      }
    }
  }
  
  function createFilePreview(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      const previewItem = document.createElement('div');
      previewItem.className = 'file-preview';
      
      previewItem.innerHTML = `
        <div class="file-preview-icon">🖼️</div>
        <div class="file-preview-info">
          <div class="file-preview-name">${file.name}</div>
          <div class="file-preview-size">${formatFileSize(file.size)}</div>
        </div>
        <button type="button" class="file-remove-btn" onclick="removeFilePreview(this)">×</button>
      `;
      
      filePreviewContainer.appendChild(previewItem);
    };
    
    reader.readAsDataURL(file);
  }
  
  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  // Fungsi global untuk menghapus preview file
  window.removeFilePreview = function(button) {
    const previewItem = button.parentNode;
    previewItem.remove();
    
    // Jika tidak ada preview file lagi, sembunyikan container
    if (filePreviewContainer.children.length === 0) {
      filePreviewContainer.style.display = 'none';
    }
  };
});

// Buy product
function buyProduct(productId){
  const user = getCurrentUser();
  if (!user) {
    alert('Silakan login terlebih dahulu!');
    window.location.href = 'auth.html';
    return;
  }
  
  const product = productsCache.find(p => p.id === productId);
  if (!product) {
    alert('Produk tidak ditemukan!');
    return;
  }
  
  const quantity = prompt(`Masukkan jumlah liter yang ingin dibeli (Tersedia: ${product.quantity}L):`, '1');
  if (!quantity) return;
  
  const qty = parseInt(quantity);
  if (isNaN(qty) || qty <= 0) {
    alert('Jumlah harus angka positif!');
    return;
  }
  
  if (qty > product.quantity) {
    alert(`Stok tidak mencukupi! Hanya tersedia ${product.quantity}L.`);
    return;
  }
  
  const totalPrice = qty * product.price;
  const confirmBuy = confirm(`Konfirmasi pembelian:\n\n${product.productName}\n${qty}L x Rp ${numberWithCommas(product.price)} = Rp ${numberWithCommas(totalPrice)}\n\nLanjutkan?`);
  
  if (!confirmBuy) return;
  
  // Simulate blockchain transaction
  const txHash = generateBlockchainHash();
  const trackingCode = generateTrackingCode();
  
  // Update product quantity
  product.quantity -= qty;
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(productsCache));
  
  // Add transaction
  const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');
  transactions.push({
    id: 'tx_' + Date.now(),
    productId: product.id,
    productName: product.productName,
    buyer: user.email,
    seller: product.seller,
    quantity: qty,
    price: product.price,
    totalPrice: totalPrice,
    txHash: txHash,
    trackingCode: trackingCode,
    status: 'completed',
    date: new Date().toISOString()
  });
  localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  
  // Add tracking code
  const trackingCodes = JSON.parse(localStorage.getItem(STORAGE_KEY_TRACKING) || '[]');
  trackingCodes.push({
    code: trackingCode,
    product: product.productName,
    seller: product.seller,
    quantity: qty,
    status: 'Processing',
    date: new Date().toLocaleDateString('id-ID'),
    txHash: txHash
  });
  localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify(trackingCodes));
  
  // Award points to user
  const pointsEarned = Math.floor(totalPrice / 1000); // 1 point per 1000 rupiah
  awardPointsToUser(user.email, pointsEarned);
  
  alert(`✅ Pembelian berhasil!\n\nTx Hash: ${txHash.slice(0, 16)}...\nTracking Code: ${trackingCode}\nAnda mendapatkan ${pointsEarned} poin!`);
  
  // Reload products
  loadProducts();
  updateMyTrackingCodes();
}

// Award points to user
function awardPointsToUser(email, points) {
  const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
  const userIndex = users.findIndex(u => u.email === email);
  
  if (userIndex !== -1) {
    users[userIndex].points = (users[userIndex].points || 0) + points;
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    
    // Update current user if it's the same user
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.email === email) {
      currentUser.points = users[userIndex].points;
      setCurrentUser(currentUser);
      updateUserUI();
    }
  }
}

// ---------- Tracking management ----------
function updateMyTrackingCodes(){
  const container = document.getElementById('myTrackingCodes');
  if (!container) return;
  
  const trackingCodes = JSON.parse(localStorage.getItem(STORAGE_KEY_TRACKING) || '[]');
  const currentUser = getCurrentUser();
  
  if (!currentUser) return;
  
  const userTrackingCodes = trackingCodes.filter(tc => 
    tc.buyer === currentUser.email || tc.seller === currentUser.email
  );
  
  if (userTrackingCodes.length === 0) {
    container.innerHTML = '<p style="color:#666; text-align:center; padding:2rem">Belum ada transaksi. Mulai jual atau beli minyak jelantah untuk mendapatkan kode tracking!</p>';
    return;
  }
  
  container.innerHTML = userTrackingCodes.map(item => `
    <div style="background:#f9f9f9;padding:1rem;border-radius:10px;margin-bottom:1rem;border-left:4px solid #4CAF50">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
        <strong style="color:#4CAF50">${escapeHtml(item.code)}</strong>
        <span style="background:#e8f5e8;color:#4CAF50;padding:4px 12px;border-radius:20px;font-size:0.8rem">${escapeHtml(item.status)}</span>
      </div>
      <div style="color:#666;font-size:0.9rem">
        <div>📦 ${escapeHtml(item.product)}</div>
        <div>👤 ${escapeHtml(item.seller)}</div>
        <div>📅 ${escapeHtml(item.date)}</div>
        ${item.txHash ? `<div>🔗 Tx: ${escapeHtml(String(item.txHash).slice(0, 16))}...</div>` : ''}
      </div>
    </div>
  `).join('');
}

// Track order
function trackOrder(){
  const code = document.getElementById('trackingCode')?.value?.trim();
  if (!code) return alert('Masukkan kode tracking!');
  
  const trackingCodes = JSON.parse(localStorage.getItem(STORAGE_KEY_TRACKING) || '[]');
  const trackingItem = trackingCodes.find(tc => tc.code === code);
  
  if (!trackingItem) {
    alert('❌ Kode tracking tidak ditemukan!');
    return;
  }
  
  const container = document.getElementById('myTrackingCodes');
  if (!container) return alert(`Tracking ditemukan:\n\nProduk: ${trackingItem.product}\nStatus: ${trackingItem.status}`);
  
  container.innerHTML = `
    <div style="padding:1rem;background:#e8f5e8;border-radius:10px">
      <h4 style="color:#4CAF50; margin-bottom: 1rem">🔍 Hasil Tracking: ${escapeHtml(trackingItem.code)}</h4>
      <p><strong>Produk:</strong> ${escapeHtml(trackingItem.product)}</p>
      <p><strong>Penjual:</strong> ${escapeHtml(trackingItem.seller)}</p>
      <p><strong>Status:</strong> ${escapeHtml(trackingItem.status)}</p>
      <p><strong>Tanggal:</strong> ${escapeHtml(trackingItem.date)}</p>
      ${trackingItem.txHash ? `<p><strong>Tx Hash:</strong> ${escapeHtml(trackingItem.txHash)}</p>` : ''}
    </div>
  `;
}

// ---------- Sell form ----------
function submitSellForm(){
  const user = getCurrentUser();
  
  if (!user) {
    alert('Silakan login terlebih dahulu!');
    window.location.href = 'auth.html';
    return;
  }
  
  try {
    const product = collectProductData();
    
    // Validasi foto produk
    const fileInput = document.getElementById('fileInput');
    if (!fileInput || fileInput.files.length === 0) {
      alert('Harap tambahkan foto produk!');
      return;
    }

    // Generate product ID and blockchain hash
    const productId = 'product_' + Date.now();
    const txHash = generateBlockchainHash();
    
    // Collect photo names
    const photoNames = [];
    for (let i = 0; i < fileInput.files.length; i++) {
      photoNames.push(fileInput.files[i].name);
    }
    
    const newProduct = {
      id: productId,
      productName: product.productName,
      price: parseFloat(product.price) || 0,
      location: product.location,
      description: product.description,
      quantity: parseFloat(product.quantity) || 0,
      seller: user.name || user.email,
      qualityScore: Math.floor(Math.random() * 20) + 80,
      txHash: txHash,
      photos: photoNames, // Add photos array
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
    products.push(newProduct);
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    
    // Generate tracking code for the seller
    const trackingCode = generateTrackingCode();
    const trackingCodes = JSON.parse(localStorage.getItem(STORAGE_KEY_TRACKING) || '[]');
    trackingCodes.push({
      code: trackingCode,
      product: newProduct.productName,
      seller: newProduct.seller,
      quantity: newProduct.quantity,
      status: 'Available for Sale',
      date: new Date().toLocaleDateString('id-ID'),
      txHash: txHash,
      photos: photoNames // Include photos in tracking
    });
    localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify(trackingCodes));
    
    let message = `✅ Produk berhasil didaftarkan!\n\nProduct ID: ${productId}\nTx Hash: ${txHash.slice(0, 16)}...\nTracking Code: ${trackingCode}`;
    
    if (photoNames.length > 0) {
      message += `\n\n📸 ${photoNames.length} foto berhasil diupload`;
    }
    
    alert(message);
    
    // Reset form
    document.getElementById('sellForm').reset();
    
  } catch (e) {
    alert('Gagal daftarkan produk: ' + (e.message || e));
    console.error(e);
  }
}

// Fungsi sederhana untuk handle file upload
function handleFileUpload() {
    const fileInput = document.getElementById('fileInput');
    
    fileInput.addEventListener('change', function() {
        const files = this.files;
        if (files.length > 0) {
            console.log(`✅ ${files.length} foto dipilih`);
            
            // Tampilkan nama file yang dipilih (opsional)
            let fileNames = [];
            for (let i = 0; i < files.length; i++) {
                fileNames.push(files[i].name);
            }
            console.log('File terpilih:', fileNames.join(', '));
        }
    });
}

// Update fungsi submitSellForm dengan validasi foto
function submitSellForm(){
    const user = getCurrentUser();
    
    if (!user) {
        alert('Silakan login terlebih dahulu!');
        window.location.href = 'auth.html';
        return;
    }
    
    try {
        const product = collectProductData();
        
        // Validasi foto produk - WAJIB
        const fileInput = document.getElementById('fileInput');
        if (!fileInput || fileInput.files.length === 0) {
            alert('❌ Harap tambahkan foto produk terlebih dahulu!');
            fileInput.focus();
            return;
        }

        // Generate product ID and blockchain hash
        const productId = 'product_' + Date.now();
        const txHash = generateBlockchainHash();
        
        // Collect photo names
        const photoNames = [];
        for (let i = 0; i < fileInput.files.length; i++) {
            photoNames.push(fileInput.files[i].name);
        }
        
        const newProduct = {
            id: productId,
            productName: product.productName,
            price: parseFloat(product.price) || 0,
            location: product.location,
            description: product.description,
            quantity: parseFloat(product.quantity) || 0,
            seller: user.name || user.email,
            qualityScore: Math.floor(Math.random() * 20) + 80,
            txHash: txHash,
            photos: photoNames,
            createdAt: new Date().toISOString()
        };

        // Save to localStorage
        const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
        products.push(newProduct);
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
        
        // Generate tracking code
        const trackingCode = generateTrackingCode();
        const trackingCodes = JSON.parse(localStorage.getItem(STORAGE_KEY_TRACKING) || '[]');
        trackingCodes.push({
            code: trackingCode,
            product: newProduct.productName,
            seller: newProduct.seller,
            quantity: newProduct.quantity,
            status: 'Available for Sale',
            date: new Date().toLocaleDateString('id-ID'),
            txHash: txHash,
            photos: photoNames
        });
        localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify(trackingCodes));
        
        let message = `✅ Produk berhasil didaftarkan!\n\nProduct ID: ${productId}\nTx Hash: ${txHash.slice(0, 16)}...\nTracking Code: ${trackingCode}`;
        
        if (photoNames.length > 0) {
            message += `\n\n📸 ${photoNames.length} foto berhasil diupload`;
        }
        
        alert(message);
        
        // Reset form
        document.getElementById('sellForm').reset();
        
    } catch (e) {
        alert('Gagal daftarkan produk: ' + (e.message || e));
        console.error(e);
    }
}

// Inisialisasi saat page load
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    updateUserUI();
    handleFileUpload(); // Tambahkan ini
    
    // ... kode lainnya tetap sama
});

function collectProductData(){
  const required = ['productName','quantity','price','location','description'];
  const out = {};
  for (const id of required) {
    const el = document.getElementById(id);
    if (!el) throw new Error('Field ' + id + ' tidak ditemukan');
    if (!el.value || !el.value.trim()) throw new Error('Field ' + id + ' harus diisi!');
    out[id] = el.value.trim();
  }
  return out;
}

// ---------- Rewards System ----------
function loadRewardsCatalog(){
  const rewards = [
    { id: 'voucher10k', title: 'Voucher Rp 10.000', description: 'Voucher belanja senilai Rp 10.000', cost: 100 },
    { id: 'voucher25k', title: 'Voucher Rp 25.000', description: 'Voucher belanja senilai Rp 25.000', cost: 250 },
    { id: 'voucher50k', title: 'Voucher Rp 50.000', description: 'Voucher belanja senilai Rp 50.000', cost: 500 },
    { id: 'discount5', title: 'Diskon 5%', description: 'Diskon 5% untuk pembelian berikutnya', cost: 300 },
    { id: 'freeshipping', title: 'Gratis Ongkir', description: 'Gratis ongkos kirim untuk pembelian berikutnya', cost: 200 }
  ];
  
  showRewardsModal(rewards);
}

function showRewardsModal(rewardsList) {
  const modal = document.getElementById('rewardsModal');
  const rewardsListEl = document.getElementById('rewardsList');
  const currentUser = getCurrentUser();
  
  if (!modal || !rewardsListEl || !currentUser) return;
  
  rewardsListEl.innerHTML = rewardsList.map(reward => `
    <div class="reward-item" style="border: 1px solid #e0e0e0; border-radius: 10px; padding: 1rem; margin-bottom: 1rem;">
      <h3 style="margin-bottom: 0.5rem;">${reward.title}</h3>
      <p style="color: #666; margin-bottom: 1rem;">${reward.description}</p>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-weight: bold; color: #4CAF50;">${reward.cost} pts</span>
        <button 
          class="btn-primary" 
          onclick="redeemReward('${reward.id}', ${reward.cost}, '${reward.title}')"
          ${(currentUser.points || 0) < reward.cost ? 'disabled' : ''}
          style="padding: 8px 16px; font-size: 0.9rem;"
        >
          ${(currentUser.points || 0) < reward.cost ? 'Poin Tidak Cukup' : 'Tukarkan'}
        </button>
      </div>
    </div>
  `).join('');
  
  modal.style.display = 'block';
}

function redeemReward(rewardId, cost, title) {
  const user = getCurrentUser();
  if (!user) {
    alert('Silakan login terlebih dahulu!');
    return;
  }
  
  if ((user.points || 0) < cost) {
    alert(`Poin tidak cukup! Anda memiliki ${user.points || 0} poin, butuh ${cost} poin.`);
    return;
  }
  
  const confirmRedeem = confirm(`Konfirmasi penukaran:\n\n${title}\nBiaya: ${cost} poin\n\nLanjutkan?`);
  if (!confirmRedeem) return;
  
  // Update user points
  const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
  const userIndex = users.findIndex(u => u.email === user.email);
  
  if (userIndex !== -1) {
    users[userIndex].points = (users[userIndex].points || 0) - cost;
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    
    // Update current user
    user.points = users[userIndex].points;
    setCurrentUser(user);
    updateUserUI();
    
    // Generate voucher code
    const voucherCode = 'VOUCHER-' + rewardId.toUpperCase() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    
    alert(`🎉 Penukaran berhasil!\n\n${title}\nKode Voucher: ${voucherCode}\nSisa poin: ${user.points}`);
    
    closeModalById('rewardsModal');
  }
}

// Modal utilities
function closeModalById(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
  }
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modals = document.getElementsByClassName('modal');
  for (let i = 0; i < modals.length; i++) {
    if (event.target == modals[i]) {
      modals[i].style.display = "none";
    }
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  initializeData();
  updateUserUI();
  
  // Check if user is logged in
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = 'auth.html';
    return;
  }
  
  // Update stats
  const products = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');
  const transactions = JSON.parse(localStorage.getItem(STORAGE_KEY_TRANSACTIONS) || '[]');
  
  document.getElementById('totalTransactions').textContent = transactions.length;
  document.getElementById('activeSellers').textContent = new Set(products.map(p => p.seller)).size;
  
  const totalOilSold = transactions.reduce((sum, tx) => sum + (tx.quantity || 0), 0);
  document.getElementById('totalOilSold').textContent = numberWithCommas(totalOilSold) + 'L';
  
  console.log('🚀 JelantahChain Marketplace Ready! (Local Storage)');
});