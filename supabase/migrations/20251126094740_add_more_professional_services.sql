/*
  # Add professional services for all categories

  1. New Data
    - Add services for "formazione" (training/education)
    - Add services for "design" (graphic design, web design)
    - Add services for "marketing" (social media, content marketing)
    - Add services for "benessere" (wellness, therapy)
    - Add services for "altro" (other professional services)
  
  2. Details
    - Each category has 3-5 services
    - Mix of delivery types (video_call, chat, digital, in_person)
    - Varied prices and durations
    - All services are active
*/

-- Formazione (Training/Education)
INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active)
VALUES
  ('b2222222-2222-2222-2222-222222222222', 'Corso Social Media Marketing', 'Corso completo per imparare a gestire i social media in modo professionale. Include strategie di content creation, analisi dati, e tecniche di engagement. Materiale didattico incluso.', 'formazione', 199.00, 120, 'video_call', 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg', true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Workshop Fotografia Digitale', 'Impara le basi della fotografia digitale e dell''editing. Perfetto per chi vuole migliorare le foto per social media, e-commerce o uso personale. Include esercitazioni pratiche.', 'formazione', 149.00, 90, 'video_call', 'https://images.pexels.com/photos/3184464/pexels-photo-3184464.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Corso E-commerce da Zero', 'Guida completa per aprire e gestire un negozio online di successo. Dalla scelta della piattaforma alla gestione degli ordini, tutto quello che serve per iniziare.', 'formazione', 249.00, 180, 'video_call', 'https://images.pexels.com/photos/3184463/pexels-photo-3184463.jpeg', true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Webinar: Personal Branding', 'Sessione formativa su come costruire e comunicare il tuo brand personale online. Strategie pratiche per distinguerti nel tuo settore.', 'formazione', 79.00, 60, 'video_call', 'https://images.pexels.com/photos/3184462/pexels-photo-3184462.jpeg', true);

-- Design (Graphic/Web Design)
INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active)
VALUES
  ('c3333333-3333-3333-3333-333333333333', 'Logo Design Professionale', 'Creazione di un logo unico e memorabile per il tuo brand. Include 3 proposte iniziali, revisioni illimitate fino all''approvazione finale, e file in tutti i formati.', 'design', 299.00, NULL, 'digital', 'https://images.pexels.com/photos/3184357/pexels-photo-3184357.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Restyling Profilo Social', 'Rinnova completamente i tuoi profili social con grafiche coordinate professionali. Include copertine, highlights, template stories e feed Instagram.', 'design', 179.00, NULL, 'digital', 'https://images.pexels.com/photos/3184356/pexels-photo-3184356.jpeg', true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Design Biglietti da Visita', 'Biglietti da visita eleganti e professionali che ti faranno ricordare. Design personalizzato con stampa opzionale. File pronti per la stampa inclusi.', 'design', 89.00, NULL, 'digital', 'https://images.pexels.com/photos/3184355/pexels-photo-3184355.jpeg', true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Brand Identity Completa', 'Pacchetto completo di identità visiva: logo, palette colori, tipografia, template e linee guida. Perfetto per chi lancia un nuovo business.', 'design', 599.00, NULL, 'digital', 'https://images.pexels.com/photos/3184354/pexels-photo-3184354.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Consulenza Design 1:1', 'Sessione di consulenza personalizzata per migliorare la tua comunicazione visiva. Analisi del brand esistente e suggerimenti pratici.', 'design', 99.00, 60, 'video_call', 'https://images.pexels.com/photos/3184353/pexels-photo-3184353.jpeg', true);

-- Marketing (Social Media, Content Marketing)
INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active)
VALUES
  ('b2222222-2222-2222-2222-222222222222', 'Gestione Instagram - Mensile', 'Gestione completa del tuo profilo Instagram: pianificazione contenuti, creazione post, stories, interazione con follower e report mensili dettagliati.', 'marketing', 399.00, NULL, 'digital', 'https://images.pexels.com/photos/3184287/pexels-photo-3184287.jpeg', true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Strategia Social Media', 'Analisi completa e creazione di una strategia social personalizzata per il tuo business. Include piano editoriale trimestrale e linee guida operative.', 'marketing', 349.00, 90, 'video_call', 'https://images.pexels.com/photos/3184286/pexels-photo-3184286.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Copywriting per Social', 'Scrittura professionale di caption coinvolgenti per i tuoi post social. Pacchetto da 20 caption ottimizzate per engagement e conversione.', 'marketing', 199.00, NULL, 'digital', 'https://images.pexels.com/photos/3184285/pexels-photo-3184285.jpeg', true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Audit Social Media', 'Analisi approfondita dei tuoi profili social con report dettagliato su punti di forza, aree di miglioramento e raccomandazioni strategiche concrete.', 'marketing', 149.00, 60, 'video_call', 'https://images.pexels.com/photos/3184284/pexels-photo-3184284.jpeg', true);

-- Benessere (Wellness, Therapy)
INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active)
VALUES
  ('c3333333-3333-3333-3333-333333333333', 'Sessione di Coaching Emotivo', 'Supporto personalizzato per gestire stress, ansia e sfide emotive. Tecniche pratiche per ritrovare equilibrio e benessere nella vita quotidiana.', 'benessere', 79.00, 60, 'video_call', 'https://images.pexels.com/photos/3184424/pexels-photo-3184424.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Consulenza Nutrizionale', 'Piano nutrizionale personalizzato in base ai tuoi obiettivi. Include analisi delle abitudini alimentari, piano settimanale e ricette pratiche.', 'benessere', 99.00, 60, 'video_call', 'https://images.pexels.com/photos/3184423/pexels-photo-3184423.jpeg', true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Yoga Online - Lezione Privata', 'Lezione di yoga personalizzata in base al tuo livello e obiettivi. Pratiche per flessibilità, forza, rilassamento o energia. Include registrazione della sessione.', 'benessere', 49.00, 60, 'video_call', 'https://images.pexels.com/photos/3184422/pexels-photo-3184422.jpeg', true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Meditazione Guidata Personalizzata', 'Sessioni di meditazione guidata su misura per le tue esigenze. Perfette per gestire stress, migliorare il sonno o aumentare la concentrazione.', 'benessere', 39.00, 30, 'video_call', 'https://images.pexels.com/photos/3184421/pexels-photo-3184421.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Percorso Benessere 4 Settimane', 'Programma completo di 4 settimane che combina coaching, nutrizione, movimento e mindfulness. Include 4 sessioni individuali e supporto via chat.', 'benessere', 299.00, 60, 'video_call', 'https://images.pexels.com/photos/3184420/pexels-photo-3184420.jpeg', true);

-- Altro (Other Professional Services)
INSERT INTO services (seller_id, title, description, category, price, duration_minutes, delivery_type, image_url, active)
VALUES
  ('b2222222-2222-2222-2222-222222222222', 'Revisione CV e Lettera Motivazionale', 'Revisione professionale del tuo curriculum e creazione di lettera di presentazione efficace. Ottimizzato per ATS e recruiter.', 'altro', 79.00, NULL, 'digital', 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg', true),
  
  ('c3333333-3333-3333-3333-333333333333', 'Preparazione Colloqui di Lavoro', 'Mock interview personalizzato con feedback dettagliato. Ti preparo per affrontare i colloqui con sicurezza e professionalità.', 'altro', 89.00, 60, 'video_call', 'https://images.pexels.com/photos/3184417/pexels-photo-3184417.jpeg', true),
  
  ('a1111111-1111-1111-1111-111111111111', 'Consulenza Legale per Business', 'Consulenza su aspetti legali per avviare o gestire un''attività. Contratti, privacy, diritti d''autore e questioni fiscali base.', 'altro', 149.00, 60, 'video_call', 'https://images.pexels.com/photos/3184416/pexels-photo-3184416.jpeg', true),
  
  ('b2222222-2222-2222-2222-222222222222', 'Trascrizione Audio/Video', 'Servizio professionale di trascrizione per interviste, podcast, video o meeting. Consegna rapida, accurata e formattata.', 'altro', 49.00, NULL, 'digital', 'https://images.pexels.com/photos/3184415/pexels-photo-3184415.jpeg', true);
