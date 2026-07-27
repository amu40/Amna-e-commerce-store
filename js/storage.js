/* ============================================================
   storage.js — namespaced localStorage wrapper
   ============================================================ */
const Storage = (() => {
  const NS = 'zeenat_';

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(NS + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      console.warn('Storage.get failed', key, e);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('Storage.set failed', key, e);
      return false;
    }
  }

  function remove(key) { localStorage.removeItem(NS + key); }

  return { get, set, remove };
})();
