import { PRODUCTS } from './data.js';
import { addToCart } from './cart.js'; // Import to use the cart functionality
import { toggleWishlist, getWishlist } from './wishlist.js'; // Import for wishlist buttons

/**
 * STATE MANAGEMENT
 * Object to hold the current filter and sort selections.
 */
let filterState = {
    category: [],
    material: '',
    maxPrice: 100,
    customizable: false,
    sortBy: 'default'
};

/**
 * Renders a single product card using the template (similar to main.js).
 * @param {Object} product - The product data object.
 * @returns {string} HTML string for the product card.
 */
function createProductCard(product) {
    const isWishlisted = getWishlist().includes(product.id);
    
    return `
        <div class="col" role="group" aria-labelledby="product-name-${product.id}">
            <div class="card product-card h-100">
                <a href="product.html?id=${product.id}" class="text-decoration-none text-dark">
                    <img src="${product.image_main}" class="card-img-top lazy-load" alt="${product.name}" loading="lazy" width="400" height="400">
                </a>
                <div class="card-body d-flex flex-column">
                    <h5 id="product-name-${product.id}" class="card-title text-muted-brown">${product.name}</h5>
                    <p class="card-text small mb-1">${product.category}</p>
                    <div class="d-flex align-items-center mb-2">
                         ${product.customizable ? '<span class="badge text-bg-primary me-2">Custom</span>' : ''}
                         <small class="text-muted">Rating: ${product.rating.toFixed(1)} <i class="bi bi-star-fill small"></i></small>
                    </div>
                    <p class="card-text fw-bold mt-auto fs-5">$${product.price.toFixed(2)}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <button class="btn btn-sm ${isWishlisted ? 'btn-danger' : 'btn-outline-danger'} toggle-wishlist-btn" 
                                data-product-id="${product.id}" 
                                aria-label="Toggle ${product.name} in wishlist">
                            <i class="bi bi-heart-fill"></i>
                        </button>
                        <button class="btn btn-primary add-to-cart-btn custom-cta-btn px-3 py-1" 
                                data-product-id="${product.id}" 
                                aria-label="Add ${product.name} to cart">
                            <i class="bi bi-bag-plus me-1"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * ---------------------------------------------------
 * FILTERING LOGIC
 * ---------------------------------------------------
 */

/**
 * Applies all filters to the product list.
 * @returns {Array} The filtered and sorted list of products.
 */
function filterAndSortProducts() {
    let filtered = PRODUCTS.filter(product => {
        // 1. Category Filter
        if (filterState.category.length > 0 && !filterState.category.includes(product.category)) {
            return false;
        }
        // 2. Price Filter
        if (product.price > filterState.maxPrice) {
            return false;
        }
        // 3. Material Filter
        if (filterState.material && product.material !== filterState.material) {
            return false;
        }
        // 4. Customizability Filter
        if (filterState.customizable && !product.customizable) {
            return false;
        }
        return true;
    });

    // Apply Sorting
    filtered.sort((a, b) => {
        switch (filterState.sortBy) {
            case 'price-asc': return a.price - b.price;
            case 'price-desc': return b.price - a.price;
            case 'name-asc': return a.name.localeCompare(b.name);
            case 'rating-desc': return b.rating - a.rating;
            default: return 0; // Default: maintain original order
        }
    });

    return filtered;
}

/**
 * Main function to refresh the product grid based on current state.
 */
function refreshProductGrid() {
    const results = filterAndSortProducts();
    const grid = document.getElementById('product-grid');
    const countDisplay = document.getElementById('product-count-display');
    const noResults = document.getElementById('no-results');

    countDisplay.textContent = `Showing ${results.length} product${results.length !== 1 ? 's' : ''}`;
    
    if (results.length === 0) {
        grid.innerHTML = '';
        noResults.style.display = 'block';
    } else {
        grid.innerHTML = results.map(createProductCard).join('');
        noResults.style.display = 'none';
        attachProductCardListeners(); // Re-attach listeners after rendering
    }
}

/**
 * ---------------------------------------------------
 * EVENT HANDLERS
 * ---------------------------------------------------
 */

/**
 * Synchronizes filter input changes across desktop and mobile controls.
 * @param {HTMLElement} target - The input element that changed.
 */
function handleFilterChange(target) {
    const filterType = target.getAttribute('data-filter');
    const value = target.value;
    const isChecked = target.checked;

    // Synchronize the change across the two sets of inputs (desktop/mobile)
    const syncInputs = document.querySelectorAll(`[data-filter="${filterType}"][id!="${target.id}"]`);
    
    syncInputs.forEach(input => {
        if (input.type === 'checkbox' || input.type === 'radio') {
            input.checked = isChecked;
        } else if (input.type === 'range' || input.tagName === 'SELECT') {
            input.value = value;
        }
        // Also sync price range output display
        if (input.id === 'price-range' || input.id === 'm-price-range') {
            document.getElementById('price-output').textContent = value;
            document.getElementById('m-price-output').textContent = value;
        }
    });

    // Update the state
    if (filterType === 'category') {
        filterState.category = Array.from(document.querySelectorAll('[data-filter="category"]:checked')).map(el => el.value);
    } else if (filterType === 'price') {
        filterState.maxPrice = parseFloat(value);
        document.getElementById('price-output').textContent = value;
        document.getElementById('m-price-output').textContent = value;
    } else if (filterType === 'material') {
        filterState.material = value;
    } else if (filterType === 'customizable') {
        filterState.customizable = isChecked;
    }

    refreshProductGrid();
    window.analytics.trackEvent('Shop', 'Filter Applied', `${filterType}: ${value}`);
}

/**
 * Clears all filters and resets the state.
 */
function clearFilters() {
    filterState.category = [];
    filterState.material = '';
    filterState.maxPrice = 100;
    filterState.customizable = false;

    // Reset all form inputs
    document.querySelectorAll('.filter-input').forEach(input => {
        if (input.type === 'checkbox') input.checked = false;
        if (input.type === 'range') input.value = 100;
        if (input.tagName === 'SELECT') input.value = '';
    });
    
    // Reset price display
    document.getElementById('price-output').textContent = '100';
    document.getElementById('m-price-output').textContent = '100';

    refreshProductGrid();
    window.analytics.trackEvent('Shop', 'Filters Cleared', 'All');
}


/**
 * Attaches listeners to the dynamically rendered product cards.
 */
function attachProductCardListeners() {
    // 1. Add to Cart Listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.dataset.productId;
            // Note: Since this is the shop page, we add the base product without variants.
            // Full variant selection happens on product.html.
            addToCart(productId, 1, ''); 
            alert(`Added ${PRODUCTS.find(p => p.id === productId)?.name} to cart!`);
        });
    });

    // 2. Wishlist Listeners
    document.querySelectorAll('.toggle-wishlist-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.dataset.productId;
            const added = toggleWishlist(productId);
            
            // Toggle button appearance
            button.classList.toggle('btn-danger', added);
            button.classList.toggle('btn-outline-danger', !added);
            
            window.analytics.trackEvent('Shop', added ? 'Wishlist Add' : 'Wishlist Remove', productId);
        });
    });
}

/**
 * Initialization function for the shop page.
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log("Shop Page Loaded. Initializing filters and product grid.");

    // Set initial product count
    document.getElementById('product-count-display').textContent = `Showing ${PRODUCTS.length} products`;
    
    // Attach listener to all filter inputs (desktop and mobile)
    document.querySelectorAll('.filter-input').forEach(input => {
        input.addEventListener(input.type === 'range' ? 'input' : 'change', (e) => {
            handleFilterChange(e.target);
        });
    });

    // Attach listener for sorting dropdown
    document.getElementById('sort-select').addEventListener('change', (e) => {
        filterState.sortBy = e.target.value;
        refreshProductGrid();
        window.analytics.trackEvent('Shop', 'Sort Changed', filterState.sortBy);
    });
    
    // Attach listeners for Clear Filters buttons (desktop and mobile)
    document.getElementById('clear-filters').addEventListener('click', clearFilters);
    document.getElementById('m-clear-filters').addEventListener('click', clearFilters);

    // Initial render
    refreshProductGrid(); 
});