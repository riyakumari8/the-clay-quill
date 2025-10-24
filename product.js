import { fakeFetchProduct, PRODUCTS } from './data.js';
import { addToCart } from './cart.js';
import { toggleWishlist, getWishlist } from './wishlist.js';

let currentProduct = null;
let selectedVariant = null; // Stores the selected variant object

/**
 * Parses the URL query parameters to get the product ID.
 * @returns {string | null} The product ID or null.
 */
function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

/**
 * ---------------------------------------------------
 * UI RENDERING & UPDATES
 * ---------------------------------------------------
 */

/**
 * Dynamically updates product details based on the selected variant.
 */
function updateProductDetails() {
    const basePrice = currentProduct.price;
    const baseSku = currentProduct.id;
    let finalPrice = basePrice;
    let finalSku = baseSku;
    let stock = currentProduct.stock;
    
    // If variants exist and one is selected
    if (selectedVariant) {
        finalPrice += selectedVariant.price_mod;
        finalSku += selectedVariant.sku_suffix;
        stock = selectedVariant.stock;
    }

    // Update the UI elements
    document.getElementById('product-price').textContent = `$${finalPrice.toFixed(2)}`;
    document.getElementById('product-sku').textContent = finalSku;
    
    const stockStatusEl = document.getElementById('stock-status');
    const addToCartBtn = document.getElementById('add-to-cart-btn');

    stockStatusEl.textContent = stock > 0 ? `${stock} in stock` : 'Out of Stock';
    stockStatusEl.classList.toggle('text-danger', stock === 0);
    addToCartBtn.disabled = stock === 0;

    // Save the final SKU to the button for easy access on submission
    addToCartBtn.dataset.finalSku = finalSku;
    addToCartBtn.dataset.basePrice = finalPrice;
}

/**
 * Renders the image gallery (main image and thumbnails).
 */
function renderImageGallery() {
    const mainImgEl = document.getElementById('main-product-image');
    const thumbGalleryEl = document.getElementById('thumbnail-gallery');
    
    // Set the main image
    mainImgEl.src = currentProduct.image_main;
    mainImgEl.alt = currentProduct.name;

    // Combine main image and additional images for thumbnails
    const images = [currentProduct.image_main, ...(currentProduct.images || [])];
    thumbGalleryEl.innerHTML = images.map((src, index) => `
        <div class="col">
            <img src="${src}" class="img-fluid rounded shadow-sm border ${index === 0 ? 'border-primary' : ''}" 
                 alt="${currentProduct.name} thumbnail ${index + 1}" 
                 data-full-src="${src}" 
                 onclick="window.setMainImage(this)"
                 style="cursor: pointer;">
        </div>
    `).join('');
}

/**
 * Renders variant selectors (if they exist).
 */
function renderVariantSelectors() {
    const variantContainer = document.getElementById('variant-options');
    variantContainer.innerHTML = ''; // Clear previous options

    if (currentProduct.variants && currentProduct.variants.length > 0) {
        const variantType = currentProduct.variants[0].type; // Assuming one variant type for simplicity

        let html = `<label class="form-label fw-bold">${variantType.charAt(0).toUpperCase() + variantType.slice(1)}:</label><div class="d-flex flex-wrap gap-2 mb-3">`;

        currentProduct.variants.forEach((variant, index) => {
            const isChecked = index === 0; // Select the first variant by default
            
            html += `
                <input type="radio" class="btn-check variant-radio" 
                       name="product-variant" 
                       id="variant-${index}" 
                       data-index="${index}" 
                       autocomplete="off" 
                       ${isChecked ? 'checked' : ''} 
                       ${variant.stock === 0 ? 'disabled' : ''}>
                <label class="btn btn-outline-dark btn-sm" for="variant-${index}" 
                       title="${variant.stock > 0 ? '' : 'Out of Stock'}">
                    ${variant.value} ${variant.price_mod > 0 ? `(+$${variant.price_mod.toFixed(2)})` : ''}
                </label>
            `;
        });
        html += '</div>';
        variantContainer.innerHTML = html;
        
        // Default selection
        selectedVariant = currentProduct.variants[0];
        
        // Attach listener for variant change
        document.querySelectorAll('.variant-radio').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                selectedVariant = currentProduct.variants[index];
                document.querySelectorAll('#thumbnail-gallery img').forEach(img => img.classList.remove('border-primary'));
                document.querySelector(`#thumbnail-gallery img[data-full-src="${currentProduct.image_main}"]`)?.classList.add('border-primary');
                updateProductDetails();
                window.analytics.trackEvent('Product', 'Variant Selected', selectedVariant.value);
            });
        });
    }
}

/**
 * Sets the main product image and updates the lightbox source.
 * This function is global so it can be called directly from the HTML onclick attribute.
 * @param {HTMLImageElement} thumbnail - The clicked thumbnail element.
 */
window.setMainImage = (thumbnail) => {
    const mainImgEl = document.getElementById('main-product-image');
    const lightboxImgEl = document.getElementById('lightbox-image');

    mainImgEl.src = thumbnail.dataset.fullSrc;
    lightboxImgEl.src = thumbnail.dataset.fullSrc;
    
    // Update active thumbnail border
    document.querySelectorAll('#thumbnail-gallery img').forEach(img => img.classList.remove('border-primary'));
    thumbnail.classList.add('border-primary');
};

/**
 * ---------------------------------------------------
 * MAGNIFIER EFFECT
 * ---------------------------------------------------
 */

function setupMagnifier() {
    const container = document.querySelector('.magnifier-container');
    const target = document.querySelector('.magnifier-target');

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate percentage for position (0 to 100)
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;
        
        // Zoom factor (e.g., 1.5x zoom)
        const zoom = 1.5;

        // Calculate transform origin for the zoom effect
        target.style.transform = `scale(${zoom})`;
        target.style.transformOrigin = `${xPercent}% ${yPercent}%`;
    });

    container.addEventListener('mouseleave', () => {
        target.style.transform = 'scale(1)';
        target.style.transformOrigin = 'center center';
    });
}


/**
 * ---------------------------------------------------
 * INITIALIZATION
 * ---------------------------------------------------
 */

/**
 * Main function to load and initialize the product page.
 */
async function initProductPage() {
    const productId = getProductIdFromUrl();
    if (!productId) {
        document.getElementById('product-detail-container').innerHTML = 
            '<div class="alert alert-danger text-center">No product ID specified. <a href="shop.html">Go to Shop.</a></div>';
        return;
    }

    currentProduct = await fakeFetchProduct(productId);
    if (!currentProduct) {
        document.getElementById('product-detail-container').innerHTML = 
            '<div class="alert alert-danger text-center">Product not found. <a href="shop.html">Go to Shop.</a></div>';
        return;
    }
    
    // 1. Update static content
    document.getElementById('product-page-title').textContent = `${currentProduct.name} | The Clay & Quill`;
    document.getElementById('breadcrumb-name').textContent = currentProduct.name;
    document.getElementById('product-name').textContent = currentProduct.name;
    document.getElementById('product-category').textContent = currentProduct.category;
    document.getElementById('product-description').textContent = currentProduct.description;
    document.getElementById('product-rating').innerHTML = `<i class="bi bi-star-fill"></i> ${currentProduct.rating.toFixed(1)}`;

    // 2. Render UI components
    renderVariantSelectors();
    renderImageGallery();
    updateProductDetails();

    // 3. Setup interactivity
    setupMagnifier();
    setupCartSubmission();
    setupWishlistButton();
    setupReviewSubmission();
}

/**
 * Handles the Add to Cart button submission.
 */
function setupCartSubmission() {
    document.getElementById('product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const quantity = parseInt(document.getElementById('quantity-input').value);
        const btn = document.getElementById('add-to-cart-btn');
        const finalSku = btn.dataset.finalSku || currentProduct.id;
        
        // The base product ID is the first part of the final SKU
        const baseId = currentProduct.id; 
        
        // Pass the variant SKU suffix, which starts after the base ID
        const variantSuffix = finalSku.substring(baseId.length); 

        if (quantity > 0 && !btn.disabled) {
            addToCart(baseId, quantity, variantSuffix);
            alert(`Added ${quantity} x ${currentProduct.name} (${variantSuffix}) to cart!`);
            window.analytics.trackEvent('Ecommerce', 'Add to Cart', finalSku);
        }
    });
}

/**
 * Handles the Wishlist button state and interaction.
 */
function setupWishlistButton() {
    const btn = document.getElementById('toggle-wishlist-btn');
    const textEl = document.getElementById('wishlist-text');
    const productId = currentProduct.id;
    
    const isWishlisted = getWishlist().includes(productId);

    const updateButtonUI = (isAdded) => {
        textEl.textContent = isAdded ? 'Wishlisted' : 'Add to Wishlist';
        btn.classList.toggle('btn-outline-danger', !isAdded);
        btn.classList.toggle('btn-danger', isAdded);
    };

    updateButtonUI(isWishlisted);

    btn.addEventListener('click', () => {
        const added = toggleWishlist(productId);
        updateButtonUI(added);
        window.analytics.trackEvent('Product', added ? 'Wishlist Add' : 'Wishlist Remove', productId);
    });
}

/**
 * Handles the mock review submission.
 */
function setupReviewSubmission() {
    document.getElementById('review-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reviewer-name').value;
        const rating = document.getElementById('review-rating').value;
        const messageEl = document.getElementById('review-submit-message');

        // Simulate successful submission
        messageEl.textContent = `Thank you, ${name}! Your ${rating}-star review has been submitted and is pending approval.`;
        messageEl.style.display = 'block';
        messageEl.classList.add('text-success');

        // In a real app: save review data to an array/DB
        e.target.reset();
        window.analytics.trackEvent('UGC', 'Review Submitted', currentProduct.id);
    });
}

document.addEventListener('DOMContentLoaded', initProductPage);