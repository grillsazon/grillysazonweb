const LS_SETTINGS='site_settings'; const LS_DATA='site_data';
function getOverrides(){ try{ return {
  settings: JSON.parse(localStorage.getItem(LS_SETTINGS)||'null'),
  data: JSON.parse(localStorage.getItem(LS_DATA)||'null')
}; }catch(e){ return {settings:null, data:null}; } }
let SETTINGS = { whatsapp:'+50760000000', socials:{ig:'#',tt:'#',fb:'#'}, brand:'Tu Marca', address:'Calle Principal, Ciudad de Panamá', opening:'Lun–Jue 11:00–21:00 · Vie–Dom 11:00–23:00', mapsQuery:'Ciudad de Panamá', phone:'+507 0000-0000' };
function waLink(text){ const encoded=encodeURIComponent(text); const n=(SETTINGS.whatsapp||'+50760000000').replace('+',''); return `https://wa.me/${n}?text=${encoded}`; }
function money(n){ return `$${n.toFixed(2)}`; }
function priceBucket(p){ if(p<=8)return'low'; if(p<=12)return'mid'; return'high'; }
function setYear(){ document.getElementById('year').textContent=new Date().getFullYear(); }
function toggleMenu(){ const nav=document.querySelector('.nav'); nav.style.display=nav.style.display==='flex'?'none':'flex'; }
async function loadData(){
  const res=await fetch('data/combos.json'); const base=await res.json(); const ov=getOverrides();
  const s = ov.settings || base.settings || {}; SETTINGS = Object.assign(SETTINGS, s);
  const brand = base.brand || s.brand || 'Tu Marca';
  document.getElementById('brand-name').textContent=brand; document.getElementById('brand-footer').textContent=brand; document.getElementById('brand-legal').textContent=brand;
  document.getElementById('address').innerHTML = `<strong>Dirección:</strong> ${SETTINGS.address||''}`;
  document.getElementById('opening').innerHTML = `<strong>Horario:</strong> ${SETTINGS.opening||''}`;
  document.getElementById('phone').innerHTML   = `<strong>Tel:</strong> ${SETTINGS.phone||''}`;
  const mq=encodeURIComponent(SETTINGS.mapsQuery||'Ciudad de Panamá'); document.getElementById('maps-link').href=`https://maps.google.com/?q=${mq}`; document.getElementById('maps-iframe').src=`https://www.google.com/maps?q=${mq}&output=embed`;
  const data = ov.data || {promos:base.promos||[], combos:base.combos||[], trays:base.trays||[]};
  window.__DATA__=data; populateFilters(data); renderPromos(data.promos||[]); renderCombos(data.combos||[]); renderTrays(data.trays||[]); setupSearch(); setupWhatsAppButtons(); setSocialLinks(); setYear();
}
function populateFilters(data){ const cat=document.getElementById('filter-category'); const cats=['all',...new Set(data.combos.map(c=>c.category))]; cats.forEach(c=>{ const o=document.createElement('option'); o.value=c; o.textContent=c==='all'?'Todas las categorías':c; cat.appendChild(o); }); }
function renderPromos(promos){ const wrap=document.getElementById('promos-list'); wrap.innerHTML=''; promos.forEach(p=>{ const el=document.createElement('div'); el.className='promo-card'; el.innerHTML=`<span class="pill">${p.type.toUpperCase()}</span><div><strong>${p.title}</strong><div style="color:#a9adb8">${p.description}</div></div><a class="btn primary" href="${waLink('Hola, quiero la promo: '+p.title)}" target="_blank" rel="noopener">Aprovechar</a>`; wrap.appendChild(el); }); }
function cardTemplate(item){ const d=item.promo&&item.promo.discount?item.promo.discount:0; const final=d?item.price*(1-d):item.price; const old=d?`<span class="old">${money(item.price)}</span>`:''; const tag=item.promo&&item.promo.tag?`<span class="tag">${item.promo.tag}</span>`:''; return `<div class="card"><div style="position:relative">${tag}<img src="${item.image}" alt="${item.title}"></div><div class="content"><h3>${item.title}</h3><p>${item.description}</p><div class="price"><span class="now">${money(final)}</span>${old}</div><div style="margin-top:10px;display:flex;gap:8px"><a class="btn primary" href="${waLink('Quiero el combo: '+item.title)}" target="_blank" rel="noopener">Pedir</a><button class="btn secondary" onclick='addToOrder(${JSON.stringify({"title":"X","price":0})}.constructor(${JSON.stringify(item)}))'>Agregar</button></div></div></div>`; }
function renderCombos(list){ document.getElementById('combos-grid').innerHTML=list.map(cardTemplate).join(''); }
function renderTrays(list){ document.getElementById('trays-grid').innerHTML=list.map(cardTemplate).join(''); }
function setupSearch(){ const cat=document.getElementById('filter-category'); const price=document.getElementById('filter-price'); const search=document.getElementById('search'); function apply(){ const d=window.__DATA__; const q=(search.value||'').toLowerCase(); const catVal=cat.value; const priceVal=price.value; const filtered=d.combos.filter(c=>{ const okCat=catVal==='all'||c.category===catVal; const okSearch=!q||(c.title+' '+c.description).toLowerCase().includes(q); const okPrice=priceVal==='all'||priceBucket(c.price)===priceVal; return okCat&&okSearch&&okPrice; }); renderCombos(filtered);} [cat,price,search].forEach(el=>el.addEventListener('input',apply)); }
function setupWhatsAppButtons(){ const t='Hola, quiero hacer un pedido.'; document.getElementById('whatsapp-cta').href=waLink(t); document.getElementById('whatsapp-cta-2').href=waLink(t); }
function setSocialLinks(){ const s=SETTINGS.socials||{}; document.getElementById('ig').href=s.ig||'#'; document.getElementById('tt').href=s.tt||'#'; document.getElementById('fb').href=s.fb||'#'; }
const CART_KEY='site_cart'; function getCart(){ try{return JSON.parse(localStorage.getItem(CART_KEY)||'[]')}catch(e){return[]} } function setCart(v){ localStorage.setItem(CART_KEY, JSON.stringify(v)); }
function addToOrder(item){ const cart=getCart(); cart.push({title:item.title,price:item.price,qty:1}); setCart(cart); alert('Agregado al pedido. Se enviará por WhatsApp al finalizar.'); }
function submitForm(e){ e.preventDefault(); const name=document.getElementById('name').value; const phone=document.getElementById('phoneField').value; const people=document.getElementById('people').value; const email=document.getElementById('email').value; const msg=document.getElementById('message').value; const cart=getCart(); const lines=cart.map(i=>`• ${i.title} x${i.qty} — ${money(i.price)}`).join('%0A'); const text=`Hola, soy ${name}.%0AWhatsApp: ${phone}%0AEmail: ${email||'-'}%0AEvento/personas: ${people||'-'}%0A%0AQuiero cotizar:%0A${lines||'—'}%0A%0AMensaje:%0A${encodeURIComponent(msg||'-')}`; window.open(waLink(text),'_blank'); return false; }
loadData().catch(console.error);
