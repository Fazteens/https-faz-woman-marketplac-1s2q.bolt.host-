/*
  # Add Demo Data for Faz Woman Platform

  This migration adds sample data to showcase the platform's potential:

  ## Demo Profiles
  - Creates 3 sample user profiles representing different professional women
  - Each profile includes full name and email

  ## Demo Seller Profiles
  - Creates seller profiles for all 3 users
  - Includes business names, professional bios, specializations, and ratings
  - Shows verified sellers with sales history

  ## Demo Services (8 services across different categories)
  1. Business Coaching Sessions
  2. Leadership Development Programs
  3. Social Media Marketing Consultations
  4. Content Strategy Workshops
  5. Life Coaching & Wellness
  6. Mindfulness Programs
  7. Career Transition Support
  8. Personal Branding Services

  ## Service Categories Covered
  - Coaching (business, leadership, life)
  - Marketing (social media, content, branding)
  - Consulting (career, strategy)
  - Wellness (mindfulness, holistic health)
  - Training & Workshops

  ## Notes
  - All services are marked as active
  - Prices range from €75 to €249
  - Delivery types include video calls and digital products
  - Professional stock images from Pexels
  - Realistic ratings and sales numbers for credibility
*/

DO $$
DECLARE
  user1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  user2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  user3_id uuid := 'c3333333-3333-3333-3333-333333333333';
BEGIN
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, aud, role)
  VALUES 
    (user1_id, 'maria.rossi@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'),
    (user2_id, 'giulia.bianchi@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'),
    (user3_id, 'sara.verdi@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO profiles (id, email, full_name) VALUES 
    (user1_id, 'maria.rossi@example.com', 'Maria Rossi'),
    (user2_id, 'giulia.bianchi@example.com', 'Giulia Bianchi'),
    (user3_id, 'sara.verdi@example.com', 'Sara Verdi')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO seller_profiles (id, business_name, bio, specializations, rating, total_sales, verified) VALUES
    (user1_id, 'Maria Rossi Coaching', 'Coach professionista con 10+ anni di esperienza in business e leadership femminile. Ho aiutato centinaia di donne a raggiungere i loro obiettivi professionali e personali.', ARRAY['Business Coaching', 'Leadership', 'Career Development'], 4.8, 145, true),
    (user2_id, 'Studio Giulia Bianchi', 'Esperta di marketing digitale e social media strategy. Aiuto imprenditrici e professioniste a costruire una presenza online autentica e efficace.', ARRAY['Marketing Digitale', 'Social Media', 'Content Strategy', 'Branding'], 4.9, 267, true),
    (user3_id, 'Sara Verdi Wellness', 'Life coach e consulente benessere olistico. Accompagno le donne in percorsi di crescita personale e ricerca dell''equilibrio tra vita professionale e personale.', ARRAY['Life Coaching', 'Wellness', 'Mindfulness', 'Work-Life Balance'], 4.7, 198, true)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active) VALUES
    (user1_id, 'Consulenza Business 1:1', 'Sessione individuale di coaching per sviluppare la tua strategia business. Analizzeremo insieme i tuoi obiettivi, identificheremo ostacoli e opportunità, e creeremo un piano d''azione personalizzato per il tuo successo imprenditoriale.', 'coaching', 89.00, 60, 'video_call', 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg', true),
    (user1_id, 'Leadership Femminile - Pacchetto 3 Sessioni', 'Percorso completo di coaching per sviluppare le tue capacità di leadership. Include 3 sessioni da 60 minuti ciascuna, materiale di supporto, esercizi pratici e follow-up personalizzato. Ideale per donne in posizioni manageriali o aspiranti leader.', 'coaching', 249.00, 60, 'video_call', 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg', true),
    (user1_id, 'Career Transition Coaching', 'Supporto professionale per chi sta affrontando un cambio di carriera. Ti aiuterò a identificare le tue competenze trasferibili, definire nuovi obiettivi professionali e creare una strategia efficace per la transizione.', 'consulenza', 99.00, 60, 'video_call', 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg', true),
    (user2_id, 'Audit Social Media Completo', 'Analisi professionale e approfondita dei tuoi canali social (Instagram, Facebook, LinkedIn). Riceverai un report dettagliato con analisi delle performance, benchmark di settore e raccomandazioni strategiche concrete per migliorare la tua presenza online e aumentare l''engagement.', 'marketing', 199.00, 90, 'digital', 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg', true),
    (user2_id, 'Strategia di Content Marketing', 'Sessione strategica per creare il tuo piano di content marketing su misura. Definiremo obiettivi SMART, identificheremo il tuo target ideale, creeremo un calendario editoriale e svilupperemo linee guida per contenuti efficaci e coinvolgenti.', 'marketing', 129.00, 75, 'video_call', 'https://images.pexels.com/photos/265667/pexels-photo-265667.jpeg', true),
    (user2_id, 'Personal Branding Workshop', 'Workshop intensivo per costruire un personal brand potente e autentico. Lavoreremo sulla tua unique value proposition, tone of voice, visual identity e strategia di posizionamento online. Include templates e strumenti pratici.', 'formazione', 179.00, 120, 'video_call', 'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg', true),
    (user3_id, 'Sessione di Life Coaching', 'Sessione individuale per lavorare su obiettivi personali, equilibrio vita-lavoro e crescita personale. Approccio olistico e personalizzato che integra tecniche di coaching, mindfulness e strategie pratiche per il benessere quotidiano.', 'benessere', 75.00, 60, 'video_call', 'https://images.pexels.com/photos/3772616/pexels-photo-3772616.jpeg', true),
    (user3_id, 'Percorso Mindfulness - 4 Settimane', 'Percorso guidato di 4 settimane per imparare e praticare la mindfulness nella vita quotidiana. Include video lezioni, meditazioni guidate in audio, esercizi pratici, diario di riflessione e supporto via email. Perfetto per gestire stress e ansia.', 'benessere', 159.00, 45, 'digital', 'https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg', true)
  ON CONFLICT DO NOTHING;

END $$;
