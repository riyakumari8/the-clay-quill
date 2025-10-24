// =========================================================================
// Fake Backend Simulation: Products & Blog Data
// This data will be imported and used by main.js, shop.js, product.js, etc.
// =========================================================================

export const PRODUCTS = [
    {
        "id": "CQ-KEY-001",
        "name": "Dusty Rose Petal Keychain",
        "category": "Keychains",
        "material": "Polymer Clay",
        "price": 12.50,
        "stock": 45,
        "customizable": true,
        "description": "A delicate, hand-sculpted dusty rose petal, sealed with a matte varnish and attached to a brass swivel clasp. Made with clay & love.",
        "variants": [
            {"type": "clasp", "value": "brass", "price_mod": 0.00, "stock": 20, "sku_suffix": "-BR"}, 
            {"type": "clasp", "value": "silver", "price_mod": 0.50, "stock": 25, "sku_suffix": "-SL"}
        ],
        "rating": 4.8,
        "image_main": "assets/images/product-placeholders/keychain-rose.jpg",
        "images": ["assets/images/product-placeholders/keychain-rose-detail-1.jpg", "assets/images/product-placeholders/keychain-rose-detail-2.jpg"]
    },
    {
        "id": "CQ-PAINT-003",
        "name": "Muted Landscape Mini Canvas",
        "category": "Mini Paintings",
        "material": "Oil Paint, Canvas",
        "price": 35.00,
        "stock": 12,
        "customizable": false,
        "description": "An original 3x3 inch oil painting capturing a serene, muted brown and beige landscape. Comes with a tiny wooden easel.",
        "variants": [],
        "rating": 5.0,
        "image_main": "assets/images/product-placeholders/painting-landscape.jpg",
        "images": []
    },
    {
        "id": "CQ-SUPPLY-005",
        "name": "Artisan Clay Toolkit (Basic)",
        "category": "Art Supplies",
        "material": "Wood, Stainless Steel",
        "price": 24.99,
        "stock": 98,
        "customizable": false,
        "description": "The essential set for any clay artist. Includes wooden dotting tools, carving knives, and a handy carry pouch.",
        "variants": [],
        "rating": 4.5,
        "image_main": "assets/images/product-placeholders/supply-kit.jpg",
        "images": []
    },
    {
        "id": "CQ-CLAY-008",
        "name": "Matte Off-White Trinket Dish",
        "category": "Clay Crafts",
        "material": "Air-Dry Clay",
        "price": 18.00,
        "stock": 20,
        "customizable": true,
        "description": "Hand-formed circular dish with a subtle, irregular edge. Perfect for rings and small treasures. Sealed with a matte finish.",
        "variants": [
            {"type": "rim", "value": "smooth", "price_mod": 0.00, "stock": 10, "sku_suffix": "-SM"},
            {"type": "rim", "value": "textured", "price_mod": 1.00, "stock": 10, "sku_suffix": "-TX"}
        ],
        "rating": 4.9,
        "image_main": "assets/images/product-placeholders/dish-offwhite.jpg",
        "images": ["assets/images/product-placeholders/dish-offwhite-angle.jpg"]
    },
    {
        "id": "CQ-KEY-002",
        "name": "Custom Initial Clay Tag",
        "category": "Keychains",
        "material": "Ceramic Clay",
        "price": 15.00,
        "stock": 999,
        "customizable": true,
        "description": "A bespoke clay keychain tag, completely customized with your choice of text and color.",
        "variants": [{"type": "clasp", "value": "black"}, {"type": "clasp", "value": "gold"}],
        "rating": 4.7,
        "image_main": "assets/images/product-placeholders/keychain-initial.jpg",
        "images": []
    },
    {
        "id": "CQ-PAINT-004",
        "name": "Dusty Rose Abstract 5x7",
        "category": "Mini Paintings",
        "material": "Acrylic Paint, Paper",
        "price": 28.00,
        "stock": 30,
        "customizable": false,
        "description": "A soft 5x7 abstract piece in our core dusty rose and soft beige palette. Ready for framing.",
        "variants": [],
        "rating": 4.6,
        "image_main": "assets/images/product-placeholders/painting-abstract.jpg",
        "images": []
    },
    {
        "id": "CQ-CLAY-006",
        "name": "Muted Brown Candle Holder",
        "category": "Clay Crafts",
        "material": "Stoneware Clay",
        "price": 22.00,
        "stock": 15,
        "customizable": false,
        "description": "A robust, matte brown candle holder designed for quiet evenings. Holds standard tealights.",
        "variants": [],
        "rating": 4.8,
        "image_main": "assets/images/product-placeholders/candle-holder.jpg",
        "images": []
    },
    {
        "id": "CQ-SUPPLY-007",
        "name": "Hand-Mixed Pigment Set",
        "category": "Art Supplies",
        "material": "Natural Pigments",
        "price": 45.00,
        "stock": 50,
        "customizable": false,
        "description": "A set of four hand-mixed, earth-tone pigments for painting and coloring clay.",
        "variants": [],
        "rating": 4.9,
        "image_main": "assets/images/product-placeholders/pigment-set.jpg",
        "images": []
    }
];

export const BLOG_POSTS = [
    {
        "id": 1,
        "title": "The Quiet Art of Clay: A Beginner's Guide",
        "slug": "quiet-art-of-clay-beginners-guide",
        "date": "Oct 15, 2025",
        "author": "The Quill",
        "tags": ["Tutorial", "Clay"],
        "summary": "Start your journey into polymer clay with this simple, step-by-step tutorial on forming a perfect matte finish.",
        "content": "<p>Content of the full post...</p>"
    },
    {
        "id": 2,
        "title": "Finding Your Palette: Muted Earth Tones",
        "slug": "finding-your-palette-muted-tones",
        "date": "Oct 01, 2025",
        "author": "The Quill",
        "tags": ["Inspiration", "Color"],
        "summary": "A deep dive into the calm and confident world of soft beige, dusty rose, and muted brown in fine art.",
        "content": "<p>Content of the full post...</p>"
    },
    {
        "id": 3,
        "title": "Packaging for Joy: Our Shipping Philosophy",
        "slug": "packaging-for-joy",
        "date": "Sep 10, 2025",
        "author": "The Quill",
        "tags": ["Behind the Scenes", "Shop"],
        "summary": "How we ensure every piece arrives safely and feels like a thoughtful gift, even to yourself.",
        "content": "<p>Content of the full post...</p>"
    }
];

// FAKE BACKEND STUB: Helper function to mimic an API fetch
export const fakeFetchProduct = (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const product = PRODUCTS.find(p => p.id === id);
            resolve(product);
        }, 500); // Simulate network delay
    });
};