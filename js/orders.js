/* ============================================================
   orders.js — order history + simulated shipment tracking
   ============================================================ */
const Orders = (() => {
  const KEY = 'orders';
  const STEPS = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

  function getAll() { return Storage.get(KEY, []); }
  function saveAll(o) { Storage.set(KEY, o); }

  function create({ items, totals, method, address }) {
    const orderNo = 'ZN-' + Math.floor(100000 + Math.random() * 899999);
    const order = {
      orderNo,
      items: items.map(l => ({ id: l.product.id, name: l.product.name, image: l.product.image, size: l.size, qty: l.qty, price: l.product.price })),
      totals,
      method,
      email: Auth.currentUser()?.email || '',
      placedAt: Date.now(),
      // simulate a plausible current step based on elapsed demo time (always "Processing" fresh, but if revisited later would progress)
    };
    const all = getAll();
    all.unshift(order);
    saveAll(all);
    return order;
  }

  function byOrderNo(orderNo) {
    return getAll().find(o => o.orderNo.toLowerCase() === String(orderNo).toLowerCase().trim());
  }

  function latest() {
    const all = getAll();
    return all.length ? all[0] : null;
  }

  // deterministic "current step" based on how long ago the order was placed (demo simulation)
  function currentStepIndex(order) {
    const minsElapsed = (Date.now() - order.placedAt) / 60000;
    if (minsElapsed < 1) return 0;
    if (minsElapsed < 3) return 1;
    if (minsElapsed < 6) return 2;
    if (minsElapsed < 10) return 3;
    return 4;
  }

  function estimatedDelivery(fromDate = new Date(), minDays = 3, maxDays = 5) {
    const min = new Date(fromDate); min.setDate(min.getDate() + minDays);
    const max = new Date(fromDate); max.setDate(max.getDate() + maxDays);
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(min)} – ${fmt(max)}`;
  }

  return { create, byOrderNo, latest, getAll, currentStepIndex, estimatedDelivery, STEPS };
})();
