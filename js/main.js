/* ============================================================
   main.js — entry point; dispatches per-page init logic
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  UI.injectChrome();
  Utils.observeReveal();

  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  if (page === 'shop') initShop();
  if (page === 'product') initProduct();
  if (page === 'login') initLogin();
  if (page === 'wishlist') initWishlistPage();
  if (page === 'account') initAccount();
  if (page === 'track') initTrackOrder();
});

/* ================= HOME ================= */
function initHome() {
  initHeroSlider('#heroSlider');

  const catImgFor = (slug) => Products.byCategory(slug)[0]?.image;
  UI.renderGrid('#featuredGrid', Products.featured(8));
  UI.renderGrid('#newArrivalsGrid', Products.newArrivals(8));
  UI.renderGrid('#bestSellersGrid', Products.bestSellers(8));
  UI.renderGrid('#trendingGrid', Products.trending(8));
  UI.renderGrid('#flashSaleGrid', Products.onSaleItems(8));

  const catsGrid = Utils.qs('#catsGrid');
  if (catsGrid) {
    catsGrid.innerHTML = Products.categories().map((c,i) => `
      <a href="shop.html?category=${c.slug}" class="cat-card reveal-scale" style="--i:${i}">
        <img src="${catImgFor(c.slug)}" alt="${c.name}" loading="lazy">
        <div class="cat-card-label">
          <div class="name">${c.name}</div>
          <div class="count">${Products.byCategory(c.slug).length} Styles</div>
        </div>
      </a>`).join('');
    Utils.observeReveal(catsGrid);
  }

  // tabs (new arrivals / best sellers / trending) share one panel on mobile-friendly layout
  const tabRow = Utils.qs('#homeTabRow');
  if (tabRow) {
    const tabData = { newArrivalsGrid: Products.newArrivals(8), bestSellersGrid: Products.bestSellers(8), trendingGrid: Products.trending(8) };
    Utils.qsa('.tab-btn', tabRow).forEach(btn => btn.addEventListener('click', () => {
      Utils.qsa('.tab-btn', tabRow).forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      Utils.qsa('.tab-panel').forEach(p => p.style.display = 'none');
      const target = Utils.qs('#' + btn.dataset.target);
      target.style.display = 'grid';
      UI.renderGridDelayed(target, tabData[btn.dataset.target], 250);
    }));
  }

  // flash sale countdown
  const countdownEl = Utils.qs('#flashCountdown');
  if (countdownEl) {
    const end = Date.now() + (1000*60*60*14) + (1000*60*22); // demo countdown
    const tick = () => {
      let diff = Math.max(0, end - Date.now());
      const h = String(Math.floor(diff/3600000)).padStart(2,'0');
      const m = String(Math.floor((diff%3600000)/60000)).padStart(2,'0');
      const s = String(Math.floor((diff%60000)/1000)).padStart(2,'0');
      countdownEl.innerHTML = `
        <div><span class="num">${h}</span><span class="lbl">Hrs</span></div>
        <div><span class="num">${m}</span><span class="lbl">Min</span></div>
        <div><span class="num">${s}</span><span class="lbl">Sec</span></div>`;
    };
    tick(); setInterval(tick, 1000);
  }

  // insta gallery from real catalogue imagery
  const insta = Utils.qs('#instaGrid');
  if (insta) {
    const shots = Products.all().slice(4, 16).filter((_,i)=>i%2===0).slice(0,6);
    insta.innerHTML = shots.map(p => `<a href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy"></a>`).join('');
  }

  // newsletter
  Utils.qs('#newsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = Utils.qs('#newsletterEmail');
    if (!Auth.isValidEmail(input.value)) { Utils.toast('Please enter a valid email', 'fa-solid fa-circle-exclamation'); return; }
    Utils.toast('You are subscribed! Welcome to Zeenat.', 'fa-solid fa-envelope-circle-check');
    input.value = '';
  });
}

/* ================= SHOP / LISTING ================= */
function initShop() {
  const state = {
    q: Utils.getParam('q') || '',
    category: Utils.getParam('category') || '',
    material: Utils.getParam('material') || '',
    sale: Utils.getParam('sale') === '1',
    colors: new Set(),
    sizes: new Set(),
    minPrice: 0, maxPrice: 60000,
    sort: Utils.getParam('sort') || 'newest',
    visible: 12,
  };

  function computeList() {
    let list = Products.all();
    if (state.q) {
      const t = state.q.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(t) || p.categoryName.toLowerCase().includes(t) || p.material.toLowerCase().includes(t));
    }
    if (state.category) list = list.filter(p => p.category === state.category);
    if (state.material) list = list.filter(p => p.material === state.material);
    if (state.sale) list = list.filter(p => p.onSale);
    if (state.colors.size) list = list.filter(p => state.colors.has(p.color));
    if (state.sizes.size) list = list.filter(p => p.sizes.some(s => state.sizes.has(s)));
    list = list.filter(p => p.price >= state.minPrice && p.price <= state.maxPrice);

    switch (state.sort) {
      case 'price-asc': list.sort((a,b)=>a.price-b.price); break;
      case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
      case 'rating': list.sort((a,b)=>b.rating-a.rating); break;
      case 'popular': list.sort((a,b)=>b.popularity-a.popularity); break;
      case 'oldest': list.sort((a,b)=>a.id-b.id); break;
      default: list.sort((a,b)=>b.id-a.id); // newest
    }
    return list;
  }

  function render(skeleton = true) {
    const full = computeList();
    const shown = full.slice(0, state.visible);
    if (skeleton) UI.renderGridDelayed('#shopGrid', shown, 280);
    else UI.renderGrid('#shopGrid', shown);
    Utils.qs('#resultCount').textContent = `${full.length} result${full.length!==1?'s':''}`;
    Utils.qs('#loadMoreWrap').style.display = state.visible < full.length ? 'block' : 'none';
    document.title = (state.category ? Utils.capitalize(state.category) : 'Shop All') + ' — Zeenat Fine Jewellery';
  }

  // build filter panel
  const catBox = Utils.qs('#filterCategoryOpts');
  catBox.innerHTML = Products.categories().map(c => `
    <label><input type="checkbox" name="fcat" value="${c.slug}" ${state.category===c.slug?'checked':''}> ${c.name} <span style="margin-left:auto;color:var(--ink-soft);">(${Products.byCategory(c.slug).length})</span></label>`).join('');
  Utils.qsa('input[name=fcat]', catBox).forEach(cb => cb.addEventListener('change', () => {
    Utils.qsa('input[name=fcat]', catBox).forEach(x => { if (x!==cb) x.checked=false; });
    state.category = cb.checked ? cb.value : '';
    state.visible = 12; render();
  }));

  const matBox = Utils.qs('#filterMaterialOpts');
  matBox.innerHTML = Products.MATERIALS.map(m => `<label><input type="checkbox" name="fmat" value="${m}" ${state.material===m?'checked':''}> ${m}</label>`).join('');
  Utils.qsa('input[name=fmat]', matBox).forEach(cb => cb.addEventListener('change', () => {
    Utils.qsa('input[name=fmat]', matBox).forEach(x => { if (x!==cb) x.checked=false; });
    state.material = cb.checked ? cb.value : '';
    state.visible = 12; render();
  }));

  const colorBox = Utils.qs('#filterColorOpts');
  colorBox.innerHTML = Products.COLORS.map(c => `<button class="swatch" data-color="${c}" title="${Utils.capitalize(c)}" style="background:${Products.COLOR_HEX[c]}"></button>`).join('');
  Utils.qsa('.swatch', colorBox).forEach(sw => sw.addEventListener('click', () => {
    sw.classList.toggle('active');
    if (sw.classList.contains('active')) state.colors.add(sw.dataset.color); else state.colors.delete(sw.dataset.color);
    state.visible = 12; render();
  }));

  const sizeBox = Utils.qs('#filterSizeOpts');
  const allSizes = ['S','M','L','One Size','16in','18in','20in'];
  sizeBox.innerHTML = allSizes.map(s => `<label><input type="checkbox" name="fsize" value="${s}"> ${s}</label>`).join('');
  Utils.qsa('input[name=fsize]', sizeBox).forEach(cb => cb.addEventListener('change', () => {
    if (cb.checked) state.sizes.add(cb.value); else state.sizes.delete(cb.value);
    state.visible = 12; render();
  }));

  const priceMax = Utils.qs('#filterPriceMax');
  const priceMaxLabel = Utils.qs('#priceMaxLabel');
  priceMax.addEventListener('input', () => {
    state.maxPrice = Number(priceMax.value);
    priceMaxLabel.textContent = Utils.formatPKR(state.maxPrice);
    state.visible = 12; render();
  });

  Utils.qs('#clearFiltersBtn').addEventListener('click', () => {
    state.category=''; state.material=''; state.sale=false; state.colors.clear(); state.sizes.clear();
    state.minPrice=0; state.maxPrice=60000; state.q=''; state.visible=12;
    Utils.qsa('input[type=checkbox]', Utils.qs('#filtersPanel')).forEach(c=>c.checked=false);
    Utils.qsa('.swatch', colorBox).forEach(s=>s.classList.remove('active'));
    priceMax.value = 60000; priceMaxLabel.textContent = Utils.formatPKR(60000);
    Utils.qs('#shopSearchInput').value='';
    render();
  });

  Utils.qs('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  Utils.qs('#sortSelect').value = state.sort;

  Utils.qs('#shopSearchInput').value = state.q;
  Utils.qs('#shopSearchInput').addEventListener('input', Utils.debounce((e) => {
    state.q = e.target.value; state.visible = 12; render();
  }, 300));

  Utils.qs('#loadMoreBtn').addEventListener('click', (e) => {
    e.target.innerHTML = '<span class="pagination-loader"></span>';
    setTimeout(() => { state.visible += 12; render(false); e.target.innerHTML = 'Load More'; }, 400);
  });

  Utils.qs('#filterToggleBtn')?.addEventListener('click', () => Utils.qs('#filtersPanel').classList.toggle('open'));

  render();
}

/* ================= PRODUCT DETAIL ================= */
function initProduct() {
  const id = Utils.getParam('id');
  const p = Products.byId(id);
  const mount = Utils.qs('#productDetailMount');
  if (!p) { mount.innerHTML = `<div class="empty-state"><i class="fa-solid fa-gem"></i>Product not found.<br><a href="shop.html" class="btn-outline-ink btn-sm" style="margin-top:16px;">Back to Shop</a></div>`; return; }

  document.title = `${p.name} — Zeenat Fine Jewellery`;
  Utils.qs('#breadcrumbCat').textContent = p.categoryName;
  Utils.qs('#breadcrumbCat').href = `shop.html?category=${p.category}`;
  Utils.qs('#breadcrumbName').textContent = p.name;

  let selectedSize = p.sizes[0];
  let qty = 1;

  function renderStars(n){ return Array.from({length:5}, (_,i)=>`<i class="fa-${i<Math.round(n)?'solid':'regular'} fa-star"></i>`).join(''); }

  mount.innerHTML = `
    <div class="pd-layout">
      <div class="pd-thumbs" id="pdThumbs"></div>
      <div class="pd-main-image"><img id="pdMainImg" src="${p.image}" alt="${p.name}"></div>
      <div class="pd-info">
        <div class="p-cat">${p.categoryName} · ${p.material} · SKU ${p.sku}</div>
        <h1>${p.name}</h1>
        <div class="p-rating"><span class="stars">${Utils.starString(p.rating)}</span> ${p.rating} · ${p.reviews} reviews</div>
        <div class="pd-price">
          <span class="now">${Utils.formatPKR(p.price)}</span>
          ${p.onSale ? `<span class="was">${Utils.formatPKR(p.originalPrice)}</span><span class="p-price off">Save ${p.discount}%</span>` : ''}
        </div>
        ${p.stock > 0 && p.stock <= 5 ? `<div class="stock-urgency"><span class="dot"></span> Only ${p.stock} left in stock — order soon</div>` : ''}
        <div class="viewing-now"><i class="fa-solid fa-eye"></i> ${8 + (p.id % 14)} people are viewing this right now</div>
        <p class="pd-desc">${p.description}</p>
        <div class="delivery-box">
          <i class="fa-solid fa-truck-fast"></i>
          <div>
            <p class="d-title">Estimated delivery: ${Orders.estimatedDelivery()}</p>
            <p class="d-sub">Free shipping on orders above Rs 15,000 · Ships from Karachi</p>
          </div>
        </div>
        <table class="pd-meta-table">
          <tr><td>Material</td><td>${p.material}</td></tr>
          <tr><td>Fabric</td><td>${p.fabric}</td></tr>
          <tr><td>Colour</td><td>${Utils.capitalize(p.color)}</td></tr>
          <tr><td>Stock</td><td>${UI.stockLabel(p).text}</td></tr>
        </table>
        <div style="font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:10px;display:flex;align-items:center;">Select Size <span class="size-guide-link" id="sizeGuideLink">Size Guide</span></div>
        <div class="size-row" id="pdSizeRow">
          ${p.sizes.map((s,i)=>`<button class="size-opt ${i===0?'active':''}" data-size="${s}">${s}</button>`).join('')}
        </div>
        <div class="pd-actions">
          <div class="qty-stepper" style="height:48px;"><button id="pdDec">−</button><span id="pdQty">1</span><button id="pdInc">+</button></div>
          <button class="btn-gold" id="pdAddBtn" style="flex:1;" ${p.stock===0?'disabled':''}>Add to Bag</button>
          <button class="icon-btn" id="pdWishBtn" style="border:1px solid var(--line);width:48px;height:48px;border-radius:50%;"><i class="${Wishlist.has(p.id)?'fa-solid':'fa-regular'} fa-heart"></i></button>
        </div>
        <button class="btn-outline-ink btn-block" id="pdBuyNowBtn">Buy Now</button>
        <div class="trust-row">
          <div><i class="fa-solid fa-truck"></i> Free shipping over Rs 15,000</div>
          <div><i class="fa-solid fa-rotate-left"></i> 7-day returns</div>
          <div><i class="fa-solid fa-shield-halved"></i> Certified quality</div>
        </div>
      </div>
    </div>

    <div class="pd-tabs">
      <button class="pd-tab active" data-tab="desc">Description</button>
      <button class="pd-tab" data-tab="reviews">Reviews (${p.reviews})</button>
      <button class="pd-tab" data-tab="shipping">Shipping &amp; Returns</button>
    </div>
    <div id="pdTabDesc" class="pd-tab-panel">
      <p class="pd-desc">${p.description} Every piece is quality-checked by hand before it leaves our Karachi atelier, and arrives in signature Zeenat packaging ready for gifting.</p>
    </div>
    <div id="pdTabReviews" class="pd-tab-panel" style="display:none;">${renderReviews(p)}</div>
    <div id="pdTabShipping" class="pd-tab-panel" style="display:none;">
      <p class="pd-desc">Orders are dispatched within 1-2 business days. Standard delivery takes 3-5 days nationwide; express delivery available in Karachi, Lahore &amp; Islamabad. Unworn items may be returned within 7 days of delivery for a full refund.</p>
    </div>

    <section class="bg-cream" style="margin:60px -1000px 0;padding:70px 1000px;">
      <div class="section-head left"><span class="eyebrow">You May Also Like</span><h2 class="section-title">Related Pieces</h2></div>
      <div class="grid-products" id="relatedGrid"></div>
    </section>
    <section id="recentlyViewedSection" style="display:none;">
      <div class="section-head left"><span class="eyebrow">Just For You</span><h2 class="section-title">Recently Viewed</h2></div>
      <div class="grid-products" id="recentGrid"></div>
    </section>
  `;

  document.body.insertAdjacentHTML('beforeend', `
    <div class="mobile-sticky-bar" id="mobileStickyBar">
      <img src="${p.image}" alt="${p.name}">
      <div class="msb-info">
        <p class="msb-name">${p.name}</p>
        <p class="msb-price">${Utils.formatPKR(p.price)}</p>
      </div>
      <button class="btn-gold btn-sm" id="msbAddBtn" ${p.stock===0?'disabled':''}>Add to Bag</button>
    </div>`);

  // thumbnails
  const thumbs = Utils.qs('#pdThumbs');
  thumbs.innerHTML = p.images.map((img,i) => `<img src="${img}" class="${i===0?'active':''}" data-idx="${i}">`).join('');
  Utils.qsa('img', thumbs).forEach(t => t.addEventListener('click', () => {
    Utils.qsa('img', thumbs).forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    Utils.qs('#pdMainImg').src = t.src;
  }));

  // hover-to-zoom magnifier
  const zoomWrap = Utils.qs('.pd-main-image');
  const zoomImg = Utils.qs('#pdMainImg');
  if (zoomWrap && zoomImg && window.matchMedia('(hover: hover)').matches) {
    const hint = Utils.el('<span class="zoom-hint"><i class="fa-solid fa-magnifying-glass-plus"></i> Hover to zoom</span>');
    zoomWrap.appendChild(hint);
    zoomWrap.addEventListener('mousemove', (e) => {
      const r = zoomWrap.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      zoomImg.style.transformOrigin = `${x}% ${y}%`;
      zoomWrap.classList.add('zoomed');
    });
    zoomWrap.addEventListener('mouseleave', () => { zoomWrap.classList.remove('zoomed'); });
  }

  // swipeable gallery (mobile touch)
  if (zoomWrap) {
    let touchStartX = null;
    zoomWrap.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    zoomWrap.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const thumbImgs = Utils.qsa('img', thumbs);
      const activeIdx = thumbImgs.findIndex(t => t.classList.contains('active'));
      if (Math.abs(dx) > 40 && thumbImgs.length > 1) {
        const nextIdx = dx < 0 ? Math.min(activeIdx+1, thumbImgs.length-1) : Math.max(activeIdx-1, 0);
        thumbImgs.forEach(x=>x.classList.remove('active'));
        thumbImgs[nextIdx].classList.add('active');
        zoomImg.src = thumbImgs[nextIdx].src;
      }
      touchStartX = null;
    });
  }

  Utils.qsa('.size-opt', Utils.qs('#pdSizeRow')).forEach(s => s.addEventListener('click', () => {
    Utils.qsa('.size-opt', Utils.qs('#pdSizeRow')).forEach(x=>x.classList.remove('active'));
    s.classList.add('active'); selectedSize = s.dataset.size;
  }));

  Utils.qs('#pdInc').addEventListener('click', () => { qty = Utils.clamp(qty+1,1,10); Utils.qs('#pdQty').textContent = qty; });
  Utils.qs('#pdDec').addEventListener('click', () => { qty = Utils.clamp(qty-1,1,10); Utils.qs('#pdQty').textContent = qty; });
  Utils.qs('#pdAddBtn').addEventListener('click', (e) => Cart.add(p.id, selectedSize, qty, Utils.qs('#pdMainImg')));
  Utils.qs('#pdBuyNowBtn').addEventListener('click', () => { Cart.add(p.id, selectedSize, qty, Utils.qs('#pdMainImg')); window.location.href = 'shop.html'; });
  Utils.qs('#pdWishBtn').addEventListener('click', () => {
    const active = Wishlist.toggle(p.id);
    Utils.qs('#pdWishBtn i').className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
  });

  // size guide modal
  Utils.qs('#sizeGuideLink')?.addEventListener('click', () => {
    const isRing = p.category === 'ring';
    const isChain = ['necklace','set'].includes(p.category);
    const box = Utils.qs('#qvBox');
    box.innerHTML = `
      <div class="qv-info" style="grid-column:1/-1;padding:36px;">
        <span class="eyebrow">Size Guide</span>
        <h2 style="margin:6px 0 16px;">${p.categoryName} Sizing</h2>
        ${isRing ? `
          <table class="size-guide-table">
            <tr><th>Size</th><th>Circumference (mm)</th><th>US Size</th></tr>
            <tr><td>S</td><td>50–52</td><td>5–6</td></tr>
            <tr><td>M</td><td>53–56</td><td>7–8</td></tr>
            <tr><td>L</td><td>57–60</td><td>9–10</td></tr>
          </table>` : isChain ? `
          <table class="size-guide-table">
            <tr><th>Length</th><th>Best For</th></tr>
            <tr><td>16"</td><td>Sits at the collarbone — great for high necklines</td></tr>
            <tr><td>18"</td><td>Most popular — versatile everyday length</td></tr>
            <tr><td>20"</td><td>Sits below the collarbone — statement pieces</td></tr>
          </table>` : `
          <p class="pd-desc">This piece is designed as One Size and comfortably fits most. If you have questions about fit, our support team is happy to help before you order.</p>`}
        <p class="pd-desc" style="margin-top:14px;">Still unsure? Reach out to us at hello@zeenat.pk and we'll help you find the perfect fit.</p>
      </div>`;
    Utils.qs('#qvModal').classList.add('open');
  });

  // mobile sticky add-to-bag bar — show once main actions scroll out of view
  const stickyBar = Utils.qs('#mobileStickyBar');
  const mainActions = Utils.qs('.pd-actions');
  if (stickyBar && mainActions) {
    const io = new IntersectionObserver(([entry]) => {
      stickyBar.classList.toggle('show', !entry.isIntersecting && window.scrollY > 200);
    }, { threshold: 0 });
    io.observe(mainActions);
    Utils.qs('#msbAddBtn').addEventListener('click', () => Cart.add(p.id, selectedSize, qty, Utils.qs('#pdMainImg')));
  }

  Utils.qsa('.pd-tab').forEach(tab => tab.addEventListener('click', () => {
    Utils.qsa('.pd-tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    ['desc','reviews','shipping'].forEach(k => Utils.qs('#pdTab'+Utils.capitalize(k)).style.display = k===tab.dataset.tab ? 'block':'none');
  }));

  UI.renderGrid('#relatedGrid', Products.related(p, 4));

  // recently viewed
  let recent = Storage.get('recentlyViewed', []);
  recent = recent.filter(rid => rid !== p.id);
  const prevRecent = [...recent];
  recent.unshift(p.id);
  recent = recent.slice(0, 8);
  Storage.set('recentlyViewed', recent);
  const viewedProducts = prevRecent.map(rid => Products.byId(rid)).filter(Boolean);
  if (viewedProducts.length) {
    Utils.qs('#recentlyViewedSection').style.display = 'block';
    UI.renderGrid('#recentGrid', viewedProducts.slice(0,4));
  }

  Utils.observeReveal(mount);
}

function renderReviews(p) {
  const names = ['Ayesha K.', 'Sana M.', 'Hira A.', 'Fatima R.', 'Zoya S.'];
  const comments = [
    'Beautiful craftsmanship, exactly as pictured. Wore it to my sister\'s mehndi and got so many compliments.',
    'Good quality for the price, arrived well packaged. Slightly heavier than expected but I love it.',
    'The colour is even richer in person. Will be ordering the matching set next.',
    'Fast delivery and the piece feels premium. Very happy with this purchase.',
  ];
  return Array.from({length: Math.min(4, Math.max(1, Math.round(p.reviews/40)))}, (_,i) => `
    <div class="review-item">
      <div class="stars">${Utils.starString(Utils.clamp(p.rating + (i%2?0.3:-0.2),3,5))}</div>
      <p style="margin:8px 0 4px;font-size:14px;">${comments[i % comments.length]}</p>
      <div class="who">${names[i % names.length]} · Verified Buyer</div>
    </div>`).join('');
}

/* ================= WISHLIST PAGE ================= */
function initWishlistPage() {
  const list = Wishlist.items();
  const grid = Utils.qs('#wishlistPageGrid');
  const empty = Utils.qs('#wishlistPageEmpty');
  if (!list.length) { grid.style.display='none'; empty.style.display='block'; return; }
  empty.style.display='none'; grid.style.display='grid';
  UI.renderGrid(grid, list);
}

/* ================= LOGIN / SIGNUP ================= */
function initLogin() {
  if (Auth.isLoggedIn()) { window.location.href = 'account.html'; return; }

  const loginTab = Utils.qs('#loginTab'), signupTab = Utils.qs('#signupTab');
  const loginForm = Utils.qs('#loginForm'), signupForm = Utils.qs('#signupForm');

  function showLogin() { loginTab.classList.add('active'); signupTab.classList.remove('active'); loginForm.style.display='block'; signupForm.style.display='none'; }
  function showSignup() { signupTab.classList.add('active'); loginTab.classList.remove('active'); signupForm.style.display='block'; loginForm.style.display='none'; }
  loginTab.addEventListener('click', showLogin);
  signupTab.addEventListener('click', showSignup);
  if (Utils.getParam('mode') === 'signup') showSignup();

  Utils.qsa('.toggle-pass').forEach(btn => btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.querySelector('i').className = show ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  }));

  function setError(field, msg) {
    field.classList.toggle('invalid', !!msg);
    const err = field.querySelector('.field-error');
    if (err) err.textContent = msg || '';
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = Utils.qs('#loginEmail').value.trim();
    const password = Utils.qs('#loginPassword').value;
    const remember = Utils.qs('#rememberMe').checked;
    setError(Utils.qs('#loginEmail').closest('.form-field'), '');
    setError(Utils.qs('#loginPassword').closest('.form-field'), '');
    const res = Auth.login({ email, password, remember });
    if (!res.ok) {
      setError(Utils.qs('#loginPassword').closest('.form-field'), res.error);
      Utils.toast(res.error, 'fa-solid fa-circle-exclamation');
      return;
    }
    Utils.toast(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'fa-solid fa-champagne-glasses');
    setTimeout(() => window.location.href = 'index.html', 700);
  });

  const pwInput = Utils.qs('#signupPassword');
  pwInput.addEventListener('input', () => {
    const score = Auth.passwordStrength(pwInput.value);
    const bar = Utils.qs('#passStrengthBar');
    const colors = ['#B3402A','#B3402A','#C98A2F','#3E6B4F','#3E6B4F'];
    bar.style.width = (score/4*100) + '%';
    bar.style.background = colors[score];
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = Utils.qs('#signupName').value;
    const email = Utils.qs('#signupEmail').value.trim();
    const password = Utils.qs('#signupPassword').value;
    ['signupName','signupEmail','signupPassword'].forEach(id => setError(Utils.qs('#'+id).closest('.form-field'), ''));

    if (!Auth.isValidEmail(email)) { setError(Utils.qs('#signupEmail').closest('.form-field'), 'Enter a valid email address.'); return; }
    if (password.length < 6) { setError(Utils.qs('#signupPassword').closest('.form-field'), 'Minimum 6 characters required.'); return; }

    const res = Auth.signup({ name, email, password });
    if (!res.ok) { Utils.toast(res.error, 'fa-solid fa-circle-exclamation'); setError(Utils.qs('#signupEmail').closest('.form-field'), res.error); return; }
    Utils.toast(`Welcome to Zeenat, ${res.user.name.split(' ')[0]}!`, 'fa-solid fa-gem');
    setTimeout(() => window.location.href = 'index.html', 700);
  });

  Utils.qs('#forgotPasswordLink').addEventListener('click', (e) => {
    e.preventDefault();
    const email = prompt('Enter your account email to receive reset instructions:');
    if (email === null) return;
    const res = Auth.requestPasswordReset(email.trim());
    Utils.toast(res.ok ? res.message : res.error, res.ok ? 'fa-solid fa-envelope-circle-check' : 'fa-solid fa-circle-exclamation');
  });
}

/* ================= ACCOUNT ================= */
function initAccount() {
  const user = Auth.currentUser();
  if (!user) { window.location.href = 'login.html'; return; }
  Utils.qs('#accountName').textContent = user.name;
  Utils.qs('#accountEmail').textContent = user.email;
  Utils.qs('#logoutBtn').addEventListener('click', Auth.logout);
}

/* ================= ORDER TRACKING ================= */
function initTrackOrder() {
  const mount = Utils.qs('#trackResultMount');
  const input = Utils.qs('#orderLookupInput');

  function renderOrder(order) {
    if (!order) {
      mount.innerHTML = `<div class="empty-state"><i class="fa-solid fa-box-open"></i>No order found with that number.<br><span style="font-size:12.5px;">Double-check your order number and try again.</span></div>`;
      return;
    }
    const stepIdx = Orders.currentStepIndex(order);
    const stepIcons = ['fa-clipboard-check','fa-boxes-packing','fa-truck-fast','fa-truck-ramp-box','fa-house-circle-check'];
    mount.innerHTML = `
      <div class="order-card">
        <div class="oc-head">
          <span class="oc-no">#${order.orderNo}</span>
          <span class="order-status-badge">${Orders.STEPS[stepIdx]}</span>
        </div>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 4px;">Placed on ${new Date(order.placedAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</p>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 18px;">Estimated delivery: <b style="color:var(--ink);">${Orders.estimatedDelivery(new Date(order.placedAt))}</b></p>
        <div class="track-timeline">
          ${Orders.STEPS.map((s,i) => `
            <div class="track-step ${i<stepIdx?'done':''} ${i===stepIdx?'current':''}">
              <div class="track-dot"><i class="fa-solid ${i<=stepIdx ? stepIcons[i] : stepIcons[i]}"></i></div>
              <div class="track-info">
                <p class="t-name">${s}</p>
                <p class="t-time">${i<=stepIdx ? (i===stepIdx?'In progress':'Completed') : 'Pending'}</p>
              </div>
            </div>`).join('')}
        </div>
        <div style="border-top:1px solid var(--line);padding-top:16px;">
          ${order.items.map(it => `
            <div class="cart-line" style="border:none;padding:8px 0;">
              <img src="${it.image}" alt="${it.name}" style="width:52px;height:60px;">
              <div class="cart-line-info"><p class="name">${it.name}</p><p class="meta">Size ${it.size} · Qty ${it.qty}</p></div>
              <b style="font-size:13px;">${Utils.formatPKR(it.price*it.qty)}</b>
            </div>`).join('')}
        </div>
      </div>`;
  }

  const paramOrder = Utils.getParam('order');
  if (paramOrder) {
    input.value = paramOrder;
    renderOrder(Orders.byOrderNo(paramOrder));
  } else {
    const last = Orders.latest();
    if (last) { input.value = last.orderNo; renderOrder(last); }
    else mount.innerHTML = `<div class="empty-state"><i class="fa-solid fa-box-open"></i>Enter an order number above to see its status.</div>`;
  }

  Utils.qs('#orderLookupBtn').addEventListener('click', () => renderOrder(Orders.byOrderNo(input.value)));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') renderOrder(Orders.byOrderNo(input.value)); });
}
