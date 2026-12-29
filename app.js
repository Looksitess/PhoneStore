import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";
const $ = (s) => document.querySelector(s);
// Prices are always displayed in UAH and USD together.
let usdRate=45.2247;
const money = (n) => {
  const value=Number(n||0);
  const uah=new Intl.NumberFormat("uk-UA",{maximumFractionDigits:0}).format(value)+" ₴";
  const usd=new Intl.NumberFormat("en-US",{maximumFractionDigits:2,minimumFractionDigits:2}).format(value/usdRate)+" $";
  return uah+" / "+usd;
};
async function loadUsdRate(){
  const label=$("#exchange-rate");
  try{
    const r=await fetch("https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=USD&json",{cache:"no-store"});
    if(!r.ok)throw new Error("rate");
    const d=await r.json();
    if(!(d?.[0]?.rate>0))throw new Error("rate");
    usdRate=Number(d[0].rate);
    if(label)label.textContent="Курс НБУ: 1 $ = "+new Intl.NumberFormat("uk-UA",{minimumFractionDigits:2,maximumFractionDigits:2}).format(usdRate)+" ₴";
    return true;
  }catch(e){
    console.warn("Не вдалося оновити курс НБУ; використовується резервний курс.");
    if(label)label.textContent="Використовується резервний курс: 1 $ = "+new Intl.NumberFormat("uk-UA",{minimumFractionDigits:2,maximumFractionDigits:2}).format(usdRate)+" ₴";
    return false;
  }
}
const esc = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ready = SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_");
const db = ready ? createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY) : null;
let products=[],categories=[],cart=[],citySearchTimer=null;
const CART_STORAGE_KEY="phonestore-cart-v1";
function persistCart(){try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify(cart.map(item=>({id:item.p.id,qty:item.qty}))));}catch(error){console.warn("Не вдалося зберегти кошик у браузері.");}}
function restoreCart(){try{const saved=JSON.parse(localStorage.getItem(CART_STORAGE_KEY)||"[]");cart=Array.isArray(saved)?saved.flatMap(item=>{const p=products.find(product=>product.id===item?.id),qty=Number(item?.qty),maxQty=10;return p&&Number.isInteger(qty)&&qty>0?[{p,qty:Math.min(qty,maxQty)}]:[]}):[];}catch(error){cart=[];}persistCart();renderCart();}
$("#year").textContent=new Date().getFullYear();
function toast(s){const n=$("#toast");n.textContent=s;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2600)}
function clearCheckoutSuccess(){const box=$("#checkout-success");if(box){box.hidden=true;box.textContent="";}}
function renderCategories(){ $("#category").innerHTML='<option value="">Усі категорії</option>'+categories.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join(""); }
function filtered(){const q=$("#search").value.toLocaleLowerCase("uk"),cat=$("#category").value,sort=$("#sort").value;let a=products.filter(p=>(!cat||p.category_id===cat)&&(!q||[p.name,p.brand,p.model,p.sku,p.description].filter(Boolean).join(" ").toLocaleLowerCase("uk").includes(q)));if(sort==="low")a.sort((x,y)=>{const xp=Number(x.price)>0,yp=Number(y.price)>0;if(xp!==yp)return xp?-1:1;return Number(x.price)-Number(y.price);});if(sort==="high")a.sort((x,y)=>{const xp=Number(x.price)>0,yp=Number(y.price)>0;if(xp!==yp)return xp?-1:1;return Number(y.price)-Number(x.price);});if(sort==="name")a.sort((x,y)=>x.name.localeCompare(y.name,"uk"));if(sort==="featured")a.sort((x,y)=>Number(y.is_featured)-Number(x.is_featured));return a;}
function renderProducts(){
  const a=filtered();
  $("#status").textContent=a.length+" моделей";
  $("#products").innerHTML=a.length?a.map(p=>{
    const img=(p.product_images||[]).sort((x,y)=>x.sort_order-y.sort_order)[0]?.image_url;
    const modelNumber=(p.model||p.name||"").match(/\d+/)?.[0]||"";
    return '<article class="product"><div class="product-image">'+(img?'<img src="'+esc(img)+'" alt="'+esc(p.name)+'" loading="lazy">':'<div class="placeholder"><span>'+esc(p.brand||"PhoneStore")+'</span><b>'+esc(modelNumber||"PHONE")+'</b><small>ФОТО СКОРО</small></div>')+'</div><div class="product-info"><div class="brand-name">'+esc(p.brand||"PhoneStore")+'</div><h3>'+esc(p.name)+'</h3><p class="desc">'+esc(p.description||p.model||"Деталі моделі уточнюйте перед замовленням.")+'</p><p class="sku">Артикул: '+esc(p.sku||"не задано")+'</p><p class="stock-note">'+(Number(p.stock_quantity)>0?'Є в наявності: '+Number(p.stock_quantity)+' шт.':(Number(p.price)>0?'Під замовлення — наявність підтвердимо':'Ціну та наявність уточнимо'))+'</p><div class="product-bottom"><strong class="price">'+(Number(p.price)>0?money(p.price):'Ціну уточнюйте')+'</strong><button class="add" data-add="'+p.id+'">'+(Number(p.stock_quantity)>0?'Замовити':'Залишити заявку')+'</button></div></div></article>';
  }).join(""):'<div class="empty">Поки немає товарів. Додайте смартфони до таблиці products у Supabase — вони з’являться тут автоматично.</div>';
}
async function load(){if(!db){$("#status").textContent="Потрібен ключ Supabase";$("#products").innerHTML='<div class="empty">Додайте Publishable key у файл config.js, щоб завантажити каталог. Секретний ключ сюди не вставляйте.</div>';return;}const [c,p]=await Promise.all([db.from("categories").select("id,name,slug").eq("is_active",true).order("sort_order"),db.from("products").select("id,category_id,name,brand,model,description,sku,price,stock_quantity,is_featured,product_images(image_url,sort_order)").eq("is_active",true).order("created_at",{ascending:false})]);if(c.error||p.error){console.error(c.error||p.error);$("#status").textContent="Помилка каталогу";$("#products").innerHTML='<div class="empty">Перевірте доступ до таблиць categories і products у Supabase.</div>';return;}categories=c.data||[];products=p.data||[];renderCategories();restoreCart();renderProducts();}
function renderCart(){
  const n=cart.reduce((sum,item)=>sum+item.qty,0),sum=cart.reduce((total,item)=>total+Number(item.p.price)*item.qty,0);
  $("#count").textContent=n;
  const checkoutButton=$("#checkout");
  if(checkoutButton)checkoutButton.disabled=n===0;
  $("#total").textContent=cart.some(item=>Number(item.p.price)<=0)?"Уточнимо після підтвердження":money(sum);
  $("#cart-items").innerHTML=cart.length?cart.map(item=>{
    const maxQty=10;
    const img=(item.p.product_images||[]).sort((x,y)=>x.sort_order-y.sort_order)[0]?.image_url;
    return '<div class="cart-line"><div class="cart-product">'+(img?'<img class="cart-thumb" src="'+esc(img)+'" alt="">':'<div class="cart-thumb cart-thumb-placeholder">P</div>')+'<div class="cart-product-info"><b>'+esc(item.p.name)+'</b><small class="cart-sku">Артикул: '+esc(item.p.sku||"не задано")+'</small><span>'+(Number(item.p.price)>0?money(item.p.price):"Ціну уточнимо")+'</span></div></div><div class="qty" aria-label="Кількість"><button type="button" data-qty="'+item.p.id+'" data-d="-1" aria-label="Зменшити кількість">−</button><strong>'+item.qty+'</strong><button type="button" data-qty="'+item.p.id+'" data-d="1" '+(item.qty>=maxQty?"disabled":"")+' aria-label="Збільшити кількість">+</button></div></div>';
  }).join(""):'<p class="empty">Кошик поки порожній.</p>';
}
$("#products").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;clearCheckoutSuccess();const p=products.find(x=>x.id===b.dataset.add);const x=cart.find(x=>x.p.id===p.id);const maxQty=10;if(x){if(x.qty>=maxQty){toast("Максимум 10 одиниць одного товару.");return;}x.qty++;}else cart.push({p,qty:1});persistCart();renderCart();toast("Додано до кошика");});
$("#cart-items").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(!b)return;const x=cart.find(x=>x.p.id===b.dataset.qty);const maxQty=10;if(Number(b.dataset.d)>0&&x.qty>=maxQty){toast("Максимум 10 одиниць одного товару.");return;}x.qty+=Number(b.dataset.d);if(x.qty<1)cart=cart.filter(y=>y!==x);persistCart();renderCart();});
function drawer(open){document.body.classList.toggle("cart-open",open)}
$("#open-cart").onclick=()=>drawer(true);$("#close-cart").onclick=()=>drawer(false);$("#backdrop").onclick=()=>drawer(false);
const checkoutForm=$("#checkout-form");
const cityInput=$("#city-search"),cityResults=$("#city-results"),cityName=$("#city-name"),cityRef=$("#city-ref"),warehouseSelect=$("#warehouse-select"),warehouseRef=$("#warehouse-ref");
async function novaPoshtaRequest(payload){
  const response=await fetch(SUPABASE_URL+"/functions/v1/nova-poshta-address",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(payload)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.error||"Не вдалося отримати дані Нової пошти.");
  return result.data||[];
}
function resetWarehouse(){warehouseSelect.innerHTML='<option value="">Спочатку оберіть місто</option>';warehouseSelect.disabled=true;warehouseRef.value="";}
function showCityResults(items){
  cityResults.innerHTML=items.length?items.map((item,i)=>'<button type="button" class="np-result" data-city-index="'+i+'">'+esc(item.name)+(item.area?' · '+esc(item.area):'')+'</button>').join(""):'<p class="np-empty">Місто не знайдено. Уточніть назву.</p>';
  cityResults._items=items;
}
cityInput.addEventListener("input",()=>{
  clearTimeout(citySearchTimer);
  cityName.value="";cityRef.value="";cityResults.innerHTML="";resetWarehouse();
  const query=cityInput.value.trim();
  if(query.length<2)return;
  citySearchTimer=setTimeout(async()=>{
    cityResults.innerHTML='<p class="np-empty">Шукаємо місто…</p>';
    try{showCityResults(await novaPoshtaRequest({action:"cities",query}));}
    catch(error){cityResults.innerHTML='<p class="np-empty">'+esc(error.message)+'</p>';}
  },350);
});
cityResults.addEventListener("click",async event=>{
  const button=event.target.closest("[data-city-index]");
  if(!button)return;
  const city=cityResults._items?.[Number(button.dataset.cityIndex)];
  if(!city)return;
  cityInput.value=city.name;cityName.value=city.name;cityRef.value=city.ref;cityResults.innerHTML="";
  warehouseSelect.innerHTML='<option value="">Завантажуємо відділення…</option>';warehouseSelect.disabled=true;warehouseRef.value="";
  try{
    const warehouses=await novaPoshtaRequest({action:"warehouses",cityRef:city.ref});
    warehouseSelect.innerHTML='<option value="">Оберіть відділення або поштомат</option>'+warehouses.map(w=>'<option value="'+esc(w.name)+'" data-ref="'+esc(w.ref)+'">'+esc(w.name)+'</option>').join("");
    warehouseSelect.disabled=warehouses.length===0;
    if(!warehouses.length)warehouseSelect.innerHTML='<option value="">Для цього міста відділення не знайдені</option>';
  }catch(error){warehouseSelect.innerHTML='<option value="">Не вдалося завантажити відділення</option>';toast(error.message);}
});
warehouseSelect.addEventListener("change",()=>{warehouseRef.value=warehouseSelect.selectedOptions[0]?.dataset.ref||"";});
function setCheckoutBusy(busy){const button=$("#checkout");button.disabled=busy||cart.length===0;button.textContent=busy?"Надсилаємо замовлення…":"Оформити замовлення";}
checkoutForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!cart.length){toast("Кошик порожній");return;}
  clearCheckoutSuccess();
  if(!checkoutForm.reportValidity())return;
  if(!cityRef.value||!warehouseRef.value){toast("Оберіть місто та відділення Нової пошти зі списку.");return;}
  setCheckoutBusy(true);
  try{
    const form=new FormData(checkoutForm);
    const payload={name:form.get("name"),phone:form.get("phone"),email:form.get("email"),city:form.get("city"),city_ref:form.get("city_ref"),warehouse:form.get("warehouse"),warehouse_ref:form.get("warehouse_ref"),comment:form.get("comment"),items:cart.map(x=>({id:x.p.id,qty:x.qty}))};
    const response=await fetch(SUPABASE_URL+"/functions/v1/phone-store-create-order",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(payload)});
    const order=await response.json().catch(()=>({}));
    if(!response.ok||!order.ok)throw new Error(order.error||"Не вдалося створити замовлення.");
    const success=$("#checkout-success");
    if(success){success.textContent="Заявку №"+order.order_number+" прийнято. Магазин зв’яжеться з вами для підтвердження ціни, наявності та деталей доставки.";success.hidden=false;}
    cart=[];persistCart();renderCart();checkoutForm.reset();cityResults.innerHTML="";resetWarehouse();drawer(true);
    success?.scrollIntoView({behavior:"smooth",block:"nearest"});
  }catch(error){toast(error.message||"Помилка оформлення");}
  finally{setCheckoutBusy(false);}
});
["#search","#category","#sort"].forEach(s=>$(s).addEventListener("input",renderProducts));
renderCart();
loadUsdRate().then(()=>{renderProducts();renderCart();});
// Refresh the official NBU USD rate every 6 hours while the shop remains open.
setInterval(async()=>{if(document.visibilityState==="visible"&&await loadUsdRate()){renderProducts();renderCart();}},6*60*60*1000);
load();
