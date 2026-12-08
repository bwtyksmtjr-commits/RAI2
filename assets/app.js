const products=[
{id:1,name:"ساعة كلاسيكية أنيقة",category:"الساعات",price:189,oldPrice:249,icon:"⌚",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80"},
{id:2,name:"حقيبة يومية عصرية",category:"الحقائب",price:229,oldPrice:299,icon:"▱",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80"},
{id:3,name:"عطر فاخر",category:"العطور",price:149,oldPrice:189,icon:"♢",image:"https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=80"},
{id:4,name:"نظارة شمسية",category:"الإكسسوارات",price:99,oldPrice:139,icon:"◉",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80"},
{id:5,name:"حذاء رياضي",category:"الأحذية",price:279,oldPrice:329,icon:"♧",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"},
{id:6,name:"سماعات لاسلكية",category:"الإلكترونيات",price:199,oldPrice:249,icon:"♫",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"}
];
// صورة المنتج السادس البديلة لتجنب أي رابط غير صالح.
products[5].image="https://images.unsplash.com/photo-1505714197102-7cd3f8f3f4a5?auto=format&fit=crop&w=700&q=80";
const $=id=>document.getElementById(id),money=n=>Number(n).toLocaleString("en-US")+" ر.س";
let activeCategory="",query="",cart=JSON.parse(localStorage.getItem("rai_cart")||"[]");
const categories=[...new Set(products.map(p=>p.category))];
function renderCategories(){$("categoryGrid").innerHTML=categories.map((c,i)=>`<button class="category-card" data-category="${c}"><span class="category-icon">${["⌚","▱","♢","◉","♧","♫"][i%6]}</span><span><b>${c}</b><small>${products.filter(p=>p.category===c).length} منتجات</small></span></button>`).join("");document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;renderProducts();$("products").scrollIntoView({behavior:"smooth"})}))}
function renderProducts(){const shown=products.filter(p=>(!activeCategory||p.category===activeCategory)&&(p.name.includes(query)||p.category.includes(query)));$("productGrid").innerHTML=shown.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/600x450/21171c/ffffff?text=RAI'"></div><div class="product-info"><small>${p.category}</small><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}" aria-label="أضف ${p.name} إلى السلة">أضف للسلة ＋</button></div></div></article>`).join("");$("emptyState").hidden=shown.length>0;$("resultCount").textContent=`${shown.length} منتج`;$("clearFilter").hidden=!activeCategory&&!query;document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(Number(b.dataset.add))))}
function saveCart(){localStorage.setItem("rai_cart",JSON.stringify(cart));renderCart()}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const line=cart.find(x=>x.id===id);line?line.qty++:cart.push({id:p.id,name:p.name,price:p.price,qty:1});saveCart();toast("تمت إضافة المنتج إلى السلة")}
function removeFromCart(id){cart=cart.filter(x=>x.id!==id);saveCart()}
function renderCart(){$("cartCount").textContent=cart.reduce((a,x)=>a+x.qty,0);$("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><b>${x.name}</b><br><small>${money(x.price)} × ${x.qty}</small></div><div><b>${money(x.price*x.qty)}</b><br><button data-remove="${x.id}" aria-label="حذف ${x.name}">حذف</button></div></div>`).join(""):'<p class="empty-state">سلتك فارغة حالياً.</p>';$("cartTotal").textContent=money(cart.reduce((a,x)=>a+x.price*x.qty,0));document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>removeFromCart(Number(b.dataset.remove))))}
function openCart() {document.body.classList.add("cart-open");$("cartDrawer").setAttribute("aria-hidden","false")}
function closeCart(){document.body.classList.remove("cart-open");$("cartDrawer").setAttribute("aria-hidden","true")}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
$("searchInput").addEventListener("input",e=>{query=e.target.value.trim();activeCategory="";renderProducts();if(query)$("products").scrollIntoView({behavior:"smooth"})});
$("showAll").addEventListener("click",()=>{activeCategory="";query="";$("searchInput").value="";renderProducts();$("products").scrollIntoView({behavior:"smooth"})});
$("clearFilter").addEventListener("click",()=>{activeCategory="";query="";$("searchInput").value="";renderProducts()});
$("cartOpen").addEventListener("click",openCart);$("cartClose").addEventListener("click",closeCart);$("drawerBackdrop").addEventListener("click",closeCart);
$("checkoutBtn").addEventListener("click",()=>{if(!cart.length){toast("السلة فارغة");return}toast("هذه نسخة عرض ثابتة؛ لا يتم إرسال الطلب إلى خادم.")});
$("menuToggle").addEventListener("click",()=>{const nav=$("mainNav"),open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false")}));
$("year").textContent=new Date().getFullYear();renderCategories();renderProducts();renderCart();