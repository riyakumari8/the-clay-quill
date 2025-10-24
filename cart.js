import { PRODUCTS } from './data.js';

// --- CONSTANTS ---
const CART_STORAGE_KEY = 'cq_cart_items';
const TAX_RATE = 0.07; // Mock 7% tax rate

// --- CART GETTERS/SETTERS (Same as before) ---
function getCart() {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated')); 
    updateCartPage(); // Trigger UI refresh on cart page
}

// --- PUBLIC API for adding items (used by product.js, custom-builder.js) ---

/**
 * Adds an item to the cart.
 * @param {string} productId - Base product ID.
 * @param {number} quantity - Quantity to add.
 * @param {string} variantSkuSuffix - Variant identifier (e.g., "-BR").
 * @param {Object} [customItemData=null] - Full data object for custom products.
 */
export function addToCart(productId, quantity = 1, variantSkuSuffix = '', customItemData = null) {
    const cart = getCart();
    
    // Determine unique cart ID: base ID + variant/custom flag
    const cartItemId = customItemData ? customItemData.id : productId + variantSkuSuffix;
    
    const existingItem = cart.find(item => item.id === cartItemId);

    if (existingItem && !customItemData) { // Only increment non-custom items
        existingItem.quantity += quantity;
    } else {
        // Find product details or use custom data
        const productBase = PRODUCTS.find(p => p.id === productId) || {};
        let itemToAdd = {};
        
        if (customItemData) {
            itemToAdd = customItemData;
        } else {
            // Standard product logic
            const basePrice = productBase.price || 0;
            let finalPrice = basePrice;
            
            // Find variant price modifier if needed
            const variant = productBase.variants?.find(v => v.sku_suffix === variantSkuSuffix);
            if (variant) {
                finalPrice += variant.price_mod;
            }

            itemToAdd = {
                id: cartItemId,
                productId: productId,
                name: productBase.name,
                price: finalPrice,
                variantInfo: variantSkuSuffix,
                quantity: quantity,
                image: productBase.image_main,
                isCustom: false,
            };
        }

        if (itemToAdd.id) {
            cart.push(itemToAdd);
        }
    }
    saveCart(cart);
}

// --- CART MANAGEMENT (Used by cart.html) ---

export function removeFromCart(cartItemId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== cartItemId);
    saveCart(cart);
}

export function updateQuantity(cartItemId, newQuantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === cartItemId);
    if (item && newQuantity > 0) {
        item.quantity = newQuantity;
        saveCart(cart);
    } else if (newQuantity === 0) {
        removeFromCart(cartItemId);
    }
}

// --- COUPON LOGIC (Exported for use in cart.html) ---

export const applyCoupon = (code, subtotal) => {
    // Demo coupons: 10% off, $5 flat off, expired
    const coupons = [
        { code: "CLAYLOVE", type: "percent", value: 0.10, expires: new Date("2026-01-01") },
        { code: "NUDE5", type: "flat", value: 5.00, expires: new Date("2028-12-31") },
        { code: "EXPIRED", type: "flat", value: 10.00, expires: new Date("2024-01-01") }
    ];

    const coupon = coupons.find(c => c.code === code.toUpperCase());

    if (!coupon) {
        return { success: false, message: "Coupon code not recognized.", discount: 0 };
    }
    if (coupon.expires < new Date()) {
        return { success: false, message: "Coupon is expired.", discount: 0 };
    }

    let discount = 0;
    if (coupon.type === "percent") {
        discount = subtotal * coupon.value;
    } else if (coupon.type === "flat") {
        discount = coupon.value;
    }
    
    // Cap discount to subtotal
    discount = Math.min(discount, subtotal);

    return { success: true, discount: discount, message: `${coupon.code} applied! Discount: $${discount.toFixed(2)}`, code: coupon.code };
};


// --- CALCULATIONS ---

/**
 * Calculates the full order summary based on current cart and selections.
 */
function calculateSummary(shippingCost, couponResult) {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const discount = couponResult.discount || 0;
    const taxableBase = subtotal - discount;

    const tax = taxableBase > 0 ? taxableBase * TAX_RATE : 0;
    
    const total = subtotal - discount + shippingCost + tax;

    return {
        subtotal: subtotal,
        shipping: shippingCost,
        discount: discount,
        tax: tax,
        total: total,
        couponCode: couponResult.code || 'None'
    };
}


// --- UI RENDERING (Cart Page Specific) ---

function renderCartItems() {
    const cart = getCart();
    const listEl = document.getElementById('cart-item-list');
    const emptyRowEl = document.getElementById('cart-empty-row');
    const payBtn = document.getElementById('pay-sandbox-btn');

    if (cart.length === 0) {
        listEl.innerHTML = `<tr id="cart-empty-row"><td colspan="5" class="text-center py-5 text-muted">Your cart is quiet. <a href="shop.html">Browse our collection.</a></td></tr>`;
        payBtn.disabled = true;
        return;
    }

    // Hide empty message
    if (emptyRowEl) emptyRowEl.remove();
    payBtn.disabled = false;

    listEl.innerHTML = cart.map(item => {
        let nameDetail = item.variantInfo.replace('-', ' ');
        if (item.isCustom) {
             nameDetail = `Custom: ${item.customization.text || 'Image'}`;
        }
        
        return `
            <tr data-cart-item-id="${item.id}">
                <td class="col-2">
                    <img src="${item.image || (item.isCustom ? 'data:image/svg+xml;charset=UTF-8,...' : PRODUCTS.find(p => p.id === item.productId)?.image_main)}" 
                         class="img-fluid rounded lazy-load" style="max-width: 80px;" alt="${item.name}">
                </td>
                <td class="col-4">
                    <p class="mb-0 fw-bold">${item.name}</p>
                    <p class="mb-0 small text-muted">${nameDetail}</p>
                    ${item.isCustom ? `<a href="custom.html?edit=${item.id}" class="small text-danger">Edit</a>` : ''}
                </td>
                <td class="col-2 fw-bold">$${item.price.toFixed(2)}</td>
                <td class="col-2">
                    <input type="number" class="form-control form-control-sm quantity-input" 
                           value="${item.quantity}" min="0" data-cart-item-id="${item.id}" style="width: 70px;">
                </td>
                <td class="col-2 fw-bold text-end">$${(item.price * item.quantity).toFixed(2)}</td>
                <td class="col-1 text-end">
                    <button class="btn btn-sm btn-outline-danger remove-item-btn" 
                            data-cart-item-id="${item.id}" aria-label="Remove item">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Attach listeners
    document.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            removeFromCart(e.currentTarget.dataset.cartItemId);
        });
    });

    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const newQty = parseInt(e.target.value);
            updateQuantity(e.target.dataset.cartItemId, newQty);
        });
    });
}

/**
 * Updates the summary panel on the cart page.
 */
function updateSummaryPanel() {
    const shippingEl = document.querySelector('input[name="shippingMethod"]:checked');
    const shippingCost = parseFloat(shippingEl?.dataset.cost || 0);
    const shippingMethod = shippingEl?.id === 'expressShipping' ? 'Express' : 'Standard';

    // Get current coupon data from hidden state or localStorage if needed
    const subtotal = getCart().reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const couponData = JSON.parse(localStorage.getItem('cq_active_coupon') || '{"discount": 0}');

    const summary = calculateSummary(shippingCost, couponData);

    // Update UI
    document.getElementById('summary-subtotal').textContent = `$${summary.subtotal.toFixed(2)}`;
    document.getElementById('summary-shipping-method').textContent = shippingMethod;
    document.getElementById('summary-shipping').textContent = `$${summary.shipping.toFixed(2)}`;
    document.getElementById('summary-coupon-code').textContent = summary.couponCode;
    document.getElementById('summary-discount').textContent = `-$${summary.discount.toFixed(2)}`;
    document.getElementById('summary-tax').textContent = `$${summary.tax.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${summary.total.toFixed(2)}`;
    document.getElementById('sandbox-total-amount').textContent = `$${summary.total.toFixed(2)}`;
}

/**
 * Master update function for the cart page.
 */
function updateCartPage() {
    renderCartItems();
    updateSummaryPanel();
}


// --- INITIALIZATION ---

function initCartPage() {
    // Check if cart is empty immediately to set button state
    if (getCart().length > 0) {
        document.getElementById('pay-sandbox-btn').disabled = false;
    }

    updateCartPage(); // Initial render and calculation

    // Event listener for coupon application
    document.getElementById('apply-coupon-btn').addEventListener('click', () => {
        const code = document.getElementById('coupon-code').value;
        const subtotal = getCart().reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const result = applyCoupon(code, subtotal);
        
        const messageEl = document.getElementById('coupon-message');
        messageEl.textContent = result.message;
        messageEl.classList.toggle('text-success', result.success);
        messageEl.classList.toggle('text-danger', !result.success);
        
        if (result.success) {
            localStorage.setItem('cq_active_coupon', JSON.stringify({ discount: result.discount, code: result.code }));
            window.analytics.trackEvent('Ecommerce', 'Coupon Applied', result.code);
        } else {
            localStorage.removeItem('cq_active_coupon');
        }
        updateSummaryPanel();
    });

    // Event listeners for shipping method change
    document.querySelectorAll('.shipping-radio').forEach(radio => {
        radio.addEventListener('change', updateSummaryPanel);
    });

    // Event listener for sandbox payment (MOCK FINAL STEP)
    document.getElementById('pay-sandbox-btn').addEventListener('click', () => {
        if (!document.getElementById('shipping-form').checkValidity()) {
             alert('Please fill out all required shipping details!');
             return;
        }

        const total = document.getElementById('summary-total').textContent;
        alert(`MOCK PAYMENT SUCCESS! Amount: ${total}. Order ID: #CQ${Date.now()}. 
               (In a real application, this triggers Stripe/Razorpay's API call.)`);
        window.analytics.trackEvent('Ecommerce', 'Checkout Complete', total);
        
        // Clear cart after successful mock payment
        localStorage.removeItem(CART_STORAGE_KEY);
        localStorage.removeItem('cq_active_coupon');
        window.dispatchEvent(new Event('cartUpdated')); // Update header
        
        // Redirect or show success message
        document.getElementById('cart-items-container').innerHTML = `<p class="alert alert-success text-center py-4">Thank you! Your order #${Date.now()} has been placed.</p>`;
        document.getElementById('pay-sandbox-btn').disabled = true;
    });

    // Print Packing Slip Button
    document.getElementById('print-packing-slip-btn').addEventListener('click', () => {
        window.print();
    });
}

document.addEventListener('DOMContentLoaded', initCartPage);