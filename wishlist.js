// =========================================================================
// Client-side Wishlist & Save-for-later Logic (Local Storage)
// =========================================================================

const WISHLIST_KEY = 'cq_wishlist_items';
const SFL_KEY = 'cq_sfl_items';

/**
 * Retrieves items from a specified list key (Wishlist or Save-for-later).
 * @param {string} key - The localStorage key.
 * @returns {Array<string>} Array of product IDs.
 */
function getItems(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
}

/**
 * Saves items to a specified list key.
 * @param {string} key - The localStorage key.
 * @param {Array<string>} items - The list of product IDs.
 */
function saveItems(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

/**
 * Toggles a product ID in a list.
 * @param {string} productId - The product ID to toggle.
 * @param {string} key - The list key (WISHLIST_KEY or SFL_KEY).
 * @returns {boolean} True if added, false if removed.
 */
function toggleItem(productId, key) {
    let items = getItems(key);
    const index = items.indexOf(productId);

    if (index > -1) {
        items.splice(index, 1); // Remove
        saveItems(key, items);
        return false;
    } else {
        items.push(productId); // Add
        saveItems(key, items);
        return true;
    }
}

// --- Public API ---

export const getWishlist = () => getItems(WISHLIST_KEY);
export const toggleWishlist = (productId) => toggleItem(productId, WISHLIST_KEY);

export const getSaveForLater = () => getItems(SFL_KEY);
export const toggleSaveForLater = (productId) => toggleItem(productId, SFL_KEY);