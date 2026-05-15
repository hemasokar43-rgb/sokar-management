'use strict';

// ════════════════════════════════════════════════════════════════════════════════════
// 🔐 SECURITY & PERFORMANCE INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════════════

// Register Service Worker for offline support and performance
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/js/service-worker.js')
            .then(registration => {
                console.log('✅ Service Worker registered:', registration.scope);
            })
            .catch(error => {
                console.warn('⚠️ Service Worker registration failed:', error);
            });
    });
}

// Content Security Policy - inline script validation
function validateCSP() {
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = "default-src 'self' https:; script-src 'self' https: 'unsafe-inline' 'unsafe-eval'; style-src 'self' https: 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' https: data:;";
    document.head.appendChild(meta);
}

// Sanitize user input to prevent XSS
function sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

// Secure localStorage access
const secureStorage = {
    get: (key) => {
        try {
            const value = localStorage.getItem(key);
            return value ? decodeURIComponent(value) : null;
        } catch (error) {
            console.warn('Storage access error:', error);
            return null;
        }
    },
    set: (key, value) => {
        try {
            localStorage.setItem(key, encodeURIComponent(String(value)));
        } catch (error) {
            console.warn('Storage write error:', error);
        }
    },
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn('Storage remove error:', error);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // Initialize CSP
    try { validateCSP?.(); } catch (error) { console.warn(error); }
    try { optimizeMediaLoading?.(); } catch (error) { console.warn(error); }
    try { initLoadingState?.(); } catch (error) { document.body.classList.add('is-ready'); }

    try {
        if (typeof applyLanguage === 'function') {
            applyLanguage(typeof currentLang === 'string' ? currentLang : 'ar');
        } else if (typeof renderProducts === 'function') {
            renderProducts();
        }
    } catch (error) {
        console.warn('Language/render fallback:', error);
        try { renderProducts?.(); } catch (renderError) { console.warn(renderError); }
    }

    document.querySelectorAll('.faq-question').forEach((question) => {
        question.addEventListener('click', () => question.parentElement.classList.toggle('active'));
    });

    const langSwitch = document.getElementById('langSwitch');
    const langSwitchTop = document.getElementById('langSwitchTop');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const cartSide = document.getElementById('cartSidebar');
    const cartBtn = document.querySelector('.cart-btn');
    const cartButtonTop = document.getElementById('cartButtonTop');

    const toggleLang = () => typeof applyLanguage === 'function' && applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    if (langSwitch)    langSwitch.addEventListener('click', toggleLang);
    if (langSwitchTop) langSwitchTop.addEventListener('click', toggleLang);
    if (menuToggle && navLinks) menuToggle.addEventListener('click', () => navLinks.classList.toggle('active'));

    document.addEventListener('click', (event) => {
        if (cartSide?.classList.contains('open') && !cartSide.contains(event.target) && !cartBtn?.contains(event.target)) {
            cartSide.classList.remove('open');
        }
    });

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', () => navLinks?.classList.remove('active'));
    });

    try { initScrollAnimations?.(); } catch (error) { console.warn(error); }
    try { initDynamicCardLighting?.(); } catch (error) { console.warn(error); }
    try { initChatbot?.(); } catch (error) { console.warn(error); }
});

// â”€â”€â”€ AI Chatbot â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
let chatbotVisible = false;
const chatbotContext = { stage: 'greeting' };

// ─── Quick-reply sets ────────────────────────────────────────────────────────
const QUICK_REPLIES = {
    ar: {
        greeting: [
            { label: 'عندي إنترنت كافيه وعاوز أطوره',  value: 'عندي إنترنت كافيه' },
            { label: 'عاوز أفتح مشروع جديد',            value: 'مشروع جديد' },
            { label: 'عاوز أعرف الأسعار',               value: 'أسعار' },
            { label: 'عندي PS4 وعاوز أعدله',            value: 'ps4' },
            { label: 'محتاج دعم فني',                   value: 'دعم فني' },
        ],
        cafe_devices: [
            { label: 'أقل من 10 أجهزة',   value: 'عندي 8 أجهزة' },
            { label: '10 إلى 15 جهاز',    value: 'عندي 12 جهاز' },
            { label: '15 إلى 25 جهاز',    value: 'عندي 20 جهاز' },
            { label: '25 إلى 50 جهاز',    value: 'عندي 35 جهاز' },
            { label: 'أكثر من 50 جهاز',   value: 'عندي 60 جهاز' },
        ],
        cafe_services: [
            { label: '⚡ ديسكليس',         value: 'تفاصيل ديسكليس' },
            { label: '🖥️ إدارة الكافيه',   value: 'تفاصيل إدارة الكافيه' },
            { label: '🖱️ ريموت',           value: 'تفاصيل ريموت' },
            { label: '🖨️ طابعة',           value: 'تفاصيل طابعة' },
        ],
        ps4: [
            { label: 'تعديل سوفت PS4',    value: 'تفاصيل تعديل سوفت' },
            { label: 'تحميل ألعاب PS4',   value: 'تفاصيل تحميل العاب' },
        ],
        order: [
            { label: '📱 اطلب عبر واتساب',   value: 'طلب واتساب' },
            { label: '💰 عرض الأسعار كاملة', value: 'أسعار' },
            { label: '🔙 الرجوع للبداية',    value: 'أهلاً' },
        ],
        support: [
            { label: '📱 واتساب',           value: 'واتساب' },
            { label: '🔙 الرجوع للبداية',   value: 'أهلاً' },
        ],
    },
    en: {
        greeting: [
            { label: 'I have a Cyber Cafe to upgrade',  value: 'have cafe' },
            { label: 'Start a new project',             value: 'new project' },
            { label: 'Show me prices',                  value: 'prices' },
            { label: 'I have PS4 to modify',            value: 'ps4_en' },
            { label: 'I need technical support',        value: 'support_en' },
        ],
        cafe_devices: [
            { label: 'Less than 10 PCs',  value: '8 pcs' },
            { label: '10 to 15 PCs',      value: '12 pcs' },
            { label: '15 to 25 PCs',      value: '20 pcs' },
            { label: '25 to 50 PCs',      value: '35 pcs' },
            { label: 'More than 50 PCs',  value: '60 pcs' },
        ],
        cafe_services: [
            { label: '⚡ Diskless',        value: 'diskless details' },
            { label: '🖥️ Management',     value: 'management details' },
            { label: '🖱️ Remote',         value: 'remote details' },
            { label: '🖨️ Printer',        value: 'printer details' },
        ],
        ps4: [
            { label: 'PS4 Jailbreak',     value: 'jailbreak details' },
            { label: 'PS4 Games Download',value: 'games details' },
        ],
        order: [
            { label: '📱 Order via WhatsApp',value: 'order whatsapp' },
            { label: '💰 Show full prices',  value: 'prices' },
            { label: '🔙 Back to start',     value: 'hello' },
        ],
        support: [
            { label: '📱 WhatsApp',         value: 'whatsapp_en' },
            { label: '🔙 Back to start',    value: 'hello' },
        ],
    }
};

// ─── Helper: parse number of devices from message ─────────────────────────
function parseDeviceCount(msg) {
    const normalized = msg.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x0660);
    const match = normalized.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : null;
}

function deviceTier(n) {
    if (n <= 10)  return 'small';
    if (n <= 25)  return 'medium';
    return 'large';
}

function recommendForTier(tier, n) {
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const labelAr = n ? `(${n} جهاز)` : '';
    const labelEn = n ? `(${n} PCs)` : '';
    
    const plansAr = {
        small: {
            text: `تمام! للكافيه الصغيرة ${labelAr} إليك الباقة المناسبة 💡\n\n` +
                  `⚡ Sokar Diskless BASIC: 5,000 جنيه\n` +
                  `🖱️ ريموت ديسكتوب BASIC (10 أجهزة): 2,500 جنيه\n` +
                  `🖨️ مشاركة الطابعة BASIC: 1,500 جنيه\n\n` +
                  `إيه اللي تحب تبدأ بيه؟`,
        },
        medium: {
            text: `تمام! للكافيه المتوسطة ${labelAr} إليك الباقة المثالية 🎯\n\n` +
                  `⚡ Sokar Diskless PRO: 8,500 جنيه\n` +
                  `🖱️ ريموت ديسكتوب PRO (25 جهاز): 4,000 جنيه\n` +
                  `🖥️ إدارة الكافيه (Smartlaunch/Gizmo): 6,000 جنيه\n\n` +
                  `إيه اللي تحب تبدأ بيه؟`,
        },
        large: {
            text: `ممتاز! للكافيه الكبيرة ${labelAr} إليك الحل الاحترافي 🚀\n\n` +
                  `⚡ Sokar Diskless VIP: 12,000 جنيه\n` +
                  `🖱️ ريموت ديسكتوب VIP (50+ جهاز): 6,000 جنيه\n` +
                  `🖥️ إدارة الكافيه VIP: 6,000 جنيه\n\n` +
                  `إيه اللي تحب تبدأ بيه؟`,
        },
    };

    const plansEn = {
        small: {
            text: `Great! For a small cafe ${labelEn}, here is the suitable package 💡\n\n` +
                  `⚡ Sokar Diskless BASIC: 5,000 EGP\n` +
                  `🖱️ Remote Desktop BASIC (10 PCs): 2,500 EGP\n` +
                  `🖨️ Printer Sharing BASIC: 1,500 EGP\n\n` +
                  `What would you like to start with?`,
        },
        medium: {
            text: `Great! For a medium cafe ${labelEn}, here is the perfect package 🎯\n\n` +
                  `⚡ Sokar Diskless PRO: 8,500 EGP\n` +
                  `🖱️ Remote Desktop PRO (25 PCs): 4,000 EGP\n` +
                  `🖥️ Cafe Management (Smartlaunch/Gizmo): 6,000 EGP\n\n` +
                  `What would you like to start with?`,
        },
        large: {
            text: `Excellent! For a large cafe ${labelEn}, here is the professional solution 🚀\n\n` +
                  `⚡ Sokar Diskless VIP: 12,000 EGP\n` +
                  `🖱️ Remote Desktop VIP (50+ PCs): 6,000 EGP\n` +
                  `🖥️ Cafe Management VIP: 6,000 EGP\n\n` +
                  `What would you like to start with?`,
        },
    };
    
    return isEn ? plansEn[tier] : plansAr[tier];
}

// ─── Main message processor ──────────────────────────────────────────
function processMessage(message) {
    const msg = message.toLowerCase().trim();
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const langKey = isEn ? 'en' : 'ar';
    const QR = QUICK_REPLIES[langKey];

    // ── Greeting / reset ──────────────────────────────────────────
    if (/أهلا|اهلا|مرحبا|السلام|مرحب|hello|hi|hey|start/.test(msg)) {
        chatbotContext.stage = 'greeting';
        return { 
            text: isEn ? 'Hello again! 👋 How can I help you today?' : 'أهلاً بيك مجدداً! 👋 إيه اللي محتاجه؟', 
            quickReplies: QR.greeting 
        };
    }

    // ── New project ────────────────────────────────────────────
    if (/مشروع جديد|أفتح مشروع|إنشاء|new project|create|creating|cyber cafe/.test(msg)) {
        chatbotContext.stage = 'general';
        return {
            text: isEn ? 'Excellent! Starting a Cyber Cafe from scratch 🎯\n\n💰 Price: 15,000 EGP\n\n✓ Place & Network Planning\n✓ Hardware Setup\n✓ Software Installation\n✓ Staff Training\n\nWould you like to order now?' : 
                         'ممتاز! خدمة إنشاء كافيه من الصفر 🎯\n\n💰 السعر: 15,000 جنيه\n\n✓ تخطيط المكان والشبكة\n✓ تركيب وتهيئة الأجهزة\n✓ تنصيب برامج الإدارة\n✓ تدريب الموظفين\n\nتحب تطلب الخدمة دلوقتي؟',
            quickReplies: QR.order,
        };
    }

    // ── Café owner -> ask device count ──────────────────────────────
    if (/إنترنت كافيه|كافيه وعاوز|عندي كافيه|have cafe|upgrade cafe/.test(msg)) {
        chatbotContext.stage = 'cafe_devices';
        return {
            text: isEn ? 'Great! To suggest the right package 💡\nHow many PCs do you have approximately?' : 
                         'تمام! عشان أقترح عليك الباقة المناسبة 💡\nكام جهاز عندك في الكافيه تقريباً؟',
            quickReplies: QR.cafe_devices,
        };
    }

    // ── Device count (any number mentioned) ─────────────────────────
    if (chatbotContext.stage === 'cafe_devices' || /جهاز|أجهزة|pc|pcs|كمبيوتر/.test(msg)) {
        const n = parseDeviceCount(msg);
        if (n !== null) {
            const tier = deviceTier(n);
            chatbotContext.stage = 'cafe_services';
            const rec = recommendForTier(tier, n);
            return { text: rec.text, quickReplies: QR.cafe_services };
        }
        if (/أكثر من 50|فوق 50|كبير|more than 50|above 50|large/.test(msg)) {
            chatbotContext.stage = 'cafe_services';
            return { text: recommendForTier('large', null).text, quickReplies: QR.cafe_services };
        }
        if (chatbotContext.stage === 'cafe_devices') {
            return {
                text: isEn ? 'Type the approximate number of PCs (e.g. 15) to get a package recommendation 👇' : 
                             'اكتب عدد الأجهزة تقريباً (مثلاً: 15 جهاز) وهشرح لك الباقة المناسبة 👇',
                quickReplies: QR.cafe_devices,
            };
        }
    }

    // ── Service details (from quick-reply buttons) ────────────────────
    if (/تفاصيل ديسكليس|ديسكليس|diskless details|diskless/.test(msg)) {
        return {
            text: isEn ? '⚡ Sokar Diskless PRO – No Hard Drive System 💾\n\n🟢 BASIC (Up to 10 PCs): 3,500 EGP\n🔵 PRO (Up to 25 PCs): 5,950 EGP\n🟣 VIP (50+ PCs): 8,400 EGP\n\n✓ Boot from Server\n✓ Central Game Updates\n✓ Remote Installation\n\nOrder now?' :
                         '⚡ Sokar Diskless PRO – تشغيل بدون قرص صلب 💾\n\n🟢 BASIC (حتى 10 أجهزة): 3,500 جنيه\n🔵 PRO   (حتى 25 جهاز):  5,950 جنيه\n🟣 VIP   (50+ جهاز):    8,400 جنيه\n\n✓ Boot من السيرفر بدون هارد داخلي\n✓ تحديث الألعاب والبرامج مركزياً\n✓ تركيب عن بُعد\n\nتحب تطلب الخدمة؟',
            quickReplies: QR.order,
            scrollTo: '#diskless-service',
        };
    }

    if (/تفاصيل إدارة الكافيه|إدارة الكافيه|smartlaunch|gizmo|management details|management/.test(msg)) {
        return {
            text: isEn ? '🖥️ Cyber Cafe Management (Smartlaunch / Gizmo)\n\n💰 Price: 4,200 EGP\n\n✓ Advanced POS System\n✓ Session & Booking Management\n✓ Detailed Reports\n✓ Staff Training\n\nOrder now?' :
                         '🖥️ إدارة الإنترنت كافيه (Smartlaunch / Gizmo)\n\n💰 السعر: 4,200 جنيه\n\n✓ نظام كاشير متطور\n✓ إدارة الحجوزات والجلسات\n✓ تقارير مفصلة يومية/شهرية\n✓ تدريب الموظفين\n\nتحب تطلب الخدمة؟',
            quickReplies: QR.order,
            scrollTo: '#cafe-management',
        };
    }

    if (/جيزمو كراك|gizmo crack|كراك|gizmo.*crack|crack.*gizmo/.test(msg)) {
        return {
            text: isEn ? '🔓 Gizmo Crack - Full-featured Cracked Version\n\n💰 Price: 3,500 EGP (Lifetime license)\n\n✓ Full crack with all features\n✓ User management system\n✓ Time tracking & billing\n✓ Detailed reports & analytics\n✓ 24/7 technical support\n\nOrder now?' :
                         '🔓 جيزمو كراك - نسخة مكسورة كاملة الوظائف\n\n💰 السعر: 3,500 جنيه (ترخيص دائم)\n\n✓ كراك كامل مع جميع المميزات\n✓ نظام إدارة المستخدمين\n✓ تتبع الوقت والفواتير\n✓ تقارير مفصلة وإحصائيات\n✓ دعم فني على مدار 24 ساعة\n\nتحب تطلب الآن؟',
            quickReplies: QR.order,
            scrollTo: '#gizmo-crack',
        };
    }

    if (/تفاصيل ريموت|ريموت|remote details|remote/.test(msg)) {
        return {
            text: isEn ? '🖱️ Local Remote Desktop for Cafe\n\n🟢 BASIC (10 PCs): 1,750 EGP\n🔵 PRO (25 PCs): 2,800 EGP\n🟣 VIP (50+ PCs): 4,200 EGP\n\n✓ Full control from one server\n✓ Works without internet (LAN)\n✓ Instant power actions\n\nOrder now?' :
                         '🖱️ ريموت ديسكتوب لوكال للإنترنت كافيه\n\n🟢 BASIC (10 أجهزة): 1,750 جنيه\n🔵 PRO   (25 جهاز):  2,800 جنيه\n🟣 VIP   (50+ جهاز): 4,200 جنيه\n\n✓ تحكم كامل من سيرفر واحد\n✓ يعمل بدون إنترنت خارجي (LAN)\n✓ تشغيل وإيقاف وإعادة تشغيل فورية\n\nتحب تطلب الخدمة؟',
            quickReplies: QR.order,
            scrollTo: '#remote-service',
        };
    }

    if (/تفاصيل طابعة|طابع|printer details|printer/.test(msg)) {
        return {
            text: isEn ? '🖨️ Printer Sharing System\n\n🟢 BASIC (10 PCs): 1,050 EGP\n🔵 PRO (25 PCs): 1,750 EGP\n🟣 VIP (50+ PCs): 2,450 EGP\n\n✓ One printer for all PCs\n✓ Word, PDF, Web support\n✓ One-time professional setup\n\nOrder now?' :
                         '🖨️ نظام مشاركة الطابعة\n\n🟢 BASIC (10 أجهزة): 1,050 جنيه\n🔵 PRO   (25 جهاز):  1,750 جنيه\n🟣 VIP   (50+ جهاز): 2,450 جنيه\n\n✓ طابعة واحدة لكل الأجهزة\n✓ دعم Word وPDF والمتصفحات\n✓ إعداد احترافي لمرة واحدة\n\nتحب تطلب الخدمة؟',
            quickReplies: QR.order,
            scrollTo: '#printer-service',
        };
    }

    // ── PS4 ───────────────────────────────────────────────
    if (/ps4|ps3|بلايستيشن|playstation|أعدله|ps4_en/.test(msg)) {
        chatbotContext.stage = 'ps4';
        return {
            text: isEn ? 'Alright! Here are our PS4 services 🎮\nWhat exactly do you need?' : 
                         'تمام! خدمات PS4 عندنا 🎮\nإيه اللي محتاجه بالظبط؟',
            quickReplies: QR.ps4,
        };
    }

    if (/تفاصيل تعديل سوفت|تعديل سوفت|jailbreak details|jailbreak/.test(msg)) {
        return {
            text: isEn ? '🔓 PS4 Jailbreak\n\n💰 Price: 210 EGP\n\n✓ Supports Firmware 13 or lower\n✓ Play without buying games\n✓ Stable & safe performance\n✓ Post-service support\n\nOrder now?' :
                         '🔓 تعديل سوفت PS4\n\n💰 السعر: 210 جنيه\n\n✓ يدعم Firmware 13 أو أقل\n✓ تشغيل ألعاب بدون شراء\n✓ أداء ثابت وآمن\n✓ دعم فني بعد التعديل\n\nتحب تطلب الخدمة؟',
            quickReplies: QR.order,
            scrollTo: '#ps4-service',
        };
    }

    if (/تفاصيل تحميل|تحميل.*لعب|لعب.*ps4|games details|download games/.test(msg)) {
        return {
            text: isEn ? '🎮 PS4 Games Download\n\n💰 Price: 53 EGP / Game\n\n✓ All available games\n✓ Arabic support\n✓ Fast & pro download\n✓ Latest versions\n\nOrder now?' :
                         '🎮 تحميل ألعاب PS4\n\n💰 السعر: 53 جنيه / للعبة\n\n✓ جميع الألعاب المتاحة\n✓ دعم اللغة العربية\n✓ تحميل سريع واحترافي\n✓ أحدث الإصدارات\n\nتحب تطلب؟',
            quickReplies: QR.order,
            scrollTo: '#ps4-service',
        };
    }

    // ── Prices ────────────────────────────────────────────
    if (/سعر|كم|price|cost|أسعار|prices/.test(msg)) {
        chatbotContext.stage = 'general';
        return {
            text: isEn ? '💰 Our Prices (Lifetime licenses - 30% OFF):\n\n• CCBoot UEFI: 2,450 EGP\n• CCDISK: 2,450 EGP\n• Smartlaunch: 3,500 EGP\n• Gizmo: 3,500 EGP\n• Gizmo Crack: 3,500 EGP\n• PS4 Jailbreak: 210 EGP\n• PS4 Game: 53 EGP' :
                         '💰 أسعارنا (تراخيص دائمة - السعر بعد خصم 30%):\n\n• CCBoot UEFI:    2,450 جنيه\n• CCDISK:         2,450 جنيه\n• Smartlaunch:    3,500 جنيه\n• Gizmo:          3,500 جنيه\n• Gizmo Crack:    3,500 جنيه\n• تعديل PS4:       210  جنيه\n• تحميل لعبة PS4:  53   جنيه',
            quickReplies: QR.cafe_services,
        };
    }

    // ── Order / WhatsApp ──────────────────────────────────
    if (/طلب|اطلب|واتساب|whatsapp|order/.test(msg)) {
        return {
            text: isEn ? 'Great! Contact us directly on WhatsApp to confirm:\n\n<a href="https://wa.me/201000291852?text=Hello, I used the AI Assistant and I want to place an order from SokarMangment" target="_blank" style="display:inline-block; margin-top:5px; background:#10b981; color:white; padding:8px 16px; border-radius:20px; text-decoration:none;"><i class="fab fa-whatsapp"></i> Click to open WhatsApp</a>' :
                         'ممتاز! تواصل معنا عبر واتساب الآن لتأكيد طلبك:\n\n<a href="https://wa.me/201000291852?text=مرحباً، لقد تواصلت مع المساعد الذكي وأود إتمام طلب خدمة من موقع SokarMangment" target="_blank" style="display:inline-block; margin-top:5px; background:#10b981; color:white; padding:8px 16px; border-radius:20px; text-decoration:none;"><i class="fab fa-whatsapp"></i> اضغط هنا لفتح واتساب</a>',
            quickReplies: QR.support,
        };
    }

    // ── Support ──────────────────────────────────────────
    if (/دعم|support|مساعد|help|support_en|whatsapp_en/.test(msg)) {
        return {
            text: isEn ? 'Support team is available 24/6 🛠️\n\n📱 WhatsApp: 01000291852\n📧 hemasokar23@gmail.com\n📞 01000291852' :
                         'فريق الدعم متاح 24/6 🛠️\n\n📱 واتساب: 01000291852\n📧 hemasokar23@gmail.com\n📞 01000291852',
            quickReplies: QR.support,
        };
    }

    // ── Default ───────────────────────────────────────────
    return {
        text: isEn ? 'I didn\'t quite catch that 🤔\nBut I can help you with these 👇' :
                     'مش فاهم قصدك كويس 🤔\nبس أنا هنا أساعدك في أي حاجة من دي 👇',
        quickReplies: QR.greeting,
    };
}

function initChatbot() {
    const langKey = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ar';
    updateQuickReplies(QUICK_REPLIES[langKey].greeting);
    setTimeout(() => {
        if (!chatbotVisible) showChatbotNotification();
    }, 10000);
}

function toggleChatbot() {
    const widget = document.getElementById('chatbotWidget');
    const notification = document.getElementById('chatbotNotification');
    chatbotVisible = !chatbotVisible;
    if (chatbotVisible) {
        widget.style.display = 'flex';
        if (notification) notification.style.display = 'none';
        setTimeout(() => {
            const messages = document.getElementById('chatbotMessages');
            if (messages) messages.scrollTop = messages.scrollHeight;
        }, 100);
    } else {
        widget.style.display = 'none';
    }
}

function showChatbotNotification() {
    const notification = document.getElementById('chatbotNotification');
    if (notification) {
        notification.style.display = 'flex';
        notification.textContent = '!';
        setTimeout(() => { notification.style.display = 'none'; }, 5000);
    }
}

function updateQuickReplies(buttons) {
    const container = document.getElementById('chatbotQuickReplies');
    if (!container) return;
    container.innerHTML = '';
    (buttons || []).forEach(({ label, value }) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.onclick = () => sendQuickReply(value);
        container.appendChild(btn);
    });
}

function _dispatch(message) {
    const { text, quickReplies, scrollTo } = processMessage(message);
    addMessage('bot', text);
    updateQuickReplies(quickReplies);
    if (scrollTo) {
        setTimeout(() => {
            const el = document.querySelector(scrollTo);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 400);
    }
}

function sendChatbotMessage() {
    const input = document.getElementById('chatbotInput');
    const message = input?.value?.trim();
    if (!message) return;
    addMessage('user', message);
    input.value = '';
    setTimeout(() => _dispatch(message), 400 + Math.random() * 600);
}

function sendQuickReply(message) {
    addMessage('user', message);
    setTimeout(() => _dispatch(message), 400 + Math.random() * 600);
}

function handleChatbotKeyPress(event) {
    if (event.key === 'Enter') sendChatbotMessage();
}

function addMessage(type, content) {
    const messages = document.getElementById('chatbotMessages');
    if (!messages) return;
    const div = document.createElement('div');
    div.className = `message ${type}-message`;
    const avatar = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    div.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <p>${content.replace(/\n/g, '<br>')}</p>
            <span class="message-time">${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

// ===== Light/Dark Mode Logic =====
function initTheme() {
    const savedTheme = localStorage.getItem('sokarTheme');
    const themeToggleTop = document.getElementById('themeToggleTop');
    const bgVideo = document.getElementById('bgVideo');
    
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        if (themeToggleTop) themeToggleTop.querySelector('i').className = 'fas fa-moon';
    }

    if (bgVideo && bgVideo.paused) {
        bgVideo.play().catch(() => {});
    }
    
    if (themeToggleTop) {
        themeToggleTop.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            localStorage.setItem('sokarTheme', isLight ? 'light' : 'dark');
            const icon = themeToggleTop.querySelector('i');
            if (icon) {
                icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
            }
            if (bgVideo && bgVideo.paused) {
                bgVideo.play().catch(() => {});
            }
        });
    }
}

// ===== Scroll to Top Logic =====
function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (!scrollTopBtn) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initScrollToTop();
});
