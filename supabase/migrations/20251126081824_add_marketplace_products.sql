/*
  # Add Marketplace Products

  This migration adds sample products across different categories for women:

  ## Categories
  1. Moda & Accessori
  2. Bellezza & Skincare
  3. Salute & Benessere
  4. Casa & Lifestyle
  5. Tech & Gadgets
  6. Sport & Fitness
  7. Business & Ufficio

  ## Products (30 total)
  - Variety of products per category
  - Realistic prices
  - Featured products
  - Stock quantities
*/

DO $$
DECLARE
  seller1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  seller2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  seller3_id uuid := 'c3333333-3333-3333-3333-333333333333';
BEGIN
  INSERT INTO products (seller_id, name, description, price, image_url, stock, featured, product_type) VALUES
    (seller1_id, 'Borsa a Tracolla in Pelle Vegana', 'Elegante borsa in pelle vegana di alta qualità, perfetta per il lavoro e il tempo libero. Scomparti organizzati, tracolla regolabile. Disponibile in 4 colori.', 89.90, 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg', 45, true, 'physical'),
    (seller1_id, 'Orecchini Minimalisti Oro', 'Set di orecchini in acciaio inossidabile con placcatura oro 18k. Design minimalista ed elegante, perfetti per ogni giorno. Anallergici.', 24.90, 'https://images.pexels.com/photos/1454171/pexels-photo-1454171.jpeg', 120, false, 'physical'),
    (seller1_id, 'Sciarpa di Seta Premium', 'Sciarpa 100% seta naturale con stampa artistica. Morbida al tatto, perfetta per ogni stagione. Made in Italy. 90x90cm.', 69.90, 'https://images.pexels.com/photos/7679454/pexels-photo-7679454.jpeg', 35, true, 'physical'),
    (seller1_id, 'Cintura in Pelle Intrecciata', 'Cintura artigianale in vera pelle intrecciata. Fibbia dorata, design versatile. Disponibile in marrone, nero e cognac.', 39.90, 'https://images.pexels.com/photos/4464486/pexels-photo-4464486.jpeg', 60, false, 'physical'),
    
    (seller2_id, 'Siero Viso Vitamina C Bio', 'Siero illuminante con vitamina C pura al 15%, acido ialuronico e vitamina E. Riduce macchie e segni del tempo. Certificato bio.', 34.90, 'https://images.pexels.com/photos/3997988/pexels-photo-3997988.jpeg', 150, true, 'physical'),
    (seller2_id, 'Crema Viso Antiage Notte', 'Crema notte ricca di retinolo e peptidi. Stimola il rinnovamento cellulare. Per tutti i tipi di pelle. 50ml.', 42.90, 'https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg', 80, false, 'physical'),
    (seller2_id, 'Set Maschere Viso Naturali', 'Set di 10 maschere sheet con ingredienti naturali: aloe, acido ialuronico, collagene, vitamina C. Idratanti e lenitive.', 19.90, 'https://images.pexels.com/photos/3733307/pexels-photo-3733307.jpeg', 200, true, 'physical'),
    (seller2_id, 'Olio Corpo Nutriente Rosa', 'Olio secco corpo profumato alla rosa. Vitamina E, olio di argan e jojoba. Assorbe rapidamente senza ungere. 100ml.', 28.90, 'https://images.pexels.com/photos/4465831/pexels-photo-4465831.jpeg', 95, false, 'physical'),
    (seller2_id, 'Rossetto Matte Naturale', 'Rossetto a lunga tenuta con formula naturale arricchita di oli vegetali. Colore intenso, comfort tutto il giorno. 8 tonalità.', 16.90, 'https://images.pexels.com/photos/2587370/pexels-photo-2587370.jpeg', 180, false, 'physical'),
    
    (seller3_id, 'Yoga Mat Premium Ecologico', 'Tappetino yoga in materiale ecologico TPE. Antiscivolo, spessore 6mm. Cinghia per trasporto inclusa. 183x61cm.', 49.90, 'https://images.pexels.com/photos/3822906/pexels-photo-3822906.jpeg', 75, true, 'physical'),
    (seller3_id, 'Set Integratori Donna 30+', 'Combo completo: multivitaminico donna, omega 3, collagene, probiotici. Fornitura 30 giorni. Certificato e testato.', 39.90, 'https://images.pexels.com/photos/3683041/pexels-photo-3683041.jpeg', 120, false, 'physical'),
    (seller3_id, 'Lampada Sale Himalayano', 'Lampada ionizzante in sale rosa dell''Himalaya. Purifica l''aria, crea atmosfera rilassante. Base in legno. 2-3kg.', 24.90, 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg', 50, false, 'physical'),
    (seller3_id, 'Diffusore Oli Essenziali', 'Diffusore ultrasonico 300ml con 7 luci LED. Timer programmabile, spegnimento automatico. Include set 6 oli essenziali.', 32.90, 'https://images.pexels.com/photos/4199524/pexels-photo-4199524.jpeg', 90, true, 'physical'),
    
    (seller1_id, 'Planner Annuale The Power Woman', 'Agenda annuale per donne ambiziose. 365 pagine, sezioni obiettivi, gratitudine, self-care. Copertina rigida premium.', 34.90, 'https://images.pexels.com/photos/4065876/pexels-photo-4065876.jpeg', 150, true, 'physical'),
    (seller1_id, 'Set Candele Aromatiche Luxury', 'Set 3 candele di soia con oli essenziali: lavanda relax, energy citrus, focus rosmarino. 45 ore ciascuna.', 39.90, 'https://images.pexels.com/photos/1358900/pexels-photo-1358900.jpeg', 85, false, 'physical'),
    (seller1_id, 'Coperta Ponderata Antistress', 'Coperta terapeutica 7kg per sonno profondo e riduzione ansia. Tessuto traspirante, perle di vetro. 150x200cm.', 89.90, 'https://images.pexels.com/photos/1907785/pexels-photo-1907785.jpeg', 40, false, 'physical'),
    (seller1_id, 'Set Piatti Ceramica Artistica', 'Servizio piatti 6 persone in ceramica dipinta a mano. Design moderno, lavabile in lavastoviglie. Made in Italy.', 129.90, 'https://images.pexels.com/photos/1479544/pexels-photo-1479544.jpeg', 25, false, 'physical'),
    
    (seller2_id, 'Smartwatch Fitness Donna', 'Smartwatch elegante con monitoraggio salute: ciclo mestruale, sonno, stress, attività. Waterproof, 7 giorni batteria.', 149.90, 'https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg', 60, true, 'physical'),
    (seller2_id, 'Auricolari Wireless Premium', 'Auricolari Bluetooth 5.0 con cancellazione rumore. Custodia ricarica, 30h autonomia. Design ergonomico, 4 colori.', 79.90, 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg', 95, false, 'physical'),
    (seller2_id, 'Power Bank Rosa Gold 20000mAh', 'Caricabatterie portatile ultraleggero. Ricarica rapida 2 dispositivi. LED display. Design elegante rosa gold.', 34.90, 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg', 150, false, 'physical'),
    (seller2_id, 'Ring Light LED per Selfie', 'Anello luminoso regolabile 10" con treppiede 150cm. 3 modalità luce, 10 livelli luminosità. Perfetto per foto/video.', 39.90, 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg', 110, true, 'physical'),
    
    (seller3_id, 'Leggings Sportivi Push-Up', 'Leggings fitness a vita alta con effetto modellante. Tessuto traspirante e squat-proof. Perfetti per yoga e palestra.', 34.90, 'https://images.pexels.com/photos/4397840/pexels-photo-4397840.jpeg', 200, true, 'physical'),
    (seller3_id, 'Set Elastici Fitness 5 Resistenze', 'Kit completo con 5 fasce elastiche, maniglie, ancoraggio porta, custodia. Ideale per allenamento a casa.', 24.90, 'https://images.pexels.com/photos/4048178/pexels-photo-4048178.jpeg', 180, false, 'physical'),
    (seller3_id, 'Bottiglia Smart Idratazione', 'Borraccia 750ml con reminder LED per bere. Traccia idratazione via app. Acciaio inox, mantiene temp 24h.', 42.90, 'https://images.pexels.com/photos/4397838/pexels-photo-4397838.jpeg', 100, false, 'physical'),
    (seller3_id, 'Fascia Cardio Bluetooth', 'Fascia toracica per monitoraggio cardiaco preciso. Compatibile con app fitness. Batteria 1 anno, waterproof.', 39.90, 'https://images.pexels.com/photos/3768582/pexels-photo-3768582.jpeg', 70, false, 'physical'),
    
    (seller1_id, 'Laptop Sleeve 13" Elegante', 'Custodia imbottita per laptop in feltro premium. Tasca organizer, zip qualità. Design minimalista 4 colori.', 29.90, 'https://images.pexels.com/photos/1229861/pexels-photo-1229861.jpeg', 130, false, 'physical'),
    (seller1_id, 'Desk Organizer Bamboo', 'Organizer da scrivania in bambù naturale. 6 scomparti per penne, post-it, clip. Design sostenibile ed elegante.', 34.90, 'https://images.pexels.com/photos/4226894/pexels-photo-4226894.jpeg', 85, false, 'physical'),
    (seller1_id, 'Tazza Termica Smart', 'Mug termica che mantiene la temperatura ideale caffè/tè. Base ricaricabile, spegnimento auto. 350ml.', 49.90, 'https://images.pexels.com/photos/1251176/pexels-photo-1251176.jpeg', 60, true, 'physical'),
    (seller1_id, 'Calendario Lavagna Magnetica', 'Planner settimanale magnetico per frigo/bacheca. Cancellabile, pennarelli inclusi. Organizza settimana e meal prep.', 19.90, 'https://images.pexels.com/photos/5726794/pexels-photo-5726794.jpeg', 140, false, 'physical'),
    (seller1_id, 'Lampada Scrivania LED Touch', 'Lampada da tavolo con 5 temperature colore e luminosità regolabile. Porta USB, braccio flessibile. Risparmio energetico.', 44.90, 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg', 75, false, 'physical')
  ON CONFLICT DO NOTHING;

END $$;
