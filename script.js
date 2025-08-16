// Loads products from local JSON and filters by query
async function loadProducts(query = "") {
    // Path relative to index.html when served from project root
    const url = "shopping-data-scraper/new/data/products/half-price/woolworths-half-price-products.json";
    try {
        const response = await fetch(url);
        const products = await response.json();
        const container = document.getElementById("results");
        container.innerHTML = "";

        // Filter products by query (name, brand, or category)
        const filtered = products.filter(product => {
            const q = query.trim().toLowerCase();
            if (!q) return true;
            return (
                (product.name && product.name.toLowerCase().includes(q)) ||
                (product.brand && product.brand.toLowerCase().includes(q)) ||
                (product.categoryIds && product.categoryIds.join(" ").toLowerCase().includes(q)) ||
                (product.id && product.id.toLowerCase().includes(q))
            );
        });

        if (filtered.length > 0) {
            filtered.forEach(product => {
                const div = document.createElement("div");
                div.className = "product-card";
                // Extract SKU and create URL-friendly name
                let wooliesUrl = "#";
                if (product.id && product.id.includes("-")) {
                    const parts = product.id.split("-");
                    const sku = parts[1];
                    if (sku && product.name) {
                        // Hyphenate and lowercase the product name for the URL
                        const urlName = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
                        wooliesUrl = `https://www.woolworths.com.au/shop/productdetails/${sku}/${urlName}`;
                    }
                }
                div.innerHTML = `
                    <h3><a href="${wooliesUrl}" target="_blank" rel="noopener">${product.name}</a></h3>
                    <div class="product-info">
                        <strong>Brand:</strong> ${product.brand || "-"}<br>
                        <strong>Price:</strong> $${product.locations?.ALL?.price ?? "-"} <span style="color:#007046">(was $${product.locations?.ALL?.orgPrice ?? "-"})</span><br>
                        <strong>Category:</strong> ${(product.categoryIds || []).join(", ")}<br>
                        <strong>Barcode:</strong> ${product.id}
                    </div>
                    ${product.imageUrls && product.imageUrls[0] ? `<img src="${product.imageUrls[0]}" alt="${product.name}" style="max-width:100px;">` : ""}
                `;
                container.appendChild(div);
            });
        } else {
            container.textContent = "No products found.";
        }
    } catch (error) {
        console.error("Local JSON fetch error:", error);
        document.getElementById("results").textContent = "Failed to load products.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("search-input");
    loadProducts(""); // show all by default

    input.addEventListener("keypress", e => {
        if (e.key === "Enter") {
            loadProducts(input.value);
        }
    });
});

//# sourceMappingURL=app.js.map