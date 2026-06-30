// ═══════════════════════════════════════════════════════════
//  BusqueBuy — API (Cloudflare Pages Function)
// ═══════════════════════════════════════════════════════════

const SALT = 'busquebuy-salt-v1';

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Max-Age': '86400',
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json;charset=utf-8', ...cors() },
  });
}

function error(msg, status = 400) {
  return json({ error: msg }, status);
}

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function requireAuth(request, env) {
  const auth = request.headers.get('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  if (!token) return null;
  try {
    const user = await env.DB.prepare(
      'SELECT id, username, name, role FROM users WHERE token = ?'
    ).bind(token).first();
    return user || null;
  } catch { return null; }
}

// Route matching helper
function matchRoute(pattern, path) {
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

// ─────────────── AUTH HANDLERS ───────────────

async function handleLogin(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { username, password } = body;
  if (!username || !password) return error('Usuário e senha são obrigatórios');

  const user = await env.DB.prepare(
    'SELECT * FROM users WHERE username = ?'
  ).bind(username).first();

  if (!user) return error('Usuário ou senha inválidos', 401);

  const hash = await sha256(password + SALT);
  if (hash !== user.password_hash) return error('Usuário ou senha inválidos', 401);

  const token = crypto.randomUUID();
  await env.DB.prepare('UPDATE users SET token = ? WHERE id = ?').bind(token, user.id).run();

  return json({
    token,
    admin: { id: user.id, name: user.name, username: user.username, role: user.role },
  });
}

async function handleAuthMe(request, env) {
  const user = await requireAuth(request, env);
  if (!user) return json({ authenticated: false });
  return json({ authenticated: true, admin: user });
}

async function handleLogout(request, env) {
  const user = await requireAuth(request, env);
  if (user) {
    await env.DB.prepare('UPDATE users SET token = NULL WHERE id = ?').bind(user.id).run();
  }
  return json({ ok: true });
}

async function handleChangePassword(request, env) {
  const user = await requireAuth(request, env);
  if (!user) return error('Não autorizado', 401);
  let body;
  try { body = await request.json(); } catch { return error('JSON inválido'); }
  const { current, next } = body;
  if (!current || !next) return error('Preencha as duas senhas');
  if (next.length < 6) return error('Nova senha deve ter pelo menos 6 caracteres');

  const row = await env.DB.prepare(
    'SELECT password_hash FROM users WHERE id = ?'
  ).bind(user.id).first();

  const currentHash = await sha256(current + SALT);
  if (currentHash !== row.password_hash) return error('Senha atual incorreta', 401);

  const newHash = await sha256(next + SALT);
  await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, user.id).run();

  return json({ ok: true });
}

// ─────────────── PRODUCTS HANDLERS ───────────────

async function listProducts(env) {
  const products = await env.DB.prepare(
    'SELECT * FROM products WHERE active = 1 ORDER BY sort_order DESC, id DESC'
  ).all();
  return json(products.results);
}

async function getProduct(id, env) {
  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  if (!product) return error('Produto não encontrado', 404);
  return json(product);
}

async function createProduct(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { name, description, price, old_price, coupon, category, brand, platform,
          affiliate_link, image, emoji, badge, rating, reviews, tags, featured, active } = body;

  if (!name || !price || !category || !affiliate_link) {
    return error('Nome, preço, categoria e link de afiliado são obrigatórios');
  }

  const result = await env.DB.prepare(`
    INSERT INTO products (name, description, price, old_price, coupon, category, brand, platform,
      affiliate_link, image, emoji, badge, rating, reviews, tags, featured, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    name, description || '', Number(price), old_price ? Number(old_price) : null,
    coupon || '', category, brand || '', platform || '', affiliate_link,
    image || '', emoji || '📦', badge || '', Number(rating) || 0,
    Number(reviews) || 0, tags || '', featured ? 1 : 0, active !== undefined ? (active ? 1 : 0) : 1
  ).run();

  // Update category count
  await env.DB.prepare(`
    UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE active = 1 AND category = categories.name)
  `).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(result.meta.last_row_id).first();
  return json(product, 201);
}

async function updateProduct(id, req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }

  const existing = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  if (!existing) return error('Produto não encontrado', 404);

  const fields = ['name','description','price','old_price','coupon','category','brand','platform',
                  'affiliate_link','image','emoji','badge','rating','reviews','tags','featured','active'];
  const sets = [];
  const vals = [];

  for (const f of fields) {
    if (body[f] !== undefined) {
      sets.push(`${f} = ?`);
      if (f === 'price' || f === 'old_price' || f === 'rating' || f === 'reviews') {
        vals.push(body[f] === null || body[f] === '' ? null : Number(body[f]));
      } else if (f === 'featured' || f === 'active') {
        vals.push(body[f] ? 1 : 0);
      } else {
        vals.push(body[f] === null ? '' : String(body[f]));
      }
    }
  }

  if (sets.length === 0) return error('Nenhum campo para atualizar');

  sets.push("updated_at = datetime('now')");
  vals.push(Number(id));

  await env.DB.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).bind(...vals).run();

  // Update category counts
  await env.DB.prepare(`
    UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE active = 1 AND category = categories.name)
  `).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return json(product);
}

async function deleteProduct(id, env) {
  const existing = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  if (!existing) return error('Produto não encontrado', 404);
  await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
  await env.DB.prepare(`
    UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE active = 1 AND category = categories.name)
  `).run();
  return json({ ok: true });
}

async function trackClick(id, env) {
  const url = new URL(arguments[2] || 'https://localhost');
  const source = url.searchParams.get('source') || 'web';
  const p = await env.DB.prepare('SELECT id FROM products WHERE id = ?').bind(id).first();
  if (p) {
    await env.DB.prepare('UPDATE products SET clicks = clicks + 1 WHERE id = ?').bind(id).run();
    await env.DB.prepare('INSERT INTO clicks (product_id, source) VALUES (?, ?)').bind(id, source).run();
  }
  return json({ ok: true });
}

// ─────────────── PRODUCT SCRAPER ───────────────

async function scrapeProduct(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { url } = body;
  if (!url) return error('URL é obrigatória');

  let finalUrl = url;
  let html = '';

  try {
    const r = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BusqueBuy/1.0)' },
      signal: AbortSignal.timeout(20000)
    });
    finalUrl = r.url;
    html = await r.text();
  } catch (e) {
    return error('Não foi possível acessar o link. Verifique se o link é válido.');
  }

  if (!html) return error('Página vazia');

  const data = { url: finalUrl };

  // Extract product ID
  const mlbMatch = html.match(/\/p\/MLB(\d+)/) || html.match(/MLB[-\s]*(\d+)/i);
  if (mlbMatch) data.mlbId = 'MLB' + mlbMatch[1];

  // Extract image
  const imgMatch = html.match(/D_Q_NP_2X_(\d+-ML\w+-.*?)-[VT]\.webp/);
  if (imgMatch) data.imageUrl = `https://http2.mlstatic.com/D_Q_NP_2X_${imgMatch[1]}-V.webp`;

  // Extract prices from JSON
  const priceMatch = html.match(/"price"\s*:\s*([\d.]+)/);
  if (priceMatch) data.price = parseFloat(priceMatch[1]);

  const oldPriceMatch = html.match(/"original_price"\s*:\s*([\d.]+)/) || html.match(/"previous_price"\s*:\s*([\d.]+)/);
  if (oldPriceMatch) data.old_price = parseFloat(oldPriceMatch[1]);

  // Extract product name from title tag or JSON
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (titleMatch) {
    let name = titleMatch[1].replace(/\s*\|.*$/, '').trim();
    if (name.length > 10) data.name = name;
  }

  // If no title, try JSON
  if (!data.name) {
    const nameJson = html.match(/"title"\s*:\s*"([^"]+)"/);
    if (nameJson) data.name = nameJson[1];
  }

  // Extract brand from "Por " pattern
  const brandMatch = html.match(/Por\s+(?:<[^>]+>)*\s*(\w[\w\s&;]+?)\s*(?:<\/[^>]+>)?\s*(?:<\/[^>]+>)?\s*</);
  if (brandMatch && brandMatch[1] && brandMatch[1].length < 30) data.brand = brandMatch[1].trim();

  // Detect platform
  if (finalUrl.includes('mercadolivre.com.br') || finalUrl.includes('mercadolibre')) data.platform = 'mercadolivre';
  else if (finalUrl.includes('amazon.com.br') || finalUrl.includes('amazon.')) data.platform = 'amazon';
  else if (finalUrl.includes('shopee.com.br') || finalUrl.includes('shopee.')) data.platform = 'shopee';
  else if (finalUrl.includes('hotmart.com')) data.platform = 'hotmart';
  else if (finalUrl.includes('aliexpress.com')) data.platform = 'aliexpress';

  // Suggest category from name
  const catMap = {
    'Tecnologia': ['celular','smartphone','iphone','samsung','motorola','xiaomi','notebook','tablet','ipad','processador','playstation','xbox','nintendo','carregador','pokemon'],
    'Eletrônicos': ['tv','monitor','microondas','fritadeira','geladeira','fogão','som','caixa','fone','purificador','ventilador','forno','câmera','camera'],
    'Moda': ['tenis','tênis','camiseta','calça','jaqueta','vestido','óculos','relógio','mochila','bolsa','body','splash'],
    'Fitness': ['creatina','whey','suplemento','bicicleta','ergométrica','musculação','peso','halter','omega'],
    'Casa': ['panela','cama','sofá','mesa','cadeira','tapete','cortina','almofada','cobertor','travesseiro','colchão','talheres','parafusadeira','ferramenta','solda'],
    'Beleza': ['perfume','maquiagem','creme','shampoo','café','coffee','supercoffee','chapinha','óleo','oleo','máscara','mascara','kerastase','wella']
  };
  const nameLower = (data.name || '').toLowerCase();
  for (const [cat, keywords] of Object.entries(catMap)) {
    if (keywords.some(k => nameLower.includes(k))) {
      data.category = cat;
      break;
    }
  }

  return json({
    extracted: data,
    note: 'Dados extraídos automaticamente. Verifique e ajuste antes de salvar.',
    success: !!data.name
  });
}

// ─────────────── CATEGORIES HANDLERS ───────────────

async function listCategories(env) {
  const cats = await env.DB.prepare(
    'SELECT c.*, (SELECT COUNT(*) FROM products WHERE active = 1 AND category = c.name) as product_count FROM categories c ORDER BY c.id'
  ).all();
  return json(cats.results);
}

async function createCategory(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { name, icon } = body;
  if (!name) return error('Nome é obrigatório');
  const existing = await env.DB.prepare('SELECT id FROM categories WHERE name = ?').bind(name).first();
  if (existing) return error('Categoria já existe');
  const result = await env.DB.prepare(
    'INSERT INTO categories (name, icon) VALUES (?, ?)'
  ).bind(name, icon || '📦').run();
  const cat = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(result.meta.last_row_id).first();
  return json(cat, 201);
}

async function updateCategory(id, req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const existing = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  if (!existing) return error('Categoria não encontrada', 404);
  const { name, icon } = body;
  await env.DB.prepare('UPDATE categories SET name = COALESCE(?, name), icon = COALESCE(?, icon) WHERE id = ?')
    .bind(name || null, icon || null, id).run();
  const cat = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  return json(cat);
}

async function deleteCategory(id, env) {
  const existing = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  if (!existing) return error('Categoria não encontrada', 404);
  await env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

// ─────────────── BANNERS HANDLERS ───────────────

async function listBanners(env) {
  const banners = await env.DB.prepare(
    'SELECT * FROM banners WHERE active = 1 ORDER BY sort_order, id'
  ).all();
  return json(banners.results);
}

async function listAllBanners(env) {
  const banners = await env.DB.prepare(
    'SELECT * FROM banners ORDER BY sort_order, id'
  ).all();
  return json(banners.results);
}

async function createBanner(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { title, subtitle, price, old_price, emoji, bg_color, link } = body;
  if (!title) return error('Título é obrigatório');
  const result = await env.DB.prepare(
    `INSERT INTO banners (title, subtitle, price, old_price, emoji, bg_color, link)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(title, subtitle || '', price || '', old_price || '', emoji || '🎉', bg_color || '#ff5c00', link || '').run();
  const banner = await env.DB.prepare('SELECT * FROM banners WHERE id = ?').bind(result.meta.last_row_id).first();
  return json(banner, 201);
}

async function updateBanner(id, req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const existing = await env.DB.prepare('SELECT * FROM banners WHERE id = ?').bind(id).first();
  if (!existing) return error('Banner não encontrado', 404);
  const fields = ['title','subtitle','price','old_price','emoji','bg_color','link','active'];
  const sets = [];
  const vals = [];
  for (const f of fields) {
    if (body[f] !== undefined) {
      sets.push(`${f} = ?`);
      vals.push(f === 'active' ? (body[f] ? 1 : 0) : String(body[f]));
    }
  }
  if (sets.length === 0) return error('Nenhum campo para atualizar');
  vals.push(id);
  await env.DB.prepare(`UPDATE banners SET ${sets.join(', ')} WHERE id = ?`).bind(...vals).run();
  const banner = await env.DB.prepare('SELECT * FROM banners WHERE id = ?').bind(id).first();
  return json(banner);
}

async function deleteBanner(id, env) {
  const existing = await env.DB.prepare('SELECT * FROM banners WHERE id = ?').bind(id).first();
  if (!existing) return error('Banner não encontrado', 404);
  await env.DB.prepare('DELETE FROM banners WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

// ─────────────── SETTINGS HANDLERS ───────────────

async function getSettings(env) {
  const rows = await env.DB.prepare('SELECT key, value FROM settings').all();
  const settings = {};
  for (const row of rows.results) {
    settings[row.key] = row.value;
  }
  return json(settings);
}

async function updateSettings(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  for (const [key, value] of Object.entries(body)) {
    await env.DB.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?'
    ).bind(key, String(value), String(value)).run();
  }
  return await getSettings(env);
}

// ─────────────── ANALYTICS HANDLERS ───────────────

async function getAnalytics(env) {
  const totalProducts = await env.DB.prepare('SELECT COUNT(*) as count FROM products WHERE active = 1').first();
  const totalClicks = await env.DB.prepare('SELECT SUM(clicks) as total FROM products').first();
  const clicksToday = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM clicks WHERE date(created_at) = date('now')"
  ).first();

  // Top products
  const top = await env.DB.prepare(
    'SELECT id, name, emoji, image, clicks FROM products WHERE active = 1 ORDER BY clicks DESC LIMIT 5'
  ).all();

  // Recent clicks
  const recent = await env.DB.prepare(
    `SELECT c.id, c.product_id, c.source, c.created_at, p.name as product, p.emoji
     FROM clicks c LEFT JOIN products p ON c.product_id = p.id
     ORDER BY c.id DESC LIMIT 10`
  ).all();

  // Daily clicks (last 7 days)
  const daily = await env.DB.prepare(
    `SELECT date(created_at) as day, COUNT(*) as count
     FROM clicks
     WHERE created_at >= datetime('now', '-7 days')
     GROUP BY day ORDER BY day`
  ).all();

  const conversion = totalClicks.total > 0 ? ((clicksToday.count / totalClicks.total) * 100).toFixed(1) : '0.0';

  return json({
    totalProducts: totalProducts.count,
    totalClicks: totalClicks.total || 0,
    clicksToday: clicksToday.count,
    conversion,
    top: top.results,
    recent: recent.results,
    daily: daily.results,
  });
}

// ─────────────── INTELLIGENCE HANDLERS ───────────────

async function getCatalogIntelligence(env) {
  const byCategory = await env.DB.prepare(
    'SELECT category, COUNT(*) as count, AVG(price) as avg_price, MIN(price) as min_price, MAX(price) as max_price FROM products WHERE active = 1 GROUP BY category ORDER BY count DESC'
  ).all();
  
  const withDesc = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND description != ''"
  ).first();
  const withoutDesc = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND description = ''"
  ).first();
  
  const withImage = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND image != ''"
  ).first();
  const withoutImage = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND image = ''"
  ).first();
  
  const withCoupon = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND coupon != ''"
  ).first();
  
  const avgRating = await env.DB.prepare(
    'SELECT AVG(rating) as avg_rating FROM products WHERE active = 1 AND rating > 0'
  ).first();
  
  const total = await env.DB.prepare('SELECT COUNT(*) as count FROM products WHERE active = 1').first();
  
  return json({
    byCategory: byCategory.results,
    quality: {
      totalProducts: total.count,
      withDescription: withDesc.count,
      withoutDescription: withoutDesc.count,
      withImage: withImage.count,
      withoutImage: withoutImage.count,
      withCoupon: withCoupon.count,
      avgRating: avgRating.avg_rating || 0
    }
  });
}

async function getSeasonalIntelligence(env) {
  const seasons = {
    'Natal': ['natal', 'presente', 'enfeite', 'árvore', 'luzes', 'decoração natalina', 'panetone', 'brinquedo'],
    'Black Friday': ['smartphone', 'celular', 'tv', 'monitor', 'notebook', 'eletrônico', 'eletrodoméstico', 'fone', 'console', 'videogame', 'playstation', 'xbox', 'câmera'],
    'Dia das Mães': ['perfume', 'maquiagem', 'cozinha', 'casa', 'decoração', 'panelas', 'fritadeira', 'purificador', 'café'],
    'Volta às Aulas': ['caderno', 'mochila', 'livro', 'tablet', 'notebook', 'calculadora', 'estojo'],
    'Verão': ['ventilador', 'ar condicionado', 'piscina', 'óculos', 'protetor', 'biquini', 'short', 'chinelo', 'praia', 'bebida', 'cooler'],
    'Inverno': ['aquecedor', 'cobertor', 'jaqueta', 'botas', 'cachecol', 'chocolate', 'vinho', 'fondue'],
    'Dia dos Namorados': ['perfume', 'joia', 'relógio', 'chocolate', 'vinho', 'jantar', 'flores'],
    'Dia das Crianças': ['brinquedo', 'jogo', 'boneca', 'carrinho', 'bicicleta', 'patinete', 'skate']
  };
  
  const products = await env.DB.prepare(
    'SELECT id, name, category, emoji, image, price, old_price FROM products WHERE active = 1'
  ).all();
  
  const matches = {};
  for (const [season, keywords] of Object.entries(seasons)) {
    matches[season] = products.results.filter(p => 
      keywords.some(k => (p.name||'').toLowerCase().includes(k) || (p.category||'').toLowerCase().includes(k))
    );
  }
  
  const result = Object.entries(matches)
    .filter(([, prods]) => prods.length > 0)
    .map(([season, prods]) => ({
      season,
      productCount: prods.length,
      products: prods.map(p => ({ id: p.id, name: p.name, category: p.category, emoji: p.emoji, image: p.image, price: p.price, old_price: p.old_price }))
    }));
  
  return json({
    seasons: result,
    note: 'Análise baseada em correspondência de palavras-chave com períodos sazonais conhecidos. A relevância real pode variar conforme demanda e região.',
    totalAnalyzed: products.results.length
  });
}

async function assistProduct(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { name, description, category, price } = body;
  
  if (!name) return error('Nome do produto é obrigatório');
  
  const suggestions = {};
  
  const categories = {
    'tecnologia': ['celular', 'smartphone', 'iphone', 'samsung', 'motorola', 'xiaomi', 'notebook', 'tablet', 'ipad', 'processador', 'placa', 'memória', 'carregador', 'playstation', 'xbox', 'nintendo'],
    'eletrônicos': ['tv', 'monitor', 'microondas', 'fritadeira', 'geladeira', 'fogão', 'som', 'caixa', 'fone', 'purificador', 'ventilador', 'ar condicionado'],
    'moda': ['tenis', 'tênis', 'camiseta', 'calça', 'jaqueta', 'vestido', 'óculos', 'relógio', 'mochila', 'bolsa'],
    'fitness': ['creatina', 'whey', 'suplemento', 'bicicleta', 'ergométrica', 'musculação', 'peso', 'halter', 'corda'],
    'casa': ['panelas', 'panela', 'cama', 'sofá', 'mesa', 'cadeira', 'tapete', 'cortina', 'almofada', 'cobertor'],
    'beleza': ['perfume', 'maquiagem', 'creme', 'shampoo', 'café', 'coffee', 'supercoffee', 'suplemento alimentar']
  };
  
  const nameLower = name.toLowerCase();
  let suggestedCategory = null;
  for (const [cat, keywords] of Object.entries(categories)) {
    if (keywords.some(k => nameLower.includes(k))) {
      suggestedCategory = cat.charAt(0).toUpperCase() + cat.slice(1);
      break;
    }
  }
  if (suggestedCategory) suggestions.category = suggestedCategory;
  
  let optimizedName = name.trim();
  if (optimizedName.length > 80) optimizedName = optimizedName.substring(0, 77) + '...';
  suggestions.name = optimizedName;
  
  if (!description || description.length < 30) {
    const catText = suggestedCategory || category || 'produto';
    suggestions.description = `${name} - produto selecionado na categoria de ${catText.toLowerCase()}.${price ? ` Preço atual: R$ ${Number(price).toFixed(2).replace('.', ',')}.` : ''} Confira no link para mais informações.`;
  }
  
  const tags = [];
  for (const [cat, keywords] of Object.entries(categories)) {
    for (const kw of keywords) {
      if (nameLower.includes(kw) && !tags.includes(kw)) tags.push(kw);
    }
  }
  if (suggestedCategory) tags.push(suggestedCategory);
  suggestions.tags = tags.slice(0, 6).join(', ');
  
  const emojiMap = { 'tecnologia': '📱', 'eletrônicos': '🔌', 'moda': '👟', 'fitness': '💪', 'casa': '🏠', 'beleza': '💄' };
  suggestions.emoji = emojiMap[suggestedCategory?.toLowerCase()] || '📦';
  
  return json({
    suggestions,
    disclaimer: 'Sugestões baseadas em análise do nome do produto. Verifique e ajuste conforme necessário. Nenhuma informação foi inventada.'
  });
}

async function getRecommendations(env) {
  const byCategory = await env.DB.prepare(
    'SELECT category, COUNT(*) as count FROM products WHERE active = 1 GROUP BY category ORDER BY count DESC'
  ).all();
  
  const allCats = ['Tecnologia', 'Eletrônicos', 'Moda', 'Fitness', 'Casa', 'Beleza'];
  const existingCats = byCategory.results.map(r => r.category);
  const missingCats = allCats.filter(c => !existingCats.includes(c));
  const lowCountCats = byCategory.results.filter(r => r.count <= 2).map(r => ({ category: r.category, count: r.count }));
  
  const noDesc = await env.DB.prepare(
    "SELECT id, name, category, emoji, image FROM products WHERE active = 1 AND description = '' LIMIT 10"
  ).all();
  
  const noImage = await env.DB.prepare(
    "SELECT id, name, category, emoji FROM products WHERE active = 1 AND image = '' LIMIT 10"
  ).all();
  
  const topDiscounts = await env.DB.prepare(
    "SELECT id, name, category, emoji, image, price, old_price, coupon FROM products WHERE active = 1 AND old_price > price AND old_price > 0 ORDER BY ((old_price - price) / old_price) DESC LIMIT 8"
  ).all();
  
  const popular = await env.DB.prepare(
    "SELECT id, name, category, emoji, image, clicks FROM products WHERE active = 1 ORDER BY clicks DESC LIMIT 8"
  ).all();
  
  return json({
    gaps: {
      missingCategories: missingCats,
      lowCountCategories: lowCountCats
    },
    improvements: {
      needDescription: noDesc.results,
      needImage: noImage.results
    },
    topDiscounts: topDiscounts.results,
    popular: popular.results,
    disclaimer: 'Recomendações baseadas nos dados existentes do seu catálogo. Nenhuma informação foi inventada.'
  });
}

async function getInsights(env) {
  const insights = [];
  
  const byCategory = await env.DB.prepare(
    'SELECT category, COUNT(*) as count FROM products WHERE active = 1 GROUP BY category ORDER BY count DESC'
  ).all();
  
  const missingDesc = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND description = ''"
  ).first();
  
  const missingImage = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM products WHERE active = 1 AND image = ''"
  ).first();
  
  const totalActive = await env.DB.prepare('SELECT COUNT(*) as count FROM products WHERE active = 1').first();
  
  if (totalActive.count === 0) {
    insights.push({ type: 'info', message: 'Nenhum produto cadastrado. Adicione produtos para começar a análise.' });
  } else {
    insights.push({ type: 'info', message: `Você possui ${totalActive.count} produtos ativos em ${byCategory.results.length} categorias.` });
    
    if (byCategory.results.length > 0) {
      const top = byCategory.results[0];
      insights.push({ type: 'observation', message: `Sua categoria com mais produtos é "${top.category}" com ${top.count} itens.` });
    }
    
    if (missingDesc.count > 0) {
      insights.push({ type: 'suggestion', message: `${missingDesc.count} produto(s) não possuem descrição. Adicionar descrições melhora a apresentação.` });
    }
    
    if (missingImage.count > 0) {
      insights.push({ type: 'suggestion', message: `${missingImage.count} produto(s) não possuem imagem. Imagens aumentam o apelo visual.` });
    }
    
    const missingCoupon = await env.DB.prepare("SELECT COUNT(*) as count FROM products WHERE active = 1 AND coupon = '' AND old_price > 0").first();
    if (missingCoupon.count > 0) {
      insights.push({ type: 'suggestion', message: `${missingCoupon.count} produto(s) em oferta poderiam ter cupom de desconto para atrair mais cliques.` });
    }
    
    const lowCats = byCategory.results.filter(r => r.count === 1);
    if (lowCats.length > 0) {
      insights.push({ type: 'observation', message: `${lowCats.length} categoria(s) possuem apenas 1 produto. Considere expandir: ${lowCats.map(c => c.category).join(', ')}.` });
    }
  }
  
  return json({ insights, totalProducts: totalActive.count });
}

async function handleChat(req, env) {
  let body;
  try { body = await req.json(); } catch { return error('JSON inválido'); }
  const { message } = body;
  
  if (!message || message.trim().length < 2) {
    return json({ reply: 'Por favor, digite uma mensagem para eu poder ajudar.' });
  }
  
  const msg = message.toLowerCase().trim();
  
  const products = await env.DB.prepare(
    'SELECT id, name, category, brand, price, old_price, coupon, description, tags, rating, reviews, clicks FROM products WHERE active = 1 ORDER BY id'
  ).all();
  
  const byCategory = await env.DB.prepare(
    'SELECT category, COUNT(*) as count FROM products WHERE active = 1 GROUP BY category ORDER BY count DESC'
  ).all();
  
  const totalClicks = await env.DB.prepare('SELECT SUM(clicks) as total FROM products').first();
  
  let reply = '';
  
  if (msg.includes('quantos produto') || msg.includes('total de produto') || msg.includes('numero de produto')) {
    reply = `Você tem ${products.results.length} produtos ativos distribuídos em ${byCategory.results.length} categorias.`;
  } else if (msg.includes('categoria')) {
    const catList = byCategory.results.map(c => `${c.category} (${c.count})`).join(', ');
    reply = `Categorias do seu catálogo: ${catList}.`;
  } else if (msg.includes('descrição') || msg.includes('descricao')) {
    const missing = products.results.filter(p => !p.description).length;
    if (missing > 0) {
      const names = products.results.filter(p => !p.description).slice(0, 5).map(p => p.name.substring(0, 40)).join(', ');
      reply = `${missing} produto(s) não possuem descrição. Exemplos: ${names}... Use o assistente de produto para gerar descrições automaticamente.`;
    } else {
      reply = 'Todos os seus produtos possuem descrição. Ótimo trabalho!';
    }
  } else if (msg.includes('imagem')) {
    const missing = products.results.filter(p => !p.image).length;
    if (missing > 0) {
      reply = `${missing} produto(s) não possuem imagem. Adicionar imagens melhora a apresentação visual e pode aumentar o engajamento.`;
    } else {
      reply = 'Todos os seus produtos possuem imagens.';
    }
  } else if (msg.includes('clique') || msg.includes('acesso')) {
    reply = `Total de cliques registrados: ${totalClicks.total || 0}. Os produtos mais clicados são exibidos no Dashboard.`;
  } else if (msg.includes('preço') || msg.includes('preco') || msg.includes('caro') || msg.includes('barato')) {
    const prices = products.results.map(p => p.price).filter(p => p > 0);
    if (prices.length > 0) {
      const avg = prices.reduce((a,b) => a+b, 0) / prices.length;
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      reply = `Faixa de preços: R$ ${min.toFixed(2).replace('.',',')} a R$ ${max.toFixed(2).replace('.',',')}. Preço médio: R$ ${avg.toFixed(2).replace('.',',')}.`;
    } else {
      reply = 'Não há dados de preço disponíveis para análise.';
    }
  } else if (msg.includes('ajuda') || msg.includes('help') || msg.includes('oq vc faz') || msg.includes('que vc faz')) {
    reply = 'Posso ajudar com: análise do catálogo, categorias, preços, descrições, imagens, sugestões de melhoria e organização dos seus produtos. Pergunte sobre qualquer aspecto do seu catálogo de afiliados!';
  } else if (msg.includes('sazonal') || msg.includes('estação') || msg.includes('temporada')) {
    reply = 'Use a página de Análise Sazonal para ver quais produtos podem ter maior relevância em cada período do ano (Natal, Black Friday, Verão, etc.). A análise é baseada em palavras-chave dos seus produtos.';
  } else if (msg.includes('obrigado') || msg.includes('valeu') || msg.includes('ok')) {
    reply = 'Disponha! Se precisar de mais ajuda com seu catálogo, é só perguntar.';
  } else {
    const matchedProducts = products.results.filter(p => 
      p.name.toLowerCase().includes(msg) || 
      (p.tags && p.tags.toLowerCase().includes(msg)) ||
      (p.brand && p.brand.toLowerCase().includes(msg))
    );
    
    if (matchedProducts.length > 0 && matchedProducts.length <= 3) {
      const list = matchedProducts.map(p => {
        const desc = p.description ? ` - ${p.description.substring(0, 80)}...` : ' - sem descrição';
        return `${p.emoji} **${p.name.substring(0, 60)}** (${p.category}) R$ ${Number(p.price).toFixed(2).replace('.',',')} - ${p.clicks || 0} cliques${desc}`;
      }).join('\n\n');
      reply = `Encontrei ${matchedProducts.length} produto(s):\n\n${list}`;
    } else if (matchedProducts.length > 3) {
      reply = `Encontrei ${matchedProducts.length} produtos relacionados. Tente ser mais específico para eu listar os mais relevantes.`;
    } else {
      reply = 'Não encontrei informações específicas sobre isso no seu catálogo. Posso ajudar com: análise de categorias, preços, descrições, imagens, produtos sazonais e sugestões de melhoria.';
    }
  }
  
  return json({
    reply,
    dataUsed: {
      productsAnalyzed: products.results.length,
      categoriesAvailable: byCategory.results.length,
      timestamp: new Date().toISOString()
    }
  });
}

// ─────────────── SEO HANDLERS ───────────────

function escHtml(v) { return String(v||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

async function handlePageSEO(request, env, url, next) {
  const params = url.searchParams;
  const pid = params.get('p');
  const cat = params.get('c');
  
  if (!pid && !cat) return next();
  
  let res = await next();
  if (res.status !== 200) return res;
  if (!res.headers.get('Content-Type')?.includes('text/html')) return res;
  
  let html = await res.text();
  
  if (pid) {
    const product = await env.DB.prepare(
      'SELECT name, description, price, category, image, emoji FROM products WHERE id = ? AND active = 1'
    ).bind(pid).first();
    
    if (product) {
      const pName = escHtml(product.name||'');
      const pDesc = escHtml((product.description||'').slice(0, 160));
      const title = `${pName} | BusqueBuy`;
      const desc = pDesc || `Confira ${pName} na BusqueBuy. Preço: R$ ${Number(product.price||0).toFixed(2)}. Links de afiliado verificados.`;
      const productUrl = `${url.origin}/?p=${pid}`;
      
      html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
      html = html.replace(/<meta name="description" content=".*?">/, `<meta name="description" content="${desc}">`);
      html = html.replace(/<meta property="og:title" content=".*?">/, `<meta property="og:title" content="${title}">`);
      html = html.replace(/<meta property="og:description" content=".*?">/, `<meta property="og:description" content="${desc}">`);
      html = html.replace(/<meta property="og:url" content=".*?">/, `<meta property="og:url" content="${productUrl}">`);
      html = html.replace(/<meta name="twitter:title" content=".*?">/, `<meta name="twitter:title" content="${title}">`);
      html = html.replace(/<meta name="twitter:description" content=".*?">/, `<meta name="twitter:description" content="${desc}">`);
      html = html.replace(/<link rel="canonical" href=".*?">/, `<link rel="canonical" href="${productUrl}">`);
      
      const ldJson = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: (product.description||'').slice(0, 200),
        image: product.image ? url.origin + product.image : undefined,
        category: product.category,
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: 'BRL',
          availability: 'https://schema.org/InStock'
        }
      });
      html = html.replace(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${ldJson}</script>`);
      
      return new Response(html, { headers: res.headers });
    }
  }
  
  if (cat) {
    const catName = escHtml(cat);
    const title = `${catName} - Produtos e Ofertas | BusqueBuy`;
    const desc = `Confira os melhores produtos na categoria ${catName} com links de afiliado verificados. Melhores preços e ofertas.`;
    const catUrl = `${url.origin}/?c=${encodeURIComponent(cat)}`;
    
    html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
    html = html.replace(/<meta name="description" content=".*?">/, `<meta name="description" content="${desc}">`);
    html = html.replace(/<meta property="og:title" content=".*?">/, `<meta property="og:title" content="${title}">`);
    html = html.replace(/<meta property="og:description" content=".*?">/, `<meta property="og:description" content="${desc}">`);
    html = html.replace(/<meta property="og:url" content=".*?">/, `<meta property="og:url" content="${catUrl}">`);
    html = html.replace(/<meta name="twitter:title" content=".*?">/, `<meta name="twitter:title" content="${title}">`);
    html = html.replace(/<meta name="twitter:description" content=".*?">/, `<meta name="twitter:description" content="${desc}">`);
    html = html.replace(/<link rel="canonical" href=".*?">/, `<link rel="canonical" href="${catUrl}">`);
    
    return new Response(html, { headers: res.headers });
  }
  
  return next();
}

async function getSitemap(env, url) {
  const baseUrl = url.origin;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  xml += `<url><loc>${baseUrl}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n`;
  
  const products = await env.DB.prepare(
    'SELECT id, name, category FROM products WHERE active = 1 ORDER BY id'
  ).all();
  
  for (const p of products.results) {
    const slug = encodeURIComponent(p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').substring(0, 80));
    xml += `<url><loc>${baseUrl}/?p=${p.id}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>\n`;
  }
  
  const categories = await env.DB.prepare(
    'SELECT DISTINCT name FROM categories ORDER BY name'
  ).all();
  
  for (const c of categories.results) {
    xml += `<url><loc>${baseUrl}/?c=${encodeURIComponent(c.name)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>\n`;
  }
  
  xml += '</urlset>';
  
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml;charset=utf-8', ...cors(), 'Cache-Control': 'public, max-age=3600' }
  });
}

// ─────────────── ROUTER ───────────────

export async function onRequest(context) {
  const { request, env, next } = context;

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors() });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method;

  try {
    // GET /api/products
    if (method === 'GET' && path === '/api/products') {
      return await listProducts(env);
    }

    // POST /api/products
    if (method === 'POST' && path === '/api/products') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await createProduct(request, env);
    }

    // POST /api/products/scrape
    if (method === 'POST' && path === '/api/products/scrape') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await scrapeProduct(request, env);
    }

    // POST /api/products/:id/click
    const clickMatch = path.match(/^\/api\/products\/(\d+)\/click$/);
    if (method === 'POST' && clickMatch) {
      return await trackClick(clickMatch[1], env, request.url);
    }

    // GET/PUT/DELETE /api/products/:id
    const productIdMatch = path.match(/^\/api\/products\/(\d+)$/);
    if (productIdMatch) {
      const id = productIdMatch[1];
      if (method === 'GET') return await getProduct(id, env);
      if (method === 'PUT') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await updateProduct(id, request, env);
      }
      if (method === 'DELETE') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await deleteProduct(id, env);
      }
    }

    // GET/POST /api/categories
    if (method === 'GET' && path === '/api/categories') {
      return await listCategories(env);
    }
    if (method === 'POST' && path === '/api/categories') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await createCategory(request, env);
    }

    // PUT/DELETE /api/categories/:id
    const catIdMatch = path.match(/^\/api\/categories\/(\d+)$/);
    if (catIdMatch) {
      const id = catIdMatch[1];
      if (method === 'PUT') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await updateCategory(id, request, env);
      }
      if (method === 'DELETE') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await deleteCategory(id, env);
      }
    }

    // GET /api/banners
    if (method === 'GET' && path === '/api/banners') {
      return await listBanners(env);
    }
    // GET /api/banners/all (admin - includes inactive)
    if (method === 'GET' && path === '/api/banners/all') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await listAllBanners(env);
    }
    if (method === 'POST' && path === '/api/banners') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await createBanner(request, env);
    }

    // PUT/DELETE /api/banners/:id
    const bannerIdMatch = path.match(/^\/api\/banners\/(\d+)$/);
    if (bannerIdMatch) {
      const id = bannerIdMatch[1];
      if (method === 'PUT') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await updateBanner(id, request, env);
      }
      if (method === 'DELETE') {
        const user = await requireAuth(request, env);
        if (!user) return error('Não autorizado', 401);
        return await deleteBanner(id, env);
      }
    }

    // GET/PUT /api/settings
    if (method === 'GET' && path === '/api/settings') {
      return await getSettings(env);
    }
    if (method === 'PUT' && path === '/api/settings') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await updateSettings(request, env);
    }

    // POST /api/auth/login
    if (method === 'POST' && path === '/api/auth/login') {
      return await handleLogin(request, env);
    }

    // GET /api/auth/me
    if (method === 'GET' && path === '/api/auth/me') {
      return await handleAuthMe(request, env);
    }

    // POST /api/auth/logout
    if (method === 'POST' && path === '/api/auth/logout') {
      return await handleLogout(request, env);
    }

    // POST /api/auth/change-password
    if (method === 'POST' && path === '/api/auth/change-password') {
      return await handleChangePassword(request, env);
    }

    // GET /api/analytics
    if (method === 'GET' && path === '/api/analytics') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await getAnalytics(env);
    }

    // GET /api/intelligence/catalog
    if (method === 'GET' && path === '/api/intelligence/catalog') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await getCatalogIntelligence(env);
    }

    // GET /api/intelligence/seasonal
    if (method === 'GET' && path === '/api/intelligence/seasonal') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await getSeasonalIntelligence(env);
    }

    // POST /api/intelligence/assist
    if (method === 'POST' && path === '/api/intelligence/assist') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await assistProduct(request, env);
    }

    // GET /api/intelligence/recommend
    if (method === 'GET' && path === '/api/intelligence/recommend') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await getRecommendations(env);
    }

    // GET /api/intelligence/insights
    if (method === 'GET' && path === '/api/intelligence/insights') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await getInsights(env);
    }

    // POST /api/intelligence/chat
    if (method === 'POST' && path === '/api/intelligence/chat') {
      const user = await requireAuth(request, env);
      if (!user) return error('Não autorizado', 401);
      return await handleChat(request, env);
    }

    // 404 for unmatched API routes
    if (path.startsWith('/api')) {
      return error('Rota não encontrada', 404);
    }

    // Not an API route, pass through to static files
    return next();
  } catch (e) {
    console.error('API Error:', e);
    return error(e.message || 'Erro interno do servidor', 500);
  }
}
