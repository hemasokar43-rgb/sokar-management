'use strict';

const USD_RATE = 50;
const DISCOUNT = 0.7; // 30% off for first 10 subscribers

const products = [
    {
        id: 1,
        name: "CCBoot UEFI Secure Boot",
        badge: { ar: "🔥 الأحدث", en: "🔥 Latest" },
        desc: { ar: "نظام التشغيل بدون قرص صلب يدعم UEFI", en: "Diskless boot system with UEFI support" },
        price: 2450, originalPrice: 3500,
        currency: "EGP",
        period: { ar: "ترخيص دائم", en: "Lifetime license" },
        image: "assets/programs/ccboot.png",
        features: { ar: ["دعم UEFI", "إقلاع سريع"], en: ["UEFI support", "Fast boot"] }
    },
    {
        id: 2,
        name: "CCDISK 2022 STABLE",
        badge: { ar: "⚡ مستقر", en: "⚡ Stable" },
        desc: { ar: "إدارة القرص السحابي للشبكات", en: "Cloud disk management for local networks" },
        price: 2450, originalPrice: 3500,
        currency: "EGP",
        period: { ar: "ترخيص دائم", en: "Lifetime license" },
        image: "assets/programs/ccdisk.png",
        features: { ar: ["ذاكرة تخزين مؤقت", "دعم آلاف الأجهزة"], en: ["Smart caching", "Supports large networks"] }
    },
    {
        id: 3,
        name: "Smartlaunch 4.8.939",
        badge: { ar: "🏆 احترافي", en: "🏆 Pro" },
        desc: { ar: "نظام إدارة مراكز الألعاب والإنترنت كافيه", en: "Internet cafe and gaming center management system" },
        price: 3500, originalPrice: 5000,
        currency: "EGP",
        period: { ar: "ترخيص دائم", en: "Lifetime license" },
        image: "assets/programs/smartlaunch.png",
        features: { ar: ["واجهة جذابة", "تقارير شاملة"], en: ["Modern interface", "Detailed reports"] }
    },
    {
        id: 4,
        name: "Gizmo Powered",
        badge: { ar: "💎 مميز", en: "💎 Premium" },
        desc: { ar: "نظام متكامل لإدارة الإنترنت كافيه", en: "Complete internet cafe management system" },
        price: 3500, originalPrice: 5000,
        currency: "EGP",
        period: { ar: "ترخيص دائم", en: "Lifetime license" },
        image: "assets/programs/gizmo.png",
        features: { ar: ["نظام حجوزات", "دعم 24/7"], en: ["Booking system", "24/7 support"] }
    },
    {
        id: 5,
        name: "Gizmo Crack",
        badge: { ar: "🔓 مكسور", en: "🔓 Cracked" },
        desc: { ar: "نسخة كاملة الوظائف من نظام Gizmo مع إمكانية الاستخدام الدائم", en: "Full-featured cracked version of Gizmo system with lifetime usage" },
        price: 3500, originalPrice: 5000,
        currency: "EGP",
        period: { ar: "ترخيص دائم", en: "Lifetime license" },
        image: "assets/programs/gizmo.png",
        features: { ar: ["كراك كامل", "إدارة المستخدمين", "تتبع الوقت", "تقارير مفصلة"], en: ["Full crack", "User management", "Time tracking", "Detailed reports"] }
    },
    {
        id: 6,
        name: "PC Games Collection",
        badge: { ar: "🎮 ألعاب", en: "🎮 Games" },
        desc: { ar: "مجموعة ألعاب الكمبيوتر الأكثر شعبية", en: "Most popular PC games collection" },
        price: 0, originalPrice: 0,
        currency: "EGP",
        period: { ar: "سعر خاص للكمية", en: "Special quantity pricing" },
        image: "assets/programs/pc-games.png",
        features: { ar: ["ألعاب متنوعة", "تثبيت سريع"], en: ["Variety of games", "Quick install"] }
    }
];

function renderProducts() {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    const searchInput = document.getElementById('productSearch');
    const filterText = searchInput ? searchInput.value.toLowerCase() : '';
    const t = translations[currentLang];
    const isEn = currentLang === 'en';
    
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(filterText) || 
        p.desc.ar.toLowerCase().includes(filterText) || 
        p.desc.en.toLowerCase().includes(filterText)
    );

    if (filteredProducts.length === 0) {
        container.innerHTML = `<p style="text-align:center;width:100%;color:#aaa;padding:2rem;">لا توجد نتائج مطابقة لبحثك</p>`;
        return;
    }

    container.innerHTML = filteredProducts.map((product) => {
        const hasDiscount = product.originalPrice > 0;
        const originalEgp = hasDiscount ? `<span class="offer-original-price" style="font-size:0.9rem;display:block;margin-bottom:-0.2rem">${product.originalPrice.toLocaleString()} EGP</span>` : '';
        const offerBadge = hasDiscount ? `<span class="first10-badge" style="position:relative;top:auto;left:auto;transform:none;display:inline-block;margin-bottom:0.5rem;font-size:0.68rem">🔥 أول 10 مشتركين</span>` : '';
        const discountTag = hasDiscount ? `<span class="offer-discount-tag">وفر 30%</span>` : '';
        let mainPrice, originalPriceHtml;
        if (isEn) {
            mainPrice = product.price > 0 ? `$${Math.round(product.price / USD_RATE).toLocaleString()}` : 'Ask for price';
            originalPriceHtml = hasDiscount ? `<span class="offer-original-price">$${Math.round(product.originalPrice / USD_RATE).toLocaleString()}</span>` : '';
        } else {
            mainPrice = product.price > 0 ? `${product.price.toLocaleString()} EGP` : 'اسأل عن السعر';
            originalPriceHtml = hasDiscount ? `<span class="offer-original-price">${product.originalPrice.toLocaleString()} EGP</span>` : '';
        }
        
        const translatedOfferBadge = isEn ? '🔥 First 10 Subs' : '🔥 أول 10 مشتركين';
        const translatedDiscountTag = isEn ? 'Save 30%' : 'وفر 30%';
        const finalOfferBadge = hasDiscount ? `<span class="first10-badge" style="position:relative;top:auto;left:auto;transform:none;display:inline-block;margin-bottom:0.5rem;font-size:0.68rem">${translatedOfferBadge}</span>` : '';
        const finalDiscountTag = hasDiscount ? `<span class="offer-discount-tag">${translatedDiscountTag}</span>` : '';

        return `
        <article class="product-card" data-aos="fade-up">
            <div class="product-img"><img loading="lazy" decoding="async" src="${product.image}" alt="${product.name}"></div>
            <div class="product-badge">${product.badge[currentLang]}</div>
            <div class="product-info">
                ${finalOfferBadge}
                <h3>${product.name}</h3>
                <p class="product-desc">${product.desc[currentLang]}</p>
                <ul class="features-list">${product.features[currentLang].map((f) => `<li><i class="fas fa-check-circle feature-check-icon"></i> ${f}</li>`).join('')}</ul>
                <div class="product-meta">
                    <div>
                        ${originalPriceHtml}
                        <span class="price">${mainPrice}</span>
                        ${finalDiscountTag}
                    </div>
                    <span class="period">${product.period[currentLang]}</span>
                </div>
                <button class="buy-btn" onclick='addToCartProduct(${JSON.stringify({ id: product.id, name: product.name, price: product.price, currency: product.currency, period: product.period.ar, image: product.image })})'><i class="fas fa-cart-plus"></i> ${t.addToCart}</button>
            </div>
        </article>
    `;
    }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', renderProducts);
    }
});