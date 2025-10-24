import { addToCart } from './cart.js'; // To add the final custom product to the cart

/**
 * ---------------------------------------------------
 * CUSTOMIZATION STATE & CANVAS SETUP
 * ---------------------------------------------------
 */

// Colors matching the matte aesthetic
const TEXT_COLORS = [
    { name: 'Muted Brown', hex: '#5c4a4a' },
    { name: 'Dusty Rose', hex: '#d8b5b5' },
    { name: 'Off-White', hex: '#f8f7f5' }
];

// Initial state object
const builderState = {
    customText: '',
    textSize: 36,
    textColor: TEXT_COLORS[0].hex,
    baseProductType: 'tag',
    basePrice: 15.00,
    customizationFee: 0.00,
    uploadedImage: null, // Stores Image object or null
    uploadedImageSrc: null, // Stores the data URL for cart submission
};

const canvas = document.getElementById('custom-canvas');
const ctx = canvas.getContext('2d');
const CANVAS_SIZE = 600;

// Set fixed dimensions for consistency
canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

// Canvas Drawing function
function drawPreview() {
    // 1. Clear Canvas and Draw Base Clay Background (Soft Beige)
    ctx.fillStyle = '#e6e0d8';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 2. Draw Base Product Shape (Matte Off-White for visibility)
    ctx.fillStyle = '#f8f7f5';
    ctx.beginPath();
    
    // Draw a circle for the 'tag' and a rounded rectangle for the 'mini-painting'
    if (builderState.baseProductType === 'tag') {
        ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, 200, 0, Math.PI * 2);
    } else {
        // Draw 400x400 rounded square (centered)
        const size = 400;
        const x = (CANVAS_SIZE - size) / 2;
        const y = (CANVAS_SIZE - size) / 2;
        const radius = 20;
        
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + size - radius, y);
        ctx.quadraticCurveTo(x + size, y, x + size, y + radius);
        ctx.lineTo(x + size, y + size - radius);
        ctx.quadraticCurveTo(x + size, y + size, x + size - radius, y + size);
        ctx.lineTo(x + radius, y + size);
        ctx.quadraticCurveTo(x, y + size, x, y + size - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
    ctx.fill();
    
    // Add a slight matte border effect
    ctx.strokeStyle = '#5c4a4a40';
    ctx.lineWidth = 10;
    ctx.stroke();

    // 3. Draw Uploaded Image (if available)
    if (builderState.uploadedImage) {
        const img = builderState.uploadedImage;
        const ratio = Math.min(300 / img.width, 300 / img.height); // Max size 300x300
        const w = img.width * ratio;
        const h = img.height * ratio;
        const x = (CANVAS_SIZE - w) / 2;
        const y = (CANVAS_SIZE - h) / 2;
        ctx.drawImage(img, x, y, w, h);
    }

    // 4. Draw Custom Text
    if (builderState.customText) {
        ctx.fillStyle = builderState.textColor;
        ctx.font = `bold ${builderState.textSize}pt 'Montserrat', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Ensure text is centered
        ctx.fillText(
            builderState.customText.toUpperCase(), 
            CANVAS_SIZE / 2, 
            CANVAS_SIZE / 2
        );
    }
}

/**
 * ---------------------------------------------------
 * UI AND PRICE UPDATES
 * ---------------------------------------------------
 */

function updatePrice() {
    let finalPrice = builderState.basePrice;
    let fee = 0;

    // Apply fee for complex customization
    if (builderState.uploadedImage || builderState.baseProductType === 'mini-painting') {
        fee = 5.00;
    }

    finalPrice += fee;
    builderState.customizationFee = fee;

    document.getElementById('custom-fee').textContent = `$${fee.toFixed(2)}`;
    document.getElementById('final-price').textContent = `$${finalPrice.toFixed(2)}`;
}

/**
 * Renders the color palette selectors.
 */
function renderColorPickers() {
    const container = document.getElementById('color-picker-options');
    container.innerHTML = TEXT_COLORS.map((color, index) => `
        <label 
            class="color-picker-label ${index === 0 ? 'active' : ''}" 
            style="background-color: ${color.hex};" 
            data-color-hex="${color.hex}"
            title="${color.name}"
            tabindex="0"
            role="radio"
            aria-checked="${index === 0}"
            aria-label="Color: ${color.name}"
        ></label>
    `).join('');

    // Add listener to color pickers
    container.querySelectorAll('.color-picker-label').forEach(label => {
        label.addEventListener('click', (e) => {
            const hex = e.target.dataset.colorHex;
            builderState.textColor = hex;

            // Update active state
            container.querySelectorAll('.color-picker-label').forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            
            drawPreview();
            window.analytics.trackEvent('Customizer', 'Color Selected', hex);
        });
    });
}


/**
 * ---------------------------------------------------
 * EVENT HANDLERS AND INIT
 * ---------------------------------------------------
 */

function setupEventListeners() {
    const form = document.getElementById('custom-builder-form');
    const customTextEl = document.getElementById('custom-text');
    const textSizeRangeEl = document.getElementById('text-size-range');
    const imageUploadEl = document.getElementById('image-upload');
    const baseProductEl = document.getElementById('base-product');

    // Text Input & Size Change
    [customTextEl, textSizeRangeEl].forEach(el => {
        el.addEventListener('input', () => {
            if (el.id === 'custom-text') {
                builderState.customText = el.value.substring(0, 15);
            } else if (el.id === 'text-size-range') {
                builderState.textSize = parseInt(el.value);
                document.getElementById('text-size-output').textContent = `${el.value}pt`;
            }
            drawPreview();
        });
    });
    
    // Base Product Change
    baseProductEl.addEventListener('change', (e) => {
        const selectedOption = e.target.options[e.target.selectedIndex];
        builderState.baseProductType = e.target.value;
        builderState.basePrice = parseFloat(selectedOption.dataset.basePrice);
        updatePrice();
        drawPreview();
        window.analytics.trackEvent('Customizer', 'Base Product Changed', builderState.baseProductType);
    });

    // Image Upload
    imageUploadEl.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) {
            builderState.uploadedImage = null;
            builderState.uploadedImageSrc = null;
            document.getElementById('uploaded-image-preview').style.display = 'none';
            updatePrice();
            drawPreview();
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            builderState.uploadedImageSrc = event.target.result; // Data URL for cart
            
            // Create image object for canvas drawing
            const img = new Image();
            img.onload = () => {
                builderState.uploadedImage = img;
                document.getElementById('uploaded-image-preview').src = event.target.result;
                document.getElementById('uploaded-image-preview').style.display = 'block';
                updatePrice();
                drawPreview();
                window.analytics.trackEvent('Customizer', 'Image Uploaded', file.type);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
    
    // Form Submission: Add Custom Order to Cart
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Ensure some customization was done or it's a painting
        if (!builderState.customText && !builderState.uploadedImage && builderState.baseProductType === 'tag') {
            alert("Please enter text or upload an image for your custom tag!");
            return;
        }

        const customItem = {
            id: 'CQ-CUSTOM-' + Date.now(), // Unique ID
            name: `Custom ${builderState.baseProductType.charAt(0).toUpperCase() + builderState.baseProductType.slice(1)}`,
            price: builderState.basePrice + builderState.customizationFee,
            quantity: 1,
            isCustom: true,
            customization: {
                text: builderState.customText,
                textSize: builderState.textSize,
                textColor: builderState.textColor,
                baseType: builderState.baseProductType,
                imageSrc: builderState.uploadedImageSrc, // Store data URL for "packing slip" preview
                customizationFee: builderState.customizationFee
            }
        };

        // Call the external cart function
        addToCart(customItem.id, 1, '', customItem);
        
        alert(`Your custom ${customItem.name} has been added to cart for $${customItem.price.toFixed(2)}!`);
        window.analytics.trackEvent('Ecommerce', 'Custom Order Added', customItem.id);
        
        // Optional: Reset form or direct to cart
        // form.reset();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderColorPickers();
    setupEventListeners();
    updatePrice(); // Initial price display
    drawPreview(); // Initial canvas draw
});