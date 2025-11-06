/* js/cart.js — carrito sencillo usando localStorage */
(function () {
  const STORAGE_KEY = 'lb_cart';

  // DOM
  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCartBtn = document.getElementById('closeCart');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartTotalEl = document.getElementById('cartTotal');
  const clearCartBtn = document.getElementById('clearCart');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // helpers
  function readCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }
  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  function formatCurrency(n) {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);
  }

  function parsePrice(text) {
    // recibe "$1.200" o "1200" etc -> devuelve número
    if (!text) return 0;
    const nums = text.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
    const v = parseFloat(nums);
    return isNaN(v) ? 0 : v;
  }

  // Add to cart button listener (delegation)
  document.addEventListener('click', function (e) {
    const btn = e.target.closest && e.target.closest('.btn-comprar');
    if (!btn) return;
    // we find data from DOM: nearest article/menu-item
    const itemEl = btn.closest('.menu-item') || btn.closest('article');
    if (!itemEl) return;

    const nameEl = itemEl.querySelector('h3') || itemEl.querySelector('figcaption') || itemEl.querySelector('h4');
    const priceEl = itemEl.querySelector('.price') || itemEl.querySelector('.price-text') || itemEl.querySelector('p strong') || itemEl.querySelector('p');
    const imgEl = itemEl.querySelector('img');

    const name = nameEl ? nameEl.textContent.trim() : (btn.dataset.name || 'Producto');
    // try to get price from dataset or text
    let price = 0;
    if (btn.dataset.price) price = parseFloat(btn.dataset.price);
    else if (itemEl.dataset.price) price = parseFloat(itemEl.dataset.price);
    else if (priceEl) price = parsePrice(priceEl.textContent);
    else price = 0;

    const img = (imgEl && imgEl.src) ? imgEl.src : '';

    addToCart({ id: Date.now() + Math.random().toString(36).slice(2,7), name, price, qty: 1, img });
    // open sidebar for feedback
    openCart();
    // small visual feedback
    btn.animate([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 160 });
  });

  function addToCart(product) {
    const cart = readCart();
    // if product name already exists, increase qty
    const existing = cart.find(i => i.name === product.name);
    if (existing) {
      existing.qty += product.qty || 1;
    } else {
      cart.push(product);
    }
    saveCart(cart);
  }

  function updateCartUI() {
    const cart = readCart();
    const count = cart.reduce((s, it) => s + (it.qty || 0), 0);
    cartCount.textContent = count;
    // render items
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p style="color:#666">No hay productos en el carrito.</p>';
    } else {
      cart.forEach(item => {
        subtotal += (item.price || 0) * (item.qty || 1);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
          <img src="${item.img}" alt="${escapeHtml(item.name)}">
          <div class="info">
            <h4>${escapeHtml(item.name)}</h4>
            <p>${formatCurrency(item.price)}</p>
            <div class="qty-controls">
              <button class="qty-decrease" data-id="${item.id}">-</button>
              <span class="qty">${item.qty}</span>
              <button class="qty-increase" data-id="${item.id}">+</button>
              <button class="remove-item" data-id="${item.id}" style="margin-left:8px;color:${getComputedStyle(document.documentElement).getPropertyValue('--color-resalte') || '#d62828'};background:none;border:none;cursor:pointer">Eliminar</button>
            </div>
          </div>
        `;
        cartItemsContainer.appendChild(itemDiv);
      });
    }
    cartSubtotalEl.textContent = formatCurrency(subtotal);
    // in this simple demo total = subtotal (no shipping/taxes)
    cartTotalEl.textContent = formatCurrency(subtotal);
  }

  // escape helper
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m];
    });
  }

  // qty & remove handlers
  cartItemsContainer.addEventListener('click', function (e) {
    const inc = e.target.closest('.qty-increase');
    const dec = e.target.closest('.qty-decrease');
    const rem = e.target.closest('.remove-item');
    if (!inc && !dec && !rem) return;

    const id = (inc || dec || rem).dataset.id;
    const cart = readCart();
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;

    if (inc) cart[idx].qty += 1;
    if (dec) {
      cart[idx].qty = Math.max(1, cart[idx].qty - 1);
    }
    if (rem) {
      cart.splice(idx, 1);
    }
    saveCart(cart);
  });

  // open/close
  function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('show');
    cartSidebar.setAttribute('aria-hidden', 'false');
    cartOverlay.setAttribute('aria-hidden', 'false');
    updateCartUI();
  }
  function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('show');
    cartSidebar.setAttribute('aria-hidden', 'true');
    cartOverlay.setAttribute('aria-hidden', 'true');
  }

  cartBtn && cartBtn.addEventListener('click', openCart);
  closeCartBtn && closeCartBtn.addEventListener('click', closeCart);
  cartOverlay && cartOverlay.addEventListener('click', closeCart);

  // clear
  clearCartBtn && clearCartBtn.addEventListener('click', function () {
    if (!confirm('Vaciar el carrito?')) return;
    saveCart([]);
    closeCart();
  });

  // checkout
  checkoutBtn && checkoutBtn.addEventListener('click', function () {
    const cart = readCart();
    if (!cart.length) {
      alert('El carrito está vacío.');
      return;
    }
    // Demo behavior: guardamos el pedido en localStorage y redirigimos a contacto.html
    localStorage.setItem('lb_lastOrder', JSON.stringify({ date: new Date().toISOString(), items: cart }));
    // opcional: si querés enviar al formulario de contacto con datos, podés prellenar campos en contacto.html
    alert('Pedido guardado. Te llevamos al formulario para completar tus datos.');
    // vaciamos carrito (o comentar si querés conservar)
    saveCart([]);
    window.location.href = 'contacto.html';
  });

  // on load
  document.addEventListener('DOMContentLoaded', function () {
    updateCartUI();
  });
})();
