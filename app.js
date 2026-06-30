/* ═══════════════════════════════════════════════════════════
   BusqueBuy — Frontend App
   ═══════════════════════════════════════════════════════════ */

const PLATFORMS = {
  amazon: '🛒 Amazon', shopee: '🧡 Shopee', hotmart: '🔥 Hotmart',
  monetizze: '💳 Monetizze', eduzz: '⚡ Eduzz', mercadolivre: '💛 Mercado Livre',
  aliexpress: '🌍 AliExpress', outro: '🔗 Link Externo'
};
const EMOJIS = ['📱','💻','🎧','📷','⌚','🎮','📚','💪','🌿','👟','🛍️','💄','🍕','☕','🧴','🏠','✈️','🎨','🎵','💡','🔧','📦','🛒','💰','🎁','🌟','🏆','💎','🔊','📺','🪑','🍳','✨','📈','👕','🧢','🕶️','⚽'];

// ─────────────── STATE ───────────────
const State = {
  products: [],
  categories: [],
  banners: [],
  settings: {},
  favorites: JSON.parse(localStorage.getItem('bb_favs') || '[]'),
  filter: 'todos',
  search: '',
  sort: 'recent',
  token: localStorage.getItem('bb_token') || null,
  admin: null,
  selectedEmoji: '📦',
  editingId: null,
  currentProduct: null,
};

// ─────────────── API ───────────────
const API = {
  async req(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (State.token) headers['Authorization'] = 'Bearer ' + State.token;
    const res = await fetch('/api' + path, { ...opts, headers });
    let data = null;
    try { data = await res.json(); } catch {}
    if (!res.ok) throw new Error((data && data.error) || 'Erro na requisição');
    return data;
  },
  get(p) { return this.req(p); },
  post(p, body) { return this.req(p, { method: 'POST', body: JSON.stringify(body || {}) }); },
  put(p, body) { return this.req(p, { method: 'PUT', body: JSON.stringify(body || {}) }); },
  del(p) { return this.req(p, { method: 'DELETE' }); },
};

// ─────────────── HELPERS ───────────────
const fmt = (n) => Number(n).toFixed(2).replace('.', ',');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const discPct = (p) => p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : null;
const $ = (sel) => document.querySelector(sel);

function toast(msg, type = 'success') {
  const t = $('#toast');
  t.className = 'toast' + (type === 'error' ? ' error' : '');
  t.innerHTML = `<i class="fas fa-${type === 'error' ? 'circle-exclamation' : 'circle-check'}"></i> ${esc(msg)}`;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

function copyToClipboard(text, msg) {
  navigator.clipboard.writeText(text).then(() => toast(msg || 'Copiado!')).catch(() => {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove(); toast(msg || 'Copiado!');
  });
}

function starHtml(rating) {
  if (!rating) return '';
  const full = Math.floor(rating), half = rating - full >= 0.5;
  let s = '';
  for (let i = 0; i < full; i++) s += '<i class="fas fa-star"></i>';
  if (half) s += '<i class="fas fa-star-half-stroke"></i>';
  for (let i = Math.ceil(rating); i < 5; i++) s += '<i class="far fa-star"></i>';
  return s;
}

// ─────────────── INIT ───────────────
document.addEventListener('DOMContentLoaded', init);

async function init() {
  applyTheme(localStorage.getItem('bb_theme') || 'dark');
  await loadData();
  renderShell();
  await checkAuth();
  handleRoute();
  window.addEventListener('popstate', handleRoute);
}

async function loadData() {
  try {
    const [products, categories, banners, settings] = await Promise.all([
      API.get('/products'),
      API.get('/categories'),
      API.get('/banners'),
      API.get('/settings'),
    ]);
    State.products = products || [];
    State.categories = categories || [];
    State.banners = banners || [];
    State.settings = settings || {};
  } catch (e) {
    console.warn('API indisponível, carregando dados locais...', e.message);
    await loadLocalData();
   }
}

async function loadLocalData() {
  try {
    const res = await fetch('/data/products.json');
    if (res.ok) {
      State.products = await res.json();
    }
  } catch (e) {
    console.error('Erro ao carregar produtos locais', e);
  }
  const counts = {};
  State.products.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
  State.categories = [
    { name: 'Tecnologia', icon: '💻', product_count: counts['Tecnologia'] || 0 },
    { name: 'Eletrônicos', icon: '📱', product_count: counts['Eletronicos'] || 0 },
    { name: 'Moda', icon: '👟', product_count: counts['Moda'] || 0 },
    { name: 'Fitness', icon: '💪', product_count: counts['Fitness'] || 0 },
    { name: 'Casa', icon: '🏠', product_count: counts['Casa'] || 0 },
    { name: 'Beleza', icon: '💄', product_count: counts['Beleza'] || 0 },
    { name: 'Brinquedos', icon: '🧸', product_count: counts['Brinquedos'] || 0 },
  ];
  State.banners = [];
  State.settings = {
    store_name: 'BusqueBuy',
    hero_tag: 'Links de afiliado verificados',
    hero_title: 'Os melhores produtos com os <em>melhores preços</em>',
    hero_subtitle: 'Celulares e smartphones com ofertas imperdíveis do Mercado Livre.',
    footer_text: 'Links de afiliado verificados · Preços reais · Compra segura',
  };
}

async function checkAuth() {
  if (!State.token) return;
  try {
    const r = await API.get('/auth/me');
    if (r.authenticated) State.admin = r.admin;
    else { State.token = null; localStorage.removeItem('bb_token'); }
  } catch { State.token = null; localStorage.removeItem('bb_token'); }
  renderShell();
}

function handleRoute() {
  const params = new URLSearchParams(location.search);
  const pid = params.get('p');
  const cat = params.get('c');
  if (location.pathname === '/admin') {
    document.title = 'Painel Administrativo | BusqueBuy';
    if (State.admin) renderAdminPage('dashboard');
    else renderAdminLogin();
    return;
  } else if (cat) {
    if (State.currentProduct) closeProductSilent();
    State.filter = cat;
    State.search = '';
    document.title = cat + ' - Produtos e Ofertas | BusqueBuy';
    renderShell();
  } else if (pid) {
    const p = State.products.find(x => String(x.id) === String(pid));
    if (p) { document.title = p.name + ' | BusqueBuy'; openProduct(p, false); }
  } else {
    document.title = 'BusqueBuy - Os melhores produtos com os melhores preços';
    if (State.currentProduct) closeProductSilent();
  }
}

// ═══════════════════════════════════════════════
//  RENDER SHELL (nav + home + footer + bottom nav)
// ═══════════════════════════════════════════════
function renderShell() {
  document.body.style.overflow = '';
  const storeName = State.settings.store_name || 'BusqueBuy';
  const favCount = State.favorites.length;
  $('#app').innerHTML = `
    <nav>
      <div class="nav-inner">
        <div class="logo" onclick="handleLogoClick(event)" style="cursor:pointer"><i class="fas fa-cart-shopping"></i> ${esc(storeName.replace('Buy', ''))}<span>${storeName.includes('Buy') ? 'Buy' : ''}</span></div>
        <div class="nav-cats">
          <a onclick="scrollTo('#catBar')" style="cursor:pointer;color:var(--text);font-weight:600;font-size:14px"><i class="fas fa-grip"></i> Categorias</a>
        </div>
        <div class="nav-search">
          <i class="fas fa-magnifying-glass"></i>
          <input type="text" id="searchInput" placeholder="Buscar produtos, marcas e muito mais..." oninput="onSearch(this.value)">
        </div>
        <div class="nav-right">
          <button class="btn-icon" onclick="toggleTheme()" title="Tema" id="themeBtn"><i class="fas fa-moon"></i></button>
          <button class="btn-icon" onclick="showFavorites()" title="Favoritos"><i class="fas fa-heart"></i>${favCount ? `<span class="badge-count">${favCount}</span>` : ''}</button>
        </div>
      </div>
      <div class="mobile-search-wrap">
        <div class="nav-search">
          <i class="fas fa-magnifying-glass"></i>
          <input type="text" id="searchInputMobile" placeholder="Buscar produtos..." oninput="onSearch(this.value)">
        </div>
      </div>
    </nav>
    ${(!State.filter || State.filter === 'todos') && !State.search ? renderCatBar() : ''}
    ${(!State.filter || State.filter === 'todos') && !State.search ? renderHero() : ''}
    <main class="container" id="mainContent">
      ${renderHomeSections()}
    </main>
    ${renderFooter()}
    ${renderBottomNav()}
  `;
  document.addEventListener('click', closeCatsMenuOutside);
}

function renderHero() {
  const s = State.settings;
  const featured = State.products.filter(p => p.featured).slice(0, 1)[0] || State.products[0];
  const tag = s.hero_tag || 'Links de afiliado verificados';
  const title = s.hero_title || 'Os melhores produtos com os <em>melhores preços</em>';
  const subtitle = s.hero_subtitle || 'Produtos selecionados das melhores marcas com ofertas imperdíveis.';
  let visual = '';
  if (featured) {
    const d = discPct(featured);
    visual = `
      <div class="hero-visual">
        <div class="hero-stage">
          <div class="float-pill fp1"><i class="fas fa-circle-check"></i> Link verificado</div>
          <div class="float-pill fp2"><i class="fas fa-star"></i> Em alta</div>
          <div class="hero-product-card" onclick="openProductById(${featured.id})">
            ${d ? `<div class="hpc-badge">-${d}%</div>` : ''}
            <div class="hpc-img">${featured.image ? `<img src="${esc(featured.image)}" alt="${esc(featured.name)}" onerror="this.style.display='none';this.parentNode.setAttribute('data-fallback','1');this.parentNode.textContent='${esc(featured.emoji)}'">` : featured.emoji}</div>
            <div class="hpc-cat">${esc(featured.category)}</div>
            <div class="hpc-title">${esc(featured.name)}</div>
            <div class="hpc-rating">${starHtml(featured.rating)} <span>(${featured.reviews || 0})</span></div>
            <div class="hpc-price-row">
              <div class="hpc-price">R$ ${fmt(featured.price)}</div>
              ${featured.old_price ? `<div class="hpc-old">R$ ${fmt(featured.old_price)}</div>` : ''}
            </div>
            <div class="hpc-cta"><i class="fas fa-cart-shopping"></i> Comprar agora</div>
          </div>
        </div>
      </div>`;
  }
  return `
    <section class="hero">
      <div>
        <div class="hero-tag"><i class="fas fa-circle-check"></i> ${esc(tag)}</div>
        <h1>${title}</h1>
        <p>${esc(subtitle)}</p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="scrollToProducts()"><i class="fas fa-store"></i> Explorar produtos</button>
          <button class="btn-ghost" onclick="scrollToOffers()"><i class="fas fa-tags"></i> Ver ofertas</button>
        </div>
        <div class="hero-trust">
          <div class="trust-item"><i class="fas fa-shield-halved"></i><div class="ti-text"><strong>Links verificados</strong><span>100% seguro</span></div></div>
          <div class="trust-item"><i class="fas fa-tag"></i><div class="ti-text"><strong>Menores preços</strong><span>Ofertas reais</span></div></div>
          <div class="trust-item"><i class="fas fa-award"></i><div class="ti-text"><strong>Selecionados</strong><span>Qualidade garantida</span></div></div>
        </div>
      </div>
      ${visual}
    </section>`;
}

function renderHomeSections() {
  if (State.search) return `<section class="section" id="allProducts">${renderToolbar('Resultados da busca')}<div class="products-grid" id="productsGrid">${renderProductsList()}</div></section>`;
  if (State.filter !== 'todos') return `
    <section class="section category-page">
      <button class="back-link" onclick="goHome()"><i class="fas fa-arrow-left"></i> Todos os produtos</button>
      ${renderToolbar(State.filter)}
      <div class="products-grid" id="productsGrid">${renderProductsList()}</div>
    </section>`;
  return `
    ${renderPopularSection()}
    ${renderOffersSection()}
    ${renderTrustStrip()}
    <section class="section" id="allProducts">
      ${renderToolbar('Todos os produtos')}
      <div class="products-grid" id="productsGrid">${renderProductsList()}</div>
    </section>
  `;
}

function renderCatBar() {
  if (!State.categories.length) return '';
  return `
    <div class="cat-bar-wrap" id="catBar">
      <div class="cat-bar">
        <button class="cat-bar-btn active" onclick="scrollToProducts()">Todos</button>
        ${State.categories.map(c => `
          <button class="cat-bar-btn" onclick="filterCategory('${esc(c.name)}')">${c.icon} ${esc(c.name)}</button>
        `).join('')}
      </div>
    </div>`;
}

function renderCategoriesSection() {
  if (!State.categories.length) return '';
  return `
    <section class="section" id="categories">
      <div class="section-head">
        <h2><i class="fas fa-grip"></i> Categorias em destaque</h2>
      </div>
      <div class="cats-grid">
        ${State.categories.map(c => `
          <div class="cat-card" onclick="filterCategory('${esc(c.name)}')">
            <div class="cat-icon">${c.icon}</div>
            <div class="cat-name">${esc(c.name)}</div>
            <div class="cat-count">${c.product_count || 0} produtos</div>
          </div>`).join('')}
      </div>
    </section>`;
}

function renderPopularSection() {
  const popular = [...State.products].sort((a, b) => b.clicks - a.clicks).slice(0, 8);
  if (!popular.length) return '';
  return `
    <section class="section">
      <div class="section-head">
        <h2><i class="fas fa-fire"></i> Mais populares</h2>
        <span class="section-link" onclick="scrollToProducts()">Ver todos <i class="fas fa-arrow-right"></i></span>
      </div>
      <div class="products-grid scroll">
        ${popular.map(p => productCard(p)).join('')}
      </div>
    </section>`;
}

function renderOffersSection() {
  const promo = State.products.filter(p => discPct(p) && discPct(p) >= 15).sort((a, b) => discPct(b) - discPct(a)).slice(0, 4);
  let bannersHtml = '';
  if (State.banners.length) {
    bannersHtml = `
      <div class="offers-grid" style="margin-bottom:18px">
        ${State.banners.slice(0, 2).map(b => `
          <div class="offer-banner" style="background:${esc(b.bg_color)}" onclick="${b.link ? `window.open('${esc(b.link)}','_blank')` : ''}">
            <div class="offer-tag">${esc(b.subtitle || 'Oferta especial')}</div>
            <div class="offer-title">${esc(b.title)}</div>
            ${b.price ? `<div class="offer-price">${esc(b.price)}${b.old_price ? `<span class="offer-old">${esc(b.old_price)}</span>` : ''}</div>` : ''}
            <div class="offer-cta">Comprar agora</div>
            <div class="offer-emoji">${b.emoji}</div>
          </div>`).join('')}
      </div>`;
  }
  if (!promo.length && !bannersHtml) return '';
  return `
    <section class="section" id="offers">
      <div class="section-head">
        <h2><i class="fas fa-bolt"></i> Ofertas especiais</h2>
        <span class="section-link" onclick="setSort('discount')">Maiores descontos <i class="fas fa-arrow-right"></i></span>
      </div>
      ${bannersHtml}
      ${promo.length ? `<div class="products-grid scroll">${promo.map(p => productCard(p)).join('')}</div>` : ''}
    </section>`;
}

function renderTrustStrip() {
  return `
    <section class="section">
      <div class="trust-strip">
        <div class="trust-card"><i class="fas fa-shield-halved"></i><div><strong>As melhores marcas</strong><span>Parcerias com lojas confiáveis</span></div></div>
        <div class="trust-card"><i class="fas fa-arrows-rotate"></i><div><strong>Ofertas atualizadas</strong><span>Novos descontos todos os dias</span></div></div>
        <div class="trust-card"><i class="fas fa-lock"></i><div><strong>Compre com segurança</strong><span>Seu clique é protegido</span></div></div>
        <div class="trust-card"><i class="fas fa-headset"></i><div><strong>Suporte dedicado</strong><span>Estamos prontos para ajudar</span></div></div>
      </div>
    </section>`;
}

function renderToolbar(title) {
  const cats = ['todos', ...State.categories.map(c => c.name)];
  return `
    <div class="section-head">
      <h2><i class="fas fa-box-open"></i> ${esc(title)}</h2>
      <div class="toolbar">
        <select class="sort-select" id="sortSelect" onchange="setSort(this.value)">
          <option value="recent"${State.sort === 'recent' ? ' selected' : ''}>Mais recentes</option>
          <option value="price_asc"${State.sort === 'price_asc' ? ' selected' : ''}>Menor preço</option>
          <option value="price_desc"${State.sort === 'price_desc' ? ' selected' : ''}>Maior preço</option>
          <option value="discount"${State.sort === 'discount' ? ' selected' : ''}>Maior desconto</option>
          <option value="clicks"${State.sort === 'clicks' ? ' selected' : ''}>Mais populares</option>
          <option value="rating"${State.sort === 'rating' ? ' selected' : ''}>Melhor avaliados</option>
        </select>
      </div>
    </div>
    <div class="filters" style="margin-bottom:18px">
      ${cats.map(c => `<button class="filter-btn${State.filter === c ? ' active' : ''}" onclick="filterCategory('${esc(c)}')">${c === 'todos' ? 'Todos' : esc(c)}</button>`).join('')}
    </div>`;
}

// ═══════════════════════════════════════════════
//  PRODUCT CARD + LIST
// ═══════════════════════════════════════════════
function productCard(p) {
  const d = discPct(p);
  const isFav = State.favorites.includes(p.id);
  const badgeMap = {
    desconto: ['badge-desconto', d ? `-${d}%` : 'Oferta'],
    novo: ['badge-novo', 'Novo'],
    top: ['badge-top', 'Top'],
    exclusivo: ['badge-exclusivo', 'Exclusivo'],
  };
  let badge = '';
  if (p.badge && badgeMap[p.badge]) badge = `<div class="card-badge ${badgeMap[p.badge][0]}">${badgeMap[p.badge][1]}</div>`;
  else if (d && d >= 15) badge = `<div class="card-badge badge-desconto">-${d}%</div>`;
  else if (p.clicks >= 300) badge = `<div class="card-badge badge-hot">🔥 Hot</div>`;

  return `
    <div class="product-card fade-in" id="card-${p.id}">
      ${badge}
      <div class="card-fav ${isFav ? 'active' : ''}" onclick="toggleFav(${p.id}, this)" title="Favoritar">
        <i class="fa${isFav ? 's' : 'r'} fa-heart"></i>
      </div>
      <div class="card-img" onclick="openProductById(${p.id})">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none';this.parentNode.setAttribute('data-fallback',this.parentNode.textContent);this.parentNode.textContent='${esc(p.emoji)}'">` : p.emoji}
      </div>
      <div class="card-body">
        <div class="card-cat">${esc(p.category)}</div>
        <div class="card-title" onclick="openProductById(${p.id})">${esc(p.name)}</div>
        <div class="card-meta">
          ${p.rating ? `<span class="card-stars">${starHtml(p.rating)}</span><span class="card-rating-num">(${p.reviews || 0})</span>` : '<span class="card-rating-num">Sem avaliações</span>'}
          ${p.platform ? `<span class="card-platform">${(PLATFORMS[p.platform] || p.platform).split(' ')[0]}</span>` : ''}
        </div>
        <div class="card-price-row">
          <div class="price-main">R$ ${fmt(p.price)}</div>
          ${p.old_price ? `<div class="price-old">R$ ${fmt(p.old_price)}</div>` : ''}
          ${d ? `<div class="price-disc">-${d}%</div>` : ''}
        </div>
        ${p.coupon ? `<div class="card-coupon"><i class="fas fa-ticket" style="color:var(--green)"></i><span class="coupon-label">Cupom:</span><span class="coupon-code" onclick="event.stopPropagation();copyToClipboard('${esc(p.coupon)}','Cupom ${esc(p.coupon)} copiado!')">${esc(p.coupon)}</span></div>` : ''}
        <div class="card-footer">
          <a href="${esc(p.affiliate_link)}" target="_blank" rel="noopener nofollow" class="btn-buy" onclick="trackClick(${p.id})"><i class="fas fa-cart-shopping"></i> Comprar agora</a>
          <button class="btn-mini" onclick="copyProductLink(${p.id})" title="Copiar link"><i class="fas fa-link"></i></button>
          <button class="btn-mini wpp" onclick="shareWpp(${p.id})" title="WhatsApp"><i class="fab fa-whatsapp"></i></button>
        </div>
      </div>
    </div>`;
}

function getFiltered() {
  let list = State.products.filter(p => {
    const s = State.search;
    const ms = !s || p.name.toLowerCase().includes(s) || (p.description || '').toLowerCase().includes(s) || p.category.toLowerCase().includes(s) || (p.brand || '').toLowerCase().includes(s);
    const mf = State.filter === 'todos' || p.category.toLowerCase() === State.filter.toLowerCase();
    return ms && mf;
  });
  const s = State.sort;
  list.sort((a, b) => {
    if (s === 'price_asc') return a.price - b.price;
    if (s === 'price_desc') return b.price - a.price;
    if (s === 'discount') return (discPct(b) || 0) - (discPct(a) || 0);
    if (s === 'clicks') return b.clicks - a.clicks;
    if (s === 'rating') return b.rating - a.rating;
    return (b.sort_order || 0) - (a.sort_order || 0) || b.id - a.id;
  });
  return list;
}

function renderProductsList() {
  const list = getFiltered();
  if (!list.length) {
    return `<div class="empty-state"><i class="fas fa-magnifying-glass"></i><h3>${State.search ? 'Nenhum produto encontrado' : 'Nenhum produto ainda'}</h3><p>${State.search ? 'Tente outro termo de busca.' : 'Produtos chegando em breve!'}</p></div>`;
  }
  return list.map(p => productCard(p)).join('');
}

function refreshGrid() {
  const grid = $('#productsGrid');
  if (grid) grid.innerHTML = renderProductsList();
}

// ═══════════════════════════════════════════════
//  INTERACTIONS
// ═══════════════════════════════════════════════
function onSearch(v) {
  State.search = v.toLowerCase().trim();
  const main = $('#mainContent');
  main.innerHTML = renderHomeSections();
  // sync the other search box
  const other = State.search ? null : null;
}

function filterCategory(cat) {
  State.filter = cat;
  State.search = '';
  const si = $('#searchInput'); if (si) si.value = '';
  const sim = $('#searchInputMobile'); if (sim) sim.value = '';
  closeCatsMenu();
  history.pushState({ cat }, '', '/?c=' + encodeURIComponent(cat));
  renderMain();
}

function setSort(v) {
  State.sort = v;
  refreshGrid();
  const sel = $('#sortSelect'); if (sel) sel.value = v;
}

function toggleFav(id, el) {
  const i = State.favorites.indexOf(id);
  if (i >= 0) State.favorites.splice(i, 1);
  else State.favorites.push(id);
  localStorage.setItem('bb_favs', JSON.stringify(State.favorites));
  if (el) {
    const fav = State.favorites.includes(id);
    el.classList.toggle('active', fav);
    el.querySelector('i').className = `fa${fav ? 's' : 'r'} fa-heart`;
  }
  // update nav badge
  const navHeartBtn = document.querySelector('.btn-icon[onclick="showFavorites()"]');
  // simplest: re-render shell badge
  updateFavBadge();
}

function updateFavBadge() {
  const c = State.favorites.length;
  document.querySelectorAll('[onclick="showFavorites()"] .badge-count, .bn-item[onclick="showFavorites()"] .badge-count').forEach(e => e.remove());
  if (c > 0) {
    document.querySelectorAll('.btn-icon[onclick="showFavorites()"]').forEach(b => {
      const s = document.createElement('span'); s.className = 'badge-count'; s.textContent = c; b.appendChild(s);
    });
  }
}

async function trackClick(id) {
  // fire and forget; don't block the redirect
  try {
    fetch('/api/products/' + id + '/click?source=web', { method: 'POST', keepalive: true });
    const p = State.products.find(x => x.id === id);
    if (p) p.clicks++;
  } catch {}
}

function copyProductLink(id) {
  const p = State.products.find(x => x.id === id); if (!p) return;
  const shareUrl = location.origin + '/?p=' + id;
  copyToClipboard(shareUrl, 'Link do produto copiado!');
}

function shareWpp(id) {
  const p = State.products.find(x => x.id === id); if (!p) return;
  const txt = `*${p.name}*\n💰 R$ ${fmt(p.price)}${p.old_price ? ' (de R$ ' + fmt(p.old_price) + ')' : ''}\n${p.coupon ? '🏷️ Cupom: ' + p.coupon + '\n' : ''}👉 ${p.affiliate_link}`;
  window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
}

// ═══════════════════════════════════════════════
//  PRODUCT DETAIL MODAL
// ═══════════════════════════════════════════════
function openProductById(id) {
  const p = State.products.find(x => x.id === id);
  if (p) openProduct(p, true);
}

function openProduct(p, push = true) {
  State.currentProduct = p;
  const d = discPct(p);
  const isFav = State.favorites.includes(p.id);
  $('#modal-root').innerHTML = `
    <div class="pp-overlay open" id="ppOverlay" onclick="if(event.target===this)closeProduct()">
      <div class="pp-modal">
        <div class="pp-content">
          <div class="pp-left">
            <button class="pp-close" onclick="closeProduct()"><i class="fas fa-xmark"></i></button>
            <div class="pp-img">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none';this.parentNode.textContent='${esc(p.emoji)}'">` : p.emoji}</div>
          </div>
          <div class="pp-right">
            <div class="pp-cat">${esc(p.category)}${p.brand ? ' · ' + esc(p.brand) : ''}</div>
            <div class="pp-title">${esc(p.name)}</div>
            <div class="pp-meta">
              ${p.rating ? `<span class="pp-stars">${starHtml(p.rating)}</span><span class="pp-rev">${p.rating} · ${p.reviews || 0} avaliações</span>` : ''}
              ${p.platform ? `<span class="pp-platform-tag">${PLATFORMS[p.platform] || p.platform}</span>` : ''}
            </div>
            ${p.description ? `<div class="pp-desc">${esc(p.description)}</div>` : ''}
            <div class="pp-price-row">
              <div class="pp-price">R$ ${fmt(p.price)}</div>
              ${p.old_price ? `<div class="pp-old">R$ ${fmt(p.old_price)}</div>` : ''}
              ${d ? `<div class="pp-disc">-${d}% OFF</div>` : ''}
            </div>
            ${p.coupon ? `<div class="pp-coupon"><i class="fas fa-ticket" style="color:var(--green)"></i> Use o cupom <span class="coupon-code" onclick="copyToClipboard('${esc(p.coupon)}','Cupom copiado!')">${esc(p.coupon)}</span> e economize ainda mais!</div>` : ''}
            <div class="pp-actions">
              <a href="${esc(p.affiliate_link)}" target="_blank" rel="noopener nofollow" class="pp-buy" onclick="trackClick(${p.id})"><i class="fas fa-cart-shopping"></i> Comprar agora</a>
              <div class="pp-share">
                <button class="pp-copy" onclick="toggleFav(${p.id}, null);refreshFavInModal(${p.id})" id="ppFavBtn"><i class="fa${isFav ? 's' : 'r'} fa-heart"></i> ${isFav ? 'Favoritado' : 'Favoritar'}</button>
                <button class="pp-copy" onclick="copyProductLink(${p.id})"><i class="fas fa-link"></i> Copiar</button>
                <button class="pp-wpp" onclick="shareWpp(${p.id})"><i class="fab fa-whatsapp"></i> WhatsApp</button>
              </div>
            </div>
            <div class="pp-trust">
              <div><i class="fas fa-shield-halved"></i> Link verificado</div>
              <div><i class="fas fa-lock"></i> Compra segura</div>
              <div><i class="fas fa-fire" style="color:var(--accent)"></i> ${p.clicks} cliques</div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
  if (push) history.pushState({ p: p.id }, '', '/?p=' + p.id);
}

function refreshFavInModal(id) {
  const fav = State.favorites.includes(id);
  const btn = $('#ppFavBtn');
  if (btn) btn.innerHTML = `<i class="fa${fav ? 's' : 'r'} fa-heart"></i> ${fav ? 'Favoritado' : 'Favoritar'}`;
}

function closeProduct() {
  const o = $('#ppOverlay');
  if (o) o.classList.remove('open');
  setTimeout(() => { $('#modal-root').innerHTML = ''; }, 250);
  document.body.style.overflow = '';
  State.currentProduct = null;
  if (location.search.includes('p=')) history.pushState({}, '', '/');
}

function closeProductSilent() {
  $('#modal-root').innerHTML = '';
  document.body.style.overflow = '';
  State.currentProduct = null;
}

// ═══════════════════════════════════════════════
//  FOOTER + BOTTOM NAV + MISC UI
// ═══════════════════════════════════════════════
function renderFooter() {
  const storeName = State.settings.store_name || 'BusqueBuy';
  const ft = State.settings.footer_text || 'Links de afiliado verificados · Preços reais · Compra segura';
  return `
    <footer>
      <div class="footer-inner">
        <div class="footer-logo"><i class="fas fa-cart-shopping" style="color:var(--accent)"></i> ${esc(storeName.replace('Buy',''))}<span>${storeName.includes('Buy') ? 'Buy' : ''}</span></div>
        <div class="footer-text">© ${new Date().getFullYear()} ${esc(storeName)} · ${esc(ft)}</div>
      </div>
    </footer>`;
}

function renderBottomNav() {
  const favCount = State.favorites.length;
  return `
    <div class="bottom-nav">
      <div class="bn-item active" onclick="goHome()"><i class="fas fa-house"></i> Início</div>
      <div class="bn-item" onclick="scrollTo('#categories')"><i class="fas fa-grip"></i> Categorias</div>
      <div class="bn-item" onclick="showFavorites()"><i class="fas fa-heart"></i>${favCount ? `<span class="badge-count">${favCount}</span>` : ''} Favoritos</div>
    </div>`;
}

function showFavorites() {
  State.search = '';
  const favs = State.products.filter(p => State.favorites.includes(p.id));
  $('#mainContent').innerHTML = `
    <section class="section" style="padding-top:30px">
      <div class="section-head"><h2><i class="fas fa-heart" style="color:var(--red)"></i> Meus Favoritos</h2>
      <span class="section-link" onclick="goHome()"><i class="fas fa-arrow-left"></i> Voltar à loja</span></div>
      <div class="products-grid">
        ${favs.length ? favs.map(p => productCard(p)).join('') : '<div class="empty-state"><i class="far fa-heart"></i><h3>Nenhum favorito ainda</h3><p>Toque no coração dos produtos para salvá-los aqui.</p></div>'}
      </div>
    </section>`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let logoClickCount = 0;
let logoClickTimer = null;
function handleLogoClick(e) {
  logoClickCount++;
  if (logoClickTimer) clearTimeout(logoClickTimer);
  if (logoClickCount >= 5) {
    logoClickCount = 0;
    openAdmin();
    return;
  }
  logoClickTimer = setTimeout(() => { logoClickCount = 0; goHome(); }, 800);
}

function goHome() {
  State.search = ''; State.filter = 'todos'; State.sort = 'recent';
  document.title = 'BusqueBuy - Os melhores produtos com os melhores preços';
  history.pushState({}, '', '/');
  renderShell();
  updateFavBadge();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMain() {
  const hero = document.querySelector('.hero');
  if (hero) hero.style.display = (State.filter !== 'todos' && !State.search) ? 'none' : '';
  $('#mainContent').innerHTML = renderHomeSections();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToProducts() { scrollTo('#allProducts'); }
function scrollToOffers() { scrollTo('#offers') || scrollTo('#allProducts'); }
function scrollTo(sel) { const el = $(sel); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; } return false; }

function toggleTheme() {
  const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(t); localStorage.setItem('bb_theme', t);
}
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const btn = $('#themeBtn'); if (btn) btn.innerHTML = `<i class="fas fa-${t === 'dark' ? 'moon' : 'sun'}"></i>`;
}

function toggleCatsMenu(e) { e.stopPropagation(); $('#catsMenu').classList.toggle('open'); }
function closeCatsMenu() { const m = $('#catsMenu'); if (m) m.classList.remove('open'); }
function closeCatsMenuOutside(e) { const m = $('#catsMenu'); if (m && !e.target.closest('.nav-cats')) m.classList.remove('open'); }

// ═══════════════════════════════════════════════
//  ADMIN — LOGIN
// ═══════════════════════════════════════════════
function openAdmin() {
  if (location.pathname !== '/admin') {
    history.pushState({}, '', '/admin');
    handleRoute();
  }
}

function openLogin() {
  $('#modal-root').innerHTML = `
    <div class="modal-overlay open" id="loginOverlay" onclick="if(event.target===this)closeModal()">
      <div class="modal sm">
        <div class="modal-header"><h3><i class="fas fa-lock"></i> Painel Administrativo</h3>
        <button class="modal-close" onclick="closeModal()"><i class="fas fa-xmark"></i></button></div>
        <div class="modal-body">
          <div class="login-box">
            <div class="login-icon">🔐</div>
            <h3>Acesso restrito</h3>
            <p>Entre com suas credenciais de administrador</p>
          </div>
          <div class="form-group"><label>Usuário</label><input type="text" id="loginUser" placeholder="admin" autocomplete="username" onkeydown="if(event.key==='Enter')doLogin()"></div>
          <div class="form-group"><label>Senha</label><input type="password" id="loginPass" placeholder="••••••••" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()"></div>
          <button class="btn-primary" style="width:100%;justify-content:center;padding:14px" onclick="doLogin()"><i class="fas fa-right-to-bracket"></i> Entrar</button>
          <p style="text-align:center;color:var(--muted);font-size:12px;margin-top:14px">Demo: <strong>admin</strong> / <strong>admin123</strong></p>
        </div>
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
  setTimeout(() => { const u = $('#loginUser'); if (u) u.focus(); }, 100);
}

async function doLogin() {
  const username = $('#loginUser').value.trim();
  const password = $('#loginPass').value;
  if (!username || !password) { toast('Preencha usuário e senha', 'error'); return; }
  try {
    const r = await API.post('/auth/login', { username, password });
    State.token = r.token; State.admin = r.admin;
    localStorage.setItem('bb_token', r.token);
    toast('Bem-vindo, ' + r.admin.name + '!');
    renderAdminPage('dashboard');
  } catch (e) { toast(e.message, 'error'); }
}

async function doLogout() {
  try { await API.post('/auth/logout'); } catch {}
  State.token = null; State.admin = null;
  localStorage.removeItem('bb_token');
  goHome();
  toast('Sessão encerrada');
}

function renderShellPreserve() {
  renderShell();
}
function handleRouteSilent() { /* keep current view */ }

function closeModal() {
  const o = $('#loginOverlay') || $('#adminOverlay');
  if (o) o.classList.remove('open');
  setTimeout(() => { $('#modal-root').innerHTML = ''; }, 250);
  document.body.style.overflow = '';
}

// ═══════════════════════════════════════════════
//  ADMIN PAGE (full page)
// ═══════════════════════════════════════════════
function renderAdminPage(tab) {
  adminTab = tab || adminTab;
  const storeName = State.settings.store_name || 'BusqueBuy';
  $('#app').innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-sidebar-logo"><i class="fas fa-cart-shopping"></i> ${esc(storeName.replace('Buy', ''))}<span>${storeName.includes('Buy') ? 'Buy' : ''}</span></div>
        ${adminNavBtn('dashboard', 'gauge-high', 'Dashboard')}
        ${adminNavBtn('products', 'box', 'Produtos')}
        ${adminNavBtn('add', 'plus', 'Adicionar')}
        ${adminNavBtn('categories', 'grip', 'Categorias')}
        ${adminNavBtn('banners', 'image', 'Banners')}
        ${adminNavBtn('settings', 'sliders', 'Loja')}
        ${adminNavBtn('intelligence', 'brain', 'Inteligência')}
        <div style="margin-top:auto;padding:8px">
          <button class="admin-nav-btn" onclick="goHome()"><i class="fas fa-store"></i> Ver loja</button>
          <button class="admin-nav-btn" onclick="doLogout()"><i class="fas fa-right-from-bracket"></i> Sair</button>
        </div>
      </div>
      <div class="admin-main">
        <div class="admin-header">
          <h3><i class="fas fa-gauge-high"></i> Painel</h3>
          <span class="admin-who"><i class="fas fa-user-shield"></i> ${esc(State.admin ? State.admin.name : '')}</span>
        </div>
        <div class="admin-content" id="adminContent"></div>
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
  renderAdminTab();
}

function renderAdminLogin() {
  $('#app').innerHTML = `
    <div class="admin-login-page">
      <div class="login-card">
        <div class="login-icon">🔐</div>
        <h3>Acesso restrito</h3>
        <p>Entre com suas credenciais de administrador</p>
        <div class="form-group"><label>Usuário</label><input type="text" id="loginUser" placeholder="admin" autocomplete="username" onkeydown="if(event.key==='Enter')doLogin()"></div>
        <div class="form-group"><label>Senha</label><input type="password" id="loginPass" placeholder="••••••••" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()"></div>
        <button class="btn-primary" style="width:100%;justify-content:center;padding:14px" onclick="doLogin()"><i class="fas fa-right-to-bracket"></i> Entrar</button>
        <p style="text-align:center;color:var(--muted);font-size:12px;margin-top:14px">Demo: <strong>admin</strong> / <strong>admin123</strong></p>
        <button class="btn-ghost" style="width:100%;justify-content:center;padding:12px;margin-top:12px" onclick="goHome()"><i class="fas fa-arrow-left"></i> Voltar à loja</button>
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
  setTimeout(() => { const u = $('#loginUser'); if (u) u.focus(); }, 100);
}

// ═══════════════════════════════════════════════
//  ADMIN PANEL SHELL (modal — kept for backward compatibility)
// ═══════════════════════════════════════════════
let adminTab = 'dashboard';
function renderAdminPanel(tab) {
  adminTab = tab || adminTab;
  $('#modal-root').innerHTML = `
    <div class="modal-overlay open" id="adminOverlay" onclick="if(event.target===this)closeModal()">
      <div class="modal">
        <div class="modal-header">
          <h3><i class="fas fa-gauge-high"></i> Painel ${esc(State.settings.store_name || 'BusqueBuy')}</h3>
          <div class="modal-header-right">
            <span class="modal-who"><i class="fas fa-user-shield"></i> ${esc(State.admin.name)}</span>
            <button class="modal-close" onclick="doLogout()" title="Sair"><i class="fas fa-right-from-bracket"></i></button>
            <button class="modal-close" onclick="closeModal()"><i class="fas fa-xmark"></i></button>
          </div>
        </div>
        <div class="modal-body" style="padding:0">
          <div class="admin-layout">
            <div class="admin-sidebar">
              ${adminNavBtn('dashboard', 'gauge-high', 'Dashboard')}
              ${adminNavBtn('products', 'box', 'Produtos')}
              ${adminNavBtn('add', 'plus', 'Adicionar')}
              ${adminNavBtn('categories', 'grip', 'Categorias')}
              ${adminNavBtn('banners', 'image', 'Banners')}
              ${adminNavBtn('settings', 'sliders', 'Loja')}
              ${adminNavBtn('intelligence', 'brain', 'Inteligência')}
            </div>
            <div class="admin-content" id="adminContent"></div>
          </div>
        </div>
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
  renderAdminTab();
}

function adminNavBtn(id, icon, label) {
  return `<button class="admin-nav-btn${adminTab === id ? ' active' : ''}" onclick="switchAdminTab('${id}')"><i class="fas fa-${icon}"></i> ${label}</button>`;
}

function switchAdminTab(id) {
  adminTab = id;
  document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
  const idx = ['dashboard','products','add','categories','banners','settings','intelligence'].indexOf(id);
  document.querySelectorAll('.admin-nav-btn')[idx]?.classList.add('active');
  if (id !== 'add') State.editingId = null;
  renderAdminTab();
}

function renderAdminTab() {
  const c = $('#adminContent');
  if (adminTab === 'dashboard') renderDashboard(c);
  else if (adminTab === 'products') renderProductsAdmin(c);
  else if (adminTab === 'add') renderProductForm(c);
  else if (adminTab === 'categories') renderCategoriesAdmin(c);
  else if (adminTab === 'banners') renderBannersAdmin(c);
  else if (adminTab === 'settings') renderSettingsAdmin(c);
  else if (adminTab === 'intelligence') renderIntelligence(c);
}

// ═══════════════════════════════════════════════
//  ADMIN — DASHBOARD / ANALYTICS
// ═══════════════════════════════════════════════
async function renderDashboard(c) {
  c.innerHTML = `<div class="admin-section-title">Visão geral</div><div class="loader"><div class="spinner"></div></div>`;
  let a;
  try { a = await API.get('/analytics'); } catch (e) { c.innerHTML = `<div class="empty-state"><i class="fas fa-triangle-exclamation"></i><h3>${esc(e.message)}</h3></div>`; return; }
  c.innerHTML = `
    <div class="admin-section-title">Visão geral</div>
    <div class="stats-grid">
      <div class="stat-card"><div class="sc-top"><div class="sc-num">${a.totalProducts}</div><div class="sc-icon" style="background:rgba(255,92,0,.12);color:var(--accent)"><i class="fas fa-box"></i></div></div><div class="sc-label">Total de produtos</div></div>
      <div class="stat-card"><div class="sc-top"><div class="sc-num">${a.totalClicks.toLocaleString('pt-BR')}</div><div class="sc-icon" style="background:rgba(14,165,233,.12);color:var(--blue)"><i class="fas fa-hand-pointer"></i></div></div><div class="sc-label">Total de cliques</div></div>
      <div class="stat-card"><div class="sc-top"><div class="sc-num">${a.clicksToday}</div><div class="sc-icon" style="background:rgba(0,201,122,.12);color:var(--green)"><i class="fas fa-bolt"></i></div></div><div class="sc-label">Cliques hoje</div></div>
      <div class="stat-card"><div class="sc-top"><div class="sc-num">${a.conversion}%</div><div class="sc-icon" style="background:rgba(124,58,237,.12);color:var(--purple)"><i class="fas fa-chart-line"></i></div></div><div class="sc-label">Conversão estimada</div></div>
    </div>
    <div class="chart-wrap"><h4><i class="fas fa-chart-area" style="color:var(--accent)"></i> Cliques nos últimos 7 dias</h4><canvas id="clicksChart" height="90"></canvas></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px" class="dash-bottom">
      <div class="chart-wrap"><h4><i class="fas fa-fire" style="color:var(--accent)"></i> Produtos mais acessados</h4>
        ${a.top.length ? a.top.map((p, i) => `
          <div class="top-row">
            <div class="top-rank">${i + 1}</div>
            <div class="top-img">${p.image ? `<img src="${esc(p.image)}" onerror="this.parentNode.textContent='${p.emoji}'">` : p.emoji}</div>
            <div class="top-info"><div class="top-name">${esc(p.name)}</div><div class="top-clicks"><i class="fas fa-hand-pointer"></i> ${p.clicks} cliques</div></div>
          </div>`).join('') : '<div style="color:var(--muted);padding:20px;text-align:center">Sem dados ainda</div>'}
      </div>
      <div class="chart-wrap"><h4><i class="fas fa-clock" style="color:var(--accent)"></i> Últimos cliques</h4>
        ${a.recent.length ? `<table class="data-table"><thead><tr><th>Produto</th><th>Origem</th><th>Data</th></tr></thead><tbody>
          ${a.recent.map(r => `<tr><td>${r.emoji} ${esc((r.product||'').slice(0,22))}</td><td>${esc(r.source||'web')}</td><td style="color:var(--muted)">${new Date(r.created_at + 'Z').toLocaleString('pt-BR', {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td></tr>`).join('')}
          </tbody></table>` : '<div style="color:var(--muted);padding:20px;text-align:center">Nenhum clique registrado</div>'}
      </div>
    </div>`;
  drawChart(a.daily);
}

function drawChart(daily) {
  const ctx = document.getElementById('clicksChart');
  if (!ctx || !window.Chart) return;
  // build last 7 days labels
  const days = [], counts = [];
  const map = {}; (daily || []).forEach(d => map[d.day] = d.count);
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const key = dt.toISOString().slice(0, 10);
    days.push(dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
    counts.push(map[key] || 0);
  }
  const grad = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
  grad.addColorStop(0, 'rgba(255,92,0,.35)'); grad.addColorStop(1, 'rgba(255,92,0,0)');
  new Chart(ctx, {
    type: 'line',
    data: { labels: days, datasets: [{ data: counts, borderColor: '#ff5c00', backgroundColor: grad, fill: true, tension: .4, pointBackgroundColor: '#ff5c00', pointRadius: 4, borderWidth: 2.5 }] },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0, color: '#8a8a9c' }, grid: { color: 'rgba(128,128,140,.1)' } }, x: { ticks: { color: '#8a8a9c' }, grid: { display: false } } }, responsive: true, maintainAspectRatio: false }
  });
}

// ═══════════════════════════════════════════════
//  ADMIN — INTELLIGENCE
// ═══════════════════════════════════════════════
let intelligenceSubTab = 'overview';
function renderIntelligence(c) {
  intelligenceSubTab = 'overview';
  c.innerHTML = `
    <div class="intelligence-page">
      <div class="intelligence-header">
        <div class="admin-section-title"><i class="fas fa-brain"></i> Inteligência de Produtos</div>
        <p style="color:var(--muted);font-size:13px;margin:0 0 16px">Análise baseada em dados reais do seu catálogo. Nenhuma informação é inventada.</p>
      </div>
      <div class="intelligence-tabs">
        ${intelTabBtn('overview', 'chart-pie', 'Visão Geral')}
        ${intelTabBtn('seasonal', 'calendar', 'Sazonal')}
        ${intelTabBtn('recommend', 'lightbulb', 'Sugestões')}
        ${intelTabBtn('chat', 'robot', 'Chat IA')}
      </div>
      <div class="intelligence-content" id="intelContent">
        <div class="loader"><div class="spinner"></div></div>
      </div>
    </div>`;
  renderIntelSubTab('overview');
}

function intelTabBtn(id, icon, label) {
  return `<button class="intel-tab${intelligenceSubTab === id ? ' active' : ''}" onclick="switchIntelTab('${id}')"><i class="fas fa-${icon}"></i> ${label}</button>`;
}

function switchIntelTab(id) {
  intelligenceSubTab = id;
  document.querySelectorAll('.intel-tab').forEach(b => b.classList.remove('active'));
  const idx = ['overview','seasonal','recommend','chat'].indexOf(id);
  document.querySelectorAll('.intel-tab')[idx]?.classList.add('active');
  renderIntelSubTab(id);
}

async function renderIntelSubTab(id) {
  const c = $('#intelContent');
  if (!c) return;
  
  if (id === 'overview') await renderIntelOverview(c);
  else if (id === 'seasonal') await renderIntelSeasonal(c);
  else if (id === 'recommend') await renderIntelRecommend(c);
  else if (id === 'chat') renderIntelChat(c);
}

async function renderIntelOverview(c) {
  c.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const [catalog, insights] = await Promise.all([
      API.get('/intelligence/catalog'),
      API.get('/intelligence/insights')
    ]);
    
    let html = '';
    
    const { quality } = catalog;
    const descPct = quality.totalProducts > 0 ? Math.round((quality.withDescription / quality.totalProducts) * 100) : 0;
    const imgPct = quality.totalProducts > 0 ? Math.round((quality.withImage / quality.totalProducts) * 100) : 0;
    const couponPct = quality.totalProducts > 0 ? Math.round((quality.withCoupon / quality.totalProducts) * 100) : 0;
    
    html += `<div class="stats-grid" style="margin-bottom:20px">
      <div class="stat-card">
        <div class="sc-top"><div class="sc-num">${quality.totalProducts}</div><div class="sc-icon" style="background:rgba(255,92,0,.12);color:var(--accent)"><i class="fas fa-box"></i></div></div>
        <div class="sc-label">Produtos ativos</div>
      </div>
      <div class="stat-card">
        <div class="sc-top"><div class="sc-num">${descPct}%</div><div class="sc-icon" style="background:rgba(0,201,122,.12);color:var(--green)"><i class="fas fa-align-left"></i></div></div>
        <div class="sc-label">Com descrição</div>
      </div>
      <div class="stat-card">
        <div class="sc-top"><div class="sc-num">${imgPct}%</div><div class="sc-icon" style="background:rgba(14,165,233,.12);color:var(--blue)"><i class="fas fa-image"></i></div></div>
        <div class="sc-label">Com imagem</div>
      </div>
      <div class="stat-card">
        <div class="sc-top"><div class="sc-num">${couponPct}%</div><div class="sc-icon" style="background:rgba(124,58,237,.12);color:var(--purple)"><i class="fas fa-ticket"></i></div></div>
        <div class="sc-label">Com cupom</div>
      </div>
    </div>`;
    
    if (catalog.byCategory && catalog.byCategory.length > 0) {
      html += `<div class="chart-wrap" style="margin-bottom:20px"><h4><i class="fas fa-chart-bar"></i> Distribuição por categoria</h4><div class="cat-distribution">`;
      const maxCount = Math.max(...catalog.byCategory.map(c => c.count));
      catalog.byCategory.forEach(cat => {
        const barW = maxCount > 0 ? Math.round((cat.count / maxCount) * 100) : 0;
        html += `<div class="cat-bar-row">
          <div class="cat-bar-label">${cat.category}</div>
          <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${barW}%"></div></div>
          <div class="cat-bar-num">${cat.count}</div>
        </div>`;
      });
      html += `</div></div>`;
    }
    
    if (insights.insights && insights.insights.length > 0) {
      html += `<div class="chart-wrap"><h4><i class="fas fa-lightbulb"></i> Insights</h4><div class="insights-list">`;
      insights.insights.forEach(i => {
        const iconMap = { info: 'circle-info', observation: 'eye', suggestion: 'wand-magic-sparkles' };
        const colorMap = { info: 'var(--blue)', observation: 'var(--accent)', suggestion: 'var(--green)' };
        html += `<div class="insight-item">
          <i class="fas fa-${iconMap[i.type] || 'circle-info'}" style="color:${colorMap[i.type] || 'var(--blue)'}"></i>
          <span>${esc(i.message)}</span>
        </div>`;
      });
      html += `</div></div>`;
    }
    
    html += `<div class="chart-wrap"><h4><i class="fas fa-table"></i> Qualidade dos dados</h4>
      <table class="data-table">
        <thead><tr><th>Métrica</th><th>Valor</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Produtos com descrição</td><td>${quality.withDescription} de ${quality.totalProducts}</td><td>${descPct >= 80 ? '<span style="color:var(--green)">✓ Bom</span>' : descPct >= 40 ? '<span style="color:var(--accent)">⚠ Médio</span>' : '<span style="color:var(--red)">✗ Baixo</span>'}</td></tr>
          <tr><td>Produtos com imagem</td><td>${quality.withImage} de ${quality.totalProducts}</td><td>${imgPct >= 80 ? '<span style="color:var(--green)">✓ Bom</span>' : imgPct >= 40 ? '<span style="color:var(--accent)">⚠ Médio</span>' : '<span style="color:var(--red)">✗ Baixo</span>'}</td></tr>
          <tr><td>Produtos com cupom</td><td>${quality.withCoupon} de ${quality.totalProducts}</td><td>${couponPct >= 10 ? '<span style="color:var(--green)">✓ Bom</span>' : '<span style="color:var(--accent)">⚠ Considere adicionar cupons</span>'}</td></tr>
        </tbody>
      </table>
    </div>`;
    
    c.innerHTML = html;
  } catch (e) {
    c.innerHTML = `<div class="empty-state"><i class="fas fa-triangle-exclamation"></i><h3>${esc(e.message || 'Erro ao carregar dados')}</h3><p>Dados insuficientes para análise.</p></div>`;
  }
}

async function renderIntelSeasonal(c) {
  c.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const data = await API.get('/intelligence/seasonal');
    
    if (!data.seasons || data.seasons.length === 0) {
      c.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><h3>Dados insuficientes para análise sazonal</h3><p>Adicione mais produtos para análises sazonais.</p></div>';
      return;
    }
    
    let html = `<div class="admin-section-title" style="margin-bottom:8px"><i class="fas fa-calendar"></i> Análise Sazonal</div>
    <p style="color:var(--muted);font-size:12px;margin:0 0 16px">Baseado em correspondência de palavras-chave. Relevância pode variar.</p>`;
    
    data.seasons.forEach(s => {
      html += `<div class="season-group" style="margin-bottom:20px">
        <h4 style="margin:0 0 10px;color:var(--text);display:flex;align-items:center;gap:8px">
          <span style="font-size:20px">${getSeasonEmoji(s.season)}</span>
          ${esc(s.season)}
          <span style="font-size:12px;color:var(--muted);font-weight:400;margin-left:8px">${s.productCount} produto(s) relacionado(s)</span>
        </h4>
        <div class="products-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px">`;
      s.products.forEach(p => {
        html += `<div class="season-product-card">
          <div class="spc-img">${p.image ? `<img src="${esc(p.image)}" onerror="this.parentNode.textContent='${p.emoji}'">` : p.emoji}</div>
          <div class="spc-info">
            <div class="spc-name">${esc(p.name.substring(0, 50))}${p.name.length > 50 ? '...' : ''}</div>
            <div class="spc-cat">${esc(p.category)} · R$ ${fmt(p.price)}</div>
          </div>
        </div>`;
      });
      html += `</div></div>`;
    });
    
    if (data.totalAnalyzed > 0) {
      html += `<p style="color:var(--muted);font-size:11px;margin-top:16px">${data.totalAnalyzed} produtos analisados. ${data.note || ''}</p>`;
    }
    
    c.innerHTML = html;
  } catch (e) {
    c.innerHTML = `<div class="empty-state"><i class="fas fa-triangle-exclamation"></i><h3>${esc(e.message || 'Erro')}</h3></div>`;
  }
}

function getSeasonEmoji(season) {
  const map = { 'Natal': '🎄', 'Black Friday': '🖤', 'Dia das Mães': '🌸', 'Volta às Aulas': '📚', 'Verão': '☀️', 'Inverno': '❄️', 'Dia dos Namorados': '💝', 'Dia das Crianças': '🎮' };
  return map[season] || '📅';
}

async function renderIntelRecommend(c) {
  c.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const data = await API.get('/intelligence/recommend');
    
    let html = `<div class="admin-section-title"><i class="fas fa-lightbulb"></i> Sugestões baseadas nos dados</div>
    <p style="color:var(--muted);font-size:12px;margin:0 0 16px">${data.disclaimer || 'Recomendações baseadas nos dados existentes do seu catálogo.'}</p>`;
    
    if (data.gaps) {
      if (data.gaps.missingCategories && data.gaps.missingCategories.length > 0) {
        html += `<div class="chart-wrap"><h4><i class="fas fa-plus-circle"></i> Categorias sem produtos</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${data.gaps.missingCategories.map(c => `<span class="tag">${esc(c)}</span>`).join('')}</div></div>`;
      }
      if (data.gaps.lowCountCategories && data.gaps.lowCountCategories.length > 0) {
        html += `<div class="chart-wrap"><h4><i class="fas fa-exclamation-triangle"></i> Categorias com poucos produtos</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${data.gaps.lowCountCategories.map(c => `<span class="tag">${esc(c.category)} (${c.count})</span>`).join('')}</div></div>`;
      }
    }
    
    if (data.improvements) {
      if (data.improvements.needDescription && data.improvements.needDescription.length > 0) {
        html += `<div class="chart-wrap"><h4><i class="fas fa-align-left"></i> Produtos que precisam de descrição (${data.improvements.needDescription.length})</h4>`;
        data.improvements.needDescription.slice(0, 10).forEach(p => {
          html += `<div class="impr-item"><span>${p.emoji}</span> <span>${esc(p.name.substring(0, 60))}</span> <span style="color:var(--muted);font-size:11px">${esc(p.category)}</span></div>`;
        });
        html += `</div>`;
      }
      
      if (data.improvements.needImage && data.improvements.needImage.length > 0) {
        html += `<div class="chart-wrap"><h4><i class="fas fa-image"></i> Produtos que precisam de imagem (${data.improvements.needImage.length})</h4>`;
        data.improvements.needImage.slice(0, 10).forEach(p => {
          html += `<div class="impr-item"><span>${p.emoji}</span> <span>${esc(p.name.substring(0, 60))}</span></div>`;
        });
        html += `</div>`;
      }
    }
    
    if (data.topDiscounts && data.topDiscounts.length > 0) {
      html += `<div class="chart-wrap"><h4><i class="fas fa-tags"></i> Maiores descontos para destacar</h4>`;
      html += `<div class="products-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">`;
      data.topDiscounts.forEach(p => {
        const d = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
        html += `<div class="mini-card">
          <div class="mini-card-img">${p.image ? `<img src="${esc(p.image)}">` : p.emoji}</div>
          <div class="mini-card-name">${esc(p.name.substring(0, 40))}</div>
          <div style="font-size:11px;color:var(--accent)">-${d}% · R$ ${fmt(p.price)}</div>
          ${p.coupon ? `<div style="font-size:10px;color:var(--green)">Cupom: ${esc(p.coupon)}</div>` : ''}
        </div>`;
      });
      html += `</div></div>`;
    }
    
    c.innerHTML = html || '<div class="empty-state"><i class="fas fa-check-circle"></i><h3>Catálogo em bom estado</h3><p>Nenhuma sugestão pendente no momento.</p></div>';
  } catch (e) {
    c.innerHTML = `<div class="empty-state"><i class="fas fa-triangle-exclamation"></i><h3>${esc(e.message || 'Erro')}</h3></div>`;
  }
}

function renderIntelChat(c) {
  c.innerHTML = `
    <div class="chat-container">
      <div class="chat-messages" id="chatMessages">
        <div class="chat-msg assistant">
          <div class="chat-msg-icon"><i class="fas fa-robot"></i></div>
          <div class="chat-msg-text">Olá! Sou o assistente do BusqueBuy. Posso analisar seu catálogo, sugerir melhorias e responder perguntas sobre seus produtos. Tudo baseado em dados reais. Como posso ajudar?</div>
        </div>
      </div>
      <div class="chat-input-wrap">
        <input type="text" id="chatInput" class="chat-input" placeholder="Pergunte sobre seu catálogo..." onkeydown="if(event.key==='Enter')sendChatMessage()">
        <button class="chat-send-btn" onclick="sendChatMessage()"><i class="fas fa-paper-plane"></i></button>
      </div>
    </div>`;
  setTimeout(() => { const inp = $('#chatInput'); if (inp) inp.focus(); }, 200);
  
  window._chatContext = { messages: [] };
}

async function sendChatMessage() {
  const input = $('#chatInput');
  if (!input) return;
  const msg = input.value.trim();
  if (!msg) return;
  
  const messages = $('#chatMessages');
  if (!messages) return;
  
  const userMsgEl = document.createElement('div');
  userMsgEl.className = 'chat-msg user';
  userMsgEl.innerHTML = `<div class="chat-msg-text">${esc(msg)}</div><div class="chat-msg-icon"><i class="fas fa-user"></i></div>`;
  messages.appendChild(userMsgEl);
  
  input.value = '';
  input.disabled = true;
  
  const typingEl = document.createElement('div');
  typingEl.className = 'chat-msg assistant typing';
  typingEl.innerHTML = `<div class="chat-msg-icon"><i class="fas fa-robot"></i></div><div class="chat-msg-text"><span class="typing-dots"><span>.</span><span>.</span><span>.</span></span></div>`;
  messages.appendChild(typingEl);
  messages.scrollTop = messages.scrollHeight;
  
  try {
    const data = await API.post('/intelligence/chat', { message: msg });
    typingEl.remove();
    
    const replyEl = document.createElement('div');
    replyEl.className = 'chat-msg assistant';
    replyEl.innerHTML = `<div class="chat-msg-icon"><i class="fas fa-robot"></i></div><div class="chat-msg-text">${esc(data.reply).replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`;
    messages.appendChild(replyEl);
  } catch (e) {
    typingEl.remove();
    const errEl = document.createElement('div');
    errEl.className = 'chat-msg assistant';
    errEl.innerHTML = `<div class="chat-msg-icon"><i class="fas fa-robot"></i></div><div class="chat-msg-text" style="color:var(--red)">Erro ao processar: ${esc(e.message)}</div>`;
    messages.appendChild(errEl);
  }
  
  messages.scrollTop = messages.scrollHeight;
  input.disabled = false;
  input.focus();
}

// ═══════════════════════════════════════════════
//  ADMIN — PRODUCTS LIST
// ═══════════════════════════════════════════════
function renderProductsAdmin(c) {
  const list = [...State.products].sort((a, b) => b.id - a.id);
  c.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;flex-wrap:wrap;gap:10px">
      <div class="admin-section-title" style="margin:0">Produtos · ${list.length}</div>
      <div style="display:flex;gap:8px">
        <button class="btn-sm" onclick="exportData()"><i class="fas fa-download"></i> Exportar</button>
        <button class="btn-primary" style="padding:9px 16px" onclick="switchAdminTab('add')"><i class="fas fa-plus"></i> Novo produto</button>
      </div>
    </div>
    ${list.length ? list.map(p => `
      <div class="admin-row">
        <div class="ar-img">${p.image ? `<img src="${esc(p.image)}" onerror="this.parentNode.textContent='${p.emoji}'">` : p.emoji}</div>
        <div class="ar-info">
          <div class="ar-name">${p.featured ? '⭐ ' : ''}${esc(p.name)}</div>
          <div class="ar-sub"><span>${esc(p.category)}</span><span>R$ ${fmt(p.price)}</span><span><i class="fas fa-hand-pointer"></i> ${p.clicks}</span>${p.platform ? `<span>${(PLATFORMS[p.platform]||p.platform).split(' ')[0]}</span>` : ''}${p.active ? '' : '<span style="color:var(--red)">inativo</span>'}</div>
        </div>
        <div class="ar-actions">
          <button class="btn-sm edit" onclick="editProduct(${p.id})"><i class="fas fa-pen"></i></button>
          <button class="btn-sm danger" onclick="deleteProductAdmin(${p.id})"><i class="fas fa-trash"></i></button>
        </div>
      </div>`).join('') : '<div class="empty-state"><i class="fas fa-box-open"></i><h3>Nenhum produto</h3><p>Adicione seu primeiro produto.</p></div>'}`;
}

function editProduct(id) {
  State.editingId = id;
  switchAdminTab('add');
}

async function deleteProductAdmin(id) {
  if (!confirm('Remover este produto permanentemente?')) return;
  try {
    await API.del('/products/' + id);
    State.products = State.products.filter(p => p.id !== id);
    toast('Produto removido');
    renderProductsAdmin($('#adminContent'));
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════
//  ADMIN — PRODUCT FORM (add/edit)
// ═══════════════════════════════════════════════
function renderProductForm(c) {
  const p = State.editingId ? State.products.find(x => x.id === State.editingId) : null;
  State.selectedEmoji = p ? (p.emoji || '📦') : '📦';
  const catOptions = State.categories.map(cat => `<option value="${esc(cat.name)}"${p && p.category === cat.name ? ' selected' : ''}>${cat.icon} ${esc(cat.name)}</option>`).join('');
  c.innerHTML = `
    <div class="admin-section-title">${p ? 'Editar produto' : 'Adicionar produto'}</div>
    ${!p ? `
    <div class="smart-import">
      <div class="smart-import-header" onclick="document.getElementById('smartImportBody').classList.toggle('open')">
        <i class="fas fa-magic"></i> Importação inteligente
        <small style="color:var(--muted);margin-left:8px">Cole links do Mercado Livre, Amazon, Shopee etc</small>
        <i class="fas fa-chevron-down" style="margin-left:auto"></i>
      </div>
      <div class="smart-import-body" id="smartImportBody">
        <textarea id="smartUrls" placeholder="Cole os links dos produtos aqui (um por linha)&#10;Ex: https://meli.la/xxxxx&#10;Ex: https://www.mercadolivre.com.br/.../p/MLB123"></textarea>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn-ghost" style="flex:1;justify-content:center;padding:10px" onclick="processSmartImport()">
            <i class="fas fa-search"></i> Analisar links
          </button>
        </div>
        <div class="smart-results" id="smartResults"></div>
      </div>
    </div>
    ` : ''}
    <div class="form-group"><label>Nome do produto *</label><input type="text" id="f_name" placeholder="Ex: Fone JBL Tune 520BT" value="${p ? esc(p.name) : ''}"></div>
    <div class="form-group"><label>Descrição</label><textarea id="f_desc" placeholder="Descreva o produto...">${p ? esc(p.description) : ''}</textarea></div>
    <div class="form-row-3">
      <div class="form-group"><label>Preço (R$) *</label><input type="number" id="f_price" step="0.01" placeholder="229.90" value="${p ? p.price : ''}"></div>
      <div class="form-group"><label>Preço original (R$)</label><input type="number" id="f_old" step="0.01" placeholder="299.90" value="${p && p.old_price ? p.old_price : ''}"></div>
      <div class="form-group"><label>Cupom</label><input type="text" id="f_coupon" placeholder="PROMO10" value="${p && p.coupon ? esc(p.coupon) : ''}"></div>
    </div>
    <div class="form-row-3">
      <div class="form-group"><label>Categoria *</label>
        <select id="f_category"><option value="">Selecione...</option>${catOptions}${p && !State.categories.find(cc => cc.name === p.category) ? `<option value="${esc(p.category)}" selected>${esc(p.category)}</option>` : ''}</select>
      </div>
      <div class="form-group"><label>Marca</label><input type="text" id="f_brand" placeholder="JBL, Nike..." value="${p && p.brand ? esc(p.brand) : ''}"></div>
      <div class="form-group"><label>Plataforma</label>
        <select id="f_platform"><option value="">Nenhuma</option>${Object.entries(PLATFORMS).map(([k, v]) => `<option value="${k}"${p && p.platform === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      </div>
    </div>
    <div class="form-group"><label>Link de afiliado * <span style="color:var(--accent);text-transform:none">(Amazon, Shopee, Mercado Livre, Hotmart...)</span></label><input type="url" id="f_link" placeholder="https://..." value="${p ? esc(p.affiliate_link) : ''}"><div class="form-hint">A compra acontecerá na loja do parceiro através deste link.</div></div>
    <div class="form-row-3">
      <div class="form-group"><label>Badge</label>
        <select id="f_badge"><option value="">Automático</option>${[['desconto','🏷️ Desconto'],['novo','✨ Novo'],['top','🏆 Top'],['exclusivo','💎 Exclusivo']].map(([k,v])=>`<option value="${k}"${p&&p.badge===k?' selected':''}>${v}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Avaliação (0-5)</label><input type="number" id="f_rating" step="0.1" min="0" max="5" placeholder="4.8" value="${p && p.rating ? p.rating : ''}"></div>
      <div class="form-group"><label>Nº avaliações</label><input type="number" id="f_reviews" placeholder="1250" value="${p && p.reviews ? p.reviews : ''}"></div>
    </div>
    <div class="form-group"><label>Tags (separadas por vírgula)</label><input type="text" id="f_tags" placeholder="oferta, frete grátis" value="${p && p.tags ? esc(p.tags) : ''}"></div>
    <div class="form-group"><label>Ícone (caso não tenha imagem)</label><div class="emoji-grid" id="emojiGrid">${EMOJIS.map(e => `<div class="emoji-opt${e === State.selectedEmoji ? ' selected' : ''}" onclick="selectEmoji('${e}', this)">${e}</div>`).join('')}</div></div>
    <div class="form-group"><label>URL da imagem</label><input type="url" id="f_img" placeholder="https://...imagem.jpg" value="${p && p.image ? esc(p.image) : ''}" oninput="previewFormImg(this.value)"><div class="img-preview" id="imgPreview">${p && p.image ? `<img src="${esc(p.image)}" onerror="this.parentNode.textContent='🖼️'">` : '🖼️'}</div></div>
    <div class="checkbox-row" onclick="document.getElementById('f_featured').click()"><input type="checkbox" id="f_featured"${p && p.featured ? ' checked' : ''}><label>⭐ Destacar este produto na home (hero e seções)</label></div>
    ${p ? `<div class="checkbox-row" onclick="document.getElementById('f_active').click()"><input type="checkbox" id="f_active"${!p || p.active ? ' checked' : ''}><label>Produto ativo (visível na loja)</label></div>` : ''}
    <div style="margin:12px 0">
      <button class="btn-ghost" style="width:100%;justify-content:center;padding:10px" onclick="aiAssistProduct(event)" type="button">
        <i class="fas fa-wand-magic-sparkles"></i> Assistente IA - Otimizar produto
      </button>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn-primary" style="flex:1;justify-content:center;padding:14px" onclick="saveProduct()"><i class="fas fa-floppy-disk"></i> ${p ? 'Atualizar produto' : 'Salvar produto'}</button>
      ${p ? `<button class="btn-ghost" onclick="State.editingId=null;switchAdminTab('add')">Cancelar</button>` : ''}
    </div>`;
}

function selectEmoji(e, el) {
  State.selectedEmoji = e;
  document.querySelectorAll('.emoji-opt').forEach(x => x.classList.remove('selected'));
  el.classList.add('selected');
}
function previewFormImg(url) {
  const p = $('#imgPreview'); if (!p) return;
  if (!url || !url.trim()) { p.textContent = '🖼️'; return; }
  p.innerHTML = `<img src="${esc(url.trim())}" onerror="this.parentNode.textContent='🖼️'">`;
}

async function processSmartImport() {
  const ta = $('#smartUrls');
  const results = $('#smartResults');
  if (!ta || !results) return;
  
  const lines = ta.value.split('\n').map(l => l.trim()).filter(l => l.startsWith('http'));
  if (!lines.length) { toast('Cole pelo menos um link válido', 'error'); return; }
  
  results.innerHTML = `<div style="padding:8px 0;color:var(--muted)">Analisando 0/${lines.length}...</div>`;
  
  const extracted = [];
  for (let i = 0; i < lines.length; i++) {
    results.innerHTML = `<div style="padding:8px 0;color:var(--muted)"><div class="spinner" style="width:14px;height:14px;display:inline-block;margin-right:8px"></div> Analisando ${i+1}/${lines.length}...</div>`;
    
    try {
      const data = await API.post('/products/scrape', { url: lines[i] });
      if (data.extracted && data.extracted.name) {
        extracted.push(data.extracted);
        results.innerHTML += `<div class="smart-item ok"><i class="fas fa-check-circle" style="color:var(--green)"></i> ${esc(data.extracted.name.substring(0, 50))} - R$ ${fmt(data.extracted.price || 0)}</div>`;
      } else {
        results.innerHTML += `<div class="smart-item fail"><i class="fas fa-exclamation-circle" style="color:var(--accent)"></i> Link ${i+1}: dados incompletos - adicione manualmente</div>`;
      }
    } catch (e) {
      results.innerHTML += `<div class="smart-item fail"><i class="fas fa-times-circle" style="color:var(--red)"></i> Link ${i+1}: ${esc(e.message || 'erro de conexão')}</div>`;
    }
  }
  
  if (extracted.length > 0) {
    results.innerHTML += `<div style="margin-top:12px">
      <button class="btn-primary" style="padding:10px 20px" onclick="saveExtractedProducts('${esc(JSON.stringify(extracted).replace(/'/g,"\\'"))}')">
        <i class="fas fa-floppy-disk"></i> Salvar ${extracted.length} produto(s)
      </button>
    </div>`;
  } else {
    results.innerHTML += `<div style="padding:8px 0;color:var(--muted)">Nenhum produto pôde ser extraído. Tente adicionar manualmente.</div>`;
  }
}

async function saveExtractedProducts(dataJson) {
  const products = JSON.parse(dataJson);
  let saved = 0;
  
  for (const p of products) {
    try {
      await API.post('/products', {
        name: p.name,
        description: p.name + ' - Produto selecionado. Confira no link para mais informações.',
        price: p.price || 0,
        old_price: p.old_price || null,
        category: p.category || 'Geral',
        brand: p.brand || '',
        platform: p.platform || 'mercadolivre',
        affiliate_link: p.url,
        image: p.imageUrl || '',
        emoji: p.platform === 'mercadolivre' ? '💛' : '🛒',
        badge: p.old_price && p.old_price > p.price ? 'desconto' : 'novo',
        rating: 0,
        reviews: 0,
        tags: p.category || ''
      });
      saved++;
    } catch (e) {}
  }
  
  toast(saved + ' produto(s) importado(s) com sucesso!');
  await reloadProducts();
  renderProductsAdmin($('#adminContent'));
  switchAdminTab('add');
}

async function reloadProducts() {
  try {
    const products = await API.get('/products');
    State.products = products || [];
  } catch {}
}

async function saveProduct() {
  const body = {
    name: $('#f_name').value.trim(),
    description: $('#f_desc').value.trim(),
    price: $('#f_price').value,
    old_price: $('#f_old').value || null,
    coupon: $('#f_coupon').value.trim(),
    category: $('#f_category').value,
    brand: $('#f_brand').value.trim(),
    platform: $('#f_platform').value,
    affiliate_link: $('#f_link').value.trim(),
    badge: $('#f_badge').value,
    rating: $('#f_rating').value || 0,
    reviews: $('#f_reviews').value || 0,
    tags: $('#f_tags').value.trim(),
    emoji: State.selectedEmoji,
    image: $('#f_img').value.trim() || null,
    featured: $('#f_featured').checked ? 1 : 0,
  };
  const activeEl = $('#f_active');
  if (activeEl) body.active = activeEl.checked ? 1 : 0;
  if (!body.name || !body.price || !body.category || !body.affiliate_link) {
    toast('Preencha nome, preço, categoria e link', 'error'); return;
  }
  try {
    if (State.editingId) {
      await API.put('/products/' + State.editingId, body);
      toast('Produto atualizado!');
    } else {
      await API.post('/products', body);
      toast('Produto adicionado!');
    }
    State.editingId = null;
    await reloadProducts();
    switchAdminTab('products');
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

async function reloadProducts() {
  State.products = await API.get('/products') || [];
  State.categories = await API.get('/categories') || [];
}
function silentReloadHome() {
  // refresh home content behind the modal so it's fresh when closed
  const main = $('#mainContent');
  if (main) main.innerHTML = renderHomeSections();
}

// ═══════════════════════════════════════════════
//  ADMIN — CATEGORIES
// ═══════════════════════════════════════════════
function renderCategoriesAdmin(c) {
  c.innerHTML = `
    <div class="admin-section-title">Categorias</div>
    <div class="form-row-3" style="align-items:end">
      <div class="form-group"><label>Nome</label><input type="text" id="cat_name" placeholder="Ex: Pets"></div>
      <div class="form-group"><label>Ícone (emoji)</label><input type="text" id="cat_icon" placeholder="🐾" maxlength="4"></div>
      <div class="form-group"><button class="btn-primary" style="width:100%;justify-content:center;padding:12px" onclick="addCategory()"><i class="fas fa-plus"></i> Adicionar</button></div>
    </div>
    <div style="margin-top:14px">
      ${State.categories.length ? State.categories.map(cat => `
        <div class="admin-row">
          <div class="ar-img">${cat.icon}</div>
          <div class="ar-info"><div class="ar-name">${esc(cat.name)}</div><div class="ar-sub"><span>${cat.product_count || 0} produtos</span><span>/${esc(cat.slug)}</span></div></div>
          <div class="ar-actions"><button class="btn-sm danger" onclick="deleteCategory(${cat.id})"><i class="fas fa-trash"></i></button></div>
        </div>`).join('') : '<div class="empty-state"><i class="fas fa-grip"></i><h3>Nenhuma categoria</h3></div>'}
    </div>`;
}

async function addCategory() {
  const name = $('#cat_name').value.trim();
  const icon = $('#cat_icon').value.trim() || '📦';
  if (!name) { toast('Informe o nome', 'error'); return; }
  try {
    await API.post('/categories', { name, icon });
    State.categories = await API.get('/categories');
    toast('Categoria adicionada!');
    renderCategoriesAdmin($('#adminContent'));
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteCategory(id) {
  if (!confirm('Remover categoria? Os produtos não serão excluídos.')) return;
  try {
    await API.del('/categories/' + id);
    State.categories = await API.get('/categories');
    toast('Categoria removida');
    renderCategoriesAdmin($('#adminContent'));
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════
//  ADMIN — BANNERS
// ═══════════════════════════════════════════════
async function renderBannersAdmin(c) {
  c.innerHTML = `<div class="admin-section-title">Banners</div><div class="loader"><div class="spinner"></div></div>`;
  let banners = [];
  try { banners = await API.get('/banners/all'); } catch {}
  c.innerHTML = `
    <div class="admin-section-title">Banners de oferta</div>
    <div class="form-row">
      <div class="form-group"><label>Título *</label><input type="text" id="b_title" placeholder="PlayStation 5 Slim"></div>
      <div class="form-group"><label>Subtítulo / tag</label><input type="text" id="b_sub" placeholder="Até 12x de"></div>
    </div>
    <div class="form-row-3">
      <div class="form-group"><label>Preço</label><input type="text" id="b_price" placeholder="R$ 349,90"></div>
      <div class="form-group"><label>Preço antigo</label><input type="text" id="b_old" placeholder="R$ 200 off"></div>
      <div class="form-group"><label>Emoji</label><input type="text" id="b_emoji" placeholder="🎮" maxlength="4"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Link de afiliado</label><input type="url" id="b_link" placeholder="https://..."></div>
      <div class="form-group"><label>Cor de fundo</label><input type="color" id="b_color" value="#7c3aed" style="height:46px;padding:4px"></div>
    </div>
    <button class="btn-primary" style="width:100%;justify-content:center;padding:12px;margin-bottom:18px" onclick="addBanner()"><i class="fas fa-plus"></i> Adicionar banner</button>
    ${banners.length ? banners.map(b => `
      <div class="admin-row">
        <div class="ar-img" style="background:${esc(b.bg_color)}">${b.emoji}</div>
        <div class="ar-info"><div class="ar-name">${esc(b.title)} ${b.active ? '' : '<span style="color:var(--red);font-size:11px">(inativo)</span>'}</div><div class="ar-sub"><span>${esc(b.subtitle||'')}</span><span>${esc(b.price||'')}</span></div></div>
        <div class="ar-actions"><button class="btn-sm danger" onclick="deleteBanner(${b.id})"><i class="fas fa-trash"></i></button></div>
      </div>`).join('') : '<div class="empty-state"><i class="fas fa-image"></i><h3>Nenhum banner</h3></div>'}`;
}

async function addBanner() {
  const body = {
    title: $('#b_title').value.trim(),
    subtitle: $('#b_sub').value.trim(),
    price: $('#b_price').value.trim(),
    old_price: $('#b_old').value.trim(),
    emoji: $('#b_emoji').value.trim() || '🎁',
    link: $('#b_link').value.trim(),
    bg_color: $('#b_color').value,
  };
  if (!body.title) { toast('Informe o título', 'error'); return; }
  try {
    await API.post('/banners', body);
    State.banners = await API.get('/banners');
    toast('Banner adicionado!');
    renderBannersAdmin($('#adminContent'));
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteBanner(id) {
  if (!confirm('Remover banner?')) return;
  try {
    await API.del('/banners/' + id);
    State.banners = await API.get('/banners');
    toast('Banner removido');
    renderBannersAdmin($('#adminContent'));
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════
//  ADMIN — SETTINGS
// ═══════════════════════════════════════════════
function renderSettingsAdmin(c) {
  const s = State.settings;
  c.innerHTML = `
    <div class="admin-section-title">Configurações da loja</div>
    <div class="form-group"><label>Nome da loja</label><input type="text" id="s_name" value="${esc(s.store_name || 'BusqueBuy')}"></div>
    <div class="form-group"><label>Título do Hero (use &lt;em&gt; para destaque laranja)</label><input type="text" id="s_title" value="${esc(s.hero_title || '')}"></div>
    <div class="form-group"><label>Subtítulo do Hero</label><textarea id="s_subtitle">${esc(s.hero_subtitle || '')}</textarea></div>
    <div class="form-row">
      <div class="form-group"><label>Tag do Hero</label><input type="text" id="s_tag" value="${esc(s.hero_tag || '')}"></div>
      <div class="form-group"><label>WhatsApp (com DDI)</label><input type="text" id="s_wpp" value="${esc(s.whatsapp || '')}" placeholder="5571999999999"></div>
    </div>
    <div class="form-group"><label>Texto do rodapé</label><input type="text" id="s_footer" value="${esc(s.footer_text || '')}"></div>
    <button class="btn-primary" style="width:100%;justify-content:center;padding:13px" onclick="saveSettings()"><i class="fas fa-floppy-disk"></i> Salvar configurações</button>

    <div class="admin-section-title" style="margin-top:32px">Segurança</div>
    <div class="form-row">
      <div class="form-group"><label>Senha atual</label><input type="password" id="s_curpass" placeholder="••••••"></div>
      <div class="form-group"><label>Nova senha</label><input type="password" id="s_newpass" placeholder="nova senha"></div>
    </div>
    <button class="btn-ghost" style="width:100%;justify-content:center;padding:12px" onclick="changePassword()"><i class="fas fa-key"></i> Alterar senha</button>

    <div class="admin-section-title" style="margin-top:32px">Backup</div>
    <div style="display:flex;gap:8px">
      <button class="btn-sm" style="flex:1;padding:12px" onclick="exportData()"><i class="fas fa-download"></i> Exportar dados (JSON)</button>
      <button class="btn-sm" style="flex:1;padding:12px" onclick="document.getElementById('importFile').click()"><i class="fas fa-upload"></i> Importar produtos</button>
      <input type="file" id="importFile" accept=".json" style="display:none" onchange="importData(this)">
    </div>`;
}

async function saveSettings() {
  const body = {
    store_name: $('#s_name').value.trim() || 'BusqueBuy',
    hero_title: $('#s_title').value.trim(),
    hero_subtitle: $('#s_subtitle').value.trim(),
    hero_tag: $('#s_tag').value.trim(),
    whatsapp: $('#s_wpp').value.trim(),
    footer_text: $('#s_footer').value.trim(),
  };
  try {
    await API.put('/settings', body);
    State.settings = { ...State.settings, ...body };
    toast('Configurações salvas!');
    silentReloadHome();
  } catch (e) { toast(e.message, 'error'); }
}

async function changePassword() {
  const current = $('#s_curpass').value;
  const next = $('#s_newpass').value;
  if (!current || !next) { toast('Preencha as duas senhas', 'error'); return; }
  try {
    await API.post('/auth/change-password', { current, next });
    toast('Senha alterada com sucesso!');
    $('#s_curpass').value = ''; $('#s_newpass').value = '';
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════
//  EXPORT / IMPORT
// ═══════════════════════════════════════════════
function exportData() {
  const data = { products: State.products, categories: State.categories, banners: State.banners, settings: State.settings, exportedAt: new Date().toISOString() };
  const a = document.createElement('a');
  a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
  a.download = 'busquebuy-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  toast('Backup exportado!');
}

function importData(input) {
  const r = new FileReader();
  r.onload = async (e) => {
    try {
      const d = JSON.parse(e.target.result);
      if (!d.products || !Array.isArray(d.products)) throw new Error('Arquivo inválido');
      let imported = 0;
      for (const p of d.products) {
        try {
          await API.post('/products', {
            name: p.name, description: p.description || p.desc, price: p.price, old_price: p.old_price || p.oldPrice,
            category: p.category, brand: p.brand, platform: p.platform, affiliate_link: p.affiliate_link || p.link,
            coupon: p.coupon, badge: p.badge, rating: p.rating, reviews: p.reviews, emoji: p.emoji, image: p.image || p.img,
            featured: p.featured ? 1 : 0,
          });
          imported++;
        } catch {}
      }
      await reloadProducts();
      toast(imported + ' produtos importados!');
      renderProductsAdmin($('#adminContent'));
      silentReloadHome();
    } catch (err) { toast('Erro ao importar: ' + err.message, 'error'); }
    input.value = '';
  };
  r.readAsText(input.files[0]);
}

async function aiAssistProduct(e) {
  e.preventDefault();
  const name = $('#f_name').value.trim();
  const desc = $('#f_desc').value.trim();
  const price = $('#f_price').value;
  
  if (!name) { toast('Preencha o nome do produto primeiro', 'error'); return; }
  
  const btn = e.currentTarget;
  const origHTML = btn.innerHTML;
  btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div> Analisando...';
  btn.disabled = true;
  
  try {
    const data = await API.post('/intelligence/assist', { name, description: desc, category: $('#f_category').value, price });
    
    if (data.suggestions) {
      const s = data.suggestions;
      if (s.name) $('#f_name').value = s.name;
      if (s.description && !desc) $('#f_desc').value = s.description;
      if (s.category) $('#f_category').value = s.category;
      if (s.tags) $('#f_tags').value = s.tags;
      if (s.emoji) {
        State.selectedEmoji = s.emoji;
        const emojiBtn = document.querySelector('.emoji-picker-btn');
        if (emojiBtn) emojiBtn.innerHTML = `<span style="font-size:24px">${s.emoji}</span> <i class="fas fa-chevron-down" style="font-size:10px"></i>`;
      }
      toast('Produto otimizado com IA! Verifique os campos.');
    }
  } catch (e) {
    toast(e.message, 'error');
  }
  
  btn.innerHTML = origHTML;
  btn.disabled = false;
}
