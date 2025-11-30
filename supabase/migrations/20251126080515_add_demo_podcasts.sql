/*
  # Add Demo Podcast Episodes

  This migration adds sample podcast episodes to showcase the platform:

  ## Demo Podcasts (6 episodes)
  1. "Imprenditoria al Femminile: Da Dove Iniziare" - Business
  2. "Leadership Autentica: Il Potere dell'Essere Se Stesse" - Leadership
  3. "Marketing Digitale per Donne in Carriera" - Marketing
  4. "Work-Life Balance: Mito o Realtà?" - Wellness
  5. "Networking Efficace: Creare Relazioni Autentiche" - Business
  6. "Mindfulness per Professioniste" - Wellness

  ## Categories Covered
  - Business & Imprenditoria
  - Leadership & Career
  - Marketing & Social Media
  - Wellness & Benessere

  ## Notes
  - All podcasts are published and active
  - Duration ranges from 15 to 45 minutes
  - Featured podcasts for homepage
  - Tags for discovery
  - Realistic play counts
*/

DO $$
DECLARE
  user1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  user2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  user3_id uuid := 'c3333333-3333-3333-3333-333333333333';
BEGIN
  INSERT INTO podcasts (creator_id, title, description, cover_image_url, audio_url, duration_seconds, episode_number, season_number, category, tags, play_count, featured, published) VALUES
    (
      user1_id,
      'Imprenditoria al Femminile: Da Dove Iniziare',
      'In questo episodio esploriamo i primi passi per avviare la tua attività imprenditoriale. Parliamo di mindset, pianificazione e strumenti essenziali per partire con il piede giusto. Condivido la mia esperienza personale e gli errori da evitare.',
      'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg',
      'https://example.com/podcasts/imprenditoria-femminile-ep1.mp3',
      2340,
      1,
      1,
      'Business',
      ARRAY['imprenditoria', 'startup', 'business planning', 'women in business'],
      1247,
      true,
      true
    ),
    (
      user1_id,
      'Leadership Autentica: Il Potere dell''Essere Se Stesse',
      'Cos''è la leadership autentica e perché è fondamentale per le donne manager? Discutiamo come sviluppare il tuo stile di leadership personale, superare l''impostorismo e guidare con fiducia mantenendo la tua autenticità.',
      'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
      'https://example.com/podcasts/leadership-autentica-ep2.mp3',
      1890,
      2,
      1,
      'Leadership',
      ARRAY['leadership', 'management', 'sviluppo personale', 'carriera'],
      986,
      true,
      true
    ),
    (
      user2_id,
      'Marketing Digitale per Donne in Carriera',
      'Una guida pratica al personal branding e al marketing digitale. Scopri come costruire la tua presenza online, scegliere le piattaforme giuste e creare contenuti che risuonano con il tuo pubblico ideale.',
      'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg',
      'https://example.com/podcasts/marketing-digitale-ep1.mp3',
      2100,
      1,
      1,
      'Marketing',
      ARRAY['marketing digitale', 'social media', 'personal branding', 'content creation'],
      1532,
      true,
      true
    ),
    (
      user3_id,
      'Work-Life Balance: Mito o Realtà?',
      'Parliamo apertamente di equilibrio vita-lavoro. È davvero possibile? Condivido strategie pratiche per gestire le priorità, stabilire confini sani e prenderti cura di te stessa mentre persegui i tuoi obiettivi professionali.',
      'https://images.pexels.com/photos/3772616/pexels-photo-3772616.jpeg',
      'https://example.com/podcasts/work-life-balance-ep1.mp3',
      1650,
      1,
      1,
      'Wellness',
      ARRAY['work-life balance', 'benessere', 'gestione tempo', 'autocura'],
      1124,
      true,
      true
    ),
    (
      user1_id,
      'Networking Efficace: Creare Relazioni Autentiche',
      'Il networking non deve essere forzato o imbarazzante. Esploriamo come costruire una rete professionale solida basata su connessioni autentiche, reciprocità e valore condiviso. Include consigli pratici per eventi e LinkedIn.',
      'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg',
      'https://example.com/podcasts/networking-efficace-ep3.mp3',
      1740,
      3,
      1,
      'Business',
      ARRAY['networking', 'relazioni professionali', 'career growth', 'linkedin'],
      892,
      false,
      true
    ),
    (
      user3_id,
      'Mindfulness per Professioniste Busy',
      'Come integrare la mindfulness nella tua routine quotidiana super impegnata? Tecniche pratiche di meditazione, respirazione e presenza che puoi applicare anche in soli 5 minuti al giorno. Include una meditazione guidata.',
      'https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg',
      'https://example.com/podcasts/mindfulness-professioniste-ep2.mp3',
      1320,
      2,
      1,
      'Wellness',
      ARRAY['mindfulness', 'meditazione', 'stress management', 'benessere mentale'],
      1067,
      false,
      true
    )
  ON CONFLICT DO NOTHING;

END $$;
