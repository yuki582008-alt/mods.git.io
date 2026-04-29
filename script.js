// ==================== FIREBASE CONFIG ====================
// ⚠️ GANTI DENGAN CREDENTIAL FIREBASE ANDA!
// Ikuti langkah di: https://console.firebase.google.com

const firebaseConfig = {
    apiKey: "AIzaSyDummy1234567890DummyKeyForTesting",
    authDomain: "minecraft-addons-hub.firebaseapp.com",
    databaseURL: "https://minecraft-addons-hub-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "minecraft-addons-hub",
    storageBucket: "minecraft-addons-hub.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456"
};

// Firebase initialization
let firebaseInitialized = false;
let db = null;

function initializeFirebase() {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
        firebaseInitialized = true;
        console.log('✅ Firebase initialized successfully');
        return true;
    } catch (error) {
        console.warn('⚠️ Firebase init warning:', error.message);
        console.log('💡 Hint: Update firebaseConfig dengan credentials Anda untuk enable cloud sync');
        firebaseInitialized = false;
        return false;
    }
}

// Sync data ke Firebase
async function syncToFirebase() {
    if (!firebaseInitialized || !db) return false;
    
    try {
        await db.ref('contents').set(contents);
        console.log('✅ Data synced to Firebase');
        return true;
    } catch (error) {
        console.error('❌ Firebase sync error:', error);
        return false;
    }
}

// Load data dari Firebase
async function loadFromFirebase() {
    if (!firebaseInitialized || !db) return false;
    
    try {
        const snapshot = await db.ref('contents').get();
        if (snapshot.exists()) {
            contents = snapshot.val() || [];
            localStorage.setItem('minecraftContents', JSON.stringify(contents));
            console.log('✅ Data loaded from Firebase:', contents.length, 'items');
            return true;
        }
        return false;
    } catch (error) {
        console.error('❌ Firebase load error:', error);
        return false;
    }
}

// Real-time sync listener
function setupRealtimeSync() {
    if (!firebaseInitialized || !db) return;
    
    try {
        db.ref('contents').on('value', (snapshot) => {
            if (snapshot.exists()) {
                const remoteData = snapshot.val();
                const localData = JSON.stringify(contents);
                const remoteDataString = JSON.stringify(remoteData);
                
                // Hanya update jika data berbeda
                if (localData !== remoteDataString) {
                    contents = remoteData;
                    localStorage.setItem('minecraftContents', JSON.stringify(contents));
                    console.log('🔄 Real-time update:', contents.length, 'items');
                    
                    // Re-render all rooms
                    if (currentRoomFilter) {
                        renderRoomContent(currentRoomFilter);
                    }
                }
            }
        });
        console.log('✅ Real-time sync listener active');
    } catch (error) {
        console.warn('⚠️ Real-time sync setup warning:', error.message);
    }
}

// ==================== DATA STORAGE ====================
// Data storage dengan error handling
let contents = [];
let currentSearchFilter = '';
let currentRoomFilter = '';
let currentVersionFilter = '';
let currentPage = {};
const ITEMS_PER_PAGE = 6;

// Initialize data dari localStorage dengan error handling
function initializeData() {
    try {
        contents = JSON.parse(localStorage.getItem('minecraftContents')) || [];
    } catch (error) {
        console.error('❌ Error membaca localStorage:', error);
        contents = [];
        alert('⚠️ Error membaca data. Data direset ke kosong.');
    }
}

// Room system
const rooms = {
    home: 'room-home',
    addons: 'room-addons',
    maps: 'room-maps',
    skins: 'room-skins',
    resource: 'room-resource',
    upload: 'room-upload'
};

const roomTitles = {
    home: 'Beranda',
    addons: 'Addons',
    maps: 'Maps',
    skins: 'Skins',
    resource: 'Resource Packs',
    upload: 'Upload Konten'
};

// Initialize SPA
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize Firebase
    initializeFirebase();
    
    // Load dari Firebase jika tersedia, otherwise gunakan localStorage
    const loadedFromFirebase = await loadFromFirebase();
    
    if (!loadedFromFirebase) {
        // Fallback ke localStorage
        initializeData();
    }
    
    // Setup real-time sync jika Firebase berhasil
    if (firebaseInitialized) {
        setupRealtimeSync();
    }
    
    // Initialize UI
    initRoomSystem();
    initSearchSystem();
    setupUploadForm();
    renderAllRooms();
    setupMobileMenu();
    setupDetailModal();
    
    // Show sync status
    showSyncStatus();
});

// Search system
function initSearchSystem() {
    // Global search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            currentSearchFilter = e.target.value.toLowerCase();
            if (currentRoomFilter) {
                currentPage[currentRoomFilter] = 0;
                renderRoomContent(currentRoomFilter);
            }
        });
    }

    // Per-room search
    document.querySelectorAll('.room-search').forEach(input => {
        input.addEventListener('input', function(e) {
            currentSearchFilter = e.target.value.toLowerCase();
            if (currentRoomFilter) {
                currentPage[currentRoomFilter] = 0;
                renderRoomContent(currentRoomFilter);
            }
        });
    });

    // Version filter
    document.querySelectorAll('.version-filter').forEach(select => {
        select.addEventListener('change', function(e) {
            currentVersionFilter = e.target.value;
            if (currentRoomFilter) {
                currentPage[currentRoomFilter] = 0;
                renderRoomContent(currentRoomFilter);
            }
        });
    });
}

// Room navigation system
function initRoomSystem() {
    // Navbar links
    document.querySelectorAll('.nav-link[data-room]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            switchRoom(this.dataset.room);
        });
    });

    // Category cards
    document.querySelectorAll('.category-card[data-room]').forEach(card => {
        card.addEventListener('click', function() {
            switchRoom(this.dataset.room);
        });
    });

    // Hero buttons
    document.querySelectorAll('[data-room]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            switchRoom(this.dataset.room);
        });
    });
}

function switchRoom(roomKey) {
    try {
        // Update filters
        currentRoomFilter = roomKey;
        currentSearchFilter = '';
        currentVersionFilter = '';
        currentPage[roomKey] = 0;
        
        // Update active nav
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector(`[data-room="${roomKey}"].nav-link`);
        if (activeLink) activeLink.classList.add('active');
        
        // Hide all rooms
        document.querySelectorAll('.room').forEach(room => room.classList.remove('active'));
        
        // Show target room
        const targetRoom = document.getElementById(`room-${roomKey}`);
        if (targetRoom) {
            targetRoom.classList.add('active');
        }
        
        // Clear search inputs
        document.querySelectorAll('.room-search, .version-filter').forEach(input => {
            input.value = '';
        });
        const globalSearch = document.getElementById('searchInput');
        if (globalSearch) globalSearch.value = '';
        
        // Update room indicator
        document.getElementById('currentRoom').textContent = `Ruangan: ${roomTitles[roomKey]}`;
        
        // Render content if content room
        if (roomKey !== 'home' && roomKey !== 'upload') {
            renderRoomContent(roomKey);
        }
        
        // Close mobile menu
        document.querySelector('.nav-menu').classList.remove('active');
        document.querySelector('.hamburger').classList.remove('active');
    } catch (error) {
        console.error('❌ Error switching room:', error);
    }
}

// Render content for specific room dengan filtering dan pagination
function renderRoomContent(roomKey) {
    try {
        // Filter by category
        let filteredContents = contents.filter(item => item.category === roomKey);
        
        // Filter by search
        if (currentSearchFilter) {
            filteredContents = filteredContents.filter(item =>
                item.title.toLowerCase().includes(currentSearchFilter) ||
                (item.description && item.description.toLowerCase().includes(currentSearchFilter))
            );
        }
        
        // Filter by version
        if (currentVersionFilter) {
            filteredContents = filteredContents.filter(item =>
                !item.version || item.version === currentVersionFilter || item.version === ''
            );
        }
        
        const gridId = `${roomKey}Grid`;
        const pageInfoId = `${roomKey}PageInfo`;
        const paginationId = `${roomKey}Pagination`;
        const grid = document.getElementById(gridId);
        
        grid.innerHTML = '';
        
        if (filteredContents.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox" style="font-size: 4rem; color: #94a3b8; margin-bottom: 1rem;"></i>
                    <h3>Belum ada konten</h3>
                    <p>${currentSearchFilter ? 'Tidak ada hasil pencarian' : 'Masuk ke <strong>Ruangan Upload</strong> untuk menambahkan konten pertama!'}</p>
                    ${!currentSearchFilter ? `
                        <button class="btn btn-primary" onclick="switchRoom('upload')">
                            <i class="fas fa-upload"></i> Upload Sekarang
                        </button>
                    ` : ''}
                </div>
            `;
            if (document.getElementById(pageInfoId)) {
                document.getElementById(pageInfoId).innerHTML = '';
            }
            if (document.getElementById(paginationId)) {
                document.getElementById(paginationId).innerHTML = '';
            }
            return;
        }
        
        // Pagination
        if (!currentPage[roomKey]) currentPage[roomKey] = 0;
        const totalPages = Math.ceil(filteredContents.length / ITEMS_PER_PAGE);
        const start = currentPage[roomKey] * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const pageContents = filteredContents.slice(start, end);
        
        // Render page info
        const pageInfoEl = document.getElementById(pageInfoId);
        if (pageInfoEl) {
            pageInfoEl.innerHTML = `<p class="page-info">Menampilkan ${start + 1}-${Math.min(end, filteredContents.length)} dari ${filteredContents.length} konten</p>`;
        }
        
        // Render cards
        pageContents.forEach(item => {
            const card = createContentCard(item);
            grid.appendChild(card);
        });
        
        // Render pagination buttons
        const paginationEl = document.getElementById(paginationId);
        if (paginationEl && totalPages > 1) {
            let paginationHTML = '<div class="pagination-buttons">';
            
            if (currentPage[roomKey] > 0) {
                paginationHTML += `<button class="page-btn" onclick="changePage('${roomKey}', ${currentPage[roomKey] - 1})">
                    <i class="fas fa-chevron-left"></i> Sebelumnya
                </button>`;
            }
            
            for (let i = 0; i < totalPages; i++) {
                paginationHTML += `<button class="page-btn ${i === currentPage[roomKey] ? 'active' : ''}" onclick="changePage('${roomKey}', ${i})">
                    ${i + 1}
                </button>`;
            }
            
            if (currentPage[roomKey] < totalPages - 1) {
                paginationHTML += `<button class="page-btn" onclick="changePage('${roomKey}', ${currentPage[roomKey] + 1})">
                    Selanjutnya <i class="fas fa-chevron-right"></i>
                </button>`;
            }
            
            paginationHTML += '</div>';
            paginationEl.innerHTML = paginationHTML;
        }
    } catch (error) {
        console.error('❌ Error rendering room content:', error);
    }
}

// Change page
function changePage(roomKey, pageNum) {
    currentPage[roomKey] = pageNum;
    renderRoomContent(roomKey);
    // Scroll to top
    document.getElementById(`room-${roomKey}`).scrollIntoView({ behavior: 'smooth' });
}

// Create content card
function createContentCard(item) {
    const card = document.createElement('div');
    card.className = 'content-card';
    
    const imageSrc = item.thumbnail || `https://via.placeholder.com/320x200/4ade80/ffffff?text=${encodeURIComponent(item.title.substring(0, 15))}`;
    const versionText = item.version || 'All Versions';
    
    card.innerHTML = `
        <img src="${imageSrc}" alt="${item.title}" onerror="this.src='https://via.placeholder.com/320x200/4ade80/ffffff?text=Minecraft+Content'">
        <div class="content-card-body">
            <h3>${item.title}</h3>
            <p><strong>Minecraft ${versionText}</strong></p>
            ${item.description ? `<p class="description">${item.description.substring(0, 80)}${item.description.length > 80 ? '...' : ''}</p>` : ''}
            <div style="display: flex; gap: 1rem; margin-top: 1rem; font-size: 0.9rem; color: #666;">
                <span><i class="fas fa-calendar"></i> ${item.date}</span>
                <span><i class="fas fa-download"></i> ${item.downloads || 0}</span>
            </div>
            <div class="card-buttons">
                <button class="view-detail-btn" onclick="showDetail(${item.id})">
                    <i class="fas fa-eye"></i> Lihat Detail
                </button>
                <button class="download-btn" onclick="downloadFile(${item.id})">
                    <i class="fas fa-download"></i> Download
                </button>
            </div>
        </div>
    `;
    return card;
}

// Render all rooms on init
function renderAllRooms() {
    Object.keys(rooms).forEach(roomKey => {
        if (roomKey !== 'home' && roomKey !== 'upload') {
            currentPage[roomKey] = 0;
            renderRoomContent(roomKey);
        }
    });
}

// Show detail modal
function showDetail(itemId) {
    try {
        const item = contents.find(c => c.id === itemId);
        if (!item) {
            alert('Konten tidak ditemukan');
            return;
        }
        
        document.getElementById('modalTitle').textContent = item.title;
        document.getElementById('modalImage').src = item.thumbnail || `https://via.placeholder.com/400x300/4ade80/ffffff?text=${encodeURIComponent(item.title)}`;
        document.getElementById('modalCategory').textContent = roomTitles[item.category];
        document.getElementById('modalVersion').textContent = item.version || 'All Versions';
        document.getElementById('modalDate').textContent = item.date;
        document.getElementById('modalDownloads').textContent = item.downloads || 0;
        document.getElementById('modalDescription').textContent = item.description || 'Tidak ada deskripsi';
        
        // Set button handlers
        document.getElementById('modalDownloadBtn').onclick = () => downloadFile(itemId);
        document.getElementById('modalDeleteBtn').onclick = () => deleteContent(itemId);
        
        // Show modal
        document.getElementById('detailModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    } catch (error) {
        console.error('❌ Error showing detail:', error);
    }
}

// Delete content
function deleteContent(itemId) {
    try {
        if (confirm('⚠️ Yakin ingin menghapus konten ini?')) {
            contents = contents.filter(item => item.id !== itemId);
            localStorage.setItem('minecraftContents', JSON.stringify(contents));
            
            // Sync ke Firebase
            syncToFirebase();
            
            // Close modal
            closeDetailModal();
            
            // Re-render
            renderAllRooms();
            alert('✅ Konten berhasil dihapus!');
        }
    } catch (error) {
        console.error('❌ Error deleting content:', error);
        alert('❌ Error menghapus konten');
    }
}

// Setup detail modal
function setupDetailModal() {
    const modal = document.getElementById('detailModal');
    const closeBtn = document.querySelector('.close-modal');
    
    closeBtn.addEventListener('click', closeDetailModal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeDetailModal();
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeDetailModal();
        }
    });
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Setup upload form
function setupUploadForm() {
    const uploadForm = document.getElementById('uploadForm');
    if (!uploadForm) return;
    
    uploadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        try {
            const formData = {
                id: Date.now(),
                title: document.getElementById('title').value.trim(),
                category: document.getElementById('category').value,
                version: document.getElementById('version').value,
                downloadLink: document.getElementById('downloadLink').value.trim(),
                description: document.getElementById('description').value.trim(),
                thumbnail: document.getElementById('thumbnail').value.trim() || `https://via.placeholder.com/320x200/4ade80/ffffff?text=${encodeURIComponent(document.getElementById('title').value.substring(0, 15))}`,
                date: new Date().toLocaleDateString('id-ID'),
                downloads: 0
            };
            
            // Validasi
            if (!formData.title || !formData.downloadLink) {
                alert('⚠️ Judul dan Link Download harus diisi!');
                return;
            }
            
            if (!/^https?:\/\/.+/.test(formData.downloadLink)) {
                alert('⚠️ Link Download harus URL yang valid!');
                return;
            }
            
            contents.unshift(formData);
            localStorage.setItem('minecraftContents', JSON.stringify(contents));
            
            // Sync ke Firebase
            syncToFirebase();
            
            // Reset form
            this.reset();
            
            // Success message
            alert('🎉 Konten berhasil diunggah ke ruangan ' + roomTitles[formData.category] + '!');
            
            // Switch back to content room
            switchRoom(formData.category);
        } catch (error) {
            console.error('❌ Error uploading:', error);
            alert('❌ Error mengunggah konten');
        }
    });
}

// Download function
function downloadFile(itemId) {
    try {
        const item = contents.find(c => c.id === itemId);
        if (!item) {
            alert('Konten tidak ditemukan');
            return;
        }
        
        window.open(item.downloadLink, '_blank');
        
        // Update download count
        item.downloads = (item.downloads || 0) + 1;
        localStorage.setItem('minecraftContents', JSON.stringify(contents));
        
        // Sync ke Firebase
        syncToFirebase();
        
        renderAllRooms();
    } catch (error) {
        console.error('❌ Error downloading:', error);
        alert('❌ Error mendownload konten');
    }
}

// Mobile menu
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!hamburger || !navMenu) return;
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking a link
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Show sync status indicator
function showSyncStatus() {
    const indicator = document.createElement('div');
    indicator.id = 'syncStatus';
    indicator.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 50px;
        font-size: 0.9rem;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        backdrop-filter: blur(10px);
        animation: slideInRight 0.3s ease-out;
    `;
    
    if (firebaseInitialized) {
        indicator.textContent = '☁️ Cloud Sync Active';
        indicator.style.background = 'rgba(74, 222, 128, 0.9)';
        indicator.style.color = 'white';
    } else {
        indicator.textContent = '📱 Local Storage Only';
        indicator.style.background = 'rgba(226, 232, 240, 0.9)';
        indicator.style.color = '#333';
    }
    
    document.body.appendChild(indicator);
    
    // Auto remove setelah 4 detik
    setTimeout(() => {
        indicator.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => indicator.remove(), 300);
    }, 4000);
}