'use strict';

let cart = JSON.parse(localStorage.getItem('SokarCartFinal')) || [];

    
function addToCartProduct(product) { cart.push(product); localStorage.setItem('SokarCartFinal', JSON.stringify(cart)); updateCartUI(); showNotif(`✅ ${product.name} ${translations[currentLang].added}`, "#10b981"); }
    function addToCartPS4(name, price) { cart.push({ id: Date.now(), name: name, price: price, currency: "EGP", period: "مرة واحدة", image: "assets/programs/gizmo.png" }); localStorage.setItem('SokarCartFinal', JSON.stringify(cart)); updateCartUI(); showNotif(`✅ ${name} ${translations[currentLang].added}`, "#10b981"); }
    
    function updateCartUI() {
        document.getElementById('cartCount').innerText = cart.length;
        document.getElementById('cartCountTop').innerText = cart.length;
        const cartDiv = document.getElementById('cartItemsList');
        const t = translations[currentLang];
        document.getElementById('cartLabel').innerText = t.cart;
        document.querySelector('.cart-total').childNodes[0].nodeValue = t.total + ' ';
        document.querySelector('.cart-sidebar .btn-primary').innerHTML = t.checkout;
        if(cart.length===0) { cartDiv.innerHTML = `<p style='text-align:center'>${t.emptyCart}</p>`; document.getElementById('cartTotalAmount').innerText = "0 EGP"; return; }
        let html = '', total = 0;
        cart.forEach((item,idx)=>{ total+=item.price; html+=`<div class="cart-item"><img class="cart-item-img" src="${item.image || 'https://placehold.co/50x50/2c2c2c/fff?text=🏆'}"><div><b>${item.name}</b><br>${item.price.toLocaleString()} EGP</div><button onclick="removeFromCart(${idx})" style="background:#ef4444; border:none; border-radius:50%; width:28px; color:white;">&times;</button></div>`; });
        cartDiv.innerHTML = html;
        document.getElementById('cartTotalAmount').innerText = total.toLocaleString() + " EGP";
    }
    function removeFromCart(idx) { cart.splice(idx,1); localStorage.setItem('SokarCartFinal', JSON.stringify(cart)); updateCartUI(); showNotif(translations[currentLang].removed, "#ef4444"); }
    function toggleCart() { document.getElementById('cartSidebar').classList.toggle('open'); }
    function checkout() {
        if(cart.length===0){ showNotif(translations[currentLang].emptyNotice, "#ef4444"); return; }
        let msg = translations[currentLang].whatsappIntro;
        let total=0;
        cart.forEach(p=>{ msg+=`- ${p.name} : ${p.price} EGP\n`; total+=p.price; });
        msg+=`\n${translations[currentLang].total} ${total} EGP`;
        window.open(`https://wa.me/201000291852?text=${encodeURIComponent(msg)}`,'_blank');
        showNotif(translations[currentLang].checkoutNotice, "#10b981");
    }
    function scrollToContact() { document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); }