import { PRODUCTS } from './data.js';

// Deep copy the PRODUCTS array to simulate a local database state
let mockProducts = JSON.parse(JSON.stringify(PRODUCTS));

// Mock Order Data (Simulated data from checkout submissions)
let mockOrders = [
    { id: 'CQORD-9001', customer: 'Arty San', total: 62.50, items: 3, status: 'Pending', timestamp: Date.now() - 86400000 },
    { id: 'CQORD-9002', customer: 'Quiet Maker', total: 35.00, items: 1, status: 'Pending', timestamp: Date.now() - 3600000 },
    { id: 'CQORD-9003', customer: 'Clay Lover', total: 12.50, items: 1, status: 'Shipped', timestamp: Date.now() - 172800000 }
];

const LOW_STOCK_THRESHOLD = 15;

/**
 * ---------------------------------------------------
 * RENDERING & UI UPDATES
 * ---------------------------------------------------
 */

/**
 * Updates the key statistical cards on the Overview tab.
 */
function updateOverviewStats() {
    const totalProducts = mockProducts.length;
    const pendingOrders = mockOrders.filter(o => o.status === 'Pending').length;
    const lowStockCount = mockProducts.filter(p => p.stock < LOW_STOCK_THRESHOLD).length;

    document.getElementById('stat-products').textContent = totalProducts;
    document.getElementById('stat-orders').textContent = pendingOrders;
    document.getElementById('stat-low-stock').textContent = lowStockCount;
    document.getElementById('orders-count').textContent = pendingOrders;
}

/**
 * Renders the Inventory Management table.
 */
function renderInventoryTable() {
    const tbody = document.getElementById('inventory-table-body');
    tbody.innerHTML = mockProducts.map(p => {
        const rowClass = p.stock < LOW_STOCK_THRESHOLD ? 'table-warning' : '';
        return `
            <tr class="${rowClass}">
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td><input type="number" class="form-control form-control-sm stock-input" 
                       data-id="${p.id}" value="${p.stock}" min="0" style="width: 80px;"></td>
                <td>$${p.price.toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-danger delete-product-btn" 
                            data-id="${p.id}"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');

    // Attach listeners for stock updates and deletion
    document.querySelectorAll('.stock-input').forEach(input => {
        input.addEventListener('change', (e) => updateProductStock(e.target.dataset.id, parseInt(e.target.value)));
    });
    document.querySelectorAll('.delete-product-btn').forEach(button => {
        button.addEventListener('click', (e) => deleteProduct(e.target.dataset.id || e.target.closest('button').dataset.id));
    });
}

/**
 * Renders the Orders Management table.
 */
function renderOrdersTable() {
    const tbody = document.getElementById('orders-table-body');
    tbody.innerHTML = mockOrders.map(o => {
        const isPending = o.status === 'Pending';
        const statusClass = isPending ? 'text-danger' : 'text-success';
        const actionButton = isPending 
            ? `<button class="btn btn-sm btn-success mark-shipped-btn" data-id="${o.id}"><i class="bi bi-check-lg"></i> Mark Shipped</button>`
            : `<button class="btn btn-sm btn-secondary" disabled>Shipped</button>`;

        return `
            <tr>
                <td>${o.id}</td>
                <td>${o.customer}</td>
                <td>$${o.total.toFixed(2)}</td>
                <td class="${statusClass} fw-bold">${o.status}</td>
                <td>${actionButton}</td>
            </tr>
        `;
    }).join('');

    // Attach listener for 'Mark Shipped'
    document.querySelectorAll('.mark-shipped-btn').forEach(button => {
        button.addEventListener('click', (e) => markOrderShipped(e.target.dataset.id || e.target.closest('button').dataset.id));
    });
}

/**
 * ---------------------------------------------------
 * MOCK CRUD OPERATIONS
 * ---------------------------------------------------
 */

function updateProductStock(productId, newStock) {
    const product = mockProducts.find(p => p.id === productId);
    if (product) {
        product.stock = newStock;
        alert(`Stock for ${product.name} updated to ${newStock}. (Mock Save)`);
        refreshAdminUI();
    }
}

function deleteProduct(productId) {
    if (confirm(`Are you sure you want to delete product ID ${productId}?`)) {
        mockProducts = mockProducts.filter(p => p.id !== productId);
        alert(`Product ${productId} deleted. (Mock Save)`);
        refreshAdminUI();
    }
}

function addProduct(name, category, price, stock, image) {
    const newId = `CQ-NEW-${Date.now().toString().slice(-4)}`;
    const newProduct = {
        id: newId,
        name,
        category,
        price: parseFloat(price),
        stock: parseInt(stock),
        customizable: false,
        description: "New item added via admin mock dashboard.",
        variants: [],
        rating: 0,
        image_main: image,
        images: []
    };
    mockProducts.push(newProduct);
    alert(`New product ${name} added with ID ${newId}. (Mock Save)`);
    refreshAdminUI();
}

function markOrderShipped(orderId) {
    const order = mockOrders.find(o => o.id === orderId);
    if (order) {
        order.status = 'Shipped';
        alert(`Order ${orderId} marked as SHIPPED! (Mock Save)`);
        refreshAdminUI();
    }
}

/**
 * ---------------------------------------------------
 * DATA TOOLS
 * ---------------------------------------------------
 */

/**
 * Generates and downloads a mock CSV of the current inventory.
 */
function exportCSV() {
    const headers = ["ID", "Name", "Category", "Price", "Stock", "Customizable", "Image URL"];
    
    // Simple logic to escape strings for CSV safety
    const escape = (str) => `"${String(str).replace(/"/g, '""')}"`;

    const rows = mockProducts.map(p => [
        p.id,
        p.name,
        p.category,
        p.price.toFixed(2),
        p.stock,
        p.customizable ? 'Yes' : 'No',
        p.image_main
    ].map(escape).join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    
    // Create a Blob and a temporary link to trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `clay-quill-inventory-export-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    
    document.getElementById('csv-export-message').textContent = 'CSV export complete!';
    document.getElementById('csv-export-message').classList.add('text-success');
    window.analytics.trackEvent('Admin', 'Export CSV', 'Inventory');
}


/**
 * ---------------------------------------------------
 * INITIALIZATION
 * ---------------------------------------------------
 */

function refreshAdminUI() {
    updateOverviewStats();
    renderInventoryTable();
    renderOrdersTable();
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Setup Tab Switching
    document.querySelectorAll('.list-group-item-action').forEach(tabLink => {
        tabLink.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTabId = e.target.getAttribute('data-tab');
            
            // Toggle active class on links
            document.querySelectorAll('.list-group-item-action').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');
            
            // Toggle active content
            document.querySelectorAll('.admin-tab').forEach(tab => {
                tab.style.display = 'none';
                if (tab.id === targetTabId) {
                    tab.style.display = 'block';
                }
            });
            window.analytics.trackEvent('Admin', 'Tab Switched', targetTabId);
        });
    });

    // 2. Setup Add Product Form
    document.getElementById('add-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.target;
        addProduct(
            form.elements['new-name'].value,
            form.elements['new-category'].value,
            form.elements['new-price'].value,
            form.elements['new-stock'].value,
            form.elements['new-image'].value
        );
        form.reset();
    });

    // 3. Setup CSV Export Button
    document.getElementById('export-csv-btn').addEventListener('click', exportCSV);
    
    // 4. Initial Load
    refreshAdminUI(); 
});