// Konfigurasi API (disimpan di localStorage)
let API_CONFIG = {
    baseUrl: 'https://www.neoapis.xyz/api/downloader/tiktok'
};

// Admin Configuration
const ADMIN_PASSWORD = 'admin123'; // Ganti password ini!
let isAdminLoggedIn = false;

// DOM Elements
const tiktokUrlInput = document.getElementById('tiktokUrl');
const downloadBtn = document.getElementById('downloadBtn');
const loading = document.getElementById('loading');
const result = document.getElementById('result');
const adminModal = document.getElementById('adminModal');
const adminPass = document.getElementById('adminPass');
const adminPanel = document.getElementById('adminPanel');
const newApiUrl = document.getElementById('newApiUrl');
const apiDisplay = document.getElementById('apiDisplay');

// Load API config on startup
loadApiConfig();

// Event Listeners
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        openAdminModal();
    }
});

tiktokUrlInput.addEventListener('paste', function() {
    setTimeout(() => {
        downloadBtn.disabled = !isValidTikTokUrl(tiktokUrlInput.value);
    }, 100);
});

// Functions
function loadApiConfig() {
    const savedConfig = localStorage.getItem('ttdownloader_api');
    if (savedConfig) {
        API_CONFIG = JSON.parse(savedConfig);
    }
    apiDisplay.textContent = API_CONFIG.baseUrl;
}

function saveApiConfig(config) {
    localStorage.setItem('ttdownloader_api', JSON.stringify(config));
    API_CONFIG = config;
    apiDisplay.textContent = API_CONFIG.baseUrl;
    alert('API berhasil diupdate!');
}

function isValidTikTokUrl(url) {
    const tiktokRegex = /tiktok\.com/;
    return tiktokRegex.test(url);
}

async function fetchTikTokData() {
    const url = tiktokUrlInput.value.trim();
    
    if (!isValidTikTokUrl(url)) {
        alert('❌ Masukkan link TikTok yang valid!');
        return;
    }

    // Show loading
    loading.classList.remove('hidden');
    result.classList.add('hidden');
    downloadBtn.disabled = true;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';

    try {
        const apiUrl = `${API_CONFIG.baseUrl}?url=${encodeURIComponent(url)}`;
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.status && data.result.code === 0) {
            displayResult(data.result.data);
        } else {
            throw new Error(data.result?.msg || 'Gagal mengambil data video');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Gagal mengambil data video. Coba lagi atau hubungi admin (Ctrl+Shift+A)');
    } finally {
        loading.classList.add('hidden');
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
        result.scrollIntoView({ behavior: 'smooth' });
    }
}

function displayResult(data) {
    const { cover, title, author, play, hdplay, music, duration } = data;
    
    const resultHtml = `
        <div class="video-info">
            <img src="${cover}" alt="Thumbnail" class="video-thumbnail" 
                 onerror="this.src='https://via.placeholder.com/400x400/667eea/ffffff?text=No+Preview'">
            <h3>${title || 'Video TikTok'}</h3>
            <p><i class="fas fa-user"></i> ${author.nickname}</p>
            <p><i class="fas fa-clock"></i> ${formatDuration(duration)}</p>
        </div>
        
        <div class="download-buttons">
            <a href="${play}" class="download-btn btn-video" download="tiktok_video.mp4" target="_blank">
                <i class="fas fa-video"></i> Video No WM
            </a>
            <a href="${hdplay}" class="download-btn btn-hd" download="tiktok_hd.mp4" target="_blank">
                <i class="fas fa-hd"></i> Video HD
            </a>
            <a href="${music}" class="download-btn btn-audio" download="tiktok_audio.mp3" target="_blank">
                <i class="fas fa-music"></i> MP3 Audio
            </a>
        </div>
    `;
    
    result.innerHTML = resultHtml;
    result.classList.remove('hidden');
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Admin Functions
function openAdminModal() {
    adminModal.classList.remove('hidden');
    adminPass.focus();
}

function closeAdminModal() {
    adminModal.classList.add('hidden');
    adminPass.value = '';
}

function checkAdmin() {
    if (adminPass.value === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        adminForm.style.display = 'none';
        adminPanel.classList.remove('hidden');
    } else {
        alert('❌ Password salah!');
        adminPass.value = '';
        adminPass.focus();
    }
}

function updateApi() {
    const newUrl = newApiUrl.value.trim();
    if (!newUrl) {
        alert('❌ Masukkan URL API yang valid!');
        return;
    }
    
    const newConfig = { baseUrl: newUrl };
    saveApiConfig(newConfig);
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    adminPanel.classList.add('hidden');
    document.getElementById('adminForm').style.display = 'block';
    newApiUrl.value = '';
}