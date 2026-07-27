/* ============================================================
   utils.js — shared helper functions (no dependencies)
   ============================================================ */
const Utils = (() => {

  function formatPKR(amount) {
    return 'Rs ' + Math.round(amount).toLocaleString('en-PK');
  }

  function debounce(fn, wait = 300) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  function qs(sel, ctx = document) { return ctx.querySelector(sel); }
  function qsa(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function starString(rating) {
    const full = Math.round(rating);
    return '★★★★★☆☆☆☆☆'.slice(5 - full, 10 - full);
  }

  function slugify(str) {
    return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

  // simple seeded pseudo-random for deterministic "random-looking" data
  function seededRandom(seed) {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function pick(arr, seed) { return arr[Math.floor(seededRandom(seed) * arr.length)]; }

  function observeReveal(root = document) {
    const items = qsa('.reveal, .reveal-scale', root);
    if (!items.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(i => io.observe(i));
  }

  function toast(message, icon = 'fa-solid fa-check') {
    let wrap = qs('.toast-wrap');
    if (!wrap) {
      wrap = el('<div class="toast-wrap"></div>');
      document.body.appendChild(wrap);
    }
    const item = el(`<div class="toast-item"><i class="${icon}"></i><span>${message}</span></div>`);
    wrap.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateX(30px)';
      item.style.transition = 'all .3s ease';
      setTimeout(() => item.remove(), 300);
    }, 2600);
  }

  return { formatPKR, debounce, qs, qsa, el, starString, slugify, getParam, clamp, capitalize, seededRandom, pick, observeReveal, toast };
})();
