/**
 * AI Image Detector - JavaScript Logic
 * Handles: Theme toggle, File upload, Image analysis, History management
 */

// ==================== DOM ELEMENTS ====================
const elements = {
    // Theme
    themeToggle: document.getElementById('themeToggle'),
    
    // Upload
    uploadZone: document.getElementById('uploadZone'),
    uploadContent: document.getElementById('uploadContent'),
    fileInput: document.getElementById('fileInput'),
    previewContainer: document.getElementById('previewContainer'),
    previewImage: document.getElementById('previewImage'),
    removeBtn: document.getElementById('removeBtn'),
    
    // Analyze
    analyzeBtn: document.getElementById('analyzeBtn'),
    
    // Results
    resultCard: document.getElementById('resultCard'),
    resultHeader: document.getElementById('resultHeader'),
    resultIcon: document.getElementById('resultIcon'),
    resultTitle: document.getElementById('resultTitle'),
    confidenceScore: document.getElementById('confidenceScore'),
    progressFill: document.getElementById('progressFill'),
    fileSize: document.getElementById('fileSize'),
    fileType: document.getElementById('fileType'),
    analysisTime: document.getElementById('analysisTime'),
    resetBtn: document.getElementById('resetBtn'),
    
    // History
    historyList: document.getElementById('historyList')
};

// ==================== STATE ====================
let state = {
    selectedFile: null,
    previewUrl: null,
    isAnalyzing: false,
    history: JSON.parse(localStorage.getItem('aiDetectorHistory')) || []
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initEventListeners();
    renderHistory();
});

// ==================== THEME FUNCTIONALITY ====================
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = elements.themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// ==================== FILE HANDLING ====================
function initEventListeners() {
    // Theme Toggle
    elements.themeToggle.addEventListener('click', toggleTheme);

    // File Input
    elements.fileInput.addEventListener('change', handleFileSelect);

    // Drag & Drop
    elements.uploadZone.addEventListener('dragover', handleDragOver);
    elements.uploadZone.addEventListener('dragleave', handleDragLeave);
    elements.uploadZone.addEventListener('drop', handleDrop);
    
    // Click to Browse
    elements.uploadZone.addEventListener('click', (e) => {
        if (!elements.previewContainer.classList.contains('active') && e.target !== elements.analyzeBtn) {
            elements.fileInput.click();
        }
    });

    // Remove Image
    elements.removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeImage();
    });

    // Analyze Button
    elements.analyzeBtn.addEventListener('click', analyzeImage);

    // Reset Button
    elements.resetBtn.addEventListener('click', resetApp);
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
}

function handleDragOver(e) {
    e.preventDefault();
    elements.uploadZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    elements.uploadZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    elements.uploadZone.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        processFile(files[0]);
    } else {
        showNotification('Please upload a valid image file', 'error');
    }
}

function processFile(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please upload an image file', 'error');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size must be less than 10MB', 'error');
        return;
    }

    // Set state
    state.selectedFile = file;
    state.previewUrl = URL.createObjectURL(file);

    // Update UI
    elements.previewImage.src = state.previewUrl;
    elements.previewContainer.classList.add('active');
    elements.uploadContent.style.display = 'none';
    elements.uploadZone.classList.add('has-image');
    elements.analyzeBtn.disabled = false;
    elements.resultCard.classList.remove('active');
}

function removeImage() {
    // Free memory
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);

    // Reset state
    state.selectedFile = null;
    state.previewUrl = null;

    // Reset UI
    elements.previewContainer.classList.remove('active');
    elements.previewImage.src = '';
    elements.uploadContent.style.display = 'flex';
    elements.uploadZone.classList.remove('has-image');
    elements.analyzeBtn.disabled = true;
    elements.resultCard.classList.remove('active');
    elements.fileInput.value = '';
}

// ==================== AI ANALYSIS ====================
async function analyzeImage() {
    if (!state.selectedFile || state.isAnalyzing) return;

    state.isAnalyzing = true;
    elements.analyzeBtn.classList.add('loading');
    elements.analyzeBtn.disabled = true;

    const startTime = performance.now();

    // Simulate API call
    await simulateAnalysis();

    const endTime = performance.now();
    const analysisDuration = ((endTime - startTime) / 1000).toFixed(2);

    // Generate mock result (70% chance of AI for demo)
    const isAI = Math.random() > 0.3;
    const confidence = Math.floor(Math.random() * (99 - 60) + 60);
    
    const result = {
        id: Date.now(),
        label: isAI ? 'AI Generated' : 'Original',
        confidence: confidence,
        type: isAI ? 'ai' : 'original',
        fileName: state.selectedFile.name,
        fileSize: formatFileSize(state.selectedFile.size),
        fileType: state.selectedFile.type.split('/')[1].toUpperCase(),
        analysisTime: `${analysisDuration}s`,
        previewUrl: state.previewUrl,
        timestamp: new Date().toLocaleString()
    };

    // Display results
    displayResults(result);
    
    // Add to history
    addToHistory(result);

    // Reset button state
    state.isAnalyzing = false;
    elements.analyzeBtn.classList.remove('loading');
    elements.analyzeBtn.disabled = false;
}

function simulateAnalysis() {
    return new Promise(resolve => {
        const delay = Math.random() * (4000 - 2000) + 2000;
        setTimeout(resolve, delay);
    });
}

function displayResults(result) {
    // Update header styles
    elements.resultHeader.className = `result-header ${result.type}`;
    
    // Update content
    elements.resultTitle.textContent = result.label;
    elements.confidenceScore.textContent = `${result.confidence}%`;
    
    // Update progress bar
    elements.progressFill.className = `progress-fill ${result.type}`;
    elements.progressFill.style.width = '0%';
    
    // Update details
    elements.fileSize.textContent = result.fileSize;
    elements.fileType.textContent = result.fileType;
    elements.analysisTime.textContent = result.analysisTime;

    // Update icon
    elements.resultIcon.className = result.type === 'ai' ? 'fas fa-robot' : 'fas fa-check-circle';

    // Show results card
    elements.resultCard.classList.add('active');

    // Animate progress bar
    setTimeout(() => {
        elements.progressFill.style.width = `${result.confidence}%`;
    }, 100);

    // Scroll to results
    elements.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetApp() {
    removeImage();
    elements.resultCard.classList.remove('active');
}

// ==================== HISTORY FUNCTIONALITY ====================
function addToHistory(result) {
    // Add to beginning
    state.history.unshift(result);
    
    // Keep only last 10 items
    if (state.history.length > 10) state.history.pop();

    // Save to localStorage
    localStorage.setItem('aiDetectorHistory', JSON.stringify(state.history));

    // Render
    renderHistory();
}

function renderHistory() {
    if (state.history.length === 0) {
        elements.historyList.innerHTML = `
            <div class="empty-history">
                <i class="fas fa-inbox"></i>
                <p>No recent analysis</p>
            </div>
        `;
        return;
    }

    elements.historyList.innerHTML = state.history.map(item => `
        <div class="history-item" onclick="loadFromHistory(${item.id})">
            <img src="${item.previewUrl}" alt="${item.label}" class="history-thumb">
            <div class="history-info">
                <div class="history-label">${item.label}</div>
                <div class="history-meta">${item.timestamp}</div>
            </div>
            <span class="history-badge ${item.type}">${item.confidence}%</span>
        </div>
    `).join('');
}

function loadFromHistory(id) {
    const item = state.history.find(h => h.id === id);
    if (!item) return;

    state.selectedFile = { 
        name: item.fileName,
        size: parseFileSize(item.fileSize),
        type: `image/${item.fileType.toLowerCase()}`
    };
    state.previewUrl = item.previewUrl;
    
    elements.previewImage.src = state.previewUrl;
    elements.previewContainer.classList.add('active');
    elements.uploadContent.style.display = 'none';
    elements.uploadZone.classList.add('has-image');
    elements.analyzeBtn.disabled = true;
    
    displayResults(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== UTILITIES ====================
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function parseFileSize(sizeString) {
    const parts = sizeString.split(' ');
    const value = parseFloat(parts[0]);
    const unit = parts[1];
    const units = { 'Bytes': 1, 'KB': 1024, 'MB': 1024 * 1024, 'GB': 1024 * 1024 * 1024 };
    return value * units[unit];
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Make globally available
window.loadFromHistory = loadFromHistory; 
