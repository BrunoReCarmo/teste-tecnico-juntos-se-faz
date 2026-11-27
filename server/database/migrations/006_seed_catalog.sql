-- Seed inicial idempotente de produtos e avaliações (executado automaticamente no primeiro boot do Docker Postgres).

INSERT INTO products (id, slug, name, subtitle, category, description, price_cents, rating, stock, image_url, highlights, is_active)
VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    'apple-watch-series-9',
    'APPLE WATCH SERIES 9',
    '45mm • GPS + Cellular',
    'wearables',
    'Tela Retina Sempre Ativa ultrabrilhante, chip S9 SiP com gesto de toque duplo, monitoramento avançado de saúde e resistência à água de até 50 metros.',
    329900,
    4.9,
    8,
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"activity","label":"Monitor de atividade"},{"icon":"moon","label":"Rastreio de sono"},{"icon":"alarm","label":"Alarme inteligente"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'apple-airpods-pro-2',
    'APPLE AIRPODS PRO 2',
    'USB-C • Cancelamento Ativo',
    'audio',
    'Cancelamento Ativo de Ruído até 2x superior, Áudio Adaptativo com chip H2, modo Ambiente inteligente e estojo MagSafe resistente a poeira e água.',
    189900,
    4.8,
    12,
    'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"audio","label":"ANC Adaptativo"},{"icon":"battery","label":"Até 30h de bateria"},{"icon":"spark","label":"Áudio Espacial"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'apple-airpods-max',
    'AIRPODS MAX STUDIO',
    'Over-Ear • Alumínio Anodizado',
    'audio',
    'Drivers dinâmicos projetados para alta fidelidade, almofadas em espuma viscoelástica acústica e cancelamento de ruído de nível de estúdio.',
    459900,
    5.0,
    2,
    'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"audio","label":"Som Hi-Fi"},{"icon":"battery","label":"20h contínuas"},{"icon":"shield","label":"Alumínio premium"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'macbook-pro-16-m3',
    'MACBOOK PRO 16" M3',
    '18GB RAM • 512GB SSD',
    'computers',
    'Desempenho extremo com chip Apple M3 Pro, tela Liquid Retina XDR de 120Hz e até 22 horas de bateria para fluxos profissionais de código e vídeo.',
    1849900,
    4.9,
    5,
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"cpu","label":"Chip M3 Pro"},{"icon":"screen","label":"Tela XDR 120Hz"},{"icon":"battery","label":"22h de bateria"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'iphone-15-pro-titanium',
    'IPHONE 15 PRO',
    '256GB • Titânio Natural',
    'mobile',
    'Estrutura em titânio aeroespacial, chip A17 Pro, sistema de câmeras Pro de 48MP com teleobjetiva e porta USB-C de alta velocidade.',
    799900,
    4.8,
    6,
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"cpu","label":"Chip A17 Pro"},{"icon":"camera","label":"Câmera 48MP"},{"icon":"shield","label":"Titânio grau 5"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'ipad-pro-12-9',
    'IPAD PRO 12.9"',
    'M2 • Liquid Retina XDR',
    'mobile',
    'Potência de notebook em um formato ultrafino com tela ProMotion, suporte ao Apple Pencil de baixa latência e conectividade Wi-Fi 6E.',
    899900,
    4.7,
    4,
    'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"cpu","label":"Chip Apple M2"},{"icon":"screen","label":"ProMotion 120Hz"},{"icon":"spark","label":"Apple Pencil"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'keychron-mechanical-pro',
    'TECLADO MECÂNICO PRO',
    'Wireless • Switches Táteis',
    'accessories',
    'Teclado mecânico hot-swappable com conexão Bluetooth 5.1 para até 3 dispositivos, iluminação ajustável e chassi em alumínio CNC.',
    84900,
    4.6,
    0,
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"spark","label":"Hot-Swappable"},{"icon":"battery","label":"Bateria 4000mAh"},{"icon":"shield","label":"Corpo em alumínio"}]'::jsonb,
    TRUE
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'pulse-bluetooth-speaker',
    'CAIXA PULSE 360',
    'IP67 • Graves Potentes',
    'audio',
    'Som omnidirecional de 360 graus com radiadores passivos duplos, proteção contra água e poeira IP67 e emparelhamento estéreo.',
    69900,
    4.5,
    15,
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    '[{"icon":"audio","label":"Áudio 360°"},{"icon":"shield","label":"Proteção IP67"},{"icon":"battery","label":"16h de som"}]'::jsonb,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_reviews (id, product_id, author_name, rating, comment, created_at)
VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Lucas Mendes', 5, 'Tela muito brilhante mesmo sob sol forte e o monitoramento de sono é super preciso.', '2026-10-12T14:30:00.000Z'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Camila Rocha', 5, 'Entrega rápida e acabamento impecável. O gesto de toque duplo quebra muito galho.', '2026-11-01T18:15:00.000Z'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'Rafael Costa', 5, 'Cancelamento de ruído absurdo para trabalhar no escritório e viajar de avião.', '2026-10-20T09:45:00.000Z'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000002', 'Beatriz Almeida', 4, 'Excelente qualidade de som e encaixe confortável. Estojo USB-C muito prático.', '2026-11-05T20:10:00.000Z'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000003', 'Thiago Martins', 5, 'Áudio de estúdio de verdade. As almofadas são confortáveis mesmo após horas de uso.', '2026-11-10T11:20:00.000Z'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000004', 'Fernanda Lima', 5, 'Compila projetos enormes em segundos sem esquentar. A bateria dura o dia inteiro.', '2026-11-14T16:00:00.000Z'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000005', 'Gabriel Souza', 5, 'Acabamento em titânio deixou o aparelho bem mais leve. Câmera sensacional à noite.', '2026-11-18T13:05:00.000Z')
ON CONFLICT (id) DO NOTHING;
