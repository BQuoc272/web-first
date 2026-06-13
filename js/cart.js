/* ── Trạm Gear — Cart (localStorage) ── */
const TramGearCart = {
  items: [],
  drawerCreated: false,

  init() {
    this.items = JSON.parse(localStorage.getItem('tramgear_cart') || '[]');
    this.createDrawer();
    this.bindEvents();
    this.updateBadge();
  },

  createDrawer() {
    if (this.drawerCreated) return;

    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    overlay.id = 'cart-overlay';
    overlay.addEventListener('click', () => this.closeDrawer());

    const drawer = document.createElement('div');
    drawer.className = 'cart-drawer';
    drawer.id = 'cart-drawer';
    drawer.innerHTML = `
      <div class="cart-drawer-header">
        <h3>🛒 Giỏ hàng</h3>
        <button class="cart-close" id="cart-close-btn">✕</button>
      </div>
      <div class="cart-items" id="cart-items"></div>
      <div class="cart-footer" id="cart-footer">
        <div class="cart-total">
          <span class="cart-total-label">Tổng cộng</span>
          <span class="cart-total-price" id="cart-total">0₫</span>
        </div>
        <button class="cart-checkout" onclick="TramGearCart.checkout()">
          Đặt hàng qua Zalo →
        </button>
        <button class="cart-clear" onclick="TramGearCart.clearAll()">
          Xóa tất cả
        </button>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    document.getElementById('cart-close-btn').addEventListener('click', () => this.closeDrawer());

    this.drawerCreated = true;
    this.render();
  },

  bindEvents() {
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn && !cartBtn.dataset.bound) {
      cartBtn.addEventListener('click', () => this.toggleDrawer());
      cartBtn.dataset.bound = 'true';
    }

    if (!document.body.dataset.cartDelegated) {
      document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-btn');
        if (btn) {
          e.preventDefault();
          e.stopPropagation();
          this.addFromCard(btn);
        }
      });
      document.body.dataset.cartDelegated = 'true';
    }
  },

  addFromCard(btn) {
    const card = btn.closest('.product-card') || btn.closest('.showcase-card');
    if (!card) return;

    const id    = card.dataset.id;
    const name  = card.dataset.name;
    const price = parseInt(card.dataset.price);
    const icon  = card.dataset.icon || '📦';

    this.addItem(id, name, price, icon);

    // Visual feedback
    btn.classList.add('added');
    btn.textContent = '✓';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.textContent = '+';
    }, 800);
  },

  addItem(id, name, price, icon) {
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      this.items.push({ id, name, price, icon, qty: 1 });
    }
    this.save();
    this.render();
    this.updateBadge();
    this.openDrawer();
  },

  removeItem(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.save();
    this.render();
    this.updateBadge();
  },

  updateQty(id, delta) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) { this.removeItem(id); return; }
    this.save();
    this.render();
    this.updateBadge();
  },

  getTotal()    { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
  getTotalQty() { return this.items.reduce((s, i) => s + i.qty, 0); },
  formatPrice(n){ return n.toLocaleString('vi-VN') + '₫'; },

  save() { localStorage.setItem('tramgear_cart', JSON.stringify(this.items)); },

  render() {
    const container = document.getElementById('cart-items');
    const footer    = document.getElementById('cart-footer');
    if (!container) return;

    if (this.items.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <p>Giỏ hàng trống</p>
          <p style="font-size:12px;margin-top:4px;">Thêm sản phẩm bằng cách bấm nút <b>+</b></p>
        </div>`;
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'block';
    container.innerHTML = this.items.map(item => `
      <div class="cart-item">
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${this.formatPrice(item.price)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="cart-qty-btn" onclick="TramGearCart.updateQty('${item.id}',-1)">−</button>
          <span class="cart-qty">${item.qty}</span>
          <button class="cart-qty-btn" onclick="TramGearCart.updateQty('${item.id}',1)">+</button>
          <button class="cart-item-remove" onclick="TramGearCart.removeItem('${item.id}')">✕</button>
        </div>
      </div>`).join('');

    document.getElementById('cart-total').textContent = this.formatPrice(this.getTotal());
  },

  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const qty = this.getTotalQty();
    badge.textContent = qty;
    badge.classList.toggle('hidden', qty === 0);
  },

  openDrawer() {
    document.getElementById('cart-overlay')?.classList.add('open');
    document.getElementById('cart-drawer')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  closeDrawer() {
    document.getElementById('cart-overlay')?.classList.remove('open');
    document.getElementById('cart-drawer')?.classList.remove('open');
    document.body.style.overflow = '';
  },

  toggleDrawer() {
    const d = document.getElementById('cart-drawer');
    d?.classList.contains('open') ? this.closeDrawer() : this.openDrawer();
  },

  clearAll() {
    this.items = [];
    this.save();
    this.render();
    this.updateBadge();
  },

  checkout() {
    if (this.items.length === 0) return;
    let msg = '🛒 Đơn hàng từ Trạm Gear:\n\n';
    this.items.forEach(i => {
      msg += `• ${i.name} x${i.qty} — ${this.formatPrice(i.price * i.qty)}\n`;
    });
    msg += `\n💰 Tổng: ${this.formatPrice(this.getTotal())}`;
    window.open('https://zalo.me/0989492314', '_blank');
  }
};

/* ── Filter products ── */
function filterProducts(btn, filterValue) {
  const parent = btn.closest('.filter-tabs');
  parent.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  const section = parent.closest('.section');
  const grid = section.querySelector('.product-grid');
  const cards = grid.querySelectorAll('.product-card');
  let visible = 0;

  cards.forEach(card => {
    if (filterValue === 'all') {
      card.classList.remove('card-hidden');
      visible++;
    } else {
      const tags = (card.dataset.tags || '').split(',');
      if (tags.includes(filterValue)) {
        card.classList.remove('card-hidden');
        visible++;
      } else {
        card.classList.add('card-hidden');
      }
    }
  });

  let noRes = grid.querySelector('.no-results');
  if (visible === 0) {
    if (!noRes) {
      noRes = document.createElement('div');
      noRes.className = 'no-results';
      noRes.textContent = 'Không tìm thấy sản phẩm phù hợp';
      grid.appendChild(noRes);
    }
    noRes.style.display = 'block';
  } else if (noRes) {
    noRes.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', () => TramGearCart.init());
