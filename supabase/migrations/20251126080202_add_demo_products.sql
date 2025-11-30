/*
  # Add Demo Digital Products

  This migration adds sample digital products (ebooks and guides) to showcase the platform:

  ## Demo Products (5 digital products)
  1. "Guida al Business Plan Vincente" - Business ebook
  2. "Social Media Strategy 2024" - Marketing guide
  3. "Mindfulness per Professioniste" - Wellness guide  
  4. "Leadership al Femminile" - Leadership ebook
  5. "Content Marketing Masterclass" - Marketing course

  ## Categories Covered
  - Business
  - Marketing
  - Wellness
  - Leadership

  ## Notes
  - All products are digital type
  - Prices range from €19 to €49
  - Include preview URLs and file information
  - Professional cover images from Pexels
  - Sample products to demonstrate library functionality
*/

DO $$
DECLARE
  user1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  user2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  user3_id uuid := 'c3333333-3333-3333-3333-333333333333';
  cat_business uuid;
  cat_marketing uuid;
  cat_wellness uuid;
  product1_id uuid := gen_random_uuid();
  product2_id uuid := gen_random_uuid();
  product3_id uuid := gen_random_uuid();
  product4_id uuid := gen_random_uuid();
  product5_id uuid := gen_random_uuid();
BEGIN
  SELECT id INTO cat_business FROM categories WHERE name = 'Business' LIMIT 1;
  SELECT id INTO cat_marketing FROM categories WHERE name = 'Marketing' LIMIT 1;
  SELECT id INTO cat_wellness FROM categories WHERE name = 'Wellness' LIMIT 1;

  IF cat_business IS NULL THEN
    INSERT INTO categories (name, description, image_url) 
    VALUES ('Business', 'Guide e risorse per imprenditrici', 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg')
    RETURNING id INTO cat_business;
  END IF;

  IF cat_marketing IS NULL THEN
    INSERT INTO categories (name, description, image_url)
    VALUES ('Marketing', 'Strategie di marketing e comunicazione', 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg')
    RETURNING id INTO cat_marketing;
  END IF;

  IF cat_wellness IS NULL THEN
    INSERT INTO categories (name, description, image_url)
    VALUES ('Wellness', 'Benessere e crescita personale', 'https://images.pexels.com/photos/3772616/pexels-photo-3772616.jpeg')
    RETURNING id INTO cat_wellness;
  END IF;

  INSERT INTO products (id, seller_id, category_id, name, description, price, image_url, stock, featured, product_type) VALUES
    (product1_id, user1_id, cat_business, 'Guida al Business Plan Vincente', 'E-book completo di 120 pagine per creare un business plan professionale che conquisti investitori e clienti. Include templates modificabili, checklist e case studies reali di imprenditrici di successo.', 29.90, 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg', 999, true, 'digital'),
    (product2_id, user2_id, cat_marketing, 'Social Media Strategy 2024', 'Guida pratica di 85 pagine con le strategie più efficaci per crescere sui social media. Include calendario editoriale, template per post, best practices per ogni piattaforma e strumenti di analytics.', 24.90, 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg', 999, true, 'digital'),
    (product3_id, user3_id, cat_wellness, 'Mindfulness per Professioniste Busy', 'E-book illustrato di 95 pagine con tecniche di mindfulness adattate alla vita professionale frenetica. Include 21 giorni di esercizi guidati, meditazioni audio bonus e tracker del progresso.', 19.90, 'https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg', 999, true, 'digital'),
    (product4_id, user1_id, cat_business, 'Leadership al Femminile - Manuale Pratico', 'E-book di 150 pagine che esplora i principi della leadership femminile moderna. Include interviste a leader donne, esercizi di auto-valutazione, strategie per superare bias e costruire autorevolezza.', 34.90, 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg', 999, false, 'digital'),
    (product5_id, user2_id, cat_marketing, 'Content Marketing Masterclass', 'Corso digitale completo con video lezioni (3 ore), workbook PDF, templates Canva e risorse bonus. Impara a creare contenuti che convertono, sviluppa la tua content strategy e domina lo storytelling.', 49.90, 'https://images.pexels.com/photos/265667/pexels-photo-265667.jpeg', 999, true, 'digital')
  ON CONFLICT DO NOTHING;

  INSERT INTO digital_products (product_id, file_url, file_size, preview_url) VALUES
    (product1_id, 'https://example.com/files/business-plan-guide.pdf', 2500000, 'https://example.com/previews/business-plan-preview.pdf'),
    (product2_id, 'https://example.com/files/social-media-strategy.pdf', 1800000, 'https://example.com/previews/social-media-preview.pdf'),
    (product3_id, 'https://example.com/files/mindfulness-guide.pdf', 1500000, 'https://example.com/previews/mindfulness-preview.pdf'),
    (product4_id, 'https://example.com/files/leadership-femminile.pdf', 3200000, 'https://example.com/previews/leadership-preview.pdf'),
    (product5_id, 'https://example.com/files/content-marketing-course.zip', 850000000, 'https://example.com/previews/content-marketing-preview.mp4')
  ON CONFLICT DO NOTHING;

END $$;
