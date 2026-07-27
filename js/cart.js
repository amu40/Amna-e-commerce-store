/* ============================================================
   cart.js — shopping cart (localStorage-persisted) + drawer UI
   ============================================================ */
const Cart = (() => {
  const KEY = 'cart';
  const COUPONS = { WELCOME10: 0.10, ZEENAT15: 0.15, BRIDAL20: 0.20 };
  const SHIPPING_FLAT = 350;
  const FREE_SHIP_THRESHOLD = 15000;

  function getLines() { return Storage.get(KEY, []); }
  function saveLines(lines) { Storage.set(KEY, lines); renderBadge(); }

  function add(productId, size, qty = 1, sourceEl = null) {
    const product = Products.byId(productId);
    if (!product) return;
    const lines = getLines();
    const existing = lines.find(l => l.id === productId && l.size === size);
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, 10);
    } else {
      lines.push({ id: productId, size: size || product.sizes[0], qty });
    }
    saveLines(lines);
    Utils.toast(`${product.name} added to bag`, 'fa-solid fa-bag-shopping');
    if (sourceEl) UI.flyToCart(product.image, sourceEl.closest('.p-card, .qv-box')?.querySelector('img') || sourceEl);
    renderDrawer();
    open();
  }

  function updateQty(productId, size, delta) {
    const lines = getLines();
    const line = lines.find(l => l.id === productId && l.size === size);
    if (!line) return;
    line.qty = Utils.clamp(line.qty + delta, 1, 10);
    saveLines(lines);
    renderDrawer();
  }

  function remove(productId, size) {
    const lines = getLines().filter(l => !(l.id === productId && l.size === size));
    saveLines(lines);
    renderDrawer();
  }

  function clear() { saveLines([]); renderDrawer(); }

  function count() { return getLines().reduce((s,l)=>s+l.qty, 0); }

  function detailedLines() {
    return getLines().map(l => ({ ...l, product: Products.byId(l.id) })).filter(l => l.product);
  }

  function subtotal() {
    return detailedLines().reduce((s,l)=>s + l.product.price * l.qty, 0);
  }

  let appliedCoupon = null;
  function applyCoupon(code) {
    const key = (code || '').trim().toUpperCase();
    if (COUPONS[key]) {
      appliedCoupon = key;
      Storage.set('coupon', key);
      renderDrawer();
      return { ok: true };
    }
    return { ok: false, error: 'Invalid or expired coupon code.' };
  }
  function removeCoupon() { appliedCoupon = null; Storage.remove('coupon'); renderDrawer(); }

  function totals() {
    const sub = subtotal();
    const coupon = appliedCoupon || Storage.get('coupon', null);
    const discount = coupon && COUPONS[coupon] ? sub * COUPONS[coupon] : 0;
    const shipping = sub === 0 ? 0 : (sub - discount >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FLAT);
    const grand = sub - discount + shipping;
    return { sub, discount, shipping, grand, coupon };
  }

  function renderBadge() {
    Utils.qsa('.cart-badge').forEach(b => b.textContent = count());
  }

  function renderDrawer() {
    const body = Utils.qs('#cartDrawerBody');
    const foot = Utils.qs('#cartDrawerFoot');
    if (!body) return;
    const lines = detailedLines();
    if (!lines.length) {
      body.innerHTML = `<div class="drawer-empty"><i class="fa-solid fa-bag-shopping"></i>Your bag is empty.<br><br><a href="shop.html" class="btn-outline-ink btn-sm">Start Shopping</a></div>`;
      if (foot) foot.style.display = 'none';
      return;
    }
    if (foot) foot.style.display = 'block';
    body.innerHTML = lines.map(l => `
      <div class="cart-line">
        <img src="${l.product.image}" alt="${l.product.name}">
        <div class="cart-line-info">
          <p class="name">${l.product.name}</p>
          <p class="meta">Size: ${l.size} · ${l.product.categoryName}</p>
          <div class="qty-stepper">
            <button data-act="dec" data-id="${l.id}" data-size="${l.size}">−</button>
            <span>${l.qty}</span>
            <button data-act="inc" data-id="${l.id}" data-size="${l.size}">+</button>
          </div>
        </div>
        <div class="cart-line-price">
          <b>${Utils.formatPKR(l.product.price * l.qty)}</b>
          <button class="remove-line" data-act="remove" data-id="${l.id}" data-size="${l.size}"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>`).join('');

    const t = totals();
    if (foot) {
      foot.innerHTML = `
        <div class="coupon-row">
          <input type="text" id="couponInput" placeholder="Coupon code" value="${t.coupon || ''}">
          <button class="btn-ink btn-sm" id="applyCouponBtn">Apply</button>
        </div>
        <div class="sum-row"><span>Subtotal</span><span>${Utils.formatPKR(t.sub)}</span></div>
        ${t.discount ? `<div class="sum-row"><span>Discount (${t.coupon})</span><span>−${Utils.formatPKR(t.discount)}</span></div>` : ''}
        <div class="sum-row"><span>Shipping</span><span>${t.shipping === 0 ? 'Free' : Utils.formatPKR(t.shipping)}</span></div>
        <div class="sum-row total"><span>Grand Total</span><span>${Utils.formatPKR(t.grand)}</span></div>
        <button class="btn-gold btn-block" style="margin-top:14px;" id="checkoutBtn">Proceed to Checkout</button>
      `;
    }

    body.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id), size = btn.dataset.size;
        if (btn.dataset.act === 'inc') updateQty(id, size, 1);
        if (btn.dataset.act === 'dec') updateQty(id, size, -1);
        if (btn.dataset.act === 'remove') remove(id, size);
      });
    });
    const applyBtn = Utils.qs('#applyCouponBtn');
    if (applyBtn) applyBtn.addEventListener('click', () => {
      const res = applyCoupon(Utils.qs('#couponInput').value);
      if (res.ok) Utils.toast('Coupon applied!', 'fa-solid fa-tag');
      else Utils.toast(res.error, 'fa-solid fa-circle-exclamation');
    });
    const checkoutBtn = Utils.qs('#checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => Checkout.open());
  }

  function open() {
    Utils.qs('#cartDrawer')?.classList.add('open');
    Utils.qs('#drawerOverlay')?.classList.add('open');
  }
  function close() {
    Utils.qs('#cartDrawer')?.classList.remove('open');
    if (!Utils.qs('#wishlistDrawer')?.classList.contains('open')) {
      Utils.qs('#drawerOverlay')?.classList.remove('open');
    }
  }

  return { add, updateQty, remove, clear, count, subtotal, totals, applyCoupon, removeCoupon, renderDrawer, renderBadge, open, close, detailedLines };
})();
