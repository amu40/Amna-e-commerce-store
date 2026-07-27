/* ============================================================
   wishlist.js — saved items (localStorage-persisted)
   ============================================================ */
const Wishlist = (() => {
  const KEY = 'wishlist';

  function getIds() { return Storage.get(KEY, []); }
  function saveIds(ids) { Storage.set(KEY, ids); renderBadge(); }

  function has(id) { return getIds().includes(Number(id)); }

  function toggle(id) {
    id = Number(id);
    let ids = getIds();
    if (ids.includes(id)) {
      ids = ids.filter(i => i !== id);
      Utils.toast('Removed from wishlist', 'fa-regular fa-heart');
    } else {
      ids.push(id);
      Utils.toast('Saved to wishlist', 'fa-solid fa-heart');
    }
    saveIds(ids);
    document.querySelectorAll(`.p-wish[data-id="${id}"]`).forEach(b => b.classList.toggle('active', has(id)));
    renderDrawer();
    return has(id);
  }

  function moveToCart(id) {
    const product = Products.byId(id);
    if (!product) return;
    Cart.add(id, product.sizes[0], 1);
    saveIds(getIds().filter(i => i !== Number(id)));
    renderDrawer();
  }

  function items() { return getIds().map(id => Products.byId(id)).filter(Boolean); }

  function renderBadge() {
    Utils.qsa('.wishlist-badge').forEach(b => b.textContent = getIds().length);
  }

  function renderDrawer() {
    const body = Utils.qs('#wishlistDrawerBody');
    if (!body) return;
    const list = items();
    if (!list.length) {
      body.innerHTML = `<div class="drawer-empty"><i class="fa-regular fa-heart"></i>Your wishlist is empty.<br><br><a href="shop.html" class="btn-outline-ink btn-sm">Explore Collection</a></div>`;
      return;
    }
    body.innerHTML = list.map(p => `
      <div class="cart-line">
        <img src="${p.image}" alt="${p.name}">
        <div class="cart-line-info">
          <p class="name">${p.name}</p>
          <p class="meta">${Utils.formatPKR(p.price)}</p>
          <button class="btn-ink btn-sm" data-move="${p.id}">Move to Bag</button>
        </div>
        <div class="cart-line-price">
          <button class="remove-line" data-remove="${p.id}"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>`).join('');
    body.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => moveToCart(b.dataset.move)));
    body.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', () => { toggle(b.dataset.remove); }));
  }

  function open() {
    Utils.qs('#wishlistDrawer')?.classList.add('open');
    Utils.qs('#drawerOverlay')?.classList.add('open');
  }
  function close() {
    Utils.qs('#wishlistDrawer')?.classList.remove('open');
    if (!Utils.qs('#cartDrawer')?.classList.contains('open')) {
      Utils.qs('#drawerOverlay')?.classList.remove('open');
    }
  }

  return { toggle, has, moveToCart, items, renderBadge, renderDrawer, open, close };
})();
