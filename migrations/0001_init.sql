-- BusqueBuy Database Schema

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price REAL NOT NULL,
  old_price REAL,
  coupon TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Geral',
  brand TEXT DEFAULT '',
  platform TEXT DEFAULT '',
  affiliate_link TEXT NOT NULL,
  image TEXT DEFAULT '',
  emoji TEXT DEFAULT '📦',
  badge TEXT DEFAULT '',
  rating REAL DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  tags TEXT DEFAULT '',
  featured INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  clicks INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '📦',
  product_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS banners (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  price TEXT DEFAULT '',
  old_price TEXT DEFAULT '',
  emoji TEXT DEFAULT '🎉',
  bg_color TEXT DEFAULT '#ff5c00',
  link TEXT DEFAULT '',
  active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  source TEXT DEFAULT 'web',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  token TEXT DEFAULT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Default admin user (password: admin123)
INSERT OR IGNORE INTO users (username, password_hash, name, role) 
VALUES ('admin', 'b3d857cfb3ef0c2af85ce1e7d5623e111a486924d28893ed9795fa24482693a1', 'Administrador', 'admin');

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES ('store_name', 'BusqueBuy');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_tag', 'Links de afiliado verificados');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_title', 'Os melhores produtos com os <em>melhores preços</em>');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_subtitle', 'Produtos selecionados das melhores marcas com ofertas imperdíveis.');
INSERT OR IGNORE INTO settings (key, value) VALUES ('footer_text', 'Links de afiliado verificados · Preços reais · Compra segura');

-- Default categories
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Tecnologia', '💻');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Casa', '🏠');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Moda', '👟');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Beleza', '💄');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Cursos', '📚');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Eletrônicos', '📱');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Fitness', '💪');
INSERT OR IGNORE INTO categories (name, icon) VALUES ('Geral', '🛍️');
