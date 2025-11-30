/*
  # Add books for additional categories

  1. New Data
    - Add books for Narrativa category (novels and fiction)
    - Add books for Saggistica category (non-fiction essays)
    - Add books for Sviluppo Personale category (personal development)
    - Add books for Business category (business and entrepreneurship)
  
  2. Details
    - Each category will have 3-5 books
    - Books have realistic Italian titles and descriptions
    - Mix of featured and non-featured books
    - Varied prices and page counts
*/

-- Narrativa (Novels/Fiction)
INSERT INTO books (seller_id, title, author, description, cover_image_url, price, category, pages, published_year, featured)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'La Donna del Treno di Notte', 'Chiara Bellini', 'Un thriller psicologico avvincente su una donna che ogni sera osserva dalla finestra del treno una vita che vorrebbe avere. Ma quando quella vita viene sconvolta da un crimine, diventa l''unica testimone.', 'https://images.pexels.com/photos/3852577/pexels-photo-3852577.jpeg', 16.99, 'narrativa', 320, 2024, true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Il Giardino delle Sorelle', 'Anna Valenti', 'La storia di tre sorelle che si ritrovano dopo anni nella casa di famiglia per sistemare il giardino della madre. Tra segreti del passato e nuove rivelazioni, riscopriranno il legame che le unisce.', 'https://images.pexels.com/photos/4622893/pexels-photo-4622893.jpeg', 15.99, 'narrativa', 280, 2023, true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Vite Parallele', 'Federica Romano', 'Un romanzo sulla vita di due donne molto diverse che si incontrano per caso e scoprono di essere collegate da un evento del passato che cambierà entrambe per sempre.', 'https://images.pexels.com/photos/4622896/pexels-photo-4622896.jpeg', 14.99, 'narrativa', 260, 2024, false),
  
  ('a1111111-1111-1111-1111-111111111111', 'L''Ultima Estate', 'Giulia Mancini', 'Una storia d''amore e amicizia ambientata in un''estate italiana. Quattro amiche, un segreto condiviso e la promessa di ritrovarsi ogni anno nello stesso posto.', 'https://images.pexels.com/photos/4622895/pexels-photo-4622895.jpeg', 13.99, 'narrativa', 240, 2023, false);

-- Saggistica (Non-fiction/Essays)
INSERT INTO books (seller_id, title, author, description, cover_image_url, price, category, pages, published_year, featured)
VALUES
  ('b2222222-2222-2222-2222-222222222222', 'Donne che Cambiano il Mondo', 'Maria Teresa Santoro', 'Un saggio documentato sulle donne italiane che hanno fatto la storia, dall''arte alla scienza, dalla politica all''imprenditoria. Storie di coraggio, determinazione e successo.', 'https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg', 18.99, 'saggistica', 350, 2024, true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Femminismo 3.0', 'Silvia Colombo', 'Un''analisi contemporanea del movimento femminista nel XXI secolo. Come le nuove generazioni stanno ridefinendo l''uguaglianza di genere nell''era digitale.', 'https://images.pexels.com/photos/4144924/pexels-photo-4144924.jpeg', 17.99, 'saggistica', 300, 2023, true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Corpo e Mente', 'Dott.ssa Laura Ferri', 'Un saggio scientifico ma accessibile sulla salute femminile, con focus su prevenzione, benessere psicofisico e la relazione tra corpo e mente.', 'https://images.pexels.com/photos/4144925/pexels-photo-4144925.jpeg', 19.99, 'saggistica', 380, 2024, false);

-- Sviluppo Personale (Personal Development)
INSERT INTO books (seller_id, title, author, description, cover_image_url, price, category, pages, published_year, featured)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'La Forza della Vulnerabilità', 'Valentina Greco', 'Un viaggio di crescita personale che insegna come trasformare la vulnerabilità da debolezza in superpotere. Esercizi pratici e testimonianze reali.', 'https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg', 16.99, 'sviluppo personale', 220, 2024, true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Mindset da Regina', 'Roberta Sartori', 'Come sviluppare una mentalità vincente e raggiungere i tuoi obiettivi con fiducia. Tecniche di coaching e strategie pratiche per la crescita personale.', 'https://images.pexels.com/photos/4145191/pexels-photo-4145191.jpeg', 15.99, 'sviluppo personale', 200, 2023, true),
  
  ('c3333333-3333-3333-3333-333333333333', 'L''Arte di Dire No', 'Francesca Bianchi', 'Impara a stabilire confini sani, a rispettare il tuo tempo e le tue energie. Una guida pratica per donne che vogliono riprendersi il controllo della propria vita.', 'https://images.pexels.com/photos/4145192/pexels-photo-4145192.jpeg', 14.99, 'sviluppo personale', 180, 2024, false),
  
  ('a1111111-1111-1111-1111-111111111111', 'Risveglia la Tua Dea Interiore', 'Monica Ricci', 'Un percorso di consapevolezza spirituale e crescita personale per riscoprire la tua forza interiore e vivere con autenticità.', 'https://images.pexels.com/photos/4145193/pexels-photo-4145193.jpeg', 13.99, 'sviluppo personale', 190, 2023, false);

-- Business (Business and Entrepreneurship)
INSERT INTO books (seller_id, title, author, description, cover_image_url, price, category, pages, published_year, featured)
VALUES
  ('b2222222-2222-2222-2222-222222222222', 'Imprenditrice Digitale', 'Alessandra Costa', 'La guida completa per lanciare e far crescere un business online di successo. Dal personal branding al marketing digitale, tutto quello che devi sapere.', 'https://images.pexels.com/photos/4226140/pexels-photo-4226140.jpeg', 22.99, 'business', 400, 2024, true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Leadership al Femminile', 'Dott.ssa Paola Marini', 'Come sviluppare uno stile di leadership autentico ed efficace. Strategie, case study e consigli pratici per donne manager e imprenditrici.', 'https://images.pexels.com/photos/4226141/pexels-photo-4226141.jpeg', 21.99, 'business', 360, 2023, true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Side Hustle da Zero', 'Beatrice Lombardi', 'Come trasformare la tua passione in un''attività redditizia part-time. Idee concrete, strategie di monetizzazione e storie di successo.', 'https://images.pexels.com/photos/4226142/pexels-photo-4226142.jpeg', 18.99, 'business', 280, 2024, false),
  
  ('b2222222-2222-2222-2222-222222222222', 'Negoziare con Intelligenza', 'Sandra Vitali', 'Tecniche di negoziazione efficaci per ottenere quello che meriti in ambito lavorativo: aumenti, promozioni e migliori condizioni contrattuali.', 'https://images.pexels.com/photos/4226143/pexels-photo-4226143.jpeg', 19.99, 'business', 250, 2023, false),
  
  ('c3333333-3333-3333-3333-333333333333', 'Finance per Donne', 'Dott.ssa Elena Gatti', 'Una guida pratica alla gestione finanziaria personale e agli investimenti. Impara a far crescere il tuo patrimonio con sicurezza.', 'https://images.pexels.com/photos/4226144/pexels-photo-4226144.jpeg', 20.99, 'business', 320, 2024, false);
