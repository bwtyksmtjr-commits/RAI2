(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='rai_store_v1';
const blank={products:[],categories:[],orders:[],settings:{storeName:'RAI | متجر راي',whatsapp:'',shipping:0,footerText:'جميع الحقوق محفوظة'},favorites:[],cart:[]};
let data;try{data={...blank,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(e){data={...blank};}
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const money=n=>`${Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})} ر.س`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{let t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)};
const modal=(html)=>{let b=$('#modalBackdrop'),c=$('#modalContent');if(!b||!c)return;c.innerHTML=html;b.classList.add('show')};
const closeModal=()=>$('#modalBackdrop')?.classList.remove('show');
$('#modalBackdrop')?.addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
const imageMarkup=(p)=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}">`:'<span>✦</span>';
function renderStore(){
 if(!$('#productGrid'))return;
 const cats=data.categories, products=data.products;
 $('#categoryList').innerHTML=cats.length?cats.map(c=>`<button class="category-chip" data-category="${esc(c.name)}"><span>◇</span><b>${esc(c.name)}</b></button>`).join(''):'<div class="empty-inline">ستظهر الأقسام هنا بعد إضافتها من لوحة التحكم.</div>';
 $('#categoryFilter').innerHTML='<option value="">كل الأقسام</option>'+cats.map(c=>`<option>${esc(c.name)}</option>`).join('');
 const q=($('#productSearch')?.value||'').trim().toLowerCase(), cat=$('#categoryFilter')?.value||'';
 const shown=products.filter(p=>(!q||p.name.toLowerCase().includes(q))&&(!cat||p.category===cat));
 $('#productTotal').textContent=`${products.length} منتج`;
 $('#productGrid').innerHTML=shown.length?shown.map(p=>`<article class="product-card"><button class="fav" data-fav="${p.id}">${data.favorites.includes(p.id)?'♥':'♡'}</button><div class="product-image">${imageMarkup(p)}</div><div class="product-info"><h3>${esc(p.name)}</h3><div><span class="price">${money(p.price)}</span>${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:''}</div><div class="product-actions"><button data-add="${p.id}">أضف للسلة</button><button data-buy="${p.id}">اطلب الآن</button></div></div></article>`).join(''):'<div class="empty-state"><span>✦</span><h3>لا توجد منتجات لعرضها</h3><p>أضف منتجاتك من لوحة التحكم أو غيّر البحث.</p><a href="admin.html" class="btn btn-outline">فتح لوحة التحكم</a></div>';
 $('#cartCount').textContent=data.cart.reduce((n,x)=>n+x.qty,0);
}
function cartOpen(){renderCart();$('#drawerBackdrop')?.classList.add('show');$('#cartDrawer')?.classList.add('show')}
function cartClose(){$('#drawerBackdrop')?.classList.remove('show');$('#cartDrawer')?.classList.remove('show')}
function addCart(id){let row=data.cart.find(x=>x.id===id);if(row)row.qty++;else data.cart.push({id,qty:1});save();renderStore();toast('تمت إضافة المنتج إلى السلة')}
function renderCart(){
 let el=$('#cartItems');if(!el)return;
 const rows=data.cart.map(x=>({...x,p:data.products.find(p=>p.id===x.id)})).filter(x=>x.p);
 el.innerHTML=rows.length?rows.map(x=>`<div class="cart-row">${x.p.image?`<img src="${esc(x.p.image)}">`:'<span>◇</span>'}<div style="flex:1"><b>${esc(x.p.name)}</b><small class="muted" style="display:block">${money(x.p.price)} × ${x.qty}</small><div><button class="table-action" data-qty="${x.id}" data-delta="-1">−</button><button class="table-action" data-qty="${x.id}" data-delta="1">＋</button><button class="table-action" data-remove="${x.id}">حذف</button></div></div></div>`).join(''):'<p class="muted">السلة فارغة حالياً.</p>';
 const total=rows.reduce((s,x)=>s+x.p.price*x.qty,0);$('#cartTotal').textContent=money(total);$('#cartCount').textContent=data.cart.reduce((n,x)=>n+x.qty,0);
}
function checkout(){
 const rows=data.cart.map(x=>({...x,p:data.products.find(p=>p.id===x.id)})).filter(x=>x.p);
 if(!rows.length){toast('أضف منتجات إلى السلة أولاً');return}
 modal(`<h2>إتمام الطلب</h2><p class="muted">الدفع عند الاستلام فقط • الإجمالي قبل التوصيل: ${money(rows.reduce((s,x)=>s+x.p.price*x.qty,0))}</p><form id="checkoutForm"><label>الاسم الكامل<input name="name" required></label><label>رقم الجوال<input name="phone" type="tel" required></label><label>المدينة<input name="city" required></label><label>الحي والعنوان التفصيلي<textarea name="address" required></textarea></label><label>ملاحظات (اختياري)<textarea name="notes"></textarea></label><button class="btn btn-red full">تأكيد الطلب</button></form>`);
 $('#checkoutForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),subtotal=rows.reduce((s,x)=>s+x.p.price*x.qty,0),shipping=Number(data.settings.shipping||0),num='RAI-'+String(data.orders.length+1).padStart(5,'0');let order={number:num,date:new Date().toISOString(),name:f.get('name'),phone:f.get('phone'),city:f.get('city'),address:f.get('address'),notes:f.get('notes'),items:rows.map(x=>({id:x.id,name:x.p.name,price:x.p.price,qty:x.qty})),subtotal,shipping,total:subtotal+shipping,status:'جديد',payment:'الدفع عند الاستلام'};data.orders.unshift(order);data.cart=[];save();closeModal();cartClose();renderStore();modal(`<div class="success-mark">✓</div><h2>تم تسجيل طلبك</h2><p>رقم طلبك هو</p><h2 style="color:#ff526d">${num}</h2><p class="muted">احتفظ برقم الطلب لمتابعته. تم حفظ الطلب في هذا المتصفح.</p><button class="btn btn-red full" id="printInvoice">عرض وطباعة الفاتورة</button><button class="btn btn-outline full" id="doneOrder" style="margin-top:8px">العودة للمتجر</button>`);$('#printInvoice').onclick=()=>printInvoice(order);$('#doneOrder').onclick=closeModal;};
}
function printInvoice(o){let w=window.open('','_blank');if(!w){toast('اسمح بفتح النوافذ لطباعة الفاتورة');return}w.document.write(`<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة ${o.number}</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#111}h1{color:#d0002b}table{width:100%;border-collapse:collapse;margin:20px 0}td,th{border:1px solid #ccc;padding:10px;text-align:right}.total{font-size:20px;font-weight:bold}</style></head><body><h1>RAI | متجر راي</h1><h2>فاتورة الطلب ${o.number}</h2><p>التاريخ: ${new Date(o.date).toLocaleDateString('en-CA')}</p><p>العميل: ${esc(o.name)} — ${esc(o.phone)}</p><p>العنوان: ${esc(o.city)}، ${esc(o.address)}</p><table><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${o.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}</table><p>الشحن: ${money(o.shipping)}</p><p class="total">الإجمالي: ${money(o.total)}</p><p>طريقة الدفع: الدفع عند الاستلام</p><script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close()}
function renderAdmin(){
 if(!$('#adminTitle'))return;
 const orders=data.orders,products=data.products,cats=data.categories;
 $('#statSales').textContent=money(orders.filter(o=>o.status!=='ملغي').reduce((s,o)=>s+o.total,0));$('#statOrders').textContent=orders.length;$('#statProducts').textContent=products.length;$('#statCategories').textContent=cats.length;$('#newOrderCount').textContent=orders.filter(o=>o.status==='جديد').length;
 const orderRows=orders.map(o=>`<tr><td>${esc(o.number)}</td><td>${esc(o.name)}</td><td>${money(o.total)}</td><td><span class="status ${o.status==='جديد'?'new':o.status==='ملغي'?'cancel':''}">${esc(o.status)}</span></td><td><button class="table-action" data-invoice="${o.number}">فاتورة</button><button class="table-action" data-status="${o.number}">تحديث الحالة</button></td></tr>`).join('');
 const table=`<table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th><th>الإجراءات</th></tr></thead><tbody>${orderRows||'<tr><td colspan="5">لا توجد طلبات حتى الآن.</td></tr>'}</tbody></table>`;
 $('#latestOrders').innerHTML=table;$('#ordersTable').innerHTML=table;
 $('#adminProducts').innerHTML=`<table><thead><tr><th>المنتج</th><th>القسم</th><th>السعر</th><th>الكمية</th><th>الإجراءات</th></tr></thead><tbody>${products.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.category||'—')}</td><td>${money(p.price)}</td><td>${p.stock??'—'}</td><td><button class="table-action" data-edit-product="${p.id}">تعديل</button><button class="table-action" data-delete-product="${p.id}">حذف</button></td></tr>`).join('')||'<tr><td colspan="5">لا توجد منتجات. أضف أول منتج للمتجر.</td></tr>'}</tbody></table>`;
 $('#adminCategories').innerHTML=cats.map(c=>`<div class="category-admin-card"><b>${esc(c.name)}</b><p class="muted">${products.filter(p=>p.category===c.name).length} منتج</p><button class="table-action" data-edit-category="${c.id}">تعديل</button><button class="table-action" data-delete-category="${c.id}">حذف</button></div>`).join('')||'<p class="muted">لا توجد أقسام بعد.</p>';
}
function productForm(p={}){modal(`<h2>${p.id?'تعديل المنتج':'إضافة منتج'}</h2><form id="productForm"><label>اسم المنتج<input name="name" required value="${esc(p.name||'')}"></label><label>السعر بالريال السعودي<input name="price" type="number" min="0" step="0.01" required value="${p.price??''}"></label><label>السعر قبل الخصم (اختياري)<input name="oldPrice" type="number" min="0" step="0.01" value="${p.oldPrice??''}"></label><label>القسم<select name="category"><option value="">بدون قسم</option>${data.categories.map(c=>`<option ${p.category===c.name?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label><label>الكمية المتوفرة<input name="stock" type="number" min="0" value="${p.stock??0}"></label><label>صورة المنتج<input name="image" type="file" accept="image/*"></label><label>رابط صورة (اختياري)<input name="imageUrl" type="url" placeholder="https://..."></label><label>وصف المنتج<textarea name="description">${esc(p.description||'')}</textarea></label><button class="btn btn-red full">حفظ المنتج</button></form>`);
 $('#productForm').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target),img=f.get('image'),image=f.get('imageUrl')||p.image||'';if(img&&img.size){if(img.size>1200000){toast('اختر صورة أقل من 1.2 ميغابايت');return}image=await new Promise(res=>{let r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(img)})}let obj={id:p.id||('p'+Date.now()),name:f.get('name'),price:Number(f.get('price')),oldPrice:Number(f.get('oldPrice'))||0,category:f.get('category'),stock:Number(f.get('stock')),image,description:f.get('description')};if(p.id)data.products=data.products.map(x=>x.id===p.id?obj:x);else data.products.push(obj);save();closeModal();renderAdmin();toast('تم حفظ المنتج')};
}
function categoryForm(c={}){modal(`<h2>${c.id?'تعديل القسم':'إضافة قسم جديد'}</h2><form id="categoryForm"><label>اسم القسم<input name="name" required value="${esc(c.name||'')}"></label><button class="btn btn-red full">حفظ القسم</button></form>`);$('#categoryForm').onsubmit=e=>{e.preventDefault();let name=new FormData(e.target).get('name');if(c.id)data.categories=data.categories.map(x=>x.id===c.id?{...x,name}:x);else data.categories.push({id:'c'+Date.now(),name});save();closeModal();renderAdmin();toast('تم حفظ القسم')}}
function switchTab(tab){$$('.side-link[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('.admin-panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+tab));$('#adminTitle').textContent=({dashboard:'الرئيسية',orders:'إدارة الطلبات',products:'إدارة المنتجات',categories:'إدارة الأقسام',settings:'إعدادات المتجر'})[tab]||'لوحة التحكم';$('#adminSide')?.classList.remove('open')}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.add)addCart(t.dataset.add);
 if(t.dataset.buy){addCart(t.dataset.buy);cartOpen()}
 if(t.dataset.fav){let id=t.dataset.fav;data.favorites=data.favorites.includes(id)?data.favorites.filter(x=>x!==id):[...data.favorites,id];save();renderStore()}
 if(t.dataset.category){$('#categoryFilter').value=t.dataset.category;renderStore();$('#products').scrollIntoView()}
 if(t.dataset.qty){let x=data.cart.find(x=>x.id===t.dataset.qty);if(x)x.qty=Math.max(1,x.qty+Number(t.dataset.delta));save();renderCart();renderStore()}
 if(t.dataset.remove){data.cart=data.cart.filter(x=>x.id!==t.dataset.remove);save();renderCart();renderStore()}
 if(t.id==='cartBtn'||t.id==='bottomCart')cartOpen();
 if(t.id==='closeCart'||t.id==='drawerBackdrop')cartClose();
 if(t.id==='checkoutBtn')checkout();
 if(t.id==='searchBtn'||t.id==='bottomSearch'){ $('#productSearch')?.focus();$('#products')?.scrollIntoView()}
 if(t.id==='favoritesBtn'){let favs=data.products.filter(p=>data.favorites.includes(p.id));modal(`<h2>منتجاتك المفضلة</h2>${favs.length?favs.map(p=>`<p>${esc(p.name)} — ${money(p.price)}</p>`).join(''):'<p class="muted">لا توجد منتجات في المفضلة.</p>'}`)}
 if(t.dataset.tab)switchTab(t.dataset.tab);
 if(t.dataset.goto)switchTab(t.dataset.goto);
 if(t.id==='addProductBtn')productForm();
 if(t.dataset.editProduct){let p=data.products.find(x=>x.id===t.dataset.editProduct);if(p)productForm(p)}
 if(t.dataset.deleteProduct){if(confirm('هل تريد حذف هذا المنتج؟')){data.products=data.products.filter(x=>x.id!==t.dataset.deleteProduct);data.cart=data.cart.filter(x=>x.id!==t.dataset.deleteProduct);save();renderAdmin();toast('تم حذف المنتج')}}
 if(t.id==='addCategoryBtn')categoryForm();
 if(t.dataset.editCategory){let c=data.categories.find(x=>x.id===t.dataset.editCategory);if(c)categoryForm(c)}
 if(t.dataset.deleteCategory){if(confirm('حذف القسم؟ ستبقى المنتجات ويمكن تعديل أقسامها لاحقاً.')){data.categories=data.categories.filter(x=>x.id!==t.dataset.deleteCategory);save();renderAdmin();toast('تم حذف القسم')}}
 if(t.dataset.invoice){let o=data.orders.find(x=>x.number===t.dataset.invoice);if(o)printInvoice(o)}
 if(t.dataset.status){let o=data.orders.find(x=>x.number===t.dataset.status);if(o){modal(`<h2>تحديث حالة ${o.number}</h2><form id="statusForm"><label>حالة الطلب<select name="status">${['جديد','تم تأكيد الطلب','قيد التجهيز','تم الشحن','في الطريق','تم التسليم','ملغي'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></label><button class="btn btn-red full">حفظ الحالة</button></form>`);$('#statusForm').onsubmit=ev=>{ev.preventDefault();o.status=new FormData(ev.target).get('status');save();closeModal();renderAdmin();toast('تم تحديث حالة الطلب')}}}
});
$('#productSearch')?.addEventListener('input',renderStore);$('#categoryFilter')?.addEventListener('change',renderStore);
$('#menuBtn')?.addEventListener('click',()=>{$('#cartDrawer')?.classList.toggle('show');$('#drawerBackdrop')?.classList.toggle('show')});
$('#adminMenu')?.addEventListener('click',()=>$('#adminSide')?.classList.toggle('open'));
$('#settingsForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);data.settings={storeName:f.get('storeName'),whatsapp:f.get('whatsapp'),shipping:Number(f.get('shipping')),footerText:f.get('footerText')};save();toast('تم حفظ الإعدادات')});
$('#exportOrders')?.addEventListener('click',()=>{let csv=['رقم الطلب,التاريخ,العميل,الجوال,الإجمالي,الحالة',...data.orders.map(o=>[o.number,o.date,o.name,o.phone,o.total,o.status].map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(','))].join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='rai-orders.csv';a.click();URL.revokeObjectURL(a.href)});
$('#year')&&($('#year').textContent=new Date().getFullYear());
if(document.body.dataset.page==='store')renderStore();
if(document.body.dataset.page==='admin'){renderAdmin();$('#adminDate').textContent=new Date().toLocaleDateString('ar-SA');}
if(document.body.dataset.page==='account'){
 const renderMy=()=>{$('#myOrders').innerHTML=data.orders.length?data.orders.map(o=>`<div class="my-order"><span><b>${esc(o.number)}</b><small class="muted" style="display:block">${new Date(o.date).toLocaleDateString('en-CA')} • ${esc(o.status)}</small></span><b>${money(o.total)}</b></div>`).join(''):'<p class="muted">لا توجد طلبات محفوظة على هذا الجهاز.</p>'};renderMy();
 $('#trackForm')?.addEventListener('submit',e=>{e.preventDefault();let o=data.orders.find(x=>x.number.toLowerCase()===$('#trackNumber').value.trim().toLowerCase());$('#trackResult').innerHTML=o?`<h3>${esc(o.number)} — ${esc(o.status)}</h3><p>${esc(o.name)} • ${money(o.total)}</p><div class="step-list">${['تم استلام الطلب','تم تأكيد الطلب','قيد التجهيز','تم الشحن','في الطريق','تم التسليم'].map((s,i)=>`<div class="step ${['جديد','تم تأكيد الطلب','قيد التجهيز','تم الشحن','في الطريق','تم التسليم'].indexOf(o.status)>=i?'done':''}">${i+1}. ${s}</div>`).join('')}</div>`:'<p class="muted">لم يتم العثور على الطلب. تأكد من الرقم وأن الطلب أُنشئ على هذا الجهاز.</p>'});
}
})();