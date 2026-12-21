import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";
const $ = (s) => document.querySelector(s);
let currency="UAH",usdRate=45.2247;
const money = (n) => new Intl.NumberFormat("uk-UA",{style:"currency",currency,maximumFractionDigits:currency==="UAH"?0:2}).format(currency==="USD"?Number(n||0)/usdRate:Number(n||0));
async function loadUsdRate(){try{const r=await fetch("https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=USD&json");if(!r.ok)throw new Error("rate");const d=await r.json();if(d?.[0]?.rate>0)usdRate=d[0].rate;}catch(e){console.warn("Не вдалося оновити курс НБУ; використовується довідковий курс 21.12.2026.");}}
const esc = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ready = SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_");
const db = ready ? createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY) : null;
let products=[],categories=[],cart=[];
$("#year").textContent=new Date().getFullYear();
const currencyButton=$("#currency-toggle");
if(currencyButton)currencyButton.addEventListener("click",()=>{currency=currency==="UAH"?"USD":"UAH";currencyButton.textContent=currency==="UAH"?"Показати $":"Показати ₴";renderProducts();renderCart();});
function toast(s){const n=$("#toast");n.textContent=s;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2200)}
function renderCategories(){ $("#category").innerHTML='<option value="">Усі категорії</option>'+categories.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join(""); }
function filtered(){const q=$("#search").value.toLocaleLowerCase("uk"),cat=$("#category").value,sort=$("#sort").value;let a=products.filter(p=>(!cat||p.category_id===cat)&&(!q||[p.name,p.brand,p.model,p.description].filter(Boolean).join(" ").toLocaleLowerCase("uk").includes(q)));if(sort==="low")a.sort((x,y)=>x.price-y.price);if(sort==="high")a.sort((x,y)=>y.price-x.price);if(sort==="name")a.sort((x,y)=>x.name.localeCompare(y.name,"uk"));if(sort==="featured")a.sort((x,y)=>Number(y.is_featured)-Number(x.is_featured));return a;}
function renderProducts(){const a=filtered();$("#status").textContent=a.length+" моделей";$("#products").innerHTML=a.length?a.map(p=>{const img=(p.product_images||[]).sort((x,y)=>x.sort_order-y.sort_order)[0]?.image_url;return '<article class="product"><div class="product-image">'+(img?'<img src="'+esc(img)+'" alt="'+esc(p.name)+'" loading="lazy">':'<div class="placeholder">'+esc((p.brand||p.name||"P").slice(0,1).toUpperCase())+'</div>')+'</div><div class="product-info"><div class="brand-name">'+esc(p.brand||"PhoneStore")+'</div><h3>'+esc(p.name)+'</h3><p class="desc">'+esc(p.description||p.model||"Деталі моделі уточнюйте перед замовленням.")+'</p><div class="product-bottom"><strong class="price">'+money(p.price)+'</strong><button class="add" data-add="'+p.id+'">До кошика</button></div></div></article>';}).join(""):'<div class="empty">Поки немає товарів. Додайте смартфони до таблиці products у Supabase — вони з’являться тут автоматично.</div>';}
async function load(){if(!db){$("#status").textContent="Потрібен ключ Supabase";$("#products").innerHTML='<div class="empty">Додайте Publishable key у файл config.js, щоб завантажити каталог. Секретний ключ сюди не вставляйте.</div>';return;}const [c,p]=await Promise.all([db.from("categories").select("id,name,slug").eq("is_active",true).order("sort_order"),db.from("products").select("id,category_id,name,brand,model,description,price,is_featured,product_images(image_url,sort_order)").eq("is_active",true).order("created_at",{ascending:false})]);if(c.error||p.error){console.error(c.error||p.error);$("#status").textContent="Помилка каталогу";$("#products").innerHTML='<div class="empty">Перевірте доступ до таблиць categories і products у Supabase.</div>';return;}categories=c.data||[];products=p.data||[];renderCategories();renderProducts();}
function renderCart(){const n=cart.reduce((s,x)=>s+x.qty,0),sum=cart.reduce((s,x)=>s+Number(x.p.price)*x.qty,0);$("#count").textContent=n;const checkoutButton=$("#checkout");if(checkoutButton)checkoutButton.disabled=n===0;$("#total").textContent=money(sum);$("#cart-items").innerHTML=cart.length?cart.map(x=>'<div class="cart-line"><div><b>'+esc(x.p.name)+'</b><br>'+money(x.p.price)+'</div><div class="qty"><button data-qty="'+x.p.id+'" data-d="-1">−</button>'+x.qty+'<button data-qty="'+x.p.id+'" data-d="1">+</button></div></div>').join(""):'<p class="empty">Кошик поки порожній.</p>';}
$("#products").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===b.dataset.add);const x=cart.find(x=>x.p.id===p.id);if(x)x.qty++;else cart.push({p,qty:1});renderCart();toast("Додано до кошика");});
$("#cart-items").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(!b)return;const x=cart.find(x=>x.p.id===b.dataset.qty);x.qty+=Number(b.dataset.d);if(x.qty<1)cart=cart.filter(y=>y!==x);renderCart();});
function drawer(open){document.body.classList.toggle("cart-open",open)}
$("#open-cart").onclick=()=>drawer(true);$("#close-cart").onclick=()=>drawer(false);$("#backdrop").onclick=()=>drawer(false);
const checkoutForm=$("#checkout-form");
function setCheckoutBusy(busy){const button=$("#checkout");button.disabled=busy||cart.length===0;button.textContent=busy?"Готуємо тестову оплату…":"Перейти до тестової оплати";}
checkoutForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!cart.length){toast("Кошик порожній");return;}
  if(currency!=="UAH"){toast("Для оплати перемкніть валюту на гривні.");currency="UAH";currencyButton.textContent="Показати $";renderProducts();renderCart();return;}
  if(!checkoutForm.reportValidity())return;
  setCheckoutBusy(true);
  try{
    const form=new FormData(checkoutForm);
    const payload={name:form.get("name"),phone:form.get("phone"),email:form.get("email"),city:form.get("city"),address:form.get("address"),comment:form.get("comment"),items:cart.map(x=>({id:x.p.id,qty:x.qty}))};
    const headers={"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY};
    const created=await fetch(SUPABASE_URL+"/functions/v1/phone-store-create-order",{method:"POST",headers,body:JSON.stringify(payload)});
    const order=await created.json();
    if(!created.ok||!order.ok)throw new Error(order.error||"Не вдалося створити замовлення.");
    const payment=await fetch(SUPABASE_URL+"/functions/v1/liqpay-test",{method:"POST",headers,body:JSON.stringify({order_id:order.order_id})});
    const checkout=await payment.json();
    if(!payment.ok||!checkout.ok)throw new Error(checkout.error||"Тестова оплата ще не налаштована.");
    const payForm=document.createElement("form");payForm.method="POST";payForm.action=checkout.checkout_url;
    for(const [name,value] of Object.entries({data:checkout.data,signature:checkout.signature})){const input=document.createElement("input");input.type="hidden";input.name=name;input.value=value;payForm.appendChild(input);}
    document.body.appendChild(payForm);payForm.submit();
  }catch(error){toast(error.message||"Помилка оформлення");setCheckoutBusy(false);}
});

["#search","#category","#sort"].forEach(s=>$(s).addEventListener("input",renderProducts));
renderCart();loadUsdRate().then(()=>{renderProducts();renderCart();});load();