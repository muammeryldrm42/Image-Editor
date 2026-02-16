/**
 * Image Editor - Main Application
 */

// Global state
let originalImage = null;
let canvas = null;
let ctx = null;
let currentFilter = 'normal';
let adjustments = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    blur: 0
};
let rotation = 0;
let flipH = false;
let flipV = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    setupEventListeners();
    initializeFilters();
});

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // File input
    const fileInput = document.getElementById('fileInput');
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    const uploadBox = document.querySelector('.upload-box');
    uploadBox.addEventListener('click', () => fileInput.click());
    uploadBox.addEventListener('dragover', handleDragOver);
    uploadBox.addEventListener('dragleave', handleDragLeave);
    uploadBox.addEventListener('drop', handleDrop);
    
    // Sample images
    document.querySelectorAll('.sample-item').forEach(item => {
        item.addEventListener('click', () => loadSampleImage(item.dataset.sample));
    });
    
    // Tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
    
    // Adjustments
    setupAdjustmentListeners();
    
    // Effects
    document.querySelectorAll('.effect-btn').forEach(btn => {
        btn.addEventListener('click', () => applyEffect(btn.dataset.effect));
    });
    
    // Crop ratios
    document.querySelectorAll('.ratio-btn').forEach(btn => {
        btn.addEventListener('click', () => selectRatio(btn.dataset.ratio));
    });
}

/**
 * Setup adjustment sliders
 */
function setupAdjustmentListeners() {
    ['brightness', 'contrast', 'saturation', 'hue', 'blur'].forEach(adj => {
        const slider = document.getElementById(adj);
        const valueDisplay = document.getElementById(adj + 'Value');
        
        slider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            adjustments[adj] = value;
            
            // Update display
            if (adj === 'hue') {
                valueDisplay.textContent = value + '°';
            } else if (adj === 'blur') {
                valueDisplay.textContent = value + 'px';
            } else {
                valueDisplay.textContent = value + '%';
            }
            
            applyAllAdjustments();
        });
    });
}

/**
 * Handle file selection
 */
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImageFromFile(file);
    }
}

/**
 * Handle drag over
 */
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

/**
 * Handle drag leave
 */
function handleDragLeave(e) {
    e.currentTarget.classList.remove('dragover');
}

/**
 * Handle drop
 */
function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImageFromFile(file);
    }
}

/**
 * Load image from file
 */
function loadImageFromFile(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            initializeCanvas(img);
            showEditor();
        };
        img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

/**
 * Load sample image
 */
function loadSampleImage(sampleId) {
    // Generate a placeholder with Canvas API
    const img = new Image();
    img.onload = () => {
        initializeCanvas(img);
        showEditor();
    };
    
    // Create sample image with canvas
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 800;
    sampleCanvas.height = 600;
    const sampleCtx = sampleCanvas.getContext('2d');
    
    // Create gradient background
    const gradient = sampleCtx.createLinearGradient(0, 0, 800, 600);
    const colors = [
        ['#667eea', '#764ba2'],  // Purple
        ['#f093fb', '#f5576c'],  // Pink
        ['#4facfe', '#00f2fe'],  // Blue
        ['#43e97b', '#38f9d7']   // Green
    ];
    
    const colorPair = colors[parseInt(sampleId) - 1] || colors[0];
    gradient.addColorStop(0, colorPair[0]);
    gradient.addColorStop(1, colorPair[1]);
    
    sampleCtx.fillStyle = gradient;
    sampleCtx.fillRect(0, 0, 800, 600);
    
    // Add text
    sampleCtx.fillStyle = 'white';
    sampleCtx.font = 'bold 60px sans-serif';
    sampleCtx.textAlign = 'center';
    sampleCtx.textBaseline = 'middle';
    sampleCtx.fillText('Sample Image ' + sampleId, 400, 300);
    
    img.src = sampleCanvas.toDataURL();
}

/**
 * Initialize canvas with image
 */
function initializeCanvas(img) {
    originalImage = img;
    
    // Set canvas size
    canvas.width = img.width;
    canvas.height = img.height;
    
    // Draw image
    ctx.drawImage(img, 0, 0);
    
    // Update info
    updateImageInfo();
    
    // Reset state
    resetState();
}

/**
 * Update image info display
 */
function updateImageInfo() {
    const dimensions = document.getElementById('imageDimensions');
    const size = document.getElementById('imageSize');
    
    dimensions.textContent = `${canvas.width} × ${canvas.height}px`;
    
    // Estimate size
    const dataURL = canvas.toDataURL();
    const sizeInKB = Math.round((dataURL.length * 3) / 4 / 1024);
    size.textContent = `~${sizeInKB} KB`;
}

/**
 * Show editor section
 */
function showEditor() {
    document.getElementById('uploadSection').style.display = 'none';
    document.getElementById('editorSection').style.display = 'grid';
    document.getElementById('features').style.display = 'none';
}

/**
 * Initialize filters grid
 */
function initializeFilters() {
    const filtersGrid = document.getElementById('filtersGrid');
    const filterNames = getFilterNames();
    
    filterNames.forEach(filterName => {
        const filter = getFilter(filterName);
        const filterItem = document.createElement('div');
        filterItem.className = 'filter-item';
        if (filterName === 'normal') filterItem.classList.add('active');
        filterItem.dataset.filter = filterName;
        
        // Create preview (simplified - just show a colored box)
        const preview = document.createElement('div');
        preview.className = 'filter-preview';
        preview.style.background = getFilterPreviewColor(filterName);
        preview.style.height = '100px';
        
        const name = document.createElement('div');
        name.className = 'filter-name';
        name.textContent = filter.name;
        
        filterItem.appendChild(preview);
        filterItem.appendChild(name);
        
        filterItem.addEventListener('click', () => selectFilter(filterName));
        
        filtersGrid.appendChild(filterItem);
    });
}

/**
 * Get filter preview color (placeholder)
 */
function getFilterPreviewColor(filterName) {
    const colors = {
        normal: '#999',
        clarendon: '#e67e22',
        gingham: '#95a5a6',
        moon: '#34495e',
        lark: '#f39c12',
        reyes: '#d35400',
        juno: '#c0392b',
        slumber: '#8e44ad',
        crema: '#e74c3c',
        ludwig: '#3498db',
        aden: '#1abc9c',
        perpetua: '#16a085',
        amaro: '#27ae60',
        mayfair: '#2ecc71',
        rise: '#f1c40f',
        hudson: '#e67e22',
        valencia: '#e74c3c',
        xpro2: '#c0392b',
        sierra: '#d35400',
        willow: '#95a5a6',
        lofi: '#34495e',
        inkwell: '#2c3e50',
        nashville: '#f39c12'
    };
    
    return colors[filterName] || '#999';
}

/**
 * Select filter
 */
function selectFilter(filterName) {
    currentFilter = filterName;
    
    // Update active state
    document.querySelectorAll('.filter-item').forEach(item => {
        item.classList.toggle('active', item.dataset.filter === filterName);
    });
    
    applyAllAdjustments();
}

/**
 * Apply all adjustments
 */
function applyAllAdjustments() {
    if (!originalImage) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Apply transformations
    ctx.save();
    
    // Center for rotation
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rotation * Math.PI / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    
    // Build filter string
    let filterStr = '';
    
    if (adjustments.brightness !== 100) {
        filterStr += `brightness(${adjustments.brightness / 100}) `;
    }
    if (adjustments.contrast !== 100) {
        filterStr += `contrast(${adjustments.contrast / 100}) `;
    }
    if (adjustments.saturation !== 100) {
        filterStr += `saturate(${adjustments.saturation / 100}) `;
    }
    if (adjustments.hue !== 0) {
        filterStr += `hue-rotate(${adjustments.hue}deg) `;
    }
    if (adjustments.blur > 0) {
        filterStr += `blur(${adjustments.blur}px) `;
    }
    
    // Apply filter CSS
    const filter = getFilter(currentFilter);
    if (filter && filter.css) {
        filterStr += filter.css;
    }
    
    ctx.filter = filterStr || 'none';
    
    // Draw image
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    
    ctx.restore();
}

/**
 * Reset adjustments
 */
function resetAdjustments() {
    adjustments = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hue: 0,
        blur: 0
    };
    
    // Reset sliders
    document.getElementById('brightness').value = 100;
    document.getElementById('contrast').value = 100;
    document.getElementById('saturation').value = 100;
    document.getElementById('hue').value = 0;
    document.getElementById('blur').value = 0;
    
    // Reset displays
    document.getElementById('brightnessValue').textContent = '100%';
    document.getElementById('contrastValue').textContent = '100%';
    document.getElementById('saturationValue').textContent = '100%';
    document.getElementById('hueValue').textContent = '0°';
    document.getElementById('blurValue').textContent = '0px';
    
    applyAllAdjustments();
}

/**
 * Apply effect
 */
function applyEffect(effect) {
    switch (effect) {
        case 'flip-h':
            flipH = !flipH;
            break;
        case 'flip-v':
            flipV = !flipV;
            break;
        case 'rotate-left':
            rotation -= 90;
            break;
        case 'rotate-right':
            rotation += 90;
            break;
        case 'grayscale':
            adjustments.saturation = 0;
            document.getElementById('saturation').value = 0;
            document.getElementById('saturationValue').textContent = '0%';
            break;
        case 'sepia':
            currentFilter = 'reyes';
            selectFilter('reyes');
            return;
        case 'invert':
            ctx.filter = 'invert(1)';
            ctx.drawImage(originalImage, 0, 0);
            return;
        case 'pixelate':
            pixelateImage();
            return;
    }
    
    applyAllAdjustments();
}

/**
 * Pixelate effect
 */
function pixelateImage() {
    const pixelSize = 10;
    
    for (let y = 0; y < canvas.height; y += pixelSize) {
        for (let x = 0; x < canvas.width; x += pixelSize) {
            const pixelData = ctx.getImageData(x, y, 1, 1).data;
            ctx.fillStyle = `rgb(${pixelData[0]}, ${pixelData[1]}, ${pixelData[2]})`;
            ctx.fillRect(x, y, pixelSize, pixelSize);
        }
    }
}

/**
 * Switch tab
 */
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    // Update tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    
    document.getElementById(tabName + 'Tab').classList.add('active');
}

/**
 * Select crop ratio
 */
function selectRatio(ratio) {
    document.querySelectorAll('.ratio-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.ratio === ratio);
    });
}

/**
 * Apply crop (placeholder)
 */
function applyCrop() {
    alert('Crop functionality - To be implemented with interactive crop overlay');
}

/**
 * Cancel crop
 */
function cancelCrop() {
    document.querySelectorAll('.ratio-btn').forEach(btn => {
        btn.classList.remove('active');
    });
}

/**
 * Download image
 */
function downloadImage() {
    const link = document.createElement('a');
    link.download = `edited-image-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

/**
 * Load new image
 */
function loadNewImage() {
    document.getElementById('fileInput').click();
}

/**
 * Reset image
 */
function resetImage() {
    resetState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0);
    selectFilter('normal');
}

/**
 * Reset state
 */
function resetState() {
    currentFilter = 'normal';
    adjustments = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hue: 0,
        blur: 0
    };
    rotation = 0;
    flipH = false;
    flipV = false;
    
    resetAdjustments();
}
