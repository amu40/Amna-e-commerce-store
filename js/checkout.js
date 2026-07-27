/* ============================================================
   checkout.js — payment method selection + order placement
   (frontend simulation only — no real payment gateway)
   ============================================================ */
const Checkout = (() => {
  let selectedMethod = 'card';

  function fieldsHTML() {
    return `
      <div class="pay-fields" id="fieldsCard">
        <div class="form-field" style="margin-bottom:0;">
          <label>Card Number</label>
          <input type="text" id="ccNumber" maxlength="19" placeholder="4242 4242 4242 4242">
        </div>
        <div class="row2">
          <div class="form-field"><label>Expiry</label><input type="text" id="ccExpiry" maxlength="5" placeholder="MM/YY"></div>
          <div class="form-field"><label>CVV</label><input type="text" id="ccCvv" maxlength="3" placeholder="123"></div>
        </div>
      </div>
      <div class="pay-fields" id="fieldsJazzcash">
        <div class="form-field" style="margin-bottom:0;">
          <label>JazzCash Mobile Number</label>
          <input type="text" id="jcNumber" maxlength="11" placeholder="03XXXXXXXXX">
        </div>
      </div>
      <div class="pay-fields" id="fieldsEasypaisa">
        <div class="form-field" style="margin-bottom:0;">
          <label>Easypaisa Mobile Number</label>
          <input type="text" id="epNumber" maxlength="11" placeholder="03XXXXXXXXX">
        </div>
      </div>
      <div class="pay-fields" id="fieldsCod">
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0;"><i class="fa-solid fa-circle-info"></i> Pay in cash when your order is delivered. A confirmation call may be made before dispatch.</p>
      </div>`;
  }

  function render() {
    const box = Utils.qs('#checkoutBox');
    const t = Cart.totals();
    selectedMethod = 'card';
    box.innerHTML = `
      <button class="qv-close" id="checkoutCloseBtn" style="position:absolute;top:14px;right:14px;"><i class="fa-solid fa-xmark"></i></button>
      <div class="checkout-head">
        <span class="eyebrow">Secure Checkout</span>
        <h3>Complete Your Order</h3>
        <p>${Cart.detailedLines().length} item(s) · Choose a payment method</p>
      </div>
      <div class="checkout-summary">
        <div class="sum-row"><span>Subtotal</span><span>${Utils.formatPKR(t.sub)}</span></div>
        ${t.discount ? `<div class="sum-row"><span>Discount</span><span>−${Utils.formatPKR(t.discount)}</span></div>` : ''}
        <div class="sum-row"><span>Shipping</span><span>${t.shipping===0?'Free':Utils.formatPKR(t.shipping)}</span></div>
        <div class="sum-row total"><span>Total</span><span>${Utils.formatPKR(t.grand)}</span></div>
      </div>
      <div class="pay-methods" id="payMethods">
        <label class="pay-method active" data-method="card">
          <input type="radio" name="paymethod" value="card" checked><i class="fa-regular fa-credit-card"></i><span class="pm-name">Credit / Debit Card</span><i class="fa-brands fa-cc-visa"></i>
        </label>
        <label class="pay-method" data-method="jazzcash">
          <input type="radio" name="paymethod" value="jazzcash"><i class="fa-solid fa-mobile-screen-button"></i><span class="pm-name">JazzCash</span>
        </label>
        <label class="pay-method" data-method="easypaisa">
          <input type="radio" name="paymethod" value="easypaisa"><i class="fa-solid fa-wallet"></i><span class="pm-name">Easypaisa</span>
        </label>
        <label class="pay-method" data-method="cod">
          <input type="radio" name="paymethod" value="cod"><i class="fa-solid fa-truck"></i><span class="pm-name">Cash on Delivery</span>
        </label>
      </div>
      ${fieldsHTML()}
      <button class="btn-gold btn-block" id="placeOrderBtn">Place Order · ${Utils.formatPKR(t.grand)}</button>
    `;

    Utils.qs('#checkoutCloseBtn').addEventListener('click', close);
    Utils.qsa('.pay-method', box).forEach(m => m.addEventListener('click', () => {
      Utils.qsa('.pay-method', box).forEach(x => x.classList.remove('active'));
      m.classList.add('active');
      m.querySelector('input').checked = true;
      selectedMethod = m.dataset.method;
      showFields();
    }));
    Utils.qs('#ccNumber')?.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
    });
    Utils.qs('#ccExpiry')?.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g,'').slice(0,4);
      if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2);
      e.target.value = v;
    });
    Utils.qs('#ccCvv')?.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g,'').slice(0,3); });
    Utils.qs('#placeOrderBtn').addEventListener('click', handlePlaceOrder);
    showFields();
  }

  function showFields() {
    Utils.qsa('.pay-fields').forEach(f => f.classList.remove('active'));
    const map = { card:'fieldsCard', jazzcash:'fieldsJazzcash', easypaisa:'fieldsEasypaisa', cod:'fieldsCod' };
    Utils.qs('#'+map[selectedMethod])?.classList.add('active');
  }

  function validate() {
    if (selectedMethod === 'card') {
      const num = (Utils.qs('#ccNumber').value || '').replace(/\s/g,'');
      const exp = Utils.qs('#ccExpiry').value || '';
      const cvv = Utils.qs('#ccCvv').value || '';
      if (num.length !== 16) return 'Please enter a valid 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(exp)) return 'Please enter a valid expiry date (MM/YY).';
      if (cvv.length !== 3) return 'Please enter a valid 3-digit CVV.';
    }
    if (selectedMethod === 'jazzcash') {
      const num = Utils.qs('#jcNumber').value || '';
      if (!/^03\d{9}$/.test(num)) return 'Please enter a valid JazzCash number (03XXXXXXXXX).';
    }
    if (selectedMethod === 'easypaisa') {
      const num = Utils.qs('#epNumber').value || '';
      if (!/^03\d{9}$/.test(num)) return 'Please enter a valid Easypaisa number (03XXXXXXXXX).';
    }
    return null;
  }

  function handlePlaceOrder() {
    if (!Cart.detailedLines().length) { Utils.toast('Your bag is empty', 'fa-solid fa-circle-exclamation'); return; }
    const err = validate();
    if (err) { Utils.toast(err, 'fa-solid fa-circle-exclamation'); return; }

    const box = Utils.qs('#checkoutBox');
    box.innerHTML = `
      <div class="checkout-processing">
        <div class="spin-lg"></div>
        <p style="color:var(--ink-soft);font-size:13.5px;">Processing your payment securely…</p>
      </div>`;

    setTimeout(() => {
      const order = Orders.create({
        items: Cart.detailedLines(),
        totals: Cart.totals(),
        method: methodLabel(selectedMethod),
      });
      box.innerHTML = `
        <div class="checkout-success">
          <i class="fa-solid fa-circle-check"></i>
          <h3>Order Placed!</h3>
          <p>Thank you for shopping with Zeenat Fine Jewellery.</p>
          <div class="order-no">Order #${order.orderNo}</div>
          <p>${Utils.formatPKR(order.totals.grand)} paid via ${order.method} · Arriving ${Orders.estimatedDelivery()}</p>
          <div style="display:flex;gap:10px;margin-top:18px;">
            <button class="btn-ink btn-sm" id="viewEmailBtn" style="flex:1;">Preview Email</button>
            <button class="btn-ink btn-sm" id="trackOrderBtn" style="flex:1;">Track Order</button>
          </div>
          <button class="btn-gold btn-block" id="checkoutDoneBtn" style="margin-top:12px;">Continue Shopping</button>
        </div>`;
      Cart.clear();
      Cart.removeCoupon();
      Utils.qs('#checkoutDoneBtn').addEventListener('click', () => { close(); window.location.href = 'shop.html'; });
      Utils.qs('#viewEmailBtn').addEventListener('click', () => showEmailPreview(order));
      Utils.qs('#trackOrderBtn').addEventListener('click', () => { close(); window.location.href = 'track-order.html?order=' + order.orderNo; });
    }, 1400);
  }

  function showEmailPreview(order) {
    const box = Utils.qs('#checkoutBox');
    box.innerHTML = `
      <button class="qv-close" id="checkoutCloseBtn" style="position:absolute;top:14px;right:14px;"><i class="fa-solid fa-xmark"></i></button>
      <div class="email-preview">
        <div class="ep-head">
          <span style="font-family:var(--font-display);font-size:22px;">ZEE<span style="color:var(--gold-pale);">NAT</span></span>
          <p style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;margin:8px 0 0;opacity:.8;">Order Confirmation</p>
        </div>
        <div class="ep-body">
          <h4>Thank you, ${(Auth.currentUser()?.name || 'Valued Customer').split(' ')[0]}!</h4>
          <p>Your order <b>#${order.orderNo}</b> has been confirmed and is being prepared with care. Here's a summary:</p>
          ${order.items.map(it => `
            <div class="ep-item">
              <img src="${it.image}" alt="${it.name}">
              <div style="flex:1;">
                <div style="font-size:12.5px;">${it.name}</div>
                <div style="font-size:11px;color:var(--ink-soft);">Size ${it.size} · Qty ${it.qty}</div>
              </div>
              <b style="font-size:12.5px;">${Utils.formatPKR(it.price * it.qty)}</b>
            </div>`).join('')}
          <p style="margin-top:14px;"><b>Total Paid:</b> ${Utils.formatPKR(order.totals.grand)} (${order.method})<br>
          <b>Estimated Delivery:</b> ${Orders.estimatedDelivery()}</p>
        </div>
        <div class="ep-footer">This is a simulated email preview · sent to ${order.email || 'your inbox'}</div>
      </div>
      <button class="btn-outline-ink btn-block" id="backToSuccessBtn" style="margin-top:18px;">Back</button>
    `;
    Utils.qs('#checkoutCloseBtn').addEventListener('click', close);
    Utils.qs('#backToSuccessBtn').addEventListener('click', () => {
      Utils.qs('#checkoutBox').innerHTML = '';
      close();
    });
  }

  function methodLabel(m) {
    return { card:'Card', jazzcash:'JazzCash', easypaisa:'Easypaisa', cod:'Cash on Delivery' }[m] || m;
  }

  function open() {
    if (!Cart.detailedLines().length) { Utils.toast('Your bag is empty', 'fa-solid fa-circle-exclamation'); return; }
    if (!Auth.isLoggedIn()) {
      Utils.toast('Please sign in to checkout', 'fa-solid fa-lock');
      setTimeout(() => window.location.href = 'login.html', 700);
      return;
    }
    Cart.close(); Wishlist.close();
    render();
    Utils.qs('#checkoutModal').classList.add('open');
  }
  function close() { Utils.qs('#checkoutModal')?.classList.remove('open'); }

  return { open, close };
})();
