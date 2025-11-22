// State management
const state = {
    image: null,
    originalImage: null,
    rotation: 0,
    flipHorizontal: false,
    brightness: 100,
    contrast: 100,
    blur: 0,
    grayscale: 0,
    saturation: 100,
    hue: 0,
    zoom: 100,
    cropMode: false,
    cropArea: null,
    cropRatio: 'free',
    textLayers: [],
    stickerLayers: [],
    selectedLayer: null,
    history: [],
    historyIndex: -1
};

// DOM elements
const imageInput = document.getElementById('imageInput');
const previewCanvas = document.getElementById('previewCanvas');
const overlayCanvas = document.getElementById('overlayCanvas');
const ctx = previewCanvas.getContext('2d');
const overlayCtx = overlayCanvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const canvasContainer = document.getElementById('canvasContainer');

// Control elements
const brightnessSlider = document.getElementById('brightness');
const contrastSlider = document.getElementById('contrast');
const blurSlider = document.getElementById('blur');
const grayscaleSlider = document.getElementById('grayscale');
const saturationSlider = document.getElementById('saturation');
const hueSlider = document.getElementById('hue');
const zoomSlider = document.getElementById('zoomSlider');
const rotateCustomSlider = document.getElementById('rotateCustom');

// Value displays
const brightnessValue = document.getElementById('brightnessValue');
const contrastValue = document.getElementById('contrastValue');
const blurValue = document.getElementById('blurValue');
const grayscaleValue = document.getElementById('grayscaleValue');
const saturationValue = document.getElementById('saturationValue');
const hueValue = document.getElementById('hueValue');
const zoomValue = document.getElementById('zoomValue');
const rotateValue = document.getElementById('rotateValue');
const textSizeValue = document.getElementById('textSizeValue');

// Buttons
const flipHorizontalBtn = document.getElementById('flipHorizontal');
const rotate90Btn = document.getElementById('rotate90');
const rotate180Btn = document.getElementById('rotate180');
const exportPNGBtn = document.getElementById('exportPNG');
const exportJPGBtn = document.getElementById('exportJPG');
const resetBtn = document.getElementById('reset');
const cropBtn = document.getElementById('cropBtn');
const applyCropBtn = document.getElementById('applyCropBtn');
const cancelCropBtn = document.getElementById('cancelCropBtn');
const cropRatioSelect = document.getElementById('cropRatio');
const addTextBtn = document.getElementById('addTextBtn');
const stickerInput = document.getElementById('stickerInput');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');

// Filter preset buttons
const filterWarmBtn = document.getElementById('filterWarm');
const filterColdBtn = document.getElementById('filterCold');
const filterCinematicBtn = document.getElementById('filterCinematic');
const filterVintageBtn = document.getElementById('filterVintage');

// Text tool elements
const textInput = document.getElementById('textInput');
const textSizeSlider = document.getElementById('textSize');
const textColorInput = document.getElementById('textColor');
const textFontSelect = document.getElementById('textFont');
const textBoldCheck = document.getElementById('textBold');
const textItalicCheck = document.getElementById('textItalic');

// Crop state
let cropStartX = 0;
let cropStartY = 0;
let isCropping = false;
let cropOverlay = null;


// Initialize
function init() {
    setupEventListeners();
}

function setupEventListeners() {
    // Image upload
    imageInput.addEventListener('change', handleImageUpload);
    
    // Sliders
    brightnessSlider.addEventListener('input', () => updateAdjustment('brightness'));
    contrastSlider.addEventListener('input', () => updateAdjustment('contrast'));
    blurSlider.addEventListener('input', () => updateAdjustment('blur'));
    grayscaleSlider.addEventListener('input', () => updateAdjustment('grayscale'));
    saturationSlider.addEventListener('input', () => updateAdjustment('saturation'));
    hueSlider.addEventListener('input', () => updateAdjustment('hue'));
    zoomSlider.addEventListener('input', () => updateAdjustment('zoom'));
    rotateCustomSlider.addEventListener('input', () => updateAdjustment('rotation'));
    textSizeSlider.addEventListener('input', () => {
        textSizeValue.textContent = textSizeSlider.value;
        if (state.selectedLayer && state.selectedLayer.type === 'text') {
            updateTextLayer(state.selectedLayer);
        }
    });
    
    // Transformations
    flipHorizontalBtn.addEventListener('click', () => {
        state.flipHorizontal = !state.flipHorizontal;
        saveState();
        renderImage();
    });
    
    rotate90Btn.addEventListener('click', () => {
        state.rotation = (state.rotation + 90) % 360;
        rotateCustomSlider.value = state.rotation;
        rotateValue.textContent = state.rotation;
        saveState();
        renderImage();
    });
    
    rotate180Btn.addEventListener('click', () => {
        state.rotation = (state.rotation + 180) % 360;
        rotateCustomSlider.value = state.rotation;
        rotateValue.textContent = state.rotation;
        saveState();
        renderImage();
    });
    
    // Crop tool
    cropBtn.addEventListener('click', toggleCropMode);
    applyCropBtn.addEventListener('click', applyCrop);
    cancelCropBtn.addEventListener('click', cancelCrop);
    cropRatioSelect.addEventListener('change', (e) => {
        state.cropRatio = e.target.value;
        if (state.cropArea) {
            adjustCropToRatio();
        }
    });
    
    // Text tool
    addTextBtn.addEventListener('click', addTextLayer);
    textColorInput.addEventListener('change', () => {
        if (state.selectedLayer && state.selectedLayer.type === 'text') {
            updateTextLayer(state.selectedLayer);
        }
    });
    textFontSelect.addEventListener('change', () => {
        if (state.selectedLayer && state.selectedLayer.type === 'text') {
            updateTextLayer(state.selectedLayer);
        }
    });
    textBoldCheck.addEventListener('change', () => {
        if (state.selectedLayer && state.selectedLayer.type === 'text') {
            updateTextLayer(state.selectedLayer);
        }
    });
    textItalicCheck.addEventListener('change', () => {
        if (state.selectedLayer && state.selectedLayer.type === 'text') {
            updateTextLayer(state.selectedLayer);
        }
    });
    
    // Stickers
    stickerInput.addEventListener('change', handleStickerUpload);
    
    // Export
    exportPNGBtn.addEventListener('click', () => exportImage('png'));
    exportJPGBtn.addEventListener('click', () => exportImage('jpg'));
    resetBtn.addEventListener('click', resetAll);
    
    // Undo/Redo
    undoBtn.addEventListener('click', undo);
    redoBtn.addEventListener('click', redo);
    
    // Filter presets
    filterWarmBtn.addEventListener('click', () => applyFilterPreset('warm'));
    filterColdBtn.addEventListener('click', () => applyFilterPreset('cold'));
    filterCinematicBtn.addEventListener('click', () => applyFilterPreset('cinematic'));
    filterVintageBtn.addEventListener('click', () => applyFilterPreset('vintage'));
    
    // Canvas interactions
    overlayCanvas.addEventListener('mousedown', handleCanvasMouseDown);
    overlayCanvas.addEventListener('mousemove', handleCanvasMouseMove);
    overlayCanvas.addEventListener('mouseup', handleCanvasMouseUp);
    overlayCanvas.addEventListener('click', handleCanvasClick);
}

// Image upload handler
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                state.originalImage = img;
                state.image = img;
                resetState();
                placeholder.classList.add('hidden');
                saveState();
                renderImage();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function resetState() {
    state.rotation = 0;
    state.flipHorizontal = false;
    state.brightness = 100;
    state.contrast = 100;
    state.blur = 0;
    state.grayscale = 0;
    state.saturation = 100;
    state.hue = 0;
    state.zoom = 100;
    state.cropMode = false;
    state.cropArea = null;
    state.textLayers = [];
    state.stickerLayers = [];
    state.selectedLayer = null;
    state.history = [];
    state.historyIndex = -1;
    
    // Reset UI
    brightnessSlider.value = 100;
    contrastSlider.value = 100;
    blurSlider.value = 0;
    grayscaleSlider.value = 0;
    saturationSlider.value = 100;
    hueSlider.value = 0;
    zoomSlider.value = 100;
    rotateCustomSlider.value = 0;
    textSizeSlider.value = 24;
    
    updateValueDisplays();
    updateHistoryButtons();
    canvasContainer.classList.remove('crop-mode');
    applyCropBtn.style.display = 'none';
    cancelCropBtn.style.display = 'none';
    removeCropOverlay();
}

// Update value displays
function updateValueDisplays() {
    brightnessValue.textContent = state.brightness;
    contrastValue.textContent = state.contrast;
    blurValue.textContent = state.blur;
    grayscaleValue.textContent = state.grayscale;
    saturationValue.textContent = state.saturation;
    hueValue.textContent = state.hue;
    zoomValue.textContent = state.zoom;
    rotateValue.textContent = state.rotation;
}

// Update adjustment handler
let adjustmentTimeout = null;
function updateAdjustment(type) {
    switch(type) {
        case 'brightness':
            state.brightness = parseInt(brightnessSlider.value);
            brightnessValue.textContent = state.brightness;
            break;
        case 'contrast':
            state.contrast = parseInt(contrastSlider.value);
            contrastValue.textContent = state.contrast;
            break;
        case 'blur':
            state.blur = parseInt(blurSlider.value);
            blurValue.textContent = state.blur;
            break;
        case 'grayscale':
            state.grayscale = parseInt(grayscaleSlider.value);
            grayscaleValue.textContent = state.grayscale;
            break;
        case 'saturation':
            state.saturation = parseInt(saturationSlider.value);
            saturationValue.textContent = state.saturation;
            break;
        case 'hue':
            state.hue = parseInt(hueSlider.value);
            hueValue.textContent = state.hue;
            break;
        case 'zoom':
            state.zoom = parseInt(zoomSlider.value);
            zoomValue.textContent = state.zoom;
            break;
        case 'rotation':
            state.rotation = parseInt(rotateCustomSlider.value);
            rotateValue.textContent = state.rotation;
            break;
    }
    renderImage();
    
    // Debounce state saving for slider adjustments
    clearTimeout(adjustmentTimeout);
    adjustmentTimeout = setTimeout(() => {
        saveState();
    }, 500);
}

// Render image with all filters and transformations
function renderImage() {
    if (!state.image) return;

    // Get original image dimensions
    const baseWidth = state.image.width;
    const baseHeight = state.image.height;
    const zoomFactor = state.zoom / 100;
    
    // Calculate canvas size based on rotation only (NOT zoom)
    // Canvas size should remain constant, only the rendered image scales
    const isRotated90 = Math.abs(state.rotation % 180) === 90;
    const canvasWidth = isRotated90 ? baseHeight : baseWidth;
    const canvasHeight = isRotated90 ? baseWidth : baseHeight;

    // Set canvas size (fixed, not scaled by zoom)
    previewCanvas.width = canvasWidth;
    previewCanvas.height = canvasHeight;
    overlayCanvas.width = canvasWidth;
    overlayCanvas.height = canvasHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    overlayCtx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Save context
    ctx.save();

    // Calculate the center point of the canvas (this remains fixed)
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    // Translate to center point
    ctx.translate(centerX, centerY);
    
    // Apply rotation around center
    ctx.rotate((state.rotation * Math.PI) / 180);
    
    // Apply horizontal flip if needed
    if (state.flipHorizontal) {
        ctx.scale(-1, 1);
    }

    // Apply filters
    let filterString = '';
    
    if (state.brightness !== 100) {
        filterString += `brightness(${state.brightness}%) `;
    }
    if (state.contrast !== 100) {
        filterString += `contrast(${state.contrast}%) `;
    }
    if (state.blur > 0) {
        filterString += `blur(${state.blur}px) `;
    }
    if (state.grayscale > 0) {
        filterString += `grayscale(${state.grayscale}%) `;
    }
    if (state.saturation !== 100) {
        filterString += `saturate(${state.saturation}%) `;
    }
    if (state.hue !== 0) {
        filterString += `hue-rotate(${state.hue}deg) `;
    }

    if (filterString) {
        ctx.filter = filterString.trim();
    } else {
        ctx.filter = 'none';
    }

    // Calculate scaled dimensions for the image
    // The image scales evenly in all directions from its center
    const scaledWidth = baseWidth * zoomFactor;
    const scaledHeight = baseHeight * zoomFactor;
    
    // Draw image centered at origin (0,0) after translation
    // This ensures the center remains fixed while scaling happens evenly
    // The image is drawn with its center at (0,0), so we offset by half its dimensions
    ctx.drawImage(
        state.image,
        -scaledWidth / 2,  // Left edge: half width to the left of center
        -scaledHeight / 2, // Top edge: half height above center
        scaledWidth,        // Scaled width
        scaledHeight        // Scaled height
    );

    // Restore context
    ctx.restore();
    
    // Draw text and sticker layers
    // Use setTimeout to ensure canvas is rendered first
    setTimeout(() => {
        renderLayers();
        
        // Draw crop overlay if in crop mode
        if (state.cropMode && state.cropArea) {
            drawCropOverlay();
        }
    }, 0);
}

// Render text and sticker layers
function renderLayers() {
    // Clear overlay
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    
    // Remove existing layer elements
    document.querySelectorAll('.text-layer, .sticker-layer').forEach(el => el.remove());
    
    const canvasRect = previewCanvas.getBoundingClientRect();
    const containerRect = canvasContainer.getBoundingClientRect();
    const offsetX = canvasRect.left - containerRect.left;
    const offsetY = canvasRect.top - containerRect.top;
    
    // Render text layers
    state.textLayers.forEach((layer, index) => {
        const layerEl = document.createElement('div');
        layerEl.className = 'text-layer';
        layerEl.dataset.index = index;
        layerEl.dataset.type = 'text';
        layerEl.style.left = (offsetX + layer.x) + 'px';
        layerEl.style.top = (offsetY + layer.y) + 'px';
        layerEl.style.position = 'absolute';
        
        if (state.selectedLayer === layer) {
            layerEl.classList.add('selected');
        }
        
        const content = document.createElement('div');
        content.className = 'text-layer-content';
        content.textContent = layer.text;
        content.style.fontSize = layer.size + 'px';
        content.style.color = layer.color;
        content.style.fontFamily = layer.font;
        content.style.fontWeight = layer.bold ? 'bold' : 'normal';
        content.style.fontStyle = layer.italic ? 'italic' : 'normal';
        
        layerEl.appendChild(content);
        canvasContainer.appendChild(layerEl);
        
        // Add drag handlers
        setupLayerDrag(layerEl, layer);
    });
    
    // Render sticker layers
    state.stickerLayers.forEach((layer, index) => {
        const layerEl = document.createElement('div');
        layerEl.className = 'sticker-layer';
        layerEl.dataset.index = index;
        layerEl.dataset.type = 'sticker';
        layerEl.style.left = (offsetX + layer.x) + 'px';
        layerEl.style.top = (offsetY + layer.y) + 'px';
        layerEl.style.width = layer.width + 'px';
        layerEl.style.height = layer.height + 'px';
        layerEl.style.position = 'absolute';
        
        if (state.selectedLayer === layer) {
            layerEl.classList.add('selected');
            
            // Add resize handle
            const handle = document.createElement('div');
            handle.className = 'sticker-resize-handle';
            layerEl.appendChild(handle);
            setupStickerResize(layerEl, layer, handle);
        }
        
        const img = document.createElement('img');
        img.src = layer.src;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'contain';
        
        layerEl.appendChild(img);
        canvasContainer.appendChild(layerEl);
        
        // Add drag handlers
        setupLayerDrag(layerEl, layer);
    });
}

// Setup layer dragging
function setupLayerDrag(layerEl, layer) {
    let isDraggingLayer = false;
    let startX = 0;
    let startY = 0;
    let startLayerX = 0;
    let startLayerY = 0;
    
    layerEl.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isDraggingLayer = true;
        state.selectedLayer = layer;
        renderLayers();
        
        const rect = canvasContainer.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        startLayerX = layer.x;
        startLayerY = layer.y;
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDraggingLayer) {
            const rect = canvasContainer.getBoundingClientRect();
            const canvasRect = previewCanvas.getBoundingClientRect();
            const offsetX = canvasRect.left - rect.left;
            const offsetY = canvasRect.top - rect.top;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            layer.x = startLayerX + dx;
            layer.y = startLayerY + dy;
            
            layerEl.style.left = (offsetX + layer.x) + 'px';
            layerEl.style.top = (offsetY + layer.y) + 'px';
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isDraggingLayer) {
            isDraggingLayer = false;
            saveState();
        }
    });
}

// Setup sticker resize
function setupStickerResize(layerEl, layer, handle) {
    let isResizing = false;
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    
    handle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = layer.width;
        startHeight = layer.height;
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isResizing) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            const scale = Math.max(0.5, Math.min(3, 1 + (dx + dy) / Math.max(startWidth, startHeight)));
            
            layer.width = startWidth * scale;
            layer.height = startHeight * scale;
            
            layerEl.style.width = layer.width + 'px';
            layerEl.style.height = layer.height + 'px';
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            saveState();
        }
    });
}

// Crop tool functions
function toggleCropMode() {
    state.cropMode = !state.cropMode;
    if (state.cropMode) {
        canvasContainer.classList.add('crop-mode');
        applyCropBtn.style.display = 'block';
        cancelCropBtn.style.display = 'block';
        if (!state.cropArea) {
            // Initialize crop area to full canvas
            state.cropArea = {
                x: 0,
                y: 0,
                width: previewCanvas.width,
                height: previewCanvas.height
            };
        }
        drawCropOverlay();
    } else {
        canvasContainer.classList.remove('crop-mode');
        applyCropBtn.style.display = 'none';
        cancelCropBtn.style.display = 'none';
        removeCropOverlay();
    }
}

function drawCropOverlay() {
    if (!state.cropArea) return;
    
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    
    // Draw dark overlay
    overlayCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    overlayCtx.fillRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    
    // Clear crop area
    overlayCtx.clearRect(state.cropArea.x, state.cropArea.y, state.cropArea.width, state.cropArea.height);
    
    // Draw crop border
    overlayCtx.strokeStyle = '#667eea';
    overlayCtx.lineWidth = 2;
    overlayCtx.setLineDash([5, 5]);
    overlayCtx.strokeRect(state.cropArea.x, state.cropArea.y, state.cropArea.width, state.cropArea.height);
    overlayCtx.setLineDash([]);
    
    // Draw corner handles
    const handleSize = 8;
    overlayCtx.fillStyle = '#667eea';
    overlayCtx.fillRect(state.cropArea.x - handleSize/2, state.cropArea.y - handleSize/2, handleSize, handleSize);
    overlayCtx.fillRect(state.cropArea.x + state.cropArea.width - handleSize/2, state.cropArea.y - handleSize/2, handleSize, handleSize);
    overlayCtx.fillRect(state.cropArea.x - handleSize/2, state.cropArea.y + state.cropArea.height - handleSize/2, handleSize, handleSize);
    overlayCtx.fillRect(state.cropArea.x + state.cropArea.width - handleSize/2, state.cropArea.y + state.cropArea.height - handleSize/2, handleSize, handleSize);
}

function removeCropOverlay() {
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
}

function adjustCropToRatio() {
    if (!state.cropArea || state.cropRatio === 'free') return;
    
    const [w, h] = state.cropRatio.split(':').map(Number);
    const ratio = w / h;
    
    const currentRatio = state.cropArea.width / state.cropArea.height;
    
    if (currentRatio > ratio) {
        // Too wide, adjust width
        state.cropArea.width = state.cropArea.height * ratio;
    } else {
        // Too tall, adjust height
        state.cropArea.height = state.cropArea.width / ratio;
    }
    
    drawCropOverlay();
}

function applyCrop() {
    if (!state.cropArea || !state.image) return;
    
    // Calculate source coordinates on original image
    const zoomFactor = state.zoom / 100;
    const baseWidth = state.image.width;
    const baseHeight = state.image.height;
    
    // Get canvas dimensions
    const canvasWidth = previewCanvas.width;
    const canvasHeight = previewCanvas.height;
    
    // Convert crop area from canvas coordinates to image coordinates
    // Account for center-based rendering
    const canvasCenterX = canvasWidth / 2;
    const canvasCenterY = canvasHeight / 2;
    
    // Crop area center relative to canvas center
    const cropCenterX = state.cropArea.x + state.cropArea.width / 2;
    const cropCenterY = state.cropArea.y + state.cropArea.height / 2;
    
    // Convert to image coordinates (accounting for zoom)
    const imageCropWidth = state.cropArea.width / zoomFactor;
    const imageCropHeight = state.cropArea.height / zoomFactor;
    
    // Calculate source position on original image
    const offsetX = (cropCenterX - canvasCenterX) / zoomFactor;
    const offsetY = (cropCenterY - canvasCenterY) / zoomFactor;
    
    const sourceX = baseWidth / 2 + offsetX - imageCropWidth / 2;
    const sourceY = baseHeight / 2 + offsetY - imageCropHeight / 2;
    
    // Ensure crop is within image bounds
    const finalSourceX = Math.max(0, Math.min(sourceX, baseWidth - imageCropWidth));
    const finalSourceY = Math.max(0, Math.min(sourceY, baseHeight - imageCropHeight));
    const finalCropWidth = Math.min(imageCropWidth, baseWidth - finalSourceX);
    const finalCropHeight = Math.min(imageCropHeight, baseHeight - finalSourceY);
    
    // Create temporary canvas for cropping
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCanvas.width = finalCropWidth;
    tempCanvas.height = finalCropHeight;
    
    // Draw cropped portion
    tempCtx.drawImage(
        state.image,
        finalSourceX,
        finalSourceY,
        finalCropWidth,
        finalCropHeight,
        0,
        0,
        finalCropWidth,
        finalCropHeight
    );
    
    // Create new image from cropped canvas
    const img = new Image();
    img.onload = () => {
        state.image = img;
        state.zoom = 100;
        zoomSlider.value = 100;
        zoomValue.textContent = 100;
        state.cropMode = false;
        state.cropArea = null;
        canvasContainer.classList.remove('crop-mode');
        applyCropBtn.style.display = 'none';
        cancelCropBtn.style.display = 'none';
        saveState();
        renderImage();
    };
    img.src = tempCanvas.toDataURL();
}

function cancelCrop() {
    state.cropMode = false;
    state.cropArea = null;
    canvasContainer.classList.remove('crop-mode');
    applyCropBtn.style.display = 'none';
    cancelCropBtn.style.display = 'none';
    removeCropOverlay();
}

// Canvas mouse handlers for crop
function handleCanvasMouseDown(e) {
    if (!state.cropMode) return;
    
    const rect = overlayCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicking on crop handle
    if (state.cropArea && isPointInCropHandle(x, y)) {
        isCropping = true;
        cropStartX = x;
        cropStartY = y;
    } else if (state.cropArea && isPointInCropArea(x, y)) {
        // Start moving crop area
        isCropping = true;
        cropStartX = x - state.cropArea.x;
        cropStartY = y - state.cropArea.y;
    } else {
        // Start new crop
        isCropping = true;
        cropStartX = x;
        cropStartY = y;
        state.cropArea = { x: x, y: y, width: 0, height: 0 };
    }
}

function handleCanvasMouseMove(e) {
    if (!state.cropMode || !isCropping) return;
    
    const rect = overlayCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (state.cropArea) {
        if (state.cropRatio === 'free') {
            state.cropArea.width = Math.abs(x - cropStartX);
            state.cropArea.height = Math.abs(y - cropStartY);
            state.cropArea.x = Math.min(x, cropStartX);
            state.cropArea.y = Math.min(y, cropStartY);
        } else {
            // Maintain ratio
            const [w, h] = state.cropRatio.split(':').map(Number);
            const ratio = w / h;
            const dx = x - cropStartX;
            const dy = y - cropStartY;
            
            if (Math.abs(dx) > Math.abs(dy) * ratio) {
                state.cropArea.width = Math.abs(dx);
                state.cropArea.height = Math.abs(dx) / ratio;
            } else {
                state.cropArea.height = Math.abs(dy);
                state.cropArea.width = Math.abs(dy) * ratio;
            }
            
            state.cropArea.x = cropStartX;
            state.cropArea.y = cropStartY;
        }
        adjustCropToRatio();
        drawCropOverlay();
    }
}

function handleCanvasMouseUp(e) {
    if (isCropping) {
        isCropping = false;
    }
}

function handleCanvasClick(e) {
    // Deselect layers when clicking on canvas
    if (!state.cropMode) {
        state.selectedLayer = null;
        renderLayers();
    }
}

function isPointInCropArea(x, y) {
    if (!state.cropArea) return false;
    return x >= state.cropArea.x && x <= state.cropArea.x + state.cropArea.width &&
           y >= state.cropArea.y && y <= state.cropArea.y + state.cropArea.height;
}

function isPointInCropHandle(x, y) {
    if (!state.cropArea) return false;
    const handleSize = 8;
    const handles = [
        { x: state.cropArea.x, y: state.cropArea.y },
        { x: state.cropArea.x + state.cropArea.width, y: state.cropArea.y },
        { x: state.cropArea.x, y: state.cropArea.y + state.cropArea.height },
        { x: state.cropArea.x + state.cropArea.width, y: state.cropArea.y + state.cropArea.height }
    ];
    return handles.some(handle => 
        Math.abs(x - handle.x) < handleSize && Math.abs(y - handle.y) < handleSize
    );
}

// Text tool functions
function addTextLayer() {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter some text');
        return;
    }
    
    const layer = {
        type: 'text',
        text: text,
        x: previewCanvas.width / 2 - 50,
        y: previewCanvas.height / 2,
        size: parseInt(textSizeSlider.value),
        color: textColorInput.value,
        font: textFontSelect.value,
        bold: textBoldCheck.checked,
        italic: textItalicCheck.checked
    };
    
    state.textLayers.push(layer);
    state.selectedLayer = layer;
    saveState();
    renderLayers();
    textInput.value = '';
}

function updateTextLayer(layer) {
    layer.size = parseInt(textSizeSlider.value);
    layer.color = textColorInput.value;
    layer.font = textFontSelect.value;
    layer.bold = textBoldCheck.checked;
    layer.italic = textItalicCheck.checked;
    renderLayers();
    saveState();
}

// Sticker functions
function handleStickerUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const layer = {
                    type: 'sticker',
                    src: event.target.result,
                    x: previewCanvas.width / 2 - 50,
                    y: previewCanvas.height / 2 - 50,
                    width: Math.min(img.width, 200),
                    height: Math.min(img.height, 200)
                };
                
                state.stickerLayers.push(layer);
                state.selectedLayer = layer;
                saveState();
                renderLayers();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// Filter presets
function applyFilterPreset(preset) {
    switch(preset) {
        case 'warm':
            state.brightness = 110;
            state.contrast = 105;
            state.saturation = 120;
            state.hue = 15;
            break;
        case 'cold':
            state.brightness = 95;
            state.contrast = 110;
            state.saturation = 80;
            state.hue = -20;
            break;
        case 'cinematic':
            state.brightness = 90;
            state.contrast = 120;
            state.saturation = 110;
            state.hue = 0;
            break;
        case 'vintage':
            state.brightness = 105;
            state.contrast = 95;
            state.saturation = 70;
            state.hue = 30;
            state.grayscale = 20;
            break;
    }
    
    // Update sliders
    brightnessSlider.value = state.brightness;
    contrastSlider.value = state.contrast;
    saturationSlider.value = state.saturation;
    hueSlider.value = state.hue;
    if (preset === 'vintage') {
        grayscaleSlider.value = state.grayscale;
    }
    
    updateValueDisplays();
    saveState();
    renderImage();
}

// Undo/Redo system
function saveState() {
    // Remove any states after current index
    state.history = state.history.slice(0, state.historyIndex + 1);
    
    // Save current state
    const stateCopy = JSON.parse(JSON.stringify({
        image: state.image ? previewCanvas.toDataURL() : null,
        rotation: state.rotation,
        flipHorizontal: state.flipHorizontal,
        brightness: state.brightness,
        contrast: state.contrast,
        blur: state.blur,
        grayscale: state.grayscale,
        saturation: state.saturation,
        hue: state.hue,
        zoom: state.zoom,
        textLayers: state.textLayers,
        stickerLayers: state.stickerLayers
    }));
    
    state.history.push(stateCopy);
    state.historyIndex = state.history.length - 1;
    
    // Limit history size
    if (state.history.length > 20) {
        state.history.shift();
        state.historyIndex--;
    }
    
    updateHistoryButtons();
}

function undo() {
    if (state.historyIndex > 0) {
        state.historyIndex--;
        restoreState(state.history[state.historyIndex]);
    }
}

function redo() {
    if (state.historyIndex < state.history.length - 1) {
        state.historyIndex++;
        restoreState(state.history[state.historyIndex]);
    }
}

function restoreState(savedState) {
    if (savedState.image) {
        const img = new Image();
        img.onload = () => {
            state.image = img;
            applySavedState(savedState);
        };
        img.src = savedState.image;
    } else {
        applySavedState(savedState);
    }
}

function applySavedState(savedState) {
    state.rotation = savedState.rotation;
    state.flipHorizontal = savedState.flipHorizontal;
    state.brightness = savedState.brightness;
    state.contrast = savedState.contrast;
    state.blur = savedState.blur;
    state.grayscale = savedState.grayscale;
    state.saturation = savedState.saturation;
    state.hue = savedState.hue;
    state.zoom = savedState.zoom;
    state.textLayers = savedState.textLayers || [];
    state.stickerLayers = savedState.stickerLayers || [];
    
    // Update UI
    brightnessSlider.value = state.brightness;
    contrastSlider.value = state.contrast;
    blurSlider.value = state.blur;
    grayscaleSlider.value = state.grayscale;
    saturationSlider.value = state.saturation;
    hueSlider.value = state.hue;
    zoomSlider.value = state.zoom;
    rotateCustomSlider.value = state.rotation;
    
    updateValueDisplays();
    updateHistoryButtons();
    renderImage();
}

function updateHistoryButtons() {
    undoBtn.disabled = state.historyIndex <= 0;
    redoBtn.disabled = state.historyIndex >= state.history.length - 1;
}

// Export functions
function exportImage(format) {
    if (!state.image) {
        alert('Please upload an image first');
        return;
    }
    
    // Create export canvas with all layers
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');
    
    exportCanvas.width = previewCanvas.width;
    exportCanvas.height = previewCanvas.height;
    
    // Draw main image
    exportCtx.drawImage(previewCanvas, 0, 0);
    
    // Draw text layers
    state.textLayers.forEach(layer => {
        exportCtx.save();
        exportCtx.font = `${layer.bold ? 'bold ' : ''}${layer.italic ? 'italic ' : ''}${layer.size}px ${layer.font}`;
        exportCtx.fillStyle = layer.color;
        exportCtx.textBaseline = 'top';
        exportCtx.fillText(layer.text, layer.x, layer.y);
        exportCtx.restore();
    });
    
    // Draw sticker layers - need to load all images first
    const stickerPromises = state.stickerLayers.map(layer => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                exportCtx.drawImage(img, layer.x, layer.y, layer.width, layer.height);
                resolve();
            };
            img.onerror = () => resolve(); // Continue even if image fails to load
            img.src = layer.src;
        });
    });
    
    // Wait for all stickers to load, then export
    Promise.all(stickerPromises).then(() => {
        const link = document.createElement('a');
        link.download = `haianhem_editor_export.${format}`;
        link.href = exportCanvas.toDataURL(`image/${format === 'jpg' ? 'jpeg' : format}`, format === 'jpg' ? 0.92 : 1);
        link.click();
    });
}

// Reset function
function resetAll() {
    if (!state.originalImage) {
        alert('Please upload an image first');
        return;
    }
    
    if (confirm('Reset all changes? This cannot be undone.')) {
        state.image = state.originalImage;
        resetState();
        saveState();
        renderImage();
    }
}

// Initialize app
init();
