const fs = require('fs');
const existing = JSON.parse(fs.readFileSync('./data/products.json', 'utf8'));

const newProducts = [
  {
    "id": 20, "name": "Monitor Gamer AOC Agon G50 27\" 144Hz 0.5ms - Preto",
    "description": "Monitor gamer AOC Agon G50 de 27 polegadas com taxa de atualizacao de 144Hz e tempo de resposta de 0.5ms. Ideal para gamers que buscam performance.",
    "price": 736.00, "old_price": 1284.00, "category": "Eletronicos", "brand": "AOC", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/monitor-gamer-aoc-agon-g50-27-144hz-05ms-27g50f/p/MLB62870125?matt_tool_id=86860625",
    "image": "/images/20-aoc-agon-g50.webp", "emoji": "🖥️", "badge": "desconto", "rating": 4.7, "reviews": 890,
    "tags": "Monitor, Gamer, AOC, 144Hz, 27", "featured": 1, "clicks": 0, "sort_order": 22
  },
  {
    "id": 21, "name": "Motorola Edge 60 Neo 5G 256GB, 24GB RAM, 50MP Sony, Tela 1.5K - Cinza",
    "description": "Motorola Edge 60 Neo 5G com 256GB e 24GB de RAM (12GB + 12GB Boost). Camera Sony de 50MP com IA e tela Super HD 1.5K.",
    "price": 1799.00, "old_price": 3999.00, "category": "Tecnologia", "brand": "Motorola", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/smartphone-motorola-edge-60-neo-5g-256gb-24gb-12gb-ram-12gb-ram-boost-50mp-sony-camera-moto-ai-e-tela-15k-super-hd-cinza/p/MLB58684601?matt_tool_id=86860625",
    "image": "/images/21-motorola-edge-60-neo.webp", "emoji": "📱", "badge": "desconto", "rating": 4.8, "reviews": 670,
    "tags": "Motorola, Edge 60, Neo, 5G, 256GB", "featured": 1, "clicks": 0, "sort_order": 21
  },
  {
    "id": 22, "name": "Supercoffee Doce de Leite Economic Size 380g - Caffeine Army",
    "description": "Supercoffee sabor doce de leite no tamanho economico de 380g da Caffeine Army. Cafeina, foco e energia limpa para o seu dia.",
    "price": 165.92, "old_price": 216.90, "category": "Beleza", "brand": "Caffeine Army", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/supercoffee-doce-de-leite-economic-size-380g-caffeine-army/p/MLB51758944?matt_tool_id=86860625",
    "image": "/images/22-supercoffee-doce-leite.webp", "emoji": "☕", "badge": "desconto", "rating": 4.9, "reviews": 2340,
    "tags": "Supercoffee, Caffeine Army, Doce de Leite, Cafeina", "featured": 0, "clicks": 0, "sort_order": 20
  },
  {
    "id": 23, "name": "Smart TV Philco 58\" 4K UHD LED Roku Dolby Audio Wi-Fi",
    "description": "Smart TV Philco de 58 polegadas com resolucao 4K UHD, plataforma Roku, Dolby Audio e Wi-Fi integrado. Experiencia cinematografica em casa.",
    "price": 2289.00, "old_price": 3999.00, "category": "Eletronicos", "brand": "Philco", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/smart-tv-philco-58-p58vik-4k-uhd-led-roku-dolby-audio-wi-fi-hdr10-110220v/p/MLB67275824?matt_tool_id=86860625",
    "image": "/images/23-tv-philco-58-4k.webp", "emoji": "📺", "badge": "desconto", "rating": 4.6, "reviews": 520,
    "tags": "Smart TV, Philco, 4K, Roku, 58", "featured": 0, "clicks": 0, "sort_order": 19
  },
  {
    "id": 24, "name": "Micro-ondas Electrolux 20L Branco Funcao Tira Odor MTO30 127V",
    "description": "Micro-ondas Electrolux de 20 litros na cor branca com funcao tira odor e descongelar. Modelo MTO30, 127V.",
    "price": 449.00, "old_price": 599.00, "category": "Eletronicos", "brand": "Electrolux", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/micro-ondas-electrolux-20l-branco-com-funco-tira-odor-e-descongelar-mto30-127v/p/MLB6309815?matt_tool_id=86860625",
    "image": "/images/24-microondas-electrolux-20l.webp", "emoji": "🍳", "badge": "desconto", "rating": 4.8, "reviews": 1450,
    "tags": "Micro-ondas, Electrolux, 20L, 127V", "featured": 0, "clicks": 0, "sort_order": 18
  },
  {
    "id": 25, "name": "Apple iPhone 15 128GB - Azul (Distribuidor Autorizado)",
    "description": "Apple iPhone 15 com 128GB de armazenamento na cor azul. Vendido por distribuidor autorizado Apple com garantia oficial.",
    "price": 3998.00, "old_price": 7209.00, "category": "Tecnologia", "brand": "Apple", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/apple-iphone-15-128-gb-azul-distribuidor-autorizado/p/MLB1027172667?matt_tool_id=86860625",
    "image": "/images/25-iphone-15-azul.webp", "emoji": "📱", "badge": "exclusivo", "rating": 4.9, "reviews": 3200,
    "tags": "Apple, iPhone 15, 128GB, Azul", "featured": 1, "clicks": 0, "sort_order": 17
  },
  {
    "id": 26, "name": "Caixa de Som Aiwa Boombox Plus 200W Bluetooth - Preto",
    "description": "Caixa de som Aiwa Boombox Plus com 200W de potencia, Bluetooth e design portatil. Som potente para festas e eventos.",
    "price": 1229.00, "old_price": 1999.00, "category": "Eletronicos", "brand": "Aiwa", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/caixa-de-som-boombox-plus-200w-220v-aiwa-bbs-01-b-preto/p/MLB46439669?matt_tool_id=86860625",
    "image": "/images/26-aiwa-boombox-200w.webp", "emoji": "🔊", "badge": "desconto", "rating": 4.5, "reviews": 420,
    "tags": "Caixa de Som, Aiwa, Boombox, 200W, Bluetooth", "featured": 0, "clicks": 0, "sort_order": 16
  },
  {
    "id": 27, "name": "Bicicleta Ergonometrica Fitness Sevenfit Cardio e Musculacao",
    "description": "Bicicleta ergonometrica Sevenfit para cardio e musculacao com base robusta e 6kg de inercia. Ideal para treinos em casa.",
    "price": 532.00, "old_price": 1094.00, "category": "Fitness", "brand": "Sevenfit", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/bicicleta-ergometrica-fitness-para-cardio-e-musculaco-com-base-cor-preto-e-vermelho-6kg-inercia-marca-sevenfit/p/MLB42978348?matt_tool_id=86860625",
    "image": "/images/27-bike-sevenfit.webp", "emoji": "🚴", "badge": "desconto", "rating": 4.4, "reviews": 280,
    "tags": "Bicicleta, Ergonometrica, Sevenfit, Fitness, Cardio", "featured": 0, "clicks": 0, "sort_order": 15
  },
  {
    "id": 28, "name": "Smart TV Philco 43\" Full HD LED Roku Dolby Audio Wi-Fi",
    "description": "Smart TV Philco de 43 polegadas com resolucao Full HD, plataforma Roku, Dolby Audio e Wi-Fi. Excelente custo-beneficio.",
    "price": 1398.00, "old_price": 2499.00, "category": "Eletronicos", "brand": "Philco", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/smart-tv-philco-43-p43vik-roku-led-dolby-audio-wi-fi-hdmi-hdr-full-hd-110220v/p/MLB63040715?matt_tool_id=86860625",
    "image": "/images/28-tv-philco-43-fhd.webp", "emoji": "📺", "badge": "desconto", "rating": 4.5, "reviews": 690,
    "tags": "Smart TV, Philco, Full HD, Roku, 43", "featured": 0, "clicks": 0, "sort_order": 14
  },
  {
    "id": 29, "name": "Tenis Flyer Runner Mesh BDP Puma Masculino",
    "description": "Tenis Puma Flyer Runner com cabedal em mesh respiravel e sola BDP. Conforto e estilo para corrida e uso diario.",
    "price": 208.99, "old_price": 379.99, "category": "Moda", "brand": "PUMA", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/tnis-flyer-runner-mesh-bdp-puma/p/MLB3806655487?matt_tool_id=86860625",
    "image": "/images/29-tenis-puma-flyer-runner.webp", "emoji": "👟", "badge": "desconto", "rating": 4.7, "reviews": 1560,
    "tags": "Tenis, Puma, Flyer Runner, Mesh, Corrida", "featured": 0, "clicks": 0, "sort_order": 13
  },
  {
    "id": 30, "name": "Omega Plus 240 Capsulas Dark Lab Suplemento",
    "description": "Omega Plus Dark Lab com 240 capsulas. Suplemento rico em omega 3 para saude cardiovascular e cognitiva.",
    "price": 179.90, "old_price": 599.90, "category": "Fitness", "brand": "Dark Lab", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/omega-plus-240-caps-dark-lab/p/MLB66597831?matt_tool_id=86860625",
    "image": "/images/30-omega-darklab.webp", "emoji": "💊", "badge": "desconto", "rating": 4.8, "reviews": 890,
    "tags": "Omega Plus, Dark Lab, Suplemento, 240 Caps", "featured": 0, "clicks": 0, "sort_order": 12
  },
  {
    "id": 31, "name": "Motorola Moto G86 5G 256GB, 24GB RAM, 50MP Sony OIS, IP68+IP69 - Vermelho",
    "description": "Motorola Moto G86 5G com 256GB e 24GB RAM Boost. Camera Sony 50MP com OIS, video 4K e certificacao IP68+IP69.",
    "price": 1538.00, "old_price": 2999.00, "category": "Tecnologia", "brand": "Motorola", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/smartphone-motorola-moto-g86-5g-256gb-24gb-8gb-ram16gb-ram-boost-tela-15k-poled-50mp-sony-camera-ois-moto-ai-videos-em-4k-ip68-ip69-vermelho/p/MLB51340616?matt_tool_id=86860625",
    "image": "/images/31-motorola-g86-vermelho.webp", "emoji": "📱", "badge": "top", "rating": 4.9, "reviews": 410,
    "tags": "Motorola, Moto G86, 5G, IP68, Premium", "featured": 1, "clicks": 0, "sort_order": 11
  },
  {
    "id": 32, "name": "Fritadeira Eletrica Mondial Oven 12 Litros AFON-12L-BG 127V",
    "description": "Fritadeira eletrica Mondial AFON-12L-BG tipo forno oven com 12 litros de capacidade. Versatil para assar, fritar e gratinar.",
    "price": 459.98, "old_price": 899.00, "category": "Casa", "brand": "Mondial", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/fritadeira-eletrica-afon-12l-bg-forno-oven-12-litros-preto-mondial/p/MLB45070708?matt_tool_id=86860625",
    "image": "/images/32-fritadeira-mondial-12l.webp", "emoji": "🍗", "badge": "desconto", "rating": 4.6, "reviews": 730,
    "tags": "Fritadeira, Eletrica, Mondial, 12L, Air Fryer", "featured": 0, "clicks": 0, "sort_order": 10
  },
  {
    "id": 33, "name": "PlayStation 5 Slim Edicao Digital 825GB - Branco",
    "description": "Console PlayStation 5 Slim Edicao Digital com 825GB SSD. Design compacto, carregamento ultrarrapido e jogos em ate 4K.",
    "price": 3825.00, "old_price": 4890.00, "category": "Tecnologia", "brand": "Sony", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/console-playstation-5-slim-edico-digital-825-gb-branco-sony/p/MLB29001054?matt_tool_id=86860625",
    "image": "/images/33-ps5-slim-digital.webp", "emoji": "🎮", "badge": "desconto", "rating": 4.9, "reviews": 2100,
    "tags": "PlayStation, PS5, Slim, Digital, Sony", "featured": 1, "clicks": 0, "sort_order": 9
  },
  {
    "id": 34, "name": "Creatina Monohidratada Pura 1kg Dark Lab Sem Sabor",
    "description": "Creatina monohidratada pura 1kg da Dark Lab. Suplemento essencial para ganho de forca e performance nos treinos.",
    "price": 59.90, "old_price": 159.90, "category": "Fitness", "brand": "Dark Lab", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/creatina-monohidratada-pura-1kg-dark-lab-unidade-sem-sabor/p/MLB25929487?matt_tool_id=86860625",
    "image": "/images/34-creatina-darklab-1kg.webp", "emoji": "💪", "badge": "desconto", "rating": 4.9, "reviews": 4500,
    "tags": "Creatina, Dark Lab, 1kg, Suplemento, Performance", "featured": 0, "clicks": 0, "sort_order": 8
  },
  {
    "id": 35, "name": "Creatina Monohidratada 500g Growth Supplements Sem Sabor",
    "description": "Creatina monohidratada 500g da Growth Supplements. Alta pureza para melhor performance e recuperacao muscular.",
    "price": 69.90, "old_price": 104.90, "category": "Fitness", "brand": "Growth Supplements", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/creatina-monohidratada-500g-growth-supplements-sem-sabor-em-po/p/MLB66637233?matt_tool_id=86860625",
    "image": "/images/35-creatina-growth-500g.webp", "emoji": "💪", "badge": "desconto", "rating": 4.8, "reviews": 3200,
    "tags": "Creatina, Growth, 500g, Suplemento", "featured": 0, "clicks": 0, "sort_order": 7
  },
  {
    "id": 36, "name": "Tenis Casual Kappa Zenit Masculino Unissex Conforto",
    "description": "Tenis casual Kappa Zenit masculino unissex com design moderno e conforto para o dia a dia. Solado resistente e duravel.",
    "price": 99.99, "old_price": 229.99, "category": "Moda", "brand": "Kappa", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/tnis-casual-kappa-zenit-masculino-unissex-conforto/p/MLB5408593708?matt_tool_id=86860625",
    "image": "/images/36-tenis-kappa-zenit.webp", "emoji": "👟", "badge": "desconto", "rating": 4.4, "reviews": 380,
    "tags": "Tenis, Kappa, Zenit, Casual, Conforto", "featured": 0, "clicks": 0, "sort_order": 6
  },
  {
    "id": 37, "name": "Purificador de Agua Consul Branco Refrigerado CPB34ASVNA 127/220V",
    "description": "Purificador de agua Consul branco refrigerado com protecao antibacterias. Modelo CPB34ASVNA bivolt.",
    "price": 455.90, "old_price": 639.00, "category": "Eletronicos", "brand": "Consul", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/purificador-de-agua-consul-branco-refrigerado-com-proteco-antibacterias-cpb34asvna/p/MLB23463576?matt_tool_id=86860625",
    "image": "/images/37-purificador-consul.webp", "emoji": "💧", "badge": "desconto", "rating": 4.7, "reviews": 920,
    "tags": "Purificador, Agua, Consul, Refrigerado", "featured": 0, "clicks": 0, "sort_order": 5
  },
  {
    "id": 38, "name": "Micro-ondas Electrolux MTO30 20L Funcao Tira Odor - 220V",
    "description": "Micro-ondas Electrolux MTO30 de 20 litros na cor branca com funcao tira odor e descongelar. Modelo 220V.",
    "price": 449.10, "old_price": 599.00, "category": "Eletronicos", "brand": "Electrolux", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/micro-ondas-mto30-20l-com-funco-tira-odor-e-descongelar-cor-branco-electrolux/p/MLB6309816?matt_tool_id=86860625",
    "image": "/images/38-microondas-electrolux-220v.webp", "emoji": "🍳", "badge": "desconto", "rating": 4.8, "reviews": 1100,
    "tags": "Micro-ondas, Electrolux, 20L, 220V", "featured": 0, "clicks": 0, "sort_order": 4
  },
  {
    "id": 39, "name": "Carregador Adaptador USB-C 20W Apple para iPhone - Branco",
    "description": "Carregador original Apple USB-C de 20W para iPhone. Carregamento rapido e seguro. Distribuidor autorizado.",
    "price": 139.99, "old_price": 419.00, "category": "Tecnologia", "brand": "Apple", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/carregador-adaptador-usb-c-de-20w-para-iphone-apple-branco-a2465-distribuidor-autorizado/p/MLB1051639606?matt_tool_id=86860625",
    "image": "/images/39-carregador-apple-20w.webp", "emoji": "🔌", "badge": "desconto", "rating": 4.9, "reviews": 1800,
    "tags": "Carregador, Apple, USB-C, 20W, iPhone", "featured": 0, "clicks": 0, "sort_order": 3
  },
  {
    "id": 40, "name": "Smart TV Philco 40\" Full HD LED Roku Dolby Audio Wi-Fi",
    "description": "Smart TV Philco de 40 polegadas com resolucao Full HD, plataforma Roku, Dolby Audio e Wi-Fi integrado. Otima para quartos e salas.",
    "price": 1299.00, "old_price": 2099.00, "category": "Eletronicos", "brand": "Philco", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/smart-tv-philco-40-p40vik-led-roku-dolby-audio-wi-fi-hdmi-hdr-full-hd-110220v/p/MLB67270079?matt_tool_id=86860625",
    "image": "/images/40-tv-philco-40-fhd.webp", "emoji": "📺", "badge": "desconto", "rating": 4.5, "reviews": 570,
    "tags": "Smart TV, Philco, Full HD, Roku, 40", "featured": 0, "clicks": 0, "sort_order": 2
  },
  {
    "id": 41, "name": "Conjunto de Panelas Antiaderente 10 Pecas Teflon Varias Cores",
    "description": "Conjunto com 10 pecas de panelas antiaderentes com revestimento em teflon. Varias cores, tampas de vidro e cabos ergonomicos.",
    "price": 229.90, "old_price": null, "category": "Casa", "brand": "Essenza di Chef", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/conjunto-panelas-antiaderente-10-pecas-teflon-varias-cores/p/MLB4107271844?matt_tool_id=86860625",
    "image": "/images/41-panelas-10-pecas.webp", "emoji": "🍳", "badge": "novo", "rating": 4.3, "reviews": 150,
    "tags": "Panelas, Antiaderente, 10 Pecas, Teflon", "featured": 0, "clicks": 0, "sort_order": 1
  }
];

const merged = [...existing, ...newProducts];
fs.writeFileSync('./data/products.json', JSON.stringify(merged, null, 2), 'utf8');
console.log('Merged: ' + merged.length + ' products total');
