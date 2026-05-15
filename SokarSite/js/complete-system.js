'use strict';

// ════════════════════════════════════════════════════════════════════════════════════
// 🎯 COMPLETE SOKAR MANAGEMENT SYSTEM - LANGUAGE, CART & UI HANDLERS
// ════════════════════════════════════════════════════════════════════════════════════

const USD_RATE = 50;

// ──────────────────────────────────────────────────────────────────────────────────────
// 1️⃣ LANGUAGE & TRANSLATION SYSTEM
// ──────────────────────────────────────────────────────────────────────────────────────

function applyLanguage(lang) {
    currentLang = lang || 'ar';
    localStorage.setItem('SokarLang', currentLang);
    
    const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.body.dir = dir;
    document.body.setAttribute('dir', dir);

    // Update page text
    updatePageText();
    updateProductsDisplay();
    updateAllPrices();
    
    // Update language buttons
    const langSwitch = document.getElementById('langSwitch');
    const langSwitchTop = document.getElementById('langSwitchTop');
    
    if (langSwitch) {
        langSwitch.innerHTML = `<i class="fas fa-globe"></i> <span id="langText">${currentLang === 'ar' ? 'English' : 'العربية'}</span>`;
    }
    if (langSwitchTop) {
        langSwitchTop.innerHTML = `<i class="fas fa-globe"></i> <span id="langTextTop">${currentLang === 'ar' ? 'English' : 'العربية'}</span>`;
    }

    // Update theme toggle button
    const themeBtn = document.getElementById('themeToggleTop');
    if (themeBtn) {
        themeBtn.title = currentLang === 'ar' ? 'تبديل المظهر' : 'Toggle Theme';
    }
}

function updatePageText() {
    const t = translations[currentLang];
    const isAr = currentLang === 'ar';

    // Update cart labels
    const cartLabel = document.getElementById('cartLabel');
    if (cartLabel) cartLabel.textContent = t.cartLabel;

    // Update hero text
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle && !heroTitle.innerHTML.includes('<br')) {
        if (isAr) {
            heroTitle.innerHTML = 'SokarManagement<br>حلول التشغيل وإدارة مراكز الألعاب';
        } else {
            heroTitle.innerHTML = 'SokarManagement<br>Gaming Center Solutions';
        }
    }

    const heroDesc = document.querySelector('.hero p');
    if (heroDesc && !heroDesc.getAttribute('data-translated')) {
        if (isAr) {
            heroDesc.textContent = 'CCBoot · CCDISK · Smartlaunch · Gizmo – تراخيص دائمة وأسعار تنافسية';
        } else {
            heroDesc.textContent = 'CCBoot · CCDISK · Smartlaunch · Gizmo – Permanent Licenses & Competitive Prices';
        }
        heroDesc.setAttribute('data-translated', 'true');
    }
}

function updateProductsDisplay() {
    const isEn = currentLang === 'en';
    const products = document.querySelectorAll('.product-card');
    
    products.forEach(card => {
        const h3 = card.querySelector('h3');
        const desc = card.querySelector('.product-desc');
        const period = card.querySelector('.period');
        const btn = card.querySelector('.buy-btn');
        
        if (h3) {
            if (h3.textContent.includes('CCBoot')) {
                h3.textContent = isEn ? 'CCBoot UEFI Secure Boot' : 'CCBoot UEFI Secure Boot';
                if (desc) desc.textContent = isEn ? 'Diskless boot system with UEFI support' : 'نظام التشغيل بدون قرص صلب يدعم UEFI';
            } else if (h3.textContent.includes('CCDISK')) {
                h3.textContent = 'CCDISK 2022 STABLE';
                if (desc) desc.textContent = isEn ? 'Cloud disk management for networks' : 'إدارة القرص السحابي للشبكات';
            } else if (h3.textContent.includes('Smartlaunch')) {
                h3.textContent = 'Smartlaunch 4.8.939';
                if (desc) desc.textContent = isEn ? 'Internet cafe and gaming center management' : 'نظام إدارة مراكز الألعاب والإنترنت كافيه';
            } else if (h3.textContent.includes('Gizmo')) {
                h3.textContent = 'Gizmo Powered';
                if (desc) desc.textContent = isEn ? 'Complete internet cafe management system' : 'نظام متكامل لإدارة الإنترنت كافيه';
            } else if (h3.textContent.includes('PC Games')) {
                h3.textContent = isEn ? 'PC Games Collection' : 'PC Games Collection';
                if (desc) desc.textContent = isEn ? 'Most popular PC games collection' : 'مجموعة ألعاب الكمبيوتر الأكثر شعبية';
            }
        }
        
        if (period) {
            period.textContent = isEn ? 'Lifetime License' : 'ترخيص دائم';
        }
        
        if (btn) {
            if (btn.textContent.includes('WhatsApp')) {
                btn.innerHTML = '<i class="fas fa-whatsapp"></i> ' + (isEn ? 'Ask for Price' : 'استفسر عن السعر');
            } else {
                btn.innerHTML = '<i class="fas fa-cart-plus"></i> ' + (isEn ? 'Add to Cart' : 'إضافة للسلة');
            }
        }
    });
}

function updateAllPrices() {
    const isEn = currentLang === 'en';
    const priceElements = document.querySelectorAll('.product-meta .price, .price-big, .offer-original-price');
    
    priceElements.forEach(el => {
        if (el.classList.contains('price-zero')) return;
        
        let egpPrice = 0;
        const text = el.textContent || el.innerText;
        
        // Extract EGP price
        const match = text.match(/(\d+(?:,\d+)*)\s*EGP/);
        if (match) {
            egpPrice = parseInt(match[1].replace(/,/g, ''), 10);
        }
        
        if (egpPrice > 0) {
            const usdPrice = Math.round(egpPrice / USD_RATE);
            if (isEn) {
                el.textContent = `$${usdPrice.toLocaleString('en-US')}`;
            } else {
                el.textContent = `${egpPrice.toLocaleString('ar-EG')} جنيه`;
            }
        }
    });
}

// ──────────────────────────────────────────────────────────────────────────────────────
// 2️⃣ CART SYSTEM
// ──────────────────────────────────────────────────────────────────────────────────────

let cart = JSON.parse(localStorage.getItem('SokarCart')) || [];

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (!sidebar) createCartSidebar();
    
    const cartSide = document.getElementById('cartSidebar');
    if (cartSide) {
        cartSide.classList.toggle('open');
        updateCartDisplay();
    }
}

function createCartSidebar() {
    if (document.getElementById('cartSidebar')) return;
    
    const sidebar = document.createElement('div');
    sidebar.id = 'cartSidebar';
    sidebar.className = 'cart-sidebar';
    sidebar.innerHTML = `
        <div class="cart-header">
            <h2>${currentLang === 'ar' ? 'السلة' : 'Cart'}</h2>
            <button onclick="toggleCart()" class="cart-close">✕</button>
        </div>
        <div class="cart-items" id="cartItems"></div>
        <div class="cart-footer">
            <div class="cart-total">
                <span>${currentLang === 'ar' ? 'الإجمالي:' : 'Total:'}</span>
                <span id="cartTotal">$0</span>
            </div>
            <button onclick="checkoutCart()" class="cart-checkout">
                <i class="fab fa-whatsapp"></i> 
                ${currentLang === 'ar' ? 'تأكيد الشراء عبر واتساب' : 'Confirm Order via WhatsApp'}
            </button>
            <button onclick="clearCart()" class="cart-clear">
                ${currentLang === 'ar' ? 'مسح السلة' : 'Clear Cart'}
            </button>
        </div>
    `;
    
    document.body.appendChild(sidebar);
}

function addToCartProduct(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    showNotification(`${product.name} ${currentLang === 'ar' ? 'أضيفت للسلة' : 'Added to Cart'}`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    showNotification(currentLang === 'ar' ? 'تم الحذف من السلة' : 'Removed from Cart', 'info');
}

function updateQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = Math.max(1, quantity);
        saveCart();
        updateCartDisplay();
    }
}

function clearCart() {
    if (confirm(currentLang === 'ar' ? 'هل تريد مسح السلة بالكامل؟' : 'Clear entire cart?')) {
        cart = [];
        saveCart();
        updateCartDisplay();
    }
}

function saveCart() {
    localStorage.setItem('SokarCart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const isEn = currentLang === 'en';
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-cart">${isEn ? '🛒 Cart is empty' : '🛒 السلة فارغة'}</p>`;
        if (cartTotal) cartTotal.textContent = '$0';
        return;
    }
    
    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        const price = item.price || 0;
        const itemTotal = price * (item.quantity || 1);
        total += itemTotal;
        const usdPrice = Math.round(price / USD_RATE);
        
        return `
            <div class="cart-item">
                <img src="${item.image || ''}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">${isEn ? '$' : ''}${isEn ? usdPrice : price}${isEn ? '' : ' جنيه'}</p>
                    <div class="cart-item-qty">
                        <button onclick="updateQuantity(${item.id}, ${(item.quantity || 1) - 1})">−</button>
                        <input type="number" value="${item.quantity || 1}" min="1" onchange="updateQuantity(${item.id}, this.value)">
                        <button onclick="updateQuantity(${item.id}, ${(item.quantity || 1) + 1})">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="cart-item-remove">🗑️</button>
            </div>
        `;
    }).join('');
    
    const totalUsd = Math.round(total / USD_RATE);
    if (cartTotal) {
        cartTotal.textContent = isEn ? `$${totalUsd.toLocaleString('en-US')}` : `${total.toLocaleString('ar-EG')} جنيه`;
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const cartCountElements = document.querySelectorAll('#cartCount, #cartCountTop');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
    });
}

function checkoutCart() {
    if (cart.length === 0) {
        showNotification(currentLang === 'ar' ? 'السلة فارغة' : 'Cart is empty', 'error');
        return;
    }
    
    const isEn = currentLang === 'en';
    let message = (isEn ? 'Hello, I want to buy:\\n\\n' : 'مرحباً، أريد شراء:\\n\\n');
    let total = 0;
    
    cart.forEach(item => {
        const price = item.price || 0;
        const qty = item.quantity || 1;
        const itemTotal = price * qty;
        total += itemTotal;
        const usdPrice = Math.round(price / USD_RATE);
        
        if (isEn) {
            message += `• ${item.name} x${qty} = $${Math.round(itemTotal / USD_RATE)}\n`;
        } else {
            message += `• ${item.name} x${qty} = ${itemTotal} جنيه\n`;
        }
    });
    
    const totalUsd = Math.round(total / USD_RATE);
    message += isEn ? `\nTotal: $${totalUsd}` : `\nالإجمالي: ${total} جنيه`;
    
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/201000291852?text=${encoded}`, '_blank');
}

// ──────────────────────────────────────────────────────────────────────────────────────
// 3️⃣ CHATBOT TOGGLE
// ──────────────────────────────────────────────────────────────────────────────────────

function toggleChatbot() {
    const widget = document.getElementById('chatbotWidget');
    if (!widget) {
        console.warn('Chatbot widget not found');
        return;
    }
    
    const isVisible = widget.style.display !== 'none';
    widget.style.display = isVisible ? 'none' : 'flex';
    
    if (!isVisible && typeof initChatbot === 'function') {
        initChatbot();
    }
}

function closeChatbot() {
    const widget = document.getElementById('chatbotWidget');
    if (widget) widget.style.display = 'none';
}

// ──────────────────────────────────────────────────────────────────────────────────────
// 4️⃣ NOTIFICATIONS & UI HELPERS
// ──────────────────────────────────────────────────────────────────────────────────────

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: ${document.body.dir === 'rtl' ? '20px' : 'auto'};
        left: ${document.body.dir === 'rtl' ? 'auto' : '20px'};
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ──────────────────────────────────────────────────────────────────────────────────────
// 5️⃣ SCROLL TO TOP BUTTON
// ──────────────────────────────────────────────────────────────────────────────────────

function initScrollTopButton() {
    let scrollBtn = document.getElementById('scrollTopBtn');
    if (!scrollBtn) {
        scrollBtn = document.createElement('button');
        scrollBtn.id = 'scrollTopBtn';
        scrollBtn.className = 'scroll-top-btn';
        scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        scrollBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
        document.body.appendChild(scrollBtn);
    }
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    });
}

// ──────────────────────────────────────────────────────────────────────────────────────
// 6️⃣ INIT ON PAGE LOAD
// ──────────────────────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    // Initialize language
    const savedLang = localStorage.getItem('SokarLang') || 'ar';
    if (typeof currentLang === 'undefined') {
        window.currentLang = savedLang;
    } else {
        currentLang = savedLang;
    }
    applyLanguage(currentLang);
    
    // Initialize cart
    createCartSidebar();
    updateCartCount();
    updateCartDisplay();
    
    // Initialize scroll button
    initScrollTopButton();
    
    // Product search
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            if (typeof renderProducts === 'function') {
                renderProducts();
            }
        });
    }
});

// ──────────────────────────────────────────────────────────────────────────────────────
// 7️⃣ ANIMATION STYLES (inject into page)
// ──────────────────────────────────────────────────────────────────────────────────────

const animationStyles = `
    @keyframes slideIn {
        from { transform: translateX(-100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(-100%); opacity: 0; }
    }
    
    .cart-sidebar {
        position: fixed;
        right: 0;
        top: 0;
        width: min(100vw, 400px);
        height: 100vh;
        background: rgba(2, 8, 23, 0.98);
        backdrop-filter: blur(10px);
        border-left: 1px solid rgba(59,130,246,0.2);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        z-index: 2000;
        overflow: hidden;
    }
    
    body[dir="ltr"] .cart-sidebar {
        right: auto;
        left: 0;
        border-left: none;
        border-right: 1px solid rgba(59,130,246,0.2);
        transform: translateX(-100%);
    }
    
    .cart-sidebar.open {
        transform: translateX(0);
    }
    
    body[dir="ltr"] .cart-sidebar.open {
        transform: translateX(0);
    }
    
    .cart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 1px solid rgba(59,130,246,0.15);
    }
    
    .cart-header h2 {
        margin: 0;
        color: #fff;
        font-size: 1.3rem;
    }
    
    .cart-close {
        background: none;
        border: none;
        color: #aaa;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0.5rem;
        border-radius: 50%;
        transition: all 0.2s;
    }
    
    .cart-close:hover {
        background: rgba(59,130,246,0.15);
        color: #3b82f6;
    }
    
    .cart-items {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .empty-cart {
        text-align: center;
        color: #666;
        padding: 2rem 1rem;
        font-size: 1.1rem;
    }
    
    .cart-item {
        display: flex;
        gap: 1rem;
        padding: 1rem;
        background: rgba(59,130,246,0.08);
        border: 1px solid rgba(59,130,246,0.15);
        border-radius: 10px;
        align-items: flex-start;
    }
    
    .cart-item-img {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        object-fit: cover;
    }
    
    .cart-item-info {
        flex: 1;
        min-width: 0;
    }
    
    .cart-item-info h4 {
        margin: 0 0 0.3rem;
        color: #fff;
        font-size: 0.95rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .cart-item-price {
        color: #3b82f6;
        font-weight: 600;
        margin: 0.3rem 0;
        font-size: 0.9rem;
    }
    
    .cart-item-qty {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.5rem;
    }
    
    .cart-item-qty button,
    .cart-item-qty input {
        background: rgba(59,130,246,0.15);
        border: 1px solid rgba(59,130,246,0.3);
        color: #fff;
        border-radius: 4px;
        padding: 0.3rem 0.5rem;
        cursor: pointer;
        font-size: 0.85rem;
    }
    
    .cart-item-qty input {
        width: 40px;
        text-align: center;
        border-color: rgba(59,130,246,0.5);
    }
    
    .cart-item-remove {
        background: rgba(239,68,68,0.15);
        border: none;
        color: #f87171;
        cursor: pointer;
        padding: 0.5rem;
        border-radius: 6px;
        transition: all 0.2s;
    }
    
    .cart-item-remove:hover {
        background: rgba(239,68,68,0.25);
    }
    
    .cart-footer {
        padding: 1.5rem;
        border-top: 1px solid rgba(59,130,246,0.15);
        background: rgba(0,0,0,0.3);
    }
    
    .cart-total {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid rgba(59,130,246,0.15);
    }
    
    .cart-total span:first-child {
        color: #aaa;
    }
    
    .cart-total span:last-child {
        color: #3b82f6;
        font-weight: 800;
        font-size: 1.2rem;
    }
    
    .cart-checkout,
    .cart-clear {
        width: 100%;
        padding: 0.8rem;
        border-radius: 8px;
        border: none;
        color: #fff;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        margin-bottom: 0.5rem;
        font-size: 0.95rem;
    }
    
    .cart-checkout {
        background: linear-gradient(135deg, #128c4a, #25d366);
    }
    
    .cart-checkout:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(37, 211, 102, 0.4);
    }
    
    .cart-clear {
        background: rgba(239,68,68,0.2);
        color: #f87171;
        border: 1px solid rgba(239,68,68,0.3);
    }
    
    .cart-clear:hover {
        background: rgba(239,68,68,0.3);
    }
    
    @media (max-width: 768px) {
        .cart-sidebar {
            width: 100vw;
        }
    }
`;

// Inject styles
const styleEl = document.createElement('style');
styleEl.textContent = animationStyles;
document.head.appendChild(styleEl);
