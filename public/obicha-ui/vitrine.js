window.mountObichaVitrine = function(data) {
  const controller=new AbortController();
  const mountedDialog=document.getElementById('product-dialog');
  'use strict';
  const L = window.ObichaLogic, products = data.products, sizeGuides = window.OBICHA_SIZES || {};
  const $ = id => document.getElementById(id);
  const escape = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storeName = () => 'Reserva Ink';
  let homeContent = data.content, disposeCampaigns;
  let ordered = data.spotlight;
  const firstPage = data.spotlight ? 4 : 12;
  const displayImage = source => {
    try {
      const url = new URL(source);
      if(url.hostname==='res.cloudinary.com' && url.pathname.includes('/image/upload/')) {
        url.pathname=url.pathname.replace('/image/upload/','/image/upload/c_limit,w_680,h_800,q_auto,f_auto/');
        return url.href;
      }
    } catch {}
    return source;
  };
  const order = p => {
    const i=ordered?.indexOf(p.id) ?? -1;
    return i < 0 ? Infinity : i;
  };
  function openAnyProduct(id) { const before={...filters};filters={search:'',model:'all',store:'all',collection:'all'};openProduct(id);filters=before; }
  function renderHomeContent(content) {
    if(!content)return;
    homeContent=content;
    const p=products.find(p=>p.id===content.hero.productId); if(!p)return;
    if ($('hero-product')) {
    const lines=content.hero.title.split('\n');
    $('hero-title').innerHTML=lines.map((line,i)=>i===lines.length-1?`<em>${escape(line)}</em>`:escape(line)).join('<br>');
    document.querySelector('.hero-copy .intro').textContent=content.hero.description;
    $('hero-image').src=content.hero.image||p.image;
    $('hero-image').alt=`Estampa ${p.name} — imagem de referência`;
    $('hero-product').setAttribute('aria-label',`Escolher modelo de ${p.name}`);
    document.querySelector('.hero-product-caption').innerHTML=`<span>${escape(p.name)} <small>${escape(content.hero.caption)}</small></span><span aria-hidden="true">↗</span>`;
    }
    $('featured-section').hidden=!content.featured.length;
    $('featured-grid').innerHTML=content.featured.map(id=>products.find(p=>p.id===id)).filter(Boolean).map(p=>`<article class="featured-card"><button data-featured="${p.id}"><img src="${escape(p.scene || displayImage(p.image))}" alt="Estampa ${escape(p.name)}" width="600" height="600" loading="lazy"><span>${escape(p.name)} <span aria-hidden="true">↗</span></span></button></article>`).join('');
    disposeCampaigns?.();
    disposeCampaigns=window.mountObichaCampaigns(content,$('promotion-banners'));
    if(content.preview){document.querySelector('.review-bar').textContent='PRÉVIA DO RASCUNHO · NADA FOI PUBLICADO';}
  }
  let filters = {search:'', model:'all', store:'all', collection:'all'}, guideModel = 'cotton', visibleCount = firstPage;
  let activeProduct, activeType, activeStore, activeStoreFilter, lastFocus;
  function updateGuide(key) {
    guideModel = key;
    const info = L.guideInfo(key);
    $('guide-model').value=key;
    $('model-kicker').textContent = info.kicker;
    $('model-title').textContent = info.title;
    $('model-description').textContent = info.description;
    $('model-material').textContent = info.material;
    $('model-fit').textContent = info.fit;
    const count=L.filterProducts(products,{search:'',collection:'all',model:key,store:'all'}).length;
    $('see-model').textContent = `Ver ${count} ${count===1?'estampa':'estampas'} em ${info.label.toLowerCase()} ↓`;
  }
  function render(reset=true) {
    if(reset)visibleCount=firstPage;
    const matches = L.filterProducts(products, filters);
    if(ordered) matches.sort((a,b)=>order(a)-order(b));
    const catalogLink = $('catalog-all');
    if(catalogLink) {
      const params=new URLSearchParams();
      if(filters.search)params.set('search',filters.search);
      if(filters.collection!=='all')params.set('collection',filters.collection);
      if(filters.model!=='all')params.set('filterModel',filters.model);
      catalogLink.href='/produtos'+(params.size?'?'+params:'');
    }
    $('result-count').textContent = `${matches.length} ${matches.length===1?'estampa':'estampas'}${filters.model!=='all'?' · '+L.MODEL_INFO[filters.model].label:''}${filters.store!=='all'?' · '+storeName(filters.store):''}${matches.length>visibleCount?' · mostrando '+visibleCount:''}`;
    $('clear-filters').hidden = !Object.entries(filters).some(([k,v]) => k==='search' ? !!v : v!=='all');
    $('empty-state').hidden = !!matches.length;
    $('load-more').hidden=matches.length<=visibleCount;
    $('catalog-note').textContent='Catálogo Ô bicha!. A foto é um exemplo: as opções disponíveis aparecem em cada estampa. Confira o preço final e a disponibilidade na Reserva Ink.';
    $('product-grid').innerHTML = matches.slice(0,visibleCount).map(p => {
      const vs = L.matchingVariants(p,filters), prices = vs.map(v=>L.price(v.price)).filter(v=>v!==null), minimum = prices.length?Math.min(...prices):null;
      const onPerson=p.scene && (filters.model==='all'||vs.some(v=>v.type===p.referenceType));
      const selectedImage = onPerson ? p.scene : displayImage(filters.model === 'all' ? p.image : (vs.find(v=>v.image)?.image || p.image));
      const href = p.slug
        ? '/produtos/'+encodeURIComponent(p.slug)+(filters.model==='all'?'':'?model='+encodeURIComponent(vs[0].type))
        : '/?product='+p.id;
      const destination = '';
      const action = 'Ver a peça';
      const price = minimum === null ? 'Preço na Reserva Ink' : (vs.length > 1 ? 'A partir de ' : '')+L.formatPrice(minimum);
      const other=onPerson?displayImage(vs[0]?.image||p.image):p.scene;
      const arrows=other?'<button type="button" class="look-arrow" aria-label="Imagem anterior">‹</button><button type="button" class="look-arrow" aria-label="Próxima imagem">›</button>':'';
      return `<article class="product-card"><div class="look-frame" data-name="${escape(p.name)}" data-link="${escape(vs[0]?.link)}" ${other?'data-other="'+escape(other)+'"':''}><a href="${escape(href)}"${destination} data-product="${p.id}" data-catalog-link class="product-image${onPerson?' in-use':''}" aria-label="${action}: ${escape(p.name)}"><img src="${escape(selectedImage)}" alt="${escape(p.name)}" loading="lazy" width="600" height="600"></a>${arrows}</div><div class="product-info"><h3><a href="${escape(href)}"${destination}>${escape(p.name)}</a></h3><p class="product-price">${price}<br><small>Até 6x sem juros no cartão</small></p><a class="button navy" href="${escape(href)}"${destination}>${action} ↗</a></div></article>`;
    }).join('');
    const collections = [...new Set(products.flatMap(p=>p.collections))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    $('collection-chips').innerHTML = ['all',...collections].map(c=>`<button data-collection="${escape(c)}" aria-pressed="${filters.collection===c}">${c==='all'?'Todas as coleções':escape(c)}</button>`).join('');
  }
  function clear() {
    filters = {search:'',model:'all',store:'all',collection:'all'};
    $('search').value = ''; $('model-filter').value = 'all';render();
  }
  function selectableVariants() {
    return activeProduct.variants.filter(v=>L.supplier(v.link) && (activeStoreFilter==='all'||L.supplier(v.link)===activeStoreFilter));
  }
  function renderSelection() {
    const available = selectableVariants();
    const types = [...new Set(available.map(v=>v.type))];
    if (!types.includes(activeType)) activeType=types[0];
    const variants=available.filter(v=>v.type===activeType);
    if (!variants.some(v=>L.supplier(v.link)===activeStore)) activeStore=L.supplier(variants[0].link);
    const variant = variants.find(v=>L.supplier(v.link)===activeStore);
    $('variant-options').innerHTML = types.map(t=>`<button data-type="${escape(t)}" aria-pressed="${t===activeType}">${escape(t==='Camiseta'?'Camiseta de algodão':t)}</button>`).join('');
    $('selected-title').textContent = activeType==='Camiseta'?'Camiseta de algodão':activeType;
    $('selected-description').textContent = L.detail(activeType,activeStore);
    const hasScene=activeProduct.scene && activeType===activeProduct.referenceType;
    $('dialog-image').src = hasScene ? activeProduct.scene : displayImage(variant.image || activeProduct.image);
    $('image-expand').disabled = !hasScene;
    $('dialog-image').alt = `Estampa ${activeProduct.name}${variant.image?' no modelo '+activeType:' — imagem de referência'}`;
    $('dialog-image-note').textContent = variant.image ? `Imagem cadastrada para ${activeType.toLowerCase()}. Cores e medidas na loja.` : `Foto de referência (${activeProduct.referenceType.toLowerCase()}). Confira o modelo escolhido na loja.`;
    $('partner-options').innerHTML = variants.map(v=>`<button data-store="${L.supplier(v.link)}" aria-pressed="${L.supplier(v.link)===activeStore}">${storeName(L.supplier(v.link))} <span aria-hidden="true">${L.supplier(v.link)===activeStore?'✓':''}</span></button>`).join('');
    $('partner-choice-label').hidden=variants.length<2;
    $('partner-options').hidden=variants.length<2;
    $('selected-partner').textContent = storeName(activeStore);
    const charts=activeStore==='reserva'?sizeGuides[activeType]:null;
    $('size-guide').hidden=['ecobag','bottoms','mug'].includes(L.family(activeType));
    $('size-guide').open=false;
    $('size-guide-title').textContent=`Medidas deste modelo · ${storeName(activeStore)}`;
    $('size-guide-content').innerHTML=charts?`<p>Compare com uma peça que já veste bem em você, medida deitada. Confira a tolerância e os avisos de modelagem em cada tabela.</p><p class="size-model-name">${escape(activeType)} · Tabelas da Reserva Ink</p>${activeType==='Camiseta Algodão Peruano'?'<p class="size-warning">A tabela traz um aviso específico para as cores verde musgo e oliva. Leia antes de escolher seu tamanho.</p>':''}${charts.tables.map(t=>`<figure><figcaption>${escape(t.label)}</figcaption><a href="${escape(t.image)}" target="_blank" rel="noopener" aria-label="Ampliar tabela de medidas ${escape(t.label)}"><img src="${escape(t.image)}" alt="Tabela de medidas ${escape(t.label)} para ${escape(activeType)} da Reserva Ink" loading="lazy"></a><a class="size-zoom" href="${escape(t.image)}" target="_blank" rel="noopener">Ampliar tabela ↗</a></figure>`).join('')}<p class="size-source">Referência consultada em 09/10/2026. <a href="${escape(variant.link)}" target="_blank" rel="noopener noreferrer">Confirmar as medidas deste produto na Reserva Ink ↗</a>. Confira a tabela vigente na página da peça antes de comprar.</p>`:`<p>As medidas desta peça são as da ${storeName(activeStore)}. Consulte os cortes e a tabela na página do produto escolhido.</p><a class="text-link" href="${escape(variant.link)}" target="_blank" rel="noopener noreferrer">Ver este modelo na ${storeName(activeStore)} ↗</a>`;
    const reviewPanel=$('product-reviews');
    const productSlugs=activeProduct.variants.filter(v=>L.supplier(v.link)==='reserva').map(v=>new URL(v.link).pathname.split('/product/')[1]);
    const relatedReviews=activeStore==='reserva'?(data.reviews||[]).filter(r=>r.products.some(p=>productSlugs.includes(new URL(p.url).pathname.split('/product/')[1]))):[];
    reviewPanel.hidden=!relatedReviews.length;
    reviewPanel.innerHTML=relatedReviews.length?`<h3>Quem comprou esta estampa</h3><p>Avaliações de pedidos da Reserva Ink que incluem esta estampa.</p>${relatedReviews.map(r=>`<article><p><strong>${escape(r.author)}</strong> · ${r.rating}/5 · ${escape(r.date)}</p>${r.text?`<blockquote>${escape(r.text)}</blockquote>`:'<p>Sem comentário escrito.</p>'}<p>Produtos citados: ${r.products.map(p=>escape(p.name)).join(' · ')}</p></article>`).join('')}<a href="/avaliacoes">Ver todas as avaliações e a origem →</a>`:'';
    const price=L.price(variant.price);
    $('selected-price').textContent = price===null?'Consulte o preço na loja':L.formatPrice(price);
    $('destination-message').textContent = `Você vai abrir ${$('selected-title').textContent.toLowerCase()} desta estampa na ${storeName(activeStore)}.`;
    $('buy-link').href = variant.link;
    $('buy-link').textContent = `Ver ${$('selected-title').textContent.toLowerCase()} na ${storeName(activeStore)} ↗`;
  }
  function openProduct(id) {
    activeProduct=products.find(p=>p.id===Number(id)||p.aliases?.includes(Number(id)));
    if(!activeProduct)return;
    const matches=L.matchingVariants(activeProduct,filters);
    if(!matches.length)return;
    activeType=matches[0].type; activeStore=L.supplier(matches[0].link);activeStoreFilter=filters.store;
    lastFocus=document.activeElement;
    $('dialog-title').textContent=activeProduct.name;renderSelection();$('product-page-link').href=activeProduct.slug?'/produtos/'+encodeURIComponent(activeProduct.slug):'/?product='+activeProduct.id+'#vitrine';$('product-share-status').textContent='';$('product-share-url').hidden=true;
    $('product-dialog').setAttribute('data-product-name',activeProduct.name);$('product-dialog').showModal();document.body.classList.add('dialog-open');$('dialog-close').focus();
  }
  async function shareSelected(copyOnly=false){
    if(!activeProduct)return;
    const url=new URL($('product-page-link').getAttribute('href'),window.location.origin).href;
    try{const result=await window.ObichaShare(activeProduct.name,url,copyOnly);$('product-share-status').textContent=result==='copied'?'Link copiado!':result==='shared'?'Compartilhado.':'';}
    catch{$('product-share-status').textContent='Selecione e copie este endereço:';$('product-share-url').value=url;$('product-share-url').hidden=false;$('product-share-url').focus();$('product-share-url').select();}
  }
  $('product-share').addEventListener('click',()=>shareSelected(),{signal:controller.signal});
  $('product-copy').addEventListener('click',()=>shareSelected(true),{signal:controller.signal});
  function closeImage(){ $('image-dialog').close(); }
  $('image-expand').addEventListener('click',()=>{
    if($('image-expand').disabled)return;
    const source=$('dialog-image');$('image-large').src=source.src;$('image-large').alt=source.alt;$('image-original').href=source.src;
    $('image-stage').classList.remove('zoomed');$('image-zoom').setAttribute('aria-pressed','false');$('image-zoom').textContent='Zoom +';
    $('image-dialog').showModal();$('image-close').focus();
  },{signal:controller.signal});
  $('image-close').addEventListener('click',closeImage,{signal:controller.signal});
  $('image-dialog').addEventListener('close',()=>{$('image-expand').focus()},{signal:controller.signal});
  $('image-zoom').addEventListener('click',()=>{const zoomed=$('image-stage').classList.toggle('zoomed');$('image-zoom').setAttribute('aria-pressed',String(zoomed));$('image-zoom').textContent=zoomed?'Zoom −':'Zoom +';},{signal:controller.signal});
  function closeDialog() { $('product-dialog').close(); }
  $('product-dialog').addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastFocus?.focus();},{signal:controller.signal});
  $('dialog-close').addEventListener('click',closeDialog,{signal:controller.signal});
  $('product-dialog').addEventListener('click',e=>{if(e.target===$('product-dialog')){const r=$('product-dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}},{signal:controller.signal});
  document.addEventListener('click', e => {
    const link=e.target.closest('#product-grid a[href^="/produtos/"]');
    if(link){
      const params=new URLSearchParams(window.location.search);
      for(const [key,value] of Object.entries({search:filters.search,collection:filters.collection,filterModel:filters.model,visible:visibleCount,scroll:Math.round(window.scrollY)})){
        if(value===''||value==='all')params.delete(key);else params.set(key,value);
      }
      const from='/?'+params+'#vitrine';
      window.history.replaceState(window.history.state,'',from);
      const next=new URL(link.href);
      next.searchParams.set('returnTo',from);
      link.href=next.toString();
    }

    const featured=e.target.closest('[data-featured]');if(featured){e.preventDefault();openAnyProduct(featured.dataset.featured);return;}
    const product=e.target.closest('[data-product]');if(product&&!product.hasAttribute?.('data-catalog-link')){e.preventDefault();openProduct(product.dataset.product);return;}
    const type=e.target.closest('[data-type]');if(type){activeType=type.dataset.type;renderSelection();$('variant-options').querySelector(`[data-type="${CSS.escape(activeType)}"]`)?.focus();return;}
    const store=e.target.closest('[data-store]');if(store){activeStore=store.dataset.store;renderSelection();return;}
    const collection=e.target.closest('[data-collection]');if(collection){filters.collection=collection.dataset.collection;render();$('collection-chips').querySelector(`[data-collection="${CSS.escape(filters.collection)}"]`)?.focus();return;}

  },{signal:controller.signal});
  document.addEventListener('obicha:spotlight',e=>{
    if(!ordered)return;
    ordered=e.detail;
    if(!$('product-dialog').open&&!$('product-grid').contains(document.activeElement))render(false);
  },{signal:controller.signal});
  $('guide-model').addEventListener('change',e=>updateGuide(e.target.value),{signal:controller.signal});
  $('search').addEventListener('input',e=>{filters.search=e.target.value;render();},{signal:controller.signal});
  $('model-filter').addEventListener('change',e=>{filters.model=e.target.value;render();},{signal:controller.signal});
  $('clear-filters').addEventListener('click',clear,{signal:controller.signal});$('empty-clear').addEventListener('click',clear,{signal:controller.signal});
  $('see-model').addEventListener('click',()=>{filters.model=guideModel;filters.store='all';filters.search='';filters.collection='all';$('model-filter').value=guideModel;$('search').value='';render();$('vitrine').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('model-filter').focus({preventScroll:true});},{signal:controller.signal});
  $('load-more').addEventListener('click',()=>{visibleCount+=12;render(false);},{signal:controller.signal});
  $('hero-product')?.addEventListener('click',()=>openAnyProduct(homeContent.hero.productId),{signal:controller.signal});
  const query=new URLSearchParams(window.location.search);
  const collection=query.get('collection');
  const requestedModel=query.get('filterModel');
  filters.search=(query.get('search')||'').slice(0,120);
  if(collection && products.some(p=>p.collections.includes(collection)))filters.collection=collection;
  if(requestedModel && Object.hasOwn(L.MODEL_INFO,requestedModel))filters.model=requestedModel;
  visibleCount=Math.min(Math.max(Number.parseInt(query.get('visible'),10)||firstPage,firstPage),Math.max(firstPage,products.length));
  $('search').value=filters.search;
  $('model-filter').value=filters.model;
  updateGuide('cotton');render(false);renderHomeContent(homeContent);
  const restoredScroll=Number(query.get('scroll'));
  if(Number.isFinite(restoredScroll)&&restoredScroll>0){
    window.requestAnimationFrame(()=>window.scrollTo({top:restoredScroll,behavior:'instant'}));
  }else if(window.location.hash==='#manifesto'){
    window.requestAnimationFrame(()=>$('manifesto')?.scrollIntoView({behavior:'instant'}));
  }else if(collection){$('vitrine').scrollIntoView();}
  if(query.get('product')){openAnyProduct(query.get('product'));const requested=query.get('model');if(activeProduct?.variants.some(v=>v.type===requested)){activeType=requested;renderSelection();}}
  return () => {disposeCampaigns?.();controller.abort();$('image-dialog')?.close();mountedDialog?.close();document.body.classList.remove('dialog-open');};
};

