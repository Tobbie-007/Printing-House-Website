// AVAI & SONS PUBLISHERS - CORE CART INTERACTIVITY ENGINE
document.addEventListener("DOMContentLoaded", () => {
    initCartEngine();
});

// Global state controller
let cart = JSON.parse(localStorage.getItem("avai_sons_cart")) || [];

function initCartEngine() {
    updateNavbarBadge();

    // Check if we are on the Shop Page
    if (document.querySelector(".btn-add-cart")) {
        setupShopListeners();
    }

    // Check if we are on the Cart Page
    if (document.getElementById("active-cart-ledger") || document.getElementById("empty-cart-msg")) {
        renderCartPage();
        setupCheckoutFormListener(); // Intercepts and processes form checkout submissions
    }
}

// 1. NAVBAR DATA SYNC

function updateNavbarBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) {
        // Compute total quantity across all item objects
        const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
        badge.textContent = totalItems;
    }
}

function saveCartState() {
    localStorage.setItem("avai_sons_cart", JSON.stringify(cart));
    updateNavbarBadge();
}

// 2. SHOP MODULE: ADD TO CART

function setupShopListeners() {
    const addButtons = document.querySelectorAll(".btn-add-cart");

    addButtons.forEach((button) => {
        // Prevent multiple listeners if code re-runs
        button.replaceWith(button.cloneNode(true));
    });

    // Re-select after clean clone
    document.querySelectorAll(".btn-add-cart").forEach((button) => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            const card = button.closest(".product-card");
            
            // Extract item context cleanly from HTML structures
            const name = card.querySelector(".product-title").textContent.trim();
            const priceText = card.querySelector(".product-price").textContent.trim();
            
            // Parse currency string safely handling "KES" or "Ksh."
            const price = parseFloat(priceText.replace(/[^0-9.]/g, ""));

            // Check if item is already present
            const existingItem = cart.find(item => item.name === name);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    name: name,
                    price: price,
                    quantity: 1,
                    meta: card.closest(".shop-section")?.querySelector("h2")?.textContent.trim() || "Publishing Materials"
                });
            }

            saveCartState();
            
            // Temporary interactive feedback on click
            const originalText = button.textContent;
            button.textContent = "Added ✓";
            button.style.backgroundColor = "#778c51"; // Turn brand green temporarily
            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = ""; // Fallback to CSS default terracotta
            }, 800);
        });
    });
}

// 3. CART MODULE: RENDER & STATE MANIPULATION

function renderCartPage() {
    const emptyState = document.getElementById("empty-cart-msg");
    const activeLedger = document.getElementById("active-cart-ledger");
    const checkoutBtn = document.getElementById("checkout-action-btn");
    
    const subtotalDisplay = document.getElementById("summary-subtotal");
    const totalDisplay = document.getElementById("summary-total");
    const shippingDisplay = document.getElementById("summary-shipping");

    if (cart.length === 0) {
        // Show empty screen, hide standard table markup
        emptyState.classList.remove("is-hidden");
        activeLedger.classList.add("is-hidden");
        if (checkoutBtn) checkoutBtn.disabled = true;

        if (subtotalDisplay) subtotalDisplay.textContent = "Ksh. 0.00";
        if (shippingDisplay) shippingDisplay.textContent = "Ksh. 0.00";
        if (totalDisplay) totalDisplay.textContent = "Ksh. 0.00";
        return;
    }

    // Toggle view components
    emptyState.classList.add("is-hidden");
    activeLedger.classList.remove("is-hidden");
    if (checkoutBtn) checkoutBtn.disabled = false;

    // TARGET THE TABLE BODY CONTEXT
    const tbody = activeLedger.querySelector(".cart-table tbody");
    tbody.innerHTML = ""; // Wipe standard fallback mock rows

    let subtotal = 0;

    cart.forEach((item, index) => {
        const itemSubtotal = item.price * item.quantity;
        subtotal += itemSubtotal;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="item-details">
                <span class="item-name">${item.name}</span>
                <span class="item-meta">${item.meta}</span>
            </td>
            <td class="col-qty">
                <div style="display: inline-flex; align-items: center; gap: 4px;">
                    <button class="qty-btn dec-btn" data-index="${index}" style="padding: 0.25rem 0.5rem; cursor: pointer; border: 1px solid #cbd5e1; background: #f1f5f9; font-weight: bold; border-radius: 4px;">-</button>
                    <input type="number" value="${item.quantity}" min="1" data-index="${index}" style="width: 50px; text-align: center; border: 1px solid #cbd5e1; padding: 0.4rem 0; border-radius: 4px;" readonly>
                    <button class="qty-btn inc-btn" data-index="${index}" style="padding: 0.25rem 0.5rem; cursor: pointer; border: 1px solid #cbd5e1; background: #f1f5f9; font-weight: bold; border-radius: 4px;">+</button>
                </div>
                <button class="remove-item-lnk" data-index="${index}" style="display: block; background: none; border: none; color: #ab520e; font-size: 0.8rem; cursor: pointer; margin-top: 0.5rem; padding: 0; text-decoration: underline;">Remove Item</button>
            </td>
            <td class="price-text">Ksh. ${item.price.toLocaleString()}</td>
            <td class="price-text">Ksh. ${itemSubtotal.toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });

    // Compute balance ledgers
    const shipping = subtotal > 0 ? 500 : 0; // Flat logistics rate in KES
    const total = subtotal + shipping;

    if (subtotalDisplay) subtotalDisplay.textContent = `Ksh. ${subtotal.toLocaleString()}`;
    if (shippingDisplay) shippingDisplay.textContent = `Ksh. ${shipping.toLocaleString()}`;
    if (totalDisplay) totalDisplay.textContent = `Ksh. ${total.toLocaleString()}`;

    setupCartControlListeners();
}

function setupCartControlListeners() {
    // Increase quantity event handlers
    document.querySelectorAll(".inc-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const index = parseInt(btn.getAttribute("data-index"));
            cart[index].quantity += 1;
            saveCartState();
            renderCartPage();
        });
    });

    // Decrease quantity event handlers
    document.querySelectorAll(".dec-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const index = parseInt(btn.getAttribute("data-index"));
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                // If it falls below 1, purge the entry completely
                cart.splice(index, 1);
            }
            saveCartState();
            renderCartPage();
        });
    });

    // Explicit "Remove Item" text links
    document.querySelectorAll(".remove-item-lnk").forEach(lnk => {
        lnk.addEventListener("click", () => {
            const index = parseInt(lnk.getAttribute("data-index"));
            cart.splice(index, 1);
            saveCartState();
            renderCartPage();
        });
    });

    const clearBtn = document.getElementById("clear-cart-btn");
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            cart = [];
            saveCartState();
            renderCartPage();
        });
    }
}

// 4. CHECKOUT COMPLETE & RESET MODULE

function setupCheckoutFormListener() {
    // Target the checkout submission form inside the summary column sidebar
    const checkoutForm = document.querySelector(".cart-sidebar form");
    
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            // Stop the browser from executing a standard HTML page reload/refresh
            e.preventDefault();

            // Display a professional completion notice window to the client
            alert("Secure Checkout Confirmed! Your institutional print batch request has been submitted successfully.");

            // Flush the current working data array and clear browser local memory
            cart = [];
            localStorage.removeItem("avai_sons_cart");

            // Redirect the client back to a pristine landing canvas state
            window.location.href = "index.html";
        });
    }
}