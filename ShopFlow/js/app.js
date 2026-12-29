const $ = (selector) => document.querySelector(selector);

const pageRoot = $("#pageRoot");
const currentPage = pageRoot?.dataset.page;

const formatMoney = (amount) =>
    `₦${Number(amount || 0).toLocaleString("en-NG")}`;

const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

$("#todayLabel").textContent = new Date().toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short"
});

$("#sidebarToggle")?.addEventListener("click", () => {
    $("#sidebar").classList.toggle("sidebar-open");
});

$("#logoutButton")?.addEventListener("click", () => {
    window.location.href = "index.html";
});

function showToast(message) {
    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    $("#toastRegion").append(toast);
    window.setTimeout(() => toast.remove(), 2800);
}

function closeModal() {
    $("#modalBackdrop").classList.remove("is-open");
}

$("#modalClose")?.addEventListener("click", closeModal);

$("#modalBackdrop")?.addEventListener("click", (event) => {
    if (event.target.id === "modalBackdrop") closeModal();
});

function showModal({ title, description, fields, onSave }) {
    const fieldMarkup = fields
        .map((field) => {
            if (field.type === "select") {
                return `
                    <div class="form-field">
                        <label for="${field.name}">${field.label}</label>
                        <select id="${field.name}" name="${field.name}" required>
                            ${field.options.map((option) => `<option value="${option}">${option}</option>`).join("")}
                        </select>
                    </div>
                `;
            }

            return `
                <div class="form-field">
                    <label for="${field.name}">${field.label}</label>
                    <input
                        id="${field.name}"
                        name="${field.name}"
                        type="${field.type || "text"}"
                        value="${field.value ?? ""}"
                        ${field.min !== undefined ? `min="${field.min}"` : ""}
                        required
                    >
                </div>
            `;
        })
        .join("");

    $("#modalContent").innerHTML = `
        <h2>${title}</h2>
        <p>${description}</p>
        <form id="modalForm">
            ${fieldMarkup}
            <div class="modal-actions">
                <button class="button button-outline button-small" type="button" id="cancelModal">Cancel</button>
                <button class="button button-dark button-small" type="submit">Save changes</button>
            </div>
        </form>
    `;

    $("#modalBackdrop").classList.add("is-open");
    $("#cancelModal").addEventListener("click", closeModal);

    $("#modalForm").addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = Object.fromEntries(new FormData(event.currentTarget));
        const saved = onSave(formData);

        if (saved !== false) closeModal();
    });
}

function renderStats(items) {
    return `
        <div class="stats-grid">
            ${items
                .map(
                    ([label, value, note, symbol]) => `
                        <article class="stat-card">
                            <div class="stat-card-top">
                                <span>${label}</span>
                                <span class="stat-symbol">${symbol}</span>
                            </div>
                            <strong>${value}</strong>
                            <small>${note}</small>
                        </article>
                    `
                )
                .join("")}
        </div>
    `;
}

function renderTable(headers, rows) {
    const body =
        rows ||
        `<tr><td colspan="${headers.length}" class="empty-state">No records found.</td></tr>`;

    return `
        <div class="table-panel">
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr>
                    </thead>
                    <tbody>${body}</tbody>
                </table>
            </div>
        </div>
    `;
}

function renderDashboard() {
    const sales = ShopStore.getAll("sales");
    const products = ShopStore.getAll("products");
    const expenses = ShopStore.getAll("expenses");

    const revenue = sales.reduce((total, sale) => total + sale.total, 0);
    const lowStock = products.filter((product) => product.stock <= product.lowStockAt);

    $("#pageActions").innerHTML = `
        <button class="button button-dark button-small" data-action="sale">＋ Record a sale</button>
    `;

    const recentSales = sales
        .slice(0, 4)
        .map(
            (sale) => `
                <div class="activity-row">
                    <span class="activity-icon">↗</span>
                    <div>
                        <b>Sale #${sale.id}</b>
                        <small>${sale.customer} · ${formatDate(sale.date)}</small>
                    </div>
                    <strong>${formatMoney(sale.total)}</strong>
                </div>
            `
        )
        .join("");

    const lowStockRows = lowStock
        .map(
            (product) => `
                <tr>
                    <td><strong>${product.name}</strong></td>
                    <td>${product.sku}</td>
                    <td>${product.stock}</td>
                    <td><span class="status status-warning">Low stock</span></td>
                </tr>
            `
        )
        .join("");

    pageRoot.innerHTML = `
        ${renderStats([
            ["Total revenue", formatMoney(revenue), "Recorded sales", "₦"],
            ["Transactions", sales.length, "Recorded orders", "↗"],
            ["Products", products.length, "In your catalogue", "▤"],
            ["Low stock alerts", lowStock.length, "Products need attention", "!"]
        ])}

        <div class="dashboard-grid">
            <section class="panel">
                <div class="panel-heading">
                    <h3>Revenue overview</h3>
                    <small>Recorded sales</small>
                </div>
                <div class="simple-chart">
                    ${[35, 48, 42, 65, 54, 78, 68, 92].map((height) => `<span style="height:${height}%"></span>`).join("")}
                </div>
                <div class="chart-caption">Illustrative activity view based on the demo workspace.</div>
            </section>

            <section class="panel">
                <div class="panel-heading">
                    <h3>Recent activity</h3>
                    <small>Latest transactions</small>
                </div>
                <div class="activity-list">${recentSales}</div>
            </section>
        </div>

        <div class="section-row">
            <h3>Low stock watch</h3>
            <a href="inventory.html" class="text-link">View inventory →</a>
        </div>
        ${renderTable(["Product", "SKU", "In stock", "Status"], lowStockRows)}
    `;
}

function renderInventory() {
    const products = ShopStore.getAll("products");
    const stockUnits = products.reduce((total, product) => total + product.stock, 0);
    const lowStock = products.filter((product) => product.stock <= product.lowStockAt);
    const inventoryValue = products.reduce(
        (total, product) => total + product.price * product.stock,
        0
    );

    $("#pageActions").innerHTML = `<button class="button button-dark button-small" data-action="product">＋ Add product</button>`;

    pageRoot.innerHTML = `
        ${renderStats([
            ["Total products", products.length, "In your catalogue", "▤"],
            ["Stock units", stockUnits, "Across all products", "□"],
            ["Low stock", lowStock.length, "At or below alert level", "!"],
            ["Inventory value", formatMoney(inventoryValue), "At selling price", "₦"]
        ])}
        <div class="section-row table-toolbar">
            <h3>All products</h3>
            <div class="toolbar-controls">
                <input class="search-input" id="tableSearch" placeholder="Search products...">
                <select class="filter-select" id="stockFilter">
                    <option value="all">All stock</option>
                    <option value="low">Low stock only</option>
                </select>
            </div>
        </div>
        <div id="tableContainer"></div>
    `;

    const drawTable = () => {
        const query = $("#tableSearch").value.toLowerCase();
        const filter = $("#stockFilter").value;

        const rows = ShopStore.getAll("products")
            .filter((product) => {
                const matchesSearch =
                    product.name.toLowerCase().includes(query) ||
                    product.sku.toLowerCase().includes(query);

                const matchesStock =
                    filter === "all" || product.stock <= product.lowStockAt;

                return matchesSearch && matchesStock;
            })
            .map(
                (product) => `
                    <tr>
                        <td><strong>${product.name}</strong></td>
                        <td>${product.sku}</td>
                        <td>${product.category}</td>
                        <td>${formatMoney(product.price)}</td>
                        <td>${product.stock}</td>
                        <td><span class="status ${product.stock <= product.lowStockAt ? "status-warning" : ""}">${product.stock <= product.lowStockAt ? "Low stock" : "In stock"}</span></td>
                        <td>
                            <button class="table-action" data-edit="${product.id}">Edit</button>
                            <button class="table-action" data-delete="${product.id}">Delete</button>
                        </td>
                    </tr>
                `
            )
            .join("");

        $("#tableContainer").innerHTML = renderTable(
            ["Product", "SKU", "Category", "Price", "Stock", "Status", "Actions"],
            rows
        );
    };

    $("#tableSearch").addEventListener("input", drawTable);
    $("#stockFilter").addEventListener("change", drawTable);
    drawTable();
}

function renderSales() {
    const sales = ShopStore.getAll("sales");
    const revenue = sales.reduce((total, sale) => total + sale.total, 0);
    const average = sales.length ? revenue / sales.length : 0;

    $("#pageActions").innerHTML = `<button class="button button-dark button-small" data-action="sale">＋ Record a sale</button>`;

    pageRoot.innerHTML = `
        ${renderStats([
            ["Transactions", sales.length, "Recorded orders", "↗"],
            ["Sales value", formatMoney(revenue), "All recorded sales", "₦"],
            ["Average sale", formatMoney(average), "Per transaction", "◷"],
            ["Payment methods", new Set(sales.map((sale) => sale.method)).size, "Methods used", "▣"]
        ])}
        <div class="section-row table-toolbar">
            <h3>Transaction history</h3>
            <input class="search-input" id="tableSearch" placeholder="Search customer or receipt...">
        </div>
        <div id="tableContainer"></div>
    `;

    const drawTable = () => {
        const query = $("#tableSearch").value.toLowerCase();

        const rows = ShopStore.getAll("sales")
            .filter((sale) => `${sale.customer} ${sale.id}`.toLowerCase().includes(query))
            .map(
                (sale) => `
                    <tr>
                        <td><strong>#${sale.id}</strong></td>
                        <td>${sale.customer}</td>
                        <td>${sale.items}</td>
                        <td>${sale.method}</td>
                        <td>${formatDate(sale.date)}</td>
                        <td><strong>${formatMoney(sale.total)}</strong></td>
                        <td><span class="status">${sale.status || "Paid"}</span></td>
                    </tr>
                `
            )
            .join("");

        $("#tableContainer").innerHTML = renderTable(
            ["Receipt", "Customer", "Items", "Payment", "Date", "Amount", "Status"],
            rows
        );
    };

    $("#tableSearch").addEventListener("input", drawTable);
    drawTable();
}

function renderCustomers() {
    const customers = ShopStore.getAll("customers");
    const totalSpent = customers.reduce((total, customer) => total + customer.spent, 0);

    $("#pageActions").innerHTML = `<button class="button button-dark button-small" data-action="customer">＋ Add customer</button>`;

    pageRoot.innerHTML = `
        ${renderStats([
            ["Customers", customers.length, "Saved customer profiles", "♙"],
            ["Customer value", formatMoney(totalSpent), "Recorded purchase value", "₦"],
            ["Repeat customers", Math.max(0, customers.length - 1), "Demo estimate", "↻"],
            ["Average value", formatMoney(customers.length ? totalSpent / customers.length : 0), "Per customer", "◷"]
        ])}
        <div class="section-row table-toolbar">
            <h3>Customer directory</h3>
            <input class="search-input" id="tableSearch" placeholder="Search customers...">
        </div>
        <div id="tableContainer"></div>
    `;

    const drawTable = () => {
        const query = $("#tableSearch").value.toLowerCase();

        const rows = ShopStore.getAll("customers")
            .filter((customer) => `${customer.name} ${customer.phone}`.toLowerCase().includes(query))
            .map(
                (customer) => `
                    <tr>
                        <td><strong>${customer.name}</strong></td>
                        <td>${customer.phone}</td>
                        <td>${customer.email}</td>
                        <td>${formatMoney(customer.spent)}</td>
                        <td>
                            <button class="table-action" data-edit="${customer.id}">Edit</button>
                            <button class="table-action" data-delete="${customer.id}">Delete</button>
                        </td>
                    </tr>
                `
            )
            .join("");

        $("#tableContainer").innerHTML = renderTable(
            ["Name", "Phone", "Email", "Purchase value", "Actions"],
            rows
        );
    };

    $("#tableSearch").addEventListener("input", drawTable);
    drawTable();
}

function renderExpenses() {
    const expenses = ShopStore.getAll("expenses");
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    $("#pageActions").innerHTML = `<button class="button button-dark button-small" data-action="expense">＋ Add expense</button>`;

    pageRoot.innerHTML = `
        ${renderStats([
            ["Total expenses", formatMoney(total), "Recorded expenses", "₦"],
            ["Expense records", expenses.length, "All entries", "▤"],
            ["Largest expense", formatMoney(Math.max(0, ...expenses.map((expense) => expense.amount))), "Single entry", "↗"],
            ["Categories", new Set(expenses.map((expense) => expense.category)).size, "Expense types", "▦"]
        ])}
        <div class="section-row"><h3>Expense history</h3></div>
        <div id="tableContainer"></div>
    `;

    const rows = expenses
        .map(
            (expense) => `
                <tr>
                    <td><strong>${expense.title}</strong></td>
                    <td>${expense.category}</td>
                    <td>${formatDate(expense.date)}</td>
                    <td>${formatMoney(expense.amount)}</td>
                    <td><button class="table-action" data-delete="${expense.id}">Delete</button></td>
                </tr>
            `
        )
        .join("");

    $("#tableContainer").innerHTML = renderTable(
        ["Description", "Category", "Date", "Amount", "Actions"],
        rows
    );
}

function renderReports() {
    const sales = ShopStore.getAll("sales");
    const expenses = ShopStore.getAll("expenses");
    const revenue = sales.reduce((total, sale) => total + sale.total, 0);
    const expenseTotal = expenses.reduce((total, expense) => total + expense.amount, 0);

    pageRoot.innerHTML = `
        ${renderStats([
            ["Recorded revenue", formatMoney(revenue), "From demo transactions", "₦"],
            ["Recorded expenses", formatMoney(expenseTotal), "From expense entries", "↘"],
            ["Difference", formatMoney(revenue - expenseTotal), "Revenue minus recorded expenses", "∑"],
            ["Transactions", sales.length, "Recorded sales", "↗"]
        ])}
        <div class="dashboard-grid">
            <section class="panel">
                <div class="panel-heading"><h3>Sales activity</h3><small>Illustrative trend</small></div>
                <div class="simple-chart">
                    ${[34, 48, 40, 64, 55, 75, 60, 88, 70, 100, 82, 92].map((height) => `<span style="height:${height}%"></span>`).join("")}
                </div>
            </section>
            <section class="panel">
                <div class="panel-heading"><h3>Business summary</h3><small>Saved demo data</small></div>
                <div class="summary-row"><span>Gross recorded sales</span><b>${formatMoney(revenue)}</b></div>
                <div class="summary-row"><span>Recorded expenses</span><b>${formatMoney(expenseTotal)}</b></div>
                <div class="summary-row"><span>Difference</span><b>${formatMoney(revenue - expenseTotal)}</b></div>
                <p class="small-note">This is not a full accounting profit calculation. Product costs and taxes are not included.</p>
                <button class="button button-outline button-small" id="exportSales">Export sales CSV ↓</button>
            </section>
        </div>
    `;

    $("#exportSales").addEventListener("click", () => {
        const rows = [
            ["Receipt", "Customer", "Items", "Payment method", "Date", "Total"],
            ...sales.map((sale) => [
                sale.id,
                sale.customer,
                sale.items,
                sale.method,
                sale.date,
                sale.total
            ])
        ];

        const csv = rows
            .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
            .join("\\n");

        const file = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "shopflow-sales.csv";
        link.click();

        URL.revokeObjectURL(url);
    });
}

function renderSettings() {
    pageRoot.innerHTML = `
        <div class="settings-grid">
            <section class="settings-card">
                <h3>Business profile</h3>
                <p>Basic details for your workspace.</p>
                <div class="form-field">
                    <label for="businessName">Business name</label>
                    <input id="businessName" value="Mira Stores">
                </div>
                <div class="form-field">
                    <label for="currency">Currency</label>
                    <select id="currency"><option>Nigerian Naira (NGN ₦)</option></select>
                </div>
                <button class="button button-dark button-small" id="saveBusiness">Save details</button>
            </section>

            <section class="settings-card">
                <h3>Workspace preferences</h3>
                <p>Small choices that shape your workspace.</p>
                <div class="summary-row"><span>Low-stock reminders</span><input type="checkbox" checked></div>
                <div class="summary-row"><span>Show sample data</span><input type="checkbox" checked></div>
            </section>

            <section class="settings-card">
                <h3>Data management</h3>
                <p>Your demo data is stored in this browser's local storage.</p>
                <button class="button button-outline button-small" id="resetData">Reset demo data</button>
            </section>

            <section class="settings-card">
                <h3>About this demo</h3>
                <p>ShopFlow MVP · Vanilla HTML, CSS and JavaScript.</p>
                <div class="summary-row"><span>Storage</span><b>Browser localStorage</b></div>
                <div class="summary-row"><span>Backend connection</span><b>Not connected</b></div>
            </section>
        </div>
    `;

    $("#saveBusiness").addEventListener("click", () => showToast("Business details saved for this demo."));

    $("#resetData").addEventListener("click", () => {
        if (!confirm("Reset all ShopFlow demo data?")) return;

        ShopStore.reset();
        showToast("Demo data restored.");

        window.setTimeout(() => window.location.reload(), 400);
    });
}

function addRecord(collection, record) {
    ShopStore.add(collection, record);
    showToast("New record added.");
    window.setTimeout(() => window.location.reload(), 350);
}

function openSaleForm() {
    const products = ShopStore.getAll("products");

    showModal({
        title: "Record a sale",
        description: "Add a transaction. The product stock will update automatically.",
        fields: [
            {
                name: "product",
                label: "Product",
                type: "select",
                options: products.map((product) => product.name)
            },
            { name: "quantity", label: "Quantity", type: "number", value: 1, min: 1 },
            {
                name: "method",
                label: "Payment method",
                type: "select",
                options: ["Transfer", "Cash", "POS"]
            },
            { name: "customer", label: "Customer", value: "Walk-in customer" }
        ],
        onSave: (form) => {
            const product = products.find((item) => item.name === form.product);
            const quantity = Number(form.quantity);

            if (!product || quantity < 1 || product.stock < quantity) {
                showToast("Check the product and available stock.");
                return false;
            }

            product.stock -= quantity;

            addRecord("sales", {
                customer: form.customer || "Walk-in customer",
                items: quantity,
                total: product.price * quantity,
                method: form.method,
                date: new Date().toISOString(),
                status: "Paid"
            });

            ShopStore.save();
            return true;
        }
    });
}

function openAddForm(type) {
    const forms = {
        product: {
            collection: "products",
            title: "Add product",
            fields: [
                { name: "name", label: "Product name" },
                { name: "sku", label: "SKU" },
                { name: "category", label: "Category" },
                { name: "price", label: "Selling price (₦)", type: "number", min: 0 },
                { name: "stock", label: "Opening stock", type: "number", min: 0 },
                { name: "lowStockAt", label: "Low-stock alert level", type: "number", value: 5, min: 0 }
            ],
            convert: (form) => ({
                ...form,
                price: Number(form.price),
                stock: Number(form.stock),
                lowStockAt: Number(form.lowStockAt)
            })
        },
        customer: {
            collection: "customers",
            title: "Add customer",
            fields: [
                { name: "name", label: "Full name" },
                { name: "phone", label: "Phone number" },
                { name: "email", label: "Email address", type: "email" }
            ],
            convert: (form) => ({ ...form, spent: 0 })
        },
        expense: {
            collection: "expenses",
            title: "Add expense",
            fields: [
                { name: "title", label: "Description" },
                { name: "category", label: "Category" },
                { name: "amount", label: "Amount (₦)", type: "number", min: 1 }
            ],
            convert: (form) => ({
                ...form,
                amount: Number(form.amount),
                date: new Date().toISOString()
            })
        }
    };

    const config = forms[type];

    showModal({
        title: config.title,
        description: "Fill in the details below.",
        fields: config.fields,
        onSave: (form) => {
            addRecord(config.collection, config.convert(form));
            return true;
        }
    });
}

function editRecord(collection, id) {
    const item = ShopStore.getAll(collection).find((entry) => entry.id == id);

    if (!item) return;

    const isProduct = collection === "products";
    const fields = isProduct
        ? [
              { name: "name", label: "Product name", value: item.name },
              { name: "sku", label: "SKU", value: item.sku },
              { name: "price", label: "Price (₦)", type: "number", value: item.price, min: 0 },
              { name: "stock", label: "Stock", type: "number", value: item.stock, min: 0 }
          ]
        : [
              { name: "name", label: "Full name", value: item.name },
              { name: "phone", label: "Phone number", value: item.phone },
              { name: "email", label: "Email address", type: "email", value: item.email }
          ];

    showModal({
        title: "Edit record",
        description: "Update the details below.",
        fields,
        onSave: (form) => {
            if (isProduct) {
                form.price = Number(form.price);
                form.stock = Number(form.stock);
            }

            ShopStore.update(collection, id, form);
            showToast("Changes saved.");
            window.setTimeout(() => window.location.reload(), 350);

            return true;
        }
    });
}

$("#pageActions")?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;

    if (action === "sale") openSaleForm();
    if (action === "product" || action === "customer" || action === "expense") {
        openAddForm(action);
    }
});

pageRoot?.addEventListener("click", (event) => {
    const deleteId = event.target.closest("[data-delete]")?.dataset.delete;
    const editId = event.target.closest("[data-edit]")?.dataset.edit;

    if (deleteId) {
        if (!confirm("Delete this record?")) return;

        const collection = currentPage === "inventory" ? "products" : currentPage;
        ShopStore.remove(collection, deleteId);
        showToast("Record deleted.");

        window.setTimeout(() => window.location.reload(), 300);
    }

    if (editId) {
        const collection = currentPage === "inventory" ? "products" : "customers";
        editRecord(collection, editId);
    }
});

const pageRenderers = {
    dashboard: renderDashboard,
    sales: renderSales,
    inventory: renderInventory,
    customers: renderCustomers,
    expenses: renderExpenses,
    reports: renderReports,
    settings: renderSettings
};

pageRenderers[currentPage]?.();
