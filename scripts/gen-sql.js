const fs = require('fs');
const products = JSON.parse(fs.readFileSync('./data/products.json', 'utf8'));

function esc(v) { return (v || '').replace(/'/g, "''"); }

const stmts = [];
products.forEach(p => {
  const vals = [
    esc(p.name), esc(p.description || ''), p.price,
    p.old_price || 0, esc(p.coupon || ''), esc(p.category || 'Geral'),
    esc(p.brand || ''), esc(p.platform || ''), esc(p.affiliate_link || ''),
    esc(p.image || ''), esc(p.emoji || '📦'), esc(p.badge || ''),
    p.rating || 0, p.reviews || 0, esc(p.tags || ''),
    p.featured ? 1 : 0, p.active !== undefined ? (p.active ? 1 : 0) : 1,
    p.clicks || 0, p.sort_order || 0
  ];
  
  stmts.push(`INSERT INTO products (name, description, price, old_price, coupon, category, brand, platform, affiliate_link, image, emoji, badge, rating, reviews, tags, featured, active, clicks, sort_order) VALUES ('${vals[0]}', '${vals[1]}', ${vals[2]}, ${vals[3]}, '${vals[4]}', '${vals[5]}', '${vals[6]}', '${vals[7]}', '${vals[8]}', '${vals[9]}', '${vals[10]}', '${vals[11]}', ${vals[12]}, ${vals[13]}, '${vals[14]}', ${vals[15]}, ${vals[16]}, ${vals[17]}, ${vals[18]});`);
});

fs.writeFileSync('./scripts/seed-products.sql', stmts.join('\n'), 'utf8');
console.log('Generated ' + stmts.length + ' INSERT statements');
