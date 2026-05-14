'use strict';

let currentLang = localStorage.getItem('SokarLang') || 'ar';

    
const translations = {
        ar: {
            dir: "rtl",
            langButton: "English",
            whatsappBtn: "واتساب",
            aiAssistant: "المساعد الذكي",
            themeToggle: "تبديل المظهر",
            cart: "السلة",
            cartLabel: "السلة",
            addToCart: "إضافة للسلة",
            emptyCart: "🛒 السلة فارغة",
            total: "الإجمالي:",
            checkout: '<i class="fab fa-whatsapp"></i> تأكيد الشراء عبر واتساب',
            added: "أُضيفت",
            removed: "🗑️ تم الحذف",
            emptyNotice: "❌ السلة فارغة",
            whatsappIntro: "مرحباً، أرغب في شراء المنتجات التالية من SokarMangment:\\n",
            checkoutNotice: "🎉 تم توجيهك إلى واتساب لإتمام الطلب"
        },
        en: {
            dir: "ltr",
            langButton: "العربية",
            whatsappBtn: "WhatsApp",
            aiAssistant: "Smart Assistant",
            themeToggle: "Toggle Theme",
            cart: "Cart",
            cartLabel: "Cart",
            addToCart: "Add to cart",
            emptyCart: "🛒 Cart is empty",
            total: "Total:",
            checkout: '<i class="fab fa-whatsapp"></i> Confirm order via WhatsApp',
            added: "added",
            removed: "🗑️ Removed",
            emptyNotice: "❌ Cart is empty",
            whatsappIntro: "Hello, I want to buy the following products from SokarMangment:\\n",
            checkoutNotice: "🎉 Opening WhatsApp to complete your order"
        }
    };

    const pageText = {
        ar: {
            logoSub: "تراخيص دائمة – أنظمة متطورة",
            nav: ["الرئيسية","المتجر","الشرح","الصور","ديسكليس","ديسكليس كامل/نصفي","حزم الألعاب","قائمة الألعاب","نظام الحركة","إدارة الكافيه","خدمات الحواسيب","إنشاء الكافيه","PS4/PS3","جيزمو كراك","ريموت","طابعة","PS4","اتصل بنا"],
            heroTitle: "SokarMangment<br>حلول التشغيل وإدارة مراكز الألعاب",
            heroDesc: "CCBoot · CCDISK · Smartlaunch · Gizmo – تراخيص دائمة وأسعار تنافسية",
            primaryCta: '<i class="fas fa-rocket"></i> تسوق الآن',
            secondaryCta: '<i class="fas fa-headset"></i> خدماتنا',
            productsTitle: "🔥 منتجاتنا – ترخيص دائم",
            productsDesc: "أحدث إصدارات أنظمة التشغيل بدون قرص صلب وإدارة المراكز",
            explainTitle: "شرح الخدمات والحلول",
            explainDesc: "كل خدمة موضحة بصريًا وباختصار عربي/English عشان العميل يفهم القيمة بسرعة",
            galleryTitle: "صور من الحلول",
            galleryDesc: "لقطات مختارة تعرض تجربة الأنظمة والخدمات بأسلوب واضح يناسب مراكز الألعاب والإنترنت كافيه",
            ps4Badge: "🎮 بلايستيشن 4",
            ps4Title: "🎮 PS4 – تعديل سوفت + تحميل ألعاب",
            ps4Desc: "استمتع بأقوى ألعاب PlayStation 4 باللغة العربية وبأسعار مميزة",
            remoteBadge: "🎮 GameSync Remote Control",
            remoteTitle: "🖥️ نظام ريموت ديسكتوب لوكال للإنترنت كافيه",
            remoteDesc: "تحكّم في كل أجهزة الإنترنت كافيه بسهولة ومن مكان واحد بدون الحاجة للإنترنت",
            printerBadge: "🖨️ GameSync Print Server",
            printerTitle: "🖨️ نظام مشاركة الطابعة للإنترنت كافيه",
            printerDesc: "اطبع من أي جهاز في الإنترنت كافيه بسهولة ومن غير تعقيد",
            disklessTitle: "⚡ SOKAR DISKLESS PRO",
            disklessDesc: "خدمة التركيب عن بعد – تحويل الإنترنت كافيه إلى نظام تشغيل بدون قرص صلب",
            contactTitle: "📞 فريق الدعم الفني – تحت أمرك 24/6"
        },
        en: {
            logoSub: "Lifetime licenses · Advanced systems",
            nav: ["Home","Store","Explain","Images","Diskless","Diskless Full/Half","Game Packs","Game Menu","Traffic System","Cafe Management","Computer Services","Cyber Cafe Creation","PS4/PS3","Gizmo Crack","Remote","Printer","PS4","Contact"],
            heroTitle: "SokarMangment<br>Internet Cafe Operating Solutions",
            heroDesc: "CCBoot · CCDISK · Smartlaunch · Gizmo · Lifetime licenses at competitive prices",
            primaryCta: '<i class="fas fa-rocket"></i> Shop now',
            secondaryCta: '<i class="fas fa-headset"></i> Services',
            productsTitle: "🔥 Products · Lifetime License",
            productsDesc: "Latest diskless boot and internet cafe management systems",
            explainTitle: "Service Explanations",
            explainDesc: "Each solution is explained visually in Arabic/English so customers understand the value quickly",
            galleryTitle: "Solution Gallery",
            galleryDesc: "The images you sent are now used inside the website to present the systems professionally",
            ps4Badge: "🎮 PlayStation 4",
            ps4Title: "🎮 PS4 Software Mod + Game Installation",
            ps4Desc: "Enjoy powerful PlayStation 4 games with Arabic support and competitive prices",
            remoteBadge: "🎮 GameSync Remote Control",
            remoteTitle: "🖥️ Local Remote Desktop for Internet Cafes",
            remoteDesc: "Control all internet cafe PCs easily from one place without needing internet access",
            printerBadge: "🖨️ GameSync Print Server",
            printerTitle: "🖨️ Printer Sharing System for Internet Cafes",
            printerDesc: "Print from any internet cafe PC easily and without extra complexity",
            disklessTitle: "⚡ SOKAR DISKLESS PRO",
            disklessDesc: "Remote installation service to turn your internet cafe into a diskless boot system",
            contactTitle: "📞 Technical Support Team · Available 24/6"
        }
    };

    
function setHtml(selector, html) {
        const el = document.querySelector(selector);
        if(el) el.innerHTML = html;
    }

    function applyLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('SokarLang', lang);
        const t = translations[lang];
        const p = pageText[lang];
        document.documentElement.lang = lang;
        document.documentElement.dir = t.dir;
        document.body.dir = t.dir;
        
        // Update header buttons and logo
        document.getElementById('langText').innerText = t.langButton;
        document.getElementById('langTextTop').innerText = t.langButton;
        
        // Update logo subtitle
        const logoP = document.querySelector('.logo p');
        if(logoP) logoP.innerText = p.logoSub;
        
        // Update top bar buttons
        const whatsappBtn = document.querySelector('.topbar-whatsapp-btn span');
        if(whatsappBtn) whatsappBtn.innerText = t.whatsappBtn;
        
        const aiBtn = document.querySelector('.topbar-ai-btn span');
        if(aiBtn) aiBtn.innerText = t.aiAssistant;
        
        // Update cart labels
        const cartLabels = document.querySelectorAll('#cartLabel');
        cartLabels.forEach(label => { label.innerText = t.cartLabel; });
        
        // Update navigation
        document.querySelectorAll('#navLinks a').forEach((link, index) => {
            const icon = link.querySelector('i')?.outerHTML || '';
            link.innerHTML = `${icon} ${p.nav[index]}`;
        });
        
        // Update hero section
        setHtml('#home h1', p.heroTitle);
        setHtml('#home p', p.heroDesc);
        setHtml('#home .btn-primary', p.primaryCta);
        setHtml('#home .btn-outline', p.secondaryCta);
        
        // Update section titles and descriptions
        setHtml('#products .section-title', p.productsTitle);
        setHtml('#products .section-desc', p.productsDesc);
        setHtml('#service-explain .section-title', p.explainTitle);
        setHtml('#service-explain .section-desc', p.explainDesc);
        setHtml('#visual-gallery .section-title', p.galleryTitle);
        setHtml('#visual-gallery .section-desc', p.galleryDesc);
        setHtml('#ps4-service .urgent-badge', p.ps4Badge);
        setHtml('#ps4-service .section-title', p.ps4Title);
        setHtml('#ps4-service .section-desc', p.ps4Desc);
        setHtml('#remote-service .urgent-badge', p.remoteBadge);
        setHtml('#remote-service .section-title', p.remoteTitle);
        setHtml('#remote-service .section-desc', p.remoteDesc);
        setHtml('#printer-service .urgent-badge', p.printerBadge);
        setHtml('#printer-service .section-title', p.printerTitle);
        setHtml('#printer-service .section-desc', p.printerDesc);
        setHtml('#diskless-service .section-title', p.disklessTitle);
        setHtml('#diskless-service .section-desc', p.disklessDesc);
        setHtml('#contact .section-title', p.contactTitle);
        
        // Dynamic Currency Conversion
        const isEn = currentLang === 'en';
        const rate = 50;
        document.querySelectorAll('[data-price]').forEach(el => {
            const egp = parseFloat(el.getAttribute('data-price'));
            if (isEn) {
                el.innerText = '$' + Math.round(egp / rate).toLocaleString();
            } else {
                el.innerText = egp.toLocaleString() + ' EGP';
            }
        });
        
        // Tagged Text Translation
        document.querySelectorAll('.trans-text').forEach(el => {
            el.innerText = isEn ? el.getAttribute('data-en') : el.getAttribute('data-ar');
        });

        renderProducts();
        updateCartUI();
        if (typeof initChatbot === 'function') initChatbot();
    }

document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(currentLang);
});