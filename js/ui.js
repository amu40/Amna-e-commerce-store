/* ============================================================
   ui.js — chrome injection (header/footer/drawers), product
   card rendering, quick view modal, mobile nav, animations
   ============================================================ */
const UI = (() => {

  function headerHTML() {
    const cats = Products.categories();
    const megaCols = [
      { title: 'Shop by Category', links: cats.slice(0,4) },
      { title: 'More Categories', links: cats.slice(4,8) },
      { title: 'Collections', links: [
        { slug: '', name: 'New Arrivals', href: 'shop.html?sort=newest' },
        { slug: '', name: 'Best Sellers', href: 'shop.html?sort=popular' },
        { slug: '', name: 'Flash Sale', href: 'shop.html?sale=1' },
        { slug: '', name: 'Gold Collection', href: 'shop.html?material=Gold' },
        { slug: '', name: 'Diamond Collection', href: 'shop.html?material=Diamond' },
      ]},
    ];
    const megaHTML = megaCols.map(col => `
      <div class="mega-col">
        <h5>${col.title}</h5>
        ${col.links.map(l => `<a href="${l.href || ('shop.html?category=' + l.slug)}">${l.name}</a>`).join('')}
      </div>`).join('');

    return `
    <div class="announce-bar">
      <div class="announce-track">
        <span><i class="fa-solid fa-truck-fast"></i> Free shipping on orders above Rs 15,000</span>
        <span><i class="fa-solid fa-gem"></i> New Season Bridal Collection now live</span>
        <span><i class="fa-solid fa-rotate-left"></i> 7-day easy returns</span>
        <span><i class="fa-solid fa-truck-fast"></i> Free shipping on orders above Rs 15,000</span>
        <span><i class="fa-solid fa-gem"></i> New Season Bridal Collection now live</span>
        <span><i class="fa-solid fa-rotate-left"></i> 7-day easy returns</span>
      </div>
    </div>
    <header class="site-header">
      <div class="header-main container-xl">
        <button class="burger" id="burgerBtn" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>
        <a href="index.html" class="brand">ZEE<span>NAT</span></a>
        <nav class="nav-main" id="navMain">
          <a href="index.html">Home</a>
          <div class="mega-wrap" id="megaWrap">
            <a href="shop.html">Shop <i class="fa-solid fa-chevron-down" style="font-size:9px;"></i></a>
            <div class="mega">${megaHTML}</div>
          </div>
          <a href="shop.html?material=Gold">Gold</a>
          <a href="shop.html?material=Diamond">Diamond</a>
          <a href="shop.html?sale=1">Flash Sale</a>
          <a href="wishlist.html">Wishlist</a>
        </nav>
        <div class="header-icons">
          <button class="icon-btn" id="openSearchBtn" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button>
          <a class="icon-btn" href="${Auth.isLoggedIn() ? 'account.html' : 'login.html'}" aria-label="Account"><i class="fa-regular fa-user"></i></a>
          <button class="icon-btn" id="openWishlistBtn" aria-label="Wishlist"><i class="fa-regular fa-heart"></i><span class="badge-count wishlist-badge">0</span></button>
          <button class="icon-btn" id="openCartBtn" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="badge-count cart-badge">0</span></button>
        </div>
      </div>
    </header>

    <div class="search-flyout" id="searchFlyout">
      <div class="search-panel container-xl">
        <div class="search-box">
          <i class="fa-solid fa-magnifying-glass" style="color:var(--ink-soft);"></i>
          <input type="text" id="searchInput" placeholder="Search necklaces, rings, gold sets…" autocomplete="off">
          <button class="search-close" id="closeSearchBtn"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="search-suggest-row" id="searchSuggestRow"></div>
        <div class="search-results" id="searchResults"></div>
      </div>
    </div>`;
  }

  function footerHTML() {
    return `
    <footer class="site-footer">
      <div class="container-xl">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="brand">ZEE<span>NAT</span></a>
            <p>Fine jewellery crafted for the modern Pakistani bride — timeless gold and diamond pieces made to be heirlooms.</p>
            <div class="social-row">
              <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
              <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
              <a href="#" aria-label="Pinterest"><i class="fa-brands fa-pinterest-p"></i></a>
            </div>
          </div>
          <div class="footer-col">
            <h6>Shop</h6>
            <a href="shop.html?category=necklace">Necklaces</a>
            <a href="shop.html?category=ring">Rings</a>
            <a href="shop.html?category=set">Bridal Sets</a>
            <a href="shop.html?sale=1">Flash Sale</a>
          </div>
          <div class="footer-col">
            <h6>Help</h6>
            <a href="track-order.html">Track My Order</a>
            <a href="#">Shipping &amp; Returns</a>
            <a href="#">Size Guide</a>
            <a href="#">Care Instructions</a>
            <a href="#">Contact Us</a>
          </div>
          <div class="footer-col">
            <h6>Stay in Touch</h6>
            <p style="margin-bottom:14px;">Karachi · Lahore · Islamabad<br>hello@zeenat.pk</p>
            <p>+92 300 1234567</p>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Zeenat Fine Jewellery. All rights reserved.</span>
          <div class="pay-icons">
            <i class="fa-brands fa-cc-visa"></i><i class="fa-brands fa-cc-mastercard"></i><i class="fa-solid fa-wallet"></i>
          </div>
        </div>
      </div>
    </footer>`;
  }

  function drawersHTML() {
    return `
    <div class="overlay" id="drawerOverlay"></div>
    <aside class="drawer" id="cartDrawer">
      <div class="drawer-head"><h4>Your Bag</h4><button class="drawer-close" id="closeCartBtn"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="drawer-body" id="cartDrawerBody"></div>
      <div class="drawer-foot" id="cartDrawerFoot"></div>
    </aside>
    <aside class="drawer" id="wishlistDrawer">
      <div class="drawer-head"><h4>Wishlist</h4><button class="drawer-close" id="closeWishlistBtn"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="drawer-body" id="wishlistDrawerBody"></div>
    </aside>
    <div class="qv-modal" id="qvModal">
      <div class="overlay" id="qvOverlay"></div>
      <div class="qv-box" id="qvBox"></div>
      <button class="qv-close" id="qvCloseBtn"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="qv-modal" id="checkoutModal">
      <div class="overlay" id="checkoutOverlay"></div>
      <div class="checkout-box" id="checkoutBox"></div>
    </div>`;
  }

  function injectChrome() {
    const headerMount = Utils.qs('#site-header');
    const footerMount = Utils.qs('#site-footer');
    if (headerMount) headerMount.innerHTML = headerHTML();
    if (footerMount) footerMount.innerHTML = footerHTML();
    document.body.insertAdjacentHTML('beforeend', drawersHTML());
    bindChromeEvents();
    Cart.renderBadge(); Wishlist.renderBadge();
    Cart.renderDrawer(); Wishlist.renderDrawer();
  }

  function bindChromeEvents() {
    Utils.qs('#burgerBtn')?.addEventListener('click', () => {
      Utils.qs('#navMain').classList.toggle('open');
    });
    Utils.qs('#megaWrap')?.addEventListener('click', (e) => {
      if (window.innerWidth <= 860 && e.target.closest('a')?.getAttribute('href') === 'shop.html' && !e.target.closest('.mega')) {
        e.preventDefault();
        Utils.qs('#megaWrap').classList.toggle('open');
      }
    });

    Utils.qs('#openSearchBtn')?.addEventListener('click', () => {
      Utils.qs('#searchFlyout').classList.add('open');
      Search.renderPanel('');
      setTimeout(()=>Utils.qs('#searchInput')?.focus(), 100);
    });
    Utils.qs('#closeSearchBtn')?.addEventListener('click', () => Utils.qs('#searchFlyout').classList.remove('open'));
    Utils.qs('#searchInput')?.addEventListener('input', Utils.debounce((e) => Search.renderPanel(e.target.value), 250));
    Utils.qs('#searchInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        Search.addRecent(e.target.value);
        window.location.href = `shop.html?q=${encodeURIComponent(e.target.value)}`;
      }
    });

    Utils.qs('#openCartBtn')?.addEventListener('click', () => { Wishlist.close(); Cart.renderDrawer(); Cart.open(); });
    Utils.qs('#closeCartBtn')?.addEventListener('click', Cart.close);
    Utils.qs('#openWishlistBtn')?.addEventListener('click', () => { Cart.close(); Wishlist.renderDrawer(); Wishlist.open(); });
    Utils.qs('#closeWishlistBtn')?.addEventListener('click', Wishlist.close);
    Utils.qs('#drawerOverlay')?.addEventListener('click', () => { Cart.close(); Wishlist.close(); });
    Utils.qs('#qvCloseBtn')?.addEventListener('click', closeQuickView);
    Utils.qs('#qvOverlay')?.addEventListener('click', closeQuickView);
    Utils.qs('#checkoutOverlay')?.addEventListener('click', () => Checkout.close());
    Utils.qs('#searchFlyout')?.addEventListener('click', (e) => {
      if (e.target.id === 'searchFlyout') e.target.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Cart.close(); Wishlist.close(); closeQuickView(); Checkout.close();
        Utils.qs('#searchFlyout')?.classList.remove('open');
      }
    });
  }

  /* ---------------- product card ---------------- */
  function stockLabel(p) {
    if (p.stock === 0) return { text: 'Out of Stock', flag: true };
    if (p.stock <= 3) return { text: `Only ${p.stock} left`, flag: false, low: true };
    return { text: 'In Stock', flag: false };
  }

  function skeletonCard() {
    return `<div class="p-card p-card-skel">
      <div class="p-card-media skel"></div>
      <div class="p-info">
        <div class="skel skel-line" style="width:40%;height:9px;"></div>
        <div class="skel skel-line w60"></div>
        <div class="skel skel-line w40"></div>
      </div>
    </div>`;
  }

  function renderSkeleton(container, count = 8) {
    const el = typeof container === 'string' ? Utils.qs(container) : container;
    if (!el) return;
    el.innerHTML = Array.from({length: count}, skeletonCard).join('');
  }

  function flyToCart(imgSrc, sourceEl) {
    const cartBtn = Utils.qs('#openCartBtn');
    if (!sourceEl || !cartBtn || !imgSrc) return;
    const startRect = sourceEl.getBoundingClientRect();
    const endRect = cartBtn.getBoundingClientRect();
    const clone = document.createElement('img');
    clone.src = imgSrc;
    clone.className = 'fly-clone';
    clone.style.top = startRect.top + 'px';
    clone.style.left = startRect.left + 'px';
    clone.style.width = startRect.width + 'px';
    clone.style.height = startRect.width + 'px';
    clone.style.opacity = '1';
    document.body.appendChild(clone);
    requestAnimationFrame(() => {
      clone.style.top = (endRect.top + endRect.height/2 - 10) + 'px';
      clone.style.left = (endRect.left + endRect.width/2 - 10) + 'px';
      clone.style.width = '20px';
      clone.style.height = '20px';
      clone.style.opacity = '0.3';
      clone.style.transform = 'rotate(15deg)';
    });
    setTimeout(() => {
      clone.remove();
      cartBtn.querySelector('.cart-badge')?.classList.add('pop');
      setTimeout(() => cartBtn.querySelector('.cart-badge')?.classList.remove('pop'), 450);
    }, 720);
  }

  function productCard(p, i = 0) {
    const stock = stockLabel(p);
    return `
    <div class="p-card reveal" style="--i:${i}">
      <div class="p-card-media">
        ${p.onSale ? `<span class="p-badge sale">-${p.discount}%</span>` : (p.isNew ? `<span class="p-badge new">New</span>` : '')}
        <button class="p-wish ${Wishlist.has(p.id) ? 'active' : ''}" data-id="${p.id}" aria-label="Wishlist"><i class="${Wishlist.has(p.id) ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
        <a href="product.html?id=${p.id}"><img class="blur-load" src="${p.image}" alt="${p.name}" loading="lazy" onload="this.classList.add('loaded')"></a>
        ${stock.flag ? `<div class="p-stock-flag">Out of Stock</div>` : ''}
        <div class="p-actions">
          <button class="qv-btn" data-id="${p.id}">Quick View</button>
          <button class="qa-btn" data-id="${p.id}" ${stock.flag ? 'disabled' : ''}>Add to Bag</button>
        </div>
      </div>
      <div class="p-info">
        <div class="p-cat">${p.categoryName} · ${p.material}</div>
        <div class="p-name"><a href="product.html?id=${p.id}">${p.name}</a></div>
        <div class="p-rating"><span class="stars">${Utils.starString(p.rating)}</span> ${p.rating} (${p.reviews})</div>
        <div class="p-price">
          <span class="now">${Utils.formatPKR(p.price)}</span>
          ${p.onSale ? `<span class="was">${Utils.formatPKR(p.originalPrice)}</span>` : ''}
        </div>
      </div>
    </div>`;
  }

  function renderGrid(container, products) {
    const el = typeof container === 'string' ? Utils.qs(container) : container;
    if (!el) return;
    if (!products.length) {
      el.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-gem"></i>No products match your filters.<br><button class="btn-outline-ink btn-sm" style="margin-top:16px;" onclick="window.location.href='shop.html'">Clear Filters</button></div>`;
      return;
    }
    el.innerHTML = products.map((p,i) => productCard(p,i)).join('');
    bindCardEvents(el);
    bindTiltEffect(el);
    Utils.observeReveal(el);
  }

  function renderGridDelayed(container, products, delay = 300) {
    const el = typeof container === 'string' ? Utils.qs(container) : container;
    if (!el) return;
    renderSkeleton(el, Math.min(products.length || 8, 8) || 8);
    setTimeout(() => renderGrid(el, products), delay);
  }

  function bindTiltEffect(scope = document) {
    Utils.qsa('.p-card', scope).forEach(card => {
      const media = card.querySelector('.p-card-media');
      if (!media) return;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${px*6}deg) rotateX(${-py*6}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  function bindCardEvents(scope = document) {
    Utils.qsa('.p-wish', scope).forEach(b => b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const active = Wishlist.toggle(b.dataset.id);
      b.classList.toggle('active', active);
      b.querySelector('i').className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      b.classList.add('pop');
      setTimeout(() => b.classList.remove('pop'), 500);
    }));
    Utils.qsa('.qa-btn', scope).forEach(b => b.addEventListener('click', (e) => {
      e.preventDefault();
      const p = Products.byId(b.dataset.id);
      Cart.add(p.id, p.sizes[0], 1, b);
    }));
    Utils.qsa('.qv-btn', scope).forEach(b => b.addEventListener('click', (e) => {
      e.preventDefault();
      openQuickView(b.dataset.id);
    }));
  }

  /* ---------------- quick view ---------------- */
  function openQuickView(id) {
    const p = Products.byId(id);
    if (!p) return;
    const box = Utils.qs('#qvBox');
    box.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <div class="qv-info">
        <div class="p-cat">${p.categoryName} · ${p.material}</div>
        <h2 style="margin:6px 0 10px;">${p.name}</h2>
        <div class="p-rating"><span class="stars">${Utils.starString(p.rating)}</span> ${p.rating} (${p.reviews} reviews)</div>
        <div class="pd-price"><span class="now">${Utils.formatPKR(p.price)}</span>${p.onSale ? `<span class="was">${Utils.formatPKR(p.originalPrice)}</span>` : ''}</div>
        <p class="pd-desc">${p.description}</p>
        <div class="size-row" id="qvSizeRow">
          ${p.sizes.map((s,i) => `<button class="size-opt ${i===0?'active':''}" data-size="${s}">${s}</button>`).join('')}
        </div>
        <div class="pd-actions">
          <button class="btn-gold" id="qvAddBtn" style="flex:1;">Add to Bag</button>
          <a href="product.html?id=${p.id}" class="btn-outline-ink">Full Details</a>
        </div>
      </div>`;
    let selSize = p.sizes[0];
    Utils.qsa('.size-opt', box).forEach(s => s.addEventListener('click', () => {
      Utils.qsa('.size-opt', box).forEach(x=>x.classList.remove('active'));
      s.classList.add('active'); selSize = s.dataset.size;
    }));
    Utils.qs('#qvAddBtn', box).addEventListener('click', (e) => Cart.add(p.id, selSize, 1, e.currentTarget));
    Utils.qs('#qvModal').classList.add('open');
  }
  function closeQuickView() { Utils.qs('#qvModal')?.classList.remove('open'); }

  return { injectChrome, productCard, renderGrid, renderGridDelayed, renderSkeleton, skeletonCard, bindCardEvents, bindTiltEffect, flyToCart, openQuickView, closeQuickView, stockLabel };
})();
