
(function(){
  const data = window.GLOBALSTYLE_DATA || {products:[], journal:[], outfits:[]};

  function byId(id){ return document.getElementById(id); }
  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
  function getParam(key){ return new URLSearchParams(location.search).get(key); }
  function toast(msg){
    const el = byId('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(()=> el.classList.remove('show'), 2200);
  }

  function currencySort(a,b){
    const pa = parseFloat(a.price.replace(/[^\d,]/g,'').replace(',','.'));
    const pb = parseFloat(b.price.replace(/[^\d,]/g,'').replace(',','.'));
    return pa-pb;
  }

  function productCard(p){
    return `
      <article class="product-card">
        <span class="tag">${p.tag}</span>
        <a class="thumb" href="product.html?slug=${p.slug}">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </a>
        <div class="content">
          <div class="product-meta"><div class="eyebrow">${labelCategory(p.category)}</div><div class="price">${p.price}</div></div>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="quick-actions">
            <a class="btn btn-secondary" href="product.html?slug=${p.slug}">Ver produto</a>
            <button class="btn btn-primary" data-add="${p.slug}">Adicionar</button>
          </div>
        </div>
      </article>`;
  }

  function journalCard(a){
    return `
      <article class="card journal-card">
        <a class="thumb" href="article.html?slug=${a.slug}"><img src="${a.image}" alt="${a.title}" loading="lazy"></a>
        <div class="content">
          <div class="eyebrow">${a.category}</div>
          <h3>${a.title}</h3>
          <p class="text-muted">${a.excerpt}</p>
          <div class="product-meta" style="margin-top:14px"><span class="text-muted">${a.date}</span><a class="btn btn-secondary" href="article.html?slug=${a.slug}">Ler artigo</a></div>
        </div>
      </article>`;
  }
  function outfitCard(o){
    return `
      <article class="outfit-item">
        <img src="${o.image}" alt="${o.title}" loading="lazy">
        <div><strong>${o.title}</strong><div class="text-muted">${o.pieces}</div></div>
        <div style="text-align:right"><strong>${o.price}</strong><div class="text-muted">look completo</div></div>
      </article>`;
  }
  function labelCategory(category){
    return {roupa:"Roupa",calcado:"Calçado",acessorios:"Acessórios"}[category] || category;
  }
  function renderHome(){
    const homeProducts = qs('[data-home-products]');
    if(homeProducts){ homeProducts.innerHTML = data.products.slice(0,8).map(productCard).join(''); }
    const outfits = qs('[data-outfits]');
    if(outfits){ outfits.innerHTML = data.outfits.map(outfitCard).join(''); }
    const homeJournal = qs('[data-home-journal]');
    if(homeJournal){ homeJournal.innerHTML = data.journal.map(journalCard).join(''); }
  }
  function renderShop(){
    const grid = qs('[data-shop-grid]');
    if(!grid) return;
    const category = getParam('category');
    const tag = getParam('tag');
    const searchInput = byId('search');
    const sort = byId('sort');
    const mobileCount = byId('catalogCount');

    function getFiltered(){
      let items = [...data.products];
      if(category) items = items.filter(p => p.category === category);
      if(tag) items = items.filter(p => p.tag.toLowerCase().includes(tag.toLowerCase()));
      const q = (searchInput?.value || '').trim().toLowerCase();
      if(q) items = items.filter(p => [p.name, p.description, p.category, p.tag].join(' ').toLowerCase().includes(q));
      const checked = qsa('[data-filter-category]:checked').map(i => i.value);
      if(checked.length) items = items.filter(p => checked.includes(p.category));
      if(sort?.value === 'price-asc') items.sort(currencySort);
      if(sort?.value === 'price-desc') items.sort((a,b)=> currencySort(b,a));
      if(sort?.value === 'name-asc') items.sort((a,b)=> a.name.localeCompare(b.name));
      return items;
    }
    function draw(){
      const items = getFiltered();
      grid.innerHTML = items.map(productCard).join('') || '<div class="card-soft"><h3>Sem resultados</h3><p class="text-muted">Tenta ajustar a pesquisa ou os filtros.</p></div>';
      if(mobileCount) mobileCount.textContent = `${items.length} produtos`;
    }
    searchInput?.addEventListener('input', draw);
    sort?.addEventListener('change', draw);
    qsa('[data-filter-category]').forEach(i => i.addEventListener('change', draw));
    draw();
  }
  function renderProduct(){
    const root = qs('[data-product-page]');
    if(!root) return;
    const slug = getParam('slug') || data.products[0].slug;
    const p = data.products.find(x => x.slug === slug) || data.products[0];
    qs('[data-product-title]').textContent = p.name;
    qs('[data-product-price]').textContent = p.price;
    qs('[data-product-desc]').textContent = p.description;
    qs('[data-product-eyebrow]').textContent = labelCategory(p.category);
    qs('[data-product-main]').src = p.image;
    qs('[data-product-main]').alt = p.name;
    const thumbs = qs('[data-product-thumbs]');
    thumbs.innerHTML = p.images.map((img, idx)=> `<button type="button" data-thumb="${img}" aria-label="Imagem ${idx+1}"><img src="${img}" alt="${p.name}"></button>`).join('');
    thumbs.addEventListener('click', (e)=>{
      const btn = e.target.closest('[data-thumb]');
      if(!btn) return;
      qs('[data-product-main]').src = btn.dataset.thumb;
    });
    const sizeWrap = qs('[data-sizes]');
    sizeWrap.innerHTML = p.sizes.map(s=> `<button type="button" class="option-pill">${s}</button>`).join('');
    const colorWrap = qs('[data-colors]');
    colorWrap.innerHTML = p.colors.map(c=> `<button type="button" class="option-pill">${c}</button>`).join('');
    const related = qs('[data-related-products]');
    if(related){
      related.innerHTML = data.products.filter(x => x.slug !== p.slug).slice(0,4).map(productCard).join('');
    }
  }
  function renderArticle(){
    const articleRoot = qs('[data-article-page]');
    if(!articleRoot) return;
    const slug = getParam('slug') || data.journal[0].slug;
    const article = data.journal.find(x => x.slug === slug) || data.journal[0];
    qs('[data-article-title]').textContent = article.title;
    qs('[data-article-kicker]').textContent = article.category;
    qs('[data-article-date]').textContent = article.date;
    qs('[data-article-image]').src = article.image;
    qs('[data-article-image]').alt = article.title;
  }
  function wireCommon(){
    document.addEventListener('click', (e)=>{
      const add = e.target.closest('[data-add]');
      if(add){ toast('Produto adicionado ao carrinho demo.'); }
    });
    qsa('[data-demo-form]').forEach(f => f.addEventListener('submit', (e)=>{ e.preventDefault(); toast('Obrigado. Ficou registado na newsletter demo.'); f.reset(); }));
    const drawer = byId('mobileDrawer');
    byId('menuToggle')?.addEventListener('click', ()=> drawer?.classList.add('open'));
    byId('closeDrawer')?.addEventListener('click', ()=> drawer?.classList.remove('open'));
  }

  wireCommon();
  renderHome();
  renderShop();
  renderProduct();
  renderArticle();
})();
