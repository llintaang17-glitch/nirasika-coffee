const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
const products = [
 {id:1,name:'Nirasika Latte',cat:'Coffee',price:28000,emoji:'☕',desc:'Espresso dengan susu creamy dan sentuhan rasa yang lembut.'},
 {id:2,name:'Aren Creamy',cat:'Coffee',price:30000,emoji:'🧋',desc:'Kopi susu gula aren dengan rasa manis yang seimbang.'},
 {id:3,name:'Americano',cat:'Coffee',price:22000,emoji:'🥃',desc:'Espresso dan air dengan karakter rasa kopi yang bold.'},
 {id:4,name:'Cappuccino',cat:'Coffee',price:28000,emoji:'☕',desc:'Perpaduan espresso, steamed milk, dan foam lembut.'},
 {id:5,name:'Matcha Cloud',cat:'Non Coffee',price:32000,emoji:'🍵',desc:'Matcha pilihan dengan susu dan lapisan foam lembut.'},
 {id:6,name:'Chocolate Velvet',cat:'Non Coffee',price:30000,emoji:'🍫',desc:'Cokelat pekat dengan rasa manis yang nyaman.'},
 {id:7,name:'Butter Croissant',cat:'Food',price:22000,emoji:'🥐',desc:'Pastry berlapis dengan tekstur renyah di luar.'},
 {id:8,name:'Cinnamon Roll',cat:'Food',price:26000,emoji:'🥮',desc:'Roti gulung kayu manis dengan aroma yang hangat.'},
 {id:9,name:'Beef Sandwich',cat:'Food',price:38000,emoji:'🥪',desc:'Sandwich isi daging dan sayuran segar.'}
];
let activeCategory='Semua', selectedProduct=null, detailQty=1, timerId=null;
const getCart=()=>JSON.parse(localStorage.getItem('nirasika_cart')||'{}');
const saveCart=c=>{localStorage.setItem('nirasika_cart',JSON.stringify(c));updateCartCount()};
const cartItems=()=>Object.values(getCart());
const cartTotal=()=>cartItems().reduce((s,i)=>s+i.price*i.qty,0);
const updateCartCount=()=>$('#cart-count').textContent=cartItems().reduce((s,i)=>s+i.qty,0);
function showPage(page){
 $$('.page').forEach(p=>p.classList.remove('active'));
 const target=$(`#${page}-page`); if(target)target.classList.add('active');
 $$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 if(page==='menu')renderMenu(); if(page==='cart')renderCart(); if(page==='status')renderStatus();
 window.scrollTo({top:0,behavior:'smooth'});
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function renderMenu(){
 const q=$('#search-menu').value.toLowerCase();
 const list=products.filter(p=>(activeCategory==='Semua'||p.cat===activeCategory)&&(p.name.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q)));
 $('#menu-grid').innerHTML=list.length?list.map(p=>`<article class="menu-card"><div class="food-art">${p.emoji}</div><div class="menu-card-body"><span class="tag">${p.cat}</span><h3>${p.name}</h3><p>${p.desc}</p><div class="price-row"><span class="price">${money(p.price)}</span><button class="small-btn" data-detail="${p.id}">Lihat Detail ↗</button></div></div></article>`).join(''):'<div class="empty" style="grid-column:1/-1">Menu tidak ditemukan.</div>';
 $('#categories').innerHTML=['Semua','Coffee','Non Coffee','Food'].map(c=>`<button class="category ${activeCategory===c?'active':''}" data-category="${c}">${c}</button>`).join('');
}
function renderDetail(id){
 selectedProduct=products.find(p=>p.id===Number(id));detailQty=1;
 $('#detail-content').innerHTML=`<div class="detail-card"><div class="detail-art">${selectedProduct.emoji}</div><div class="detail-info"><span class="eyebrow">${selectedProduct.cat}</span><h2>${selectedProduct.name}</h2><p>${selectedProduct.desc}</p><h3 class="price">${money(selectedProduct.price)}</h3><div class="qty"><button id="qty-minus">−</button><b id="qty-value">1</b><button id="qty-plus">+</button></div><label class="field"><label for="item-note">Catatan untuk barista (opsional)</label><textarea id="item-note" rows="3" placeholder="Contoh: less sugar, extra ice..."></textarea></label><button class="full-btn" id="add-cart">Tambah ke Keranjang · ${money(selectedProduct.price)}</button></div></div>`;
 showPage('detail');
}
function renderCart(){
 const items=cartItems();
 if(!items.length){$('#cart-content').innerHTML='<div class="empty"><div class="empty-icon">🛍️</div><h3>Keranjang masih kosong</h3><p>Yuk, pilih menu favoritmu terlebih dahulu.</p><button class="full-btn" style="max-width:230px" data-page="menu">Lihat Menu</button></div>';return}
 $('#cart-content').innerHTML=`<div class="cart-layout"><div class="panel"><h3>Daftar Pesanan</h3>${items.map(i=>`<div class="cart-item"><div class="cart-emoji">${i.emoji}</div><div class="cart-item-info"><b>${i.name}</b><small>${money(i.price)}${i.note?' · '+i.note:''}</small></div><div class="cart-controls"><button data-change="${i.key}" data-delta="-1">−</button><b>${i.qty}</b><button data-change="${i.key}" data-delta="1">+</button></div></div>`).join('')}</div><aside class="panel summary"><h3>Ringkasan</h3><div class="summary-line"><span>Total item</span><b>${items.reduce((s,i)=>s+i.qty,0)}</b></div><div class="summary-line"><span>Subtotal</span><b>${money(cartTotal())}</b></div><div class="summary-line"><span>Pajak & layanan</span><b>${money(0)}</b></div><div class="summary-line total"><span>Total</span><b>${money(cartTotal())}</b></div><button class="full-btn" data-page="checkout">Lanjut ke Pembayaran</button></aside></div>`;
}
function renderCheckout(){
 if(!cartItems().length){showPage('cart');return}
 $('#payment-content').innerHTML=`<div class="payment-layout"><div class="panel"><h3>Informasi Pemesan</h3><div class="field"><label for="customer-name">Nama pemesan</label><input id="customer-name" placeholder="Masukkan nama kamu"></div><div class="field"><label>Metode pembayaran</label><label class="payment-choice"><input type="radio" name="payment" value="QRIS" checked> QRIS <small> · Simulasi pembayaran digital</small></label><label class="payment-choice"><input type="radio" name="payment" value="Tunai"> Tunai <small> · Bayar di kasir</small></label></div></div><aside class="panel summary"><h3>Ringkasan Pesanan</h3>${cartItems().map(i=>`<div class="summary-line"><span>${i.name} × ${i.qty}</span><b>${money(i.price*i.qty)}</b></div>`).join('')}<div class="summary-line total"><span>Total</span><b>${money(cartTotal())}</b></div><button class="full-btn" id="place-order">Buat Pesanan</button></aside></div>`;
 showPage('payment');
}
function createOrder(){
 const name=$('#customer-name').value.trim();if(!name){toast('Nama pemesan wajib diisi.');$('#customer-name').focus();return}
 const payment=$('input[name="payment"]:checked').value;
 const order={name,items:cartItems(),total:cartTotal(),payment,status:'Menunggu',paid:payment==='Tunai',number:'NR-'+Date.now().toString().slice(-6),startedAt:Date.now()};
 localStorage.setItem('nirasika_order',JSON.stringify(order));
 if(payment==='QRIS'){renderQris();showPage('payment')}else{localStorage.removeItem('nirasika_cart');saveCart({});renderConfirmation();showPage('confirmation')}
}
function renderQris(){
 const o=JSON.parse(localStorage.getItem('nirasika_order'));
 $('#payment-content').innerHTML=`<div class="success-wrap"><p class="eyebrow">DEMO PAYMENT</p><h1>Scan untuk <em>membayar.</em></h1><p>Ini hanya simulasi QRIS. Tidak ada transaksi atau uang yang benar-benar diproses.</p><div class="qris-box"><span>QRIS</span></div><div class="order-number">${o.number}</div><h2>${money(o.total)}</h2><button class="full-btn" id="simulate-paid">Saya Sudah Membayar</button><button class="back-link" data-page="menu">Batalkan dan kembali ke menu</button></div>`;
}
function renderConfirmation(){
 const o=JSON.parse(localStorage.getItem('nirasika_order'));if(!o)return;
 $('#confirmation-content').innerHTML=`<div class="success-wrap"><div class="success-mark">✓</div><p class="eyebrow">ORDER RECEIVED</p><h1>Pesanan berhasil <em>dibuat!</em></h1><p>Terima kasih, ${escapeHTML(o.name)}. Pesananmu sudah masuk dan sedang menunggu untuk diproses.</p><div class="order-number">${o.number}</div><p>Total pembayaran</p><h2>${money(o.total)}</h2><button class="full-btn" id="track-order">Lihat Status Pesanan</button></div>`;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderStatus(){
 if(timerId){clearInterval(timerId);timerId=null}
 let o=JSON.parse(localStorage.getItem('nirasika_order'));
 if(!o){$('#status-content').innerHTML='<div class="empty">Belum ada pesanan. <button class="full-btn" data-page="menu">Pilih Menu</button></div>';return}
 const stages=['Menunggu','Diproses','Selesai'],descs=['Pesanan sudah diterima oleh sistem.','Barista sedang menyiapkan pesananmu.','Pesanan siap. Selamat menikmati!'];
 function update(){
   o=JSON.parse(localStorage.getItem('nirasika_order'));const elapsed=Math.max(0,Math.floor((Date.now()-o.startedAt)/1000));const index=Math.min(Math.floor(elapsed/10),2);const remain=index===2?0:10-(elapsed%10);o.status=stages[index];localStorage.setItem('nirasika_order',JSON.stringify(o));
   const timeText=index===2?'Pesanan telah selesai':'Tahap berikutnya dalam '+String(remain).padStart(2,'0')+' detik';
   $('#status-content').innerHTML=`<div class="status-card"><div class="status-top"><span>Nomor pesanan<br><strong>${o.number}</strong></span><span>Atas nama<br><strong>${escapeHTML(o.name)}</strong></span><span>Total<br><strong>${money(o.total)}</strong></span></div><div class="status-current"><span class="eyebrow">STATUS SAAT INI</span><h2>${stages[index]}</h2><p>${descs[index]}</p><div class="clock-wrap"><span class="clock-icon">◷</span><span>${timeText}</span></div></div><div class="progress">${stages.map((s,i)=>`<div class="step ${i<=index?'done':''}"><div class="step-circle">${i<index?'✓':i+1}</div>${s}</div>`).join('')}</div><p class="status-foot">Status diperbarui otomatis. Kamu tidak perlu menekan tombol apa pun.</p><button class="status-home-btn" data-page="home">← Kembali ke Beranda</button></div>`;
   if(index===2&&timerId){clearInterval(timerId);timerId=null}
 }
 update();if(o.status!=='Selesai')timerId=setInterval(update,1000);
}
document.addEventListener('click',e=>{
 const page=e.target.closest('[data-page]');if(page){e.preventDefault();const p=page.dataset.page;if(p==='checkout')renderCheckout();else showPage(p);return}
 const cat=e.target.closest('[data-category]');if(cat){activeCategory=cat.dataset.category;renderMenu();return}
 const detail=e.target.closest('[data-detail]');if(detail){renderDetail(detail.dataset.detail);return}
 const change=e.target.closest('[data-change]');if(change){const c=getCart(),k=change.dataset.change;c[k].qty+=Number(change.dataset.delta);if(c[k].qty<=0)delete c[k];saveCart(c);renderCart();return}
 if(e.target.id==='qty-minus'||e.target.id==='qty-plus'){detailQty=Math.max(1,detailQty+(e.target.id==='qty-plus'?1:-1));$('#qty-value').textContent=detailQty;$('#add-cart').textContent=`Tambah ke Keranjang · ${money(selectedProduct.price*detailQty)}`;return}
 if(e.target.id==='add-cart'){const c=getCart(),note=$('#item-note').value.trim(),key=selectedProduct.id+'_'+note;c[key]??={...selectedProduct,qty:0,note,key};c[key].qty+=detailQty;saveCart(c);toast('Menu berhasil ditambahkan!');showPage('menu');return}
 if(e.target.id==='place-order'){createOrder();return}
 if(e.target.id==='simulate-paid'){const o=JSON.parse(localStorage.getItem('nirasika_order'));o.paid=true;localStorage.setItem('nirasika_order',JSON.stringify(o));localStorage.removeItem('nirasika_cart');saveCart({});renderConfirmation();showPage('confirmation');return}
 if(e.target.id==='track-order'){showPage('status');return}
});
$('#search-menu').addEventListener('input',renderMenu);
updateCartCount();renderMenu();showPage('home');
