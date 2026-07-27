/* ============================================================
   search.js — live search, suggestions, recent searches
   ============================================================ */
const Search = (() => {
  const RECENT_KEY = 'recentSearches';
  const MAX_RECENT = 6;

  function getRecent() { return Storage.get(RECENT_KEY, []); }
  function addRecent(term) {
    if (!term || term.trim().length < 2) return;
    let recent = getRecent().filter(t => t.toLowerCase() !== term.toLowerCase());
    recent.unshift(term.trim());
    recent = recent.slice(0, MAX_RECENT);
    Storage.set(RECENT_KEY, recent);
  }
  function clearRecent() { Storage.set(RECENT_KEY, []); }

  function query(term) {
    const t = term.trim().toLowerCase();
    if (!t) return [];
    return Products.all().filter(p =>
      p.name.toLowerCase().includes(t) ||
      p.categoryName.toLowerCase().includes(t) ||
      p.material.toLowerCase().includes(t) ||
      p.color.toLowerCase().includes(t) ||
      p.sku.toLowerCase().includes(t)
    );
  }

  function renderPanel(term) {
    const resultsEl = Utils.qs('#searchResults');
    const suggestEl = Utils.qs('#searchSuggestRow');
    if (!resultsEl) return;

    if (!term || !term.trim()) {
      resultsEl.innerHTML = '';
      const recent = getRecent();
      suggestEl.innerHTML = `
        ${recent.length ? `<span style="width:100%;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:4px;">Recent Searches</span>` +
          recent.map(r => `<button class="chip" data-term="${r}">${r}</button>`).join('') : ''}
        <span style="width:100%;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft);margin:${recent.length?'12px':'0'} 0 4px;">Popular</span>
        ${['Necklaces','Rings','Bridal Sets','Diamond','Gold Earrings'].map(r => `<button class="chip" data-term="${r}">${r}</button>`).join('')}
      `;
      Utils.qsa('.chip', suggestEl).forEach(c => c.addEventListener('click', () => {
        Utils.qs('#searchInput').value = c.dataset.term;
        renderPanel(c.dataset.term);
      }));
      return;
    }

    suggestEl.innerHTML = '';
    const results = query(term).slice(0, 8);
    resultsEl.innerHTML = results.length ? results.map(p => `
      <div class="search-mini-card" data-id="${p.id}">
        <img src="${p.image}" alt="${p.name}">
        <p>${p.categoryName}</p>
        <b>${p.name}</b><br>
        <span style="font-size:12.5px;">${Utils.formatPKR(p.price)}</span>
      </div>`).join('') : `<div class="empty-state" style="grid-column:1/-1;padding:40px 0;"><i class="fa-solid fa-magnifying-glass"></i>No results for "${term}"</div>`;

    Utils.qsa('.search-mini-card', resultsEl).forEach(c => c.addEventListener('click', () => {
      addRecent(term);
      window.location.href = `product.html?id=${c.dataset.id}`;
    }));
  }

  return { query, addRecent, getRecent, clearRecent, renderPanel };
})();
