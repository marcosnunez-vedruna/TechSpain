(() => {
  'use strict';
  const products = window.PRODUCTS || [];
  const byId = Object.fromEntries(products.map(p => [p.id, p]));
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR'}).format(n);
  let cart = {};
  try { const saved = JSON.parse(localStorage.getItem('techspain-cart-v1') || '{}'); for (const [id,n] of Object.entries(saved || {})) if (byId[id] && Number.isInteger(n) && n > 0) cart[id] = Math.min(n,99); } catch {}
  const save = () => { try { localStorage.setItem('techspain-cart-v1', JSON.stringify(cart)); } catch {} };
  let timer;
  function toast(text) { const t=document.querySelector('.toast'); t.textContent=text;t.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('visible'),2700); }
  function refreshCart() {
    $('cart-count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
    if (!$('cart-items')) return;
    const entries=Object.entries(cart).filter(([id,n])=>byId[id]&&n>0);
    $('cart-items').innerHTML=entries.length?entries.map(([id,n])=>{const p=byId[id];return `<article class="cart-item"><img src="${p.image}" alt=""><div class="cart-info"><strong>${p.name}</strong><small>${money(p.price)} each</small></div><div class="quantity"><button data-change="-1" data-id="${id}" aria-label="Decrease ${p.name} quantity">−</button><span>${n}</span><button data-change="1" data-id="${id}" aria-label="Increase ${p.name} quantity">+</button></div><strong>${money(p.price*n)}</strong><button class="link-button remove" data-remove="${id}">Remove</button></article>`;}).join(''):'<div class="empty">Your cart is empty. Add a product from the catalogue.</div>';
    $('cart-total').textContent=money(entries.reduce((sum,[id,n])=>sum+byId[id].price*n,0));
    $('checkout').disabled=!entries.length;$('clear-cart').disabled=!entries.length;
  }
  function change(id,delta){ if(!byId[id])return;const n=Math.min(99,Math.max(0,(cart[id]||0)+delta));if(n)cart[id]=n;else delete cart[id];save();refreshCart();if($('checkout-message'))$('checkout-message').textContent=''; }
  const menu=document.querySelector('.menu-toggle'); const nav=document.querySelector('nav');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  document.addEventListener('click',e=>{const add=e.target.closest('.add');if(add){change(add.dataset.id,1);toast(`${byId[add.dataset.id].name} added to your cart.`);}const inc=e.target.closest('[data-change]');if(inc)change(inc.dataset.id,Number(inc.dataset.change));const remove=e.target.closest('[data-remove]');if(remove)change(remove.dataset.remove,-(cart[remove.dataset.remove]||0));});
  if($('catalogue')) {
    const categories=[...new Set(products.map(p=>p.category))];categories.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;$('category').append(o);});
    const params=new URLSearchParams(location.search);if(categories.includes(params.get('category')))$('category').value=params.get('category');
    function render(){const q=$('search').value.toLowerCase().trim(),cat=$('category').value,max=Number($('max-price').value),sort=$('sort').value;let matches=products.filter(p=>(cat==='all'||p.category===cat)&&p.price<=max&&`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q));if(sort==='low')matches.sort((a,b)=>a.price-b.price);if(sort==='high')matches.sort((a,b)=>b.price-a.price);if(sort==='name')matches.sort((a,b)=>a.name.localeCompare(b.name));$('result-count').textContent=`${matches.length} of ${products.length} products`;const card=p=>`<article class="product card"><img src="${p.image}" alt="Illustration of ${p.name}"><div class="card-body"><span class="tag">${p.category}</span><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><strong>${money(p.price)}</strong><button class="button small add" data-id="${p.id}">Add to cart</button></div></div></article>`;if(!matches.length){$('catalogue').innerHTML='<div class="empty">No products match your search. Try another filter.</div>';return;}if(sort==='featured'){$('catalogue').innerHTML=categories.map(c=>{const items=matches.filter(p=>p.category===c);return items.length?`<section class="category-group"><h2>${c}</h2><div class="grid four">${items.map(card).join('')}</div></section>`:'';}).join('');}else{$('catalogue').innerHTML=`<div class="grid four">${matches.map(card).join('')}</div>`;}}
    ['search','category','max-price','sort'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));$('reset-filters').addEventListener('click',()=>{$('search').value='';$('category').value='all';$('max-price').value='Infinity';$('sort').value='featured';render();});$('clear-cart').addEventListener('click',()=>{cart={};save();refreshCart();$('checkout-message').textContent='';});$('checkout').addEventListener('click',()=>{$('checkout-message').textContent='Demo order completed. No payment was made.';cart={};save();refreshCart();});render();
  }
  refreshCart();
  if($('contact-form')){const service=new URLSearchParams(location.search).get('service');if(service&&Array.from($('reason').options).some(o=>o.value===service))$('reason').value=service;$('contact-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.checkValidity())return;$('form-status').textContent='Thank you! Your form has been validated. No message was sent (demo).';e.currentTarget.reset();});}
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('main .section,main .cta').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight+30){el.classList.add('reveal');observer.observe(el);}});}
})();
