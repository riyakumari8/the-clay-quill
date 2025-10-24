import { PRODUCTS, BLOG_POSTS } from './data.js'; // Assumes data.js exports these constants

/**
 * UTILITY: Local Storage Persistence
 * Cart and Wishlist are handled in cart.js and wishlist.js, but main.js
 * handles the display counter.
 */
const STORAGE_KEYS = {
    CART: 'cq_cart_items',
    WISHLIST: 'cq_wishlist_items',
    SAVE_FOR_LATER: 'cq_sfl_items',
};

/**
 * Updates the cart count displayed in the navigation bar.
 */
function updateCartCount() {
    const cartItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
    const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

/**
 * Renders a standard product card for the Home page grid.
 * @param {Object} product - The product data object.
 * @returns {string} HTML string for the product card.
 */
function createProductCard(product) {
    // Generate a simple SKU for display
    const sku = product.id; 
    
    return `
        <div class="col" role="group" aria-labelledby="product-name-${product.id}">
            <div class="card product-card h-100">
                <a href="product.html?id=${product.id}" class="text-decoration-none text-dark">
                    <img src="${product.image_main}" class="card-img-top lazy-load" alt="${product.name}" loading="lazy" width="400" height="400">
                </a>
                <div class="card-body d-flex flex-column">
                    <h5 id="product-name-${product.id}" class="card-title text-muted-brown">${product.name}</h5>
                    <p class="card-text small mb-1">${product.category}</p>
                    <p class="card-text fw-bold mt-auto fs-5">$${product.price.toFixed(2)}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">SKU: ${sku}</small>
                        <button class="btn btn-sm btn-outline-primary add-to-cart-btn" 
                                data-product-id="${product.id}" 
                                aria-label="Add ${product.name} to cart">
                            <i class="bi bi-bag-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Renders the Featured Products section on the Home page.
 */
function renderFeaturedProducts() {
    const grid = document.getElementById('featured-products-grid');
    if (!grid) return;
    
    // Select the first 4 products to feature
    const featured = PRODUCTS.slice(0, 4); 
    grid.innerHTML = featured.map(createProductCard).join('');
    
    // Attach event listeners for Add to Cart
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = e.currentTarget.dataset.productId;
            // Simple call to cart.js stub (full implementation in cart.js)
            console.log(`[Cart] Attempting to add product ${productId}`);
            alert(`Added ${PRODUCTS.find(p => p.id === productId)?.name} to cart!`);
            window.analytics.trackEvent('Ecommerce', 'Add to Cart', productId);
            updateCartCount(); // Update the UI immediately
        });
    });
}

/**
 * Renders the Blog Teasers section on the Home page.
 */
function renderBlogTeasers() {
    const grid = document.getElementById('blog-teaser-grid');
    if (!grid) return;

    // Show the first 2 blog posts
    const teasers = BLOG_POSTS.slice(0, 2);
    
    grid.innerHTML = teasers.map(post => `
        <div class="col-md-6">
            <div class="card h-100 shadow-sm border-0">
                <div class="card-body">
                    <span class="badge bg-secondary mb-2">${post.tags[0]}</span>
                    <h5 class="card-title text-muted-brown">${post.title}</h5>
                    <p class="card-text">${post.summary}</p>
                    <a href="post.html?slug=${post.slug}" class="btn btn-sm btn-outline-dark">Read More &rarr;</a>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Handles the Theme Switcher (UI Only).
 */
function setupThemeSwitcher() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    // Initialize based on localStorage or default to 'matte-beige'
    let currentTheme = localStorage.getItem('cq_theme') || 'matte-beige';
    document.body.setAttribute('data-theme', currentTheme);

    themeToggle.addEventListener('click', () => {
        currentTheme = (currentTheme === 'matte-beige') ? 'matte-dark' : 'matte-beige';
        document.body.setAttribute('data-theme', currentTheme);
        localStorage.setItem('cq_theme', currentTheme);
        window.analytics.trackEvent('UI', 'Theme Toggle', currentTheme);
    });
}

/**
 * Handles the Mock Multi-Seller/Solo-Seller UI toggle.
 */
function setupSellerModeToggle() {
    const toggle = document.getElementById('sellerModeSwitch');
    if (!toggle) return;

    // Function to apply UI changes (stub)
    const applyMode = (isMulti) => {
        const logo = document.querySelector('.navbar-brand');
        if (isMulti) {
            logo.textContent = "The Clay & Quill MKT";
            // In a real app, you'd show a 'Vendors' link here
        } else {
            logo.textContent = "The Clay & Quill";
        }
        localStorage.setItem('cq_seller_mode_mock', isMulti ? 'multi' : 'solo');
    };

    // Initialize state
    const savedMode = localStorage.getItem('cq_seller_mode_mock') === 'multi';
    toggle.checked = savedMode;
    applyMode(savedMode);

    toggle.addEventListener('change', (e) => {
        applyMode(e.target.checked);
        alert(`UI Mode Switched: ${e.target.checked ? 'Multi-Seller' : 'Solo Seller'} (Mock)`);
    });
}

/**
 * Handles the Theme Switcher (UI Persistence).
 */
function setupThemeSwitcher() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    // Define the theme names
    const THEMES = ['matte-beige', 'matte-rose-dark'];
    
    // Initialize based on localStorage or default to the first theme
    let currentTheme = localStorage.getItem('cq_theme') || THEMES[0];
    document.body.setAttribute('data-theme', currentTheme);

    const updateToggleIcon = (theme) => {
        // Simple example: change the palette icon color/style
        themeToggle.classList.toggle('btn-dark', theme === 'matte-rose-dark');
        themeToggle.classList.toggle('btn-light', theme === 'matte-beige');
    };

    updateToggleIcon(currentTheme);

    themeToggle.addEventListener('click', () => {
        // Find the index of the current theme
        const currentIndex = THEMES.indexOf(currentTheme);
        
        // Cycle to the next theme (or wrap around to the start)
        const nextIndex = (currentIndex + 1) % THEMES.length;
        const newTheme = THEMES[nextIndex];

        currentTheme = newTheme;
        document.body.setAttribute('data-theme', currentTheme);
        localStorage.setItem('cq_theme', currentTheme);
        updateToggleIcon(currentTheme);
        
        window.analytics.trackEvent('UI', 'Theme Toggle', currentTheme);
    });
}
/**
 * Main application initialization function.
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log("The Clay & Quill: DOM Loaded. Initializing Client-side Logic.");
    updateCartCount();
    renderFeaturedProducts();
    renderBlogTeasers();
    setupThemeSwitcher();
    setupSellerModeToggle();

    // Placeholder for lazy-loading images that don't auto-load (Bootstrap 5 handles most)
    // const lazyImages = document.querySelectorAll('img.lazy-load');
    // ... IntersectionObserver logic (omitted for brevity)
});