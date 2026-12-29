const ShopStore = (() => {
    const STORAGE_KEY = "shopflow-mvp-v1";

    const initialData = {
        products: [
            { id: 1, name: "Classic T-shirt", sku: "TS-001", category: "Clothing", price: 8500, stock: 24, lowStockAt: 5 },
            { id: 2, name: "Canvas Tote Bag", sku: "BG-014", category: "Accessories", price: 6200, stock: 8, lowStockAt: 10 },
            { id: 3, name: "Everyday Sneakers", sku: "SN-022", category: "Footwear", price: 28500, stock: 17, lowStockAt: 5 },
            { id: 4, name: "Linen Shirt", sku: "SH-008", category: "Clothing", price: 14500, stock: 3, lowStockAt: 5 },
            { id: 5, name: "Leather Wallet", sku: "AC-019", category: "Accessories", price: 12000, stock: 31, lowStockAt: 6 }
        ],
        customers: [
            { id: 1, name: "Amaka Okoro", phone: "0803 555 0142", email: "amaka@email.com", spent: 98500 },
            { id: 2, name: "Tunde Bello", phone: "0806 221 9034", email: "tunde@email.com", spent: 72500 },
            { id: 3, name: "Zainab Yusuf", phone: "0814 772 1090", email: "zainab@email.com", spent: 46000 }
        ],
        sales: [
            { id: 1008, customer: "Amaka Okoro", items: 2, total: 37000, method: "Transfer", date: new Date().toISOString(), status: "Paid" },
            { id: 1007, customer: "Walk-in customer", items: 1, total: 14500, method: "Cash", date: new Date(Date.now() - 86400000).toISOString(), status: "Paid" },
            { id: 1006, customer: "Tunde Bello", items: 3, total: 45500, method: "POS", date: new Date(Date.now() - 172800000).toISOString(), status: "Paid" }
        ],
        expenses: [
            { id: 501, title: "Shop rent", category: "Rent", amount: 85000, date: new Date().toISOString() },
            { id: 502, title: "Packaging materials", category: "Supplies", amount: 12500, date: new Date(Date.now() - 86400000).toISOString() }
        ]
    };

    let data;

    function cloneInitialData() {
        return JSON.parse(JSON.stringify(initialData));
    }

    function load() {
        try {
            data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || cloneInitialData();
        } catch (error) {
            data = cloneInitialData();
        }
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function getAll(collection) {
        return data[collection];
    }

    function add(collection, item) {
        const newItem = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            ...item
        };

        data[collection].unshift(newItem);
        save();

        return newItem;
    }

    function update(collection, id, changes) {
        const item = data[collection].find((entry) => entry.id == id);

        if (!item) return null;

        Object.assign(item, changes);
        save();

        return item;
    }

    function remove(collection, id) {
        data[collection] = data[collection].filter((item) => item.id != id);
        save();
    }

    function reset() {
        data = cloneInitialData();
        save();
    }

    load();

    return { getAll, add, update, remove, reset, save };
})();
