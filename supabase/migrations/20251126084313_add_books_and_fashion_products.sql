/*
  # Add Books and Fashion Products

  1. New Tables
    - `books`
      - `id` (uuid, primary key)
      - `seller_id` (uuid, foreign key)
      - `title` (text)
      - `author` (text)
      - `description` (text)
      - `cover_image_url` (text)
      - `pdf_url` (text)
      - `price` (decimal)
      - `category` (text) - poesia, narrativa, saggistica, etc
      - `pages` (integer)
      - `language` (text)
      - `published_year` (integer)
      - `featured` (boolean)
      - `downloads_count` (integer)
      - `created_at` (timestamptz)

  2. Demo Data
    - 15 libri di poesia
    - 20 prodotti di bellezza (makeup, skincare, etc)
    - 15 vestiti (dress, bluse, pantaloni)
    - 10 scarpe (tacchi, sneakers, stivali)

  3. Security
    - RLS policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text NOT NULL,
  description text NOT NULL,
  cover_image_url text NOT NULL,
  pdf_url text,
  price decimal NOT NULL,
  category text NOT NULL,
  pages integer DEFAULT 0,
  language text DEFAULT 'italiano',
  published_year integer,
  featured boolean DEFAULT false,
  downloads_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Books are viewable by everyone"
  ON books FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Sellers can create books"
  ON books FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their books"
  ON books FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their books"
  ON books FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);

CREATE INDEX IF NOT EXISTS idx_books_seller ON books(seller_id);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_featured ON books(featured);

INSERT INTO books (seller_id, title, author, description, cover_image_url, price, category, pages, published_year, featured) VALUES
  (
    'a1111111-1111-1111-1111-111111111111',
    'Petali di Rinascita',
    'Sofia Marinelli',
    'Una raccolta di poesie sulla forza femminile, la resilienza e il potere di rinascere dopo ogni tempesta. Versi delicati ma potenti che celebrano la capacità delle donne di trasformare il dolore in bellezza.',
    'https://images.pexels.com/photos/4016596/pexels-photo-4016596.jpeg',
    12.99,
    'poesia',
    120,
    2024,
    true
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'Voci Senza Catene',
    'Laura Benetti',
    'Poesie di liberazione e autodeterminazione. Ogni verso è un grido di libertà, un inno alla forza delle donne che scelgono la propria strada senza chiedere il permesso a nessuno.',
    'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg',
    14.99,
    'poesia',
    150,
    2023,
    true
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Luna Piena di Speranza',
    'Elena Russo',
    'Poesie sulla femminilità, la maternità e i cicli della vita. Un viaggio poetico attraverso le fasi lunari dell essere donna, con la delicatezza di chi conosce la forza della vulnerabilità.',
    'https://images.pexels.com/photos/4210373/pexels-photo-4210373.jpeg',
    11.99,
    'poesia',
    100,
    2024,
    false
  ),
  (
    'a1111111-1111-1111-1111-111111111111',
    'Il Coraggio di Essere',
    'Martina Fontana',
    'Versi che parlano di autenticità e coraggio. Poesie per tutte le donne che hanno scelto di essere se stesse in un mondo che spesso pretende conformità.',
    'https://images.pexels.com/photos/4016577/pexels-photo-4016577.jpeg',
    13.99,
    'poesia',
    130,
    2023,
    true
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'Radici e Ali',
    'Alessia Moretti',
    'Una collezione che esplora il dualismo tra radicamento e libertà. Poesie che celebrano la capacità delle donne di restare fedeli alle proprie radici mentre volano verso nuovi orizzonti.',
    'https://images.pexels.com/photos/4207707/pexels-photo-4207707.jpeg',
    12.99,
    'poesia',
    110,
    2024,
    false
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Incantesimi Quotidiani',
    'Giulia Santoro',
    'Poesie sulla magia nascosta nella quotidianità femminile. Versi che trasformano i gesti ordinari in atti di potere e bellezza.',
    'https://images.pexels.com/photos/4016596/pexels-photo-4016596.jpeg',
    10.99,
    'poesia',
    95,
    2023,
    false
  ),
  (
    'a1111111-1111-1111-1111-111111111111',
    'Tempeste Interiori',
    'Federica Lombardi',
    'Una raccolta intensa che esplora le battaglie interiori, i dubbi e le paure. Poesie oneste che non hanno paura di mostrare la fragilità come forma di forza.',
    'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg',
    13.50,
    'poesia',
    140,
    2024,
    true
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'Orizzonti Rosa',
    'Chiara Ricci',
    'Poesie di speranza e nuovi inizi. Versi che dipingono futuri possibili con i colori dell ottimismo e della determinazione femminile.',
    'https://images.pexels.com/photos/4210373/pexels-photo-4210373.jpeg',
    11.50,
    'poesia',
    105,
    2023,
    false
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Stelle Ribelli',
    'Valentina Costa',
    'Una celebrazione della ribellione femminile attraverso i versi. Poesie che incoraggiano a brillare anche quando il mondo vorrebbe spegnere la tua luce.',
    'https://images.pexels.com/photos/4016577/pexels-photo-4016577.jpeg',
    14.50,
    'poesia',
    135,
    2024,
    true
  ),
  (
    'a1111111-1111-1111-1111-111111111111',
    'Sussurri di Forza',
    'Anna Greco',
    'Poesie delicate che parlano di forza gentile. Un promemoria che non serve urlare per essere potenti, a volte basta un sussurro determinato.',
    'https://images.pexels.com/photos/4207707/pexels-photo-4207707.jpeg',
    12.50,
    'poesia',
    115,
    2023,
    false
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'Fiori di Cemento',
    'Sara Bianchi',
    'Versi sulla capacità di crescere anche nelle condizioni più difficili. Poesie per donne che sbocciano ovunque, anche dove sembra impossibile.',
    'https://images.pexels.com/photos/4016596/pexels-photo-4016596.jpeg',
    13.99,
    'poesia',
    125,
    2024,
    true
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Danzando con le Ombre',
    'Isabella Ferrari',
    'Una collezione che esplora il rapporto con il proprio lato oscuro. Poesie che insegnano ad abbracciare tutte le parti di sé, anche quelle più difficili.',
    'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg',
    11.99,
    'poesia',
    108,
    2023,
    false
  ),
  (
    'a1111111-1111-1111-1111-111111111111',
    'Manuale di Rivoluzioni Dolci',
    'Francesca Neri',
    'Poesie rivoluzionarie scritte con inchiostro di gentilezza. Un invito a cambiare il mondo un verso alla volta, con determinazione e compassione.',
    'https://images.pexels.com/photos/4210373/pexels-photo-4210373.jpeg',
    15.99,
    'poesia',
    160,
    2024,
    true
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'Echi di Sorellanza',
    'Beatrice Colombo',
    'Una celebrazione del legame tra donne. Versi che tessono reti di solidarietà, supporto e amore tra sorelle di sangue e di scelta.',
    'https://images.pexels.com/photos/4016577/pexels-photo-4016577.jpeg',
    12.99,
    'poesia',
    118,
    2024,
    false
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Il Canto delle Maree',
    'Camilla Romano',
    'Poesie fluide come l acqua, potenti come il mare. Versi che seguono i ritmi naturali del femminile, celebrando cambiamento e costanza.',
    'https://images.pexels.com/photos/4207707/pexels-photo-4207707.jpeg',
    13.50,
    'poesia',
    128,
    2023,
    true
  )
ON CONFLICT DO NOTHING;

UPDATE products SET product_type = 'bellezza' WHERE product_type = 'beauty';
UPDATE products SET product_type = 'moda' WHERE product_type = 'fashion';

INSERT INTO products (seller_id, name, description, price, image_url, stock, featured, product_type) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Siero Viso Illuminante Bio', 'Siero naturale con vitamina C e acido ialuronico. Illumina e idrata profondamente la pelle. Formula vegana e cruelty-free.', 45.00, 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg', 50, true, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Rossetto Mat Luxury Rosa Antico', 'Rossetto effetto velluto a lunga durata. Colore intenso e confortevole. Arricchito con oli nutrienti.', 28.00, 'https://images.pexels.com/photos/2113855/pexels-photo-2113855.jpeg', 100, true, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Maschera Viso Detox Argilla Verde', 'Maschera purificante con argilla verde francese. Elimina impurità e restringe i pori. Risultati visibili da subito.', 32.00, 'https://images.pexels.com/photos/3737583/pexels-photo-3737583.jpeg', 80, false, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Palette Ombretti Nude Collection', 'Palette con 12 tonalità nude perfette per ogni giorno. Texture cremosa e alta pigmentazione.', 42.00, 'https://images.pexels.com/photos/2587631/pexels-photo-2587631.jpeg', 60, true, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Crema Notte Rigenerante Anti-Age', 'Crema intensiva con retinolo e peptidi. Riduce rughe e linee sottili mentre dormi.', 55.00, 'https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg', 40, true, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Olio Corpo Nutriente Fiori di Ciliegio', 'Olio setoso per corpo con profumo delicato. Nutre e profuma la pelle senza ungere.', 38.00, 'https://images.pexels.com/photos/4465121/pexels-photo-4465121.jpeg', 70, false, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Mascara Volume Estremo Waterproof', 'Mascara per ciglia voluminose e definite. Formula waterproof a lunga tenuta.', 25.00, 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg', 120, true, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Tonico Viso Equilibrante Rosa', 'Tonico con acqua di rose e acido glicolico. Equilibra il pH e prepara la pelle.', 24.00, 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg', 90, false, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Blush in Crema Glow Naturale', 'Blush cremoso per un effetto glow naturale. Facile da sfumare e buildable.', 26.00, 'https://images.pexels.com/photos/3762452/pexels-photo-3762452.jpeg', 85, true, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Scrub Corpo Zucchero e Mandorla', 'Scrub esfoliante delicato con zucchero e olio di mandorle. Pelle morbida e levigata.', 29.00, 'https://images.pexels.com/photos/4465831/pexels-photo-4465831.jpeg', 65, false, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Fondotinta Fluido Coprenza Media', 'Fondotinta leggero con finish naturale. Disponibile in 15 tonalità diverse.', 38.00, 'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg', 75, true, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Primer Viso Effetto Soft Focus', 'Primer che minimizza pori e imperfezioni. Base perfetta per il makeup.', 32.00, 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg', 55, false, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Contorno Occhi Anti-Fatica', 'Contorno occhi con caffeina e vitamina K. Riduce occhiaie e borse.', 42.00, 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg', 48, true, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Highlighter Liquido Champagne', 'Illuminante liquido per un glow radiante. Texture leggera e luminosa.', 30.00, 'https://images.pexels.com/photos/3373714/pexels-photo-3373714.jpeg', 95, true, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Crema Mani Intensive Karité', 'Crema mani ultra-nutriente con burro di karité. Non unge e si assorbe rapidamente.', 18.00, 'https://images.pexels.com/photos/4465121/pexels-photo-4465121.jpeg', 110, false, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Eyeliner Pen Nero Intenso', 'Eyeliner pen con punta fine e precisa. Nero intenso e a prova di sbavature.', 22.00, 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg', 88, false, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Latte Detergente Delicato', 'Latte detergente per tutti i tipi di pelle. Rimuove makeup e impurità con delicatezza.', 26.00, 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg', 72, false, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Balsamo Labbra Nutriente Tintato', 'Balsamo labbra con colore naturale. Nutre e protegge con SPF 15.', 15.00, 'https://images.pexels.com/photos/2113855/pexels-photo-2113855.jpeg', 140, true, 'bellezza'),
  ('a1111111-1111-1111-1111-111111111111', 'Acqua Micellare Bifasica', 'Acqua micellare che rimuove anche il makeup waterproof. Non serve risciacquo.', 20.00, 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg', 98, false, 'bellezza'),
  ('b2222222-2222-2222-2222-222222222222', 'Set Pennelli Makeup Professional', 'Set completo 10 pennelli professionali. Setole morbide e manico ergonomico.', 65.00, 'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg', 35, true, 'bellezza'),
  ('c3333333-3333-3333-3333-333333333333', 'Vestito Midi Floreale Primavera', 'Abito midi con stampa floreale. Cintura in vita e scollo a V. Perfetto per occasioni speciali.', 89.00, 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', 45, true, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Blusa Seta Avorio Maniche Lunghe', 'Blusa elegante in seta pura. Ideale per ufficio o serate eleganti.', 79.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 38, true, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Jeans Skinny Vita Alta Dark Denim', 'Jeans skinny fit con vita alta. Denim stretch confortevole e modellante.', 68.00, 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg', 80, false, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Giacca Blazer Oversize Nero', 'Blazer oversize di tendenza. Taglio maschile rivisitato al femminile.', 125.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 30, true, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Gonna Plissé Midi Rosa Cipria', 'Gonna plissettata elegante lunghezza midi. Vita elastica e tessuto fluido.', 62.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 52, false, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Cardigan Lungo Maglia Cachemire', 'Cardigan lungo in misto cachemire. Morbido e avvolgente, perfetto per inverno.', 98.00, 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', 28, true, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'T-shirt Basica Cotone Biologico', 'T-shirt basic in cotone biologico. Disponibile in 8 colori. Fit regolare.', 25.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 120, false, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Pantaloni Palazzo Lino Naturale', 'Pantaloni palazzo in lino. Freschi e eleganti per estate. Vita alta.', 72.00, 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg', 44, false, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Abito Lungo Sera Rosso Elegante', 'Abito da sera lungo con spacco. Rosso passione per serate speciali.', 145.00, 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', 22, true, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Camicia Rigata Cotone Oxford', 'Camicia classica a righe. Cotone Oxford di qualità. Colletto button-down.', 58.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 65, false, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Maglione Collo Alto Lana Merino', 'Maglione caldo in lana merino. Collo alto e vestibilità slim. Colori classici.', 85.00, 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', 40, true, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Short Denim Vita Alta Vintage', 'Short in denim vintage wash. Vita alta e orlo sfrangiato. Stile casual.', 48.00, 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg', 70, false, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Jumpsuit Elegante Nero Crepe', 'Jumpsuit tuta elegante in tessuto crepe. Cintura in vita e gambe palazzo.', 112.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 26, true, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Trench Impermeabile Beige Classic', 'Trench classico impermeabile. Doppio petto e cintura. Pezzo senza tempo.', 135.00, 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', 32, true, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Felpa Oversize Cappuccio Cotone', 'Felpa comoda oversize con cappuccio. Cotone felpato interno. Stile urban.', 55.00, 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', 88, false, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Décolleté Tacco 8cm Vernice Nera', 'Décolleté classiche in vernice. Tacco 8cm stabile. Eleganza senza tempo.', 85.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 35, true, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Sneakers Bianche Pelle Platform', 'Sneakers platform in pelle bianca. Suola alta 4cm. Comode e di tendenza.', 95.00, 'https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg', 55, true, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Stivaletti Chelsea Pelle Marrone', 'Stivaletti Chelsea in pelle. Elastico laterale. Versatili per ogni look.', 125.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 28, false, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Sandali Tacco Quadrato Nude', 'Sandali con tacco quadrato 6cm. Colore nude versatile. Cinturino caviglia.', 78.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 42, true, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Ballerine Pelle Fiocco Rosso', 'Ballerine classiche con fiocco. Pelle morbida. Comfort per tutto il giorno.', 65.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 60, false, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Stivali Alti Pelle Neri Tacco', 'Stivali al ginocchio in pelle. Tacco 7cm. Zip laterale. Statement piece.', 165.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 20, true, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Mocassini Pelle Catena Oro', 'Mocassini con catena dorata. Pelle lucida nera. Stile preppy chic.', 88.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 38, false, 'moda'),
  ('a1111111-1111-1111-1111-111111111111', 'Mules Tacco Effetto Cocco Beige', 'Mules con tacco 5cm effetto coccodrillo. Eleganti e confortevoli.', 72.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 45, false, 'moda'),
  ('b2222222-2222-2222-2222-222222222222', 'Sneakers Running Tecnico Rosa', 'Sneakers tecniche per sport. Ammortizzazione e supporto. Colorazione rosa.', 110.00, 'https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg', 50, true, 'moda'),
  ('c3333333-3333-3333-3333-333333333333', 'Ciabatte Slide Pelle Oro Metallizzato', 'Slide flat in pelle metallizzata. Perfette per estate. Suola ergonomica.', 58.00, 'https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg', 68, false, 'moda')
ON CONFLICT DO NOTHING;
