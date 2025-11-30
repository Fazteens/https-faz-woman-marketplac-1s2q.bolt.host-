/*
  # Add Demo Social Posts

  This migration adds sample posts to the social network:

  ## Demo Posts (15 posts)
  - Variety of content types
  - Career updates
  - Personal achievements
  - Business tips
  - Motivational content
  - Community engagement

  ## Features
  - Realistic engagement (likes, comments)
  - Different authors
  - Various timestamps
*/

DO $$
DECLARE
  user1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  user2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  user3_id uuid := 'c3333333-3333-3333-3333-333333333333';
BEGIN
  INSERT INTO posts (author_id, content, image_url, likes_count, comments_count, created_at) VALUES
    (
      user1_id,
      'Oggi ho firmato il mio primo contratto come consulente indipendente! 🎉 Due anni fa non avrei mai immaginato di avere il coraggio di lasciare il lavoro fisso. Il salto nel vuoto fa paura, ma fidatevi: dall''altra parte c''è una versione migliore di voi stesse che vi aspetta. 💪✨',
      'https://images.pexels.com/photos/3760373/pexels-photo-3760373.jpeg',
      234,
      18,
      now() - interval '2 hours'
    ),
    (
      user2_id,
      'Hot take: Il networking non è "usare le persone". È costruire relazioni autentiche dove entrambe le parti crescono. Se ti senti sporca dopo un evento di networking, stai facendo networking nel modo sbagliato. 💡',
      null,
      187,
      12,
      now() - interval '5 hours'
    ),
    (
      user3_id,
      'Reminder per me stessa (e per voi): dire "non lo so ancora" non è debolezza, è onestà. Dire "ci penso e ti faccio sapere" non è indecisione, è intelligenza. Dire "ho sbagliato" non è fallimento, è crescita. 🌱',
      null,
      312,
      24,
      now() - interval '8 hours'
    ),
    (
      user1_id,
      'Piccola vittoria di oggi: ho chiesto un aumento... e l''ho ottenuto! 🎊 Per tutte quelle che stanno rimandando questa conversazione: preparate i vostri numeri, praticate il discorso, e CHIEDETELO. Il peggio che può succedere è un no. Il meglio? Un sì che cambia tutto.',
      'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg',
      421,
      31,
      now() - interval '1 day'
    ),
    (
      user2_id,
      'Stiamo normalizzando il fallimento? Bene. Ora normalizziamo anche il PARLARE del fallimento. Il mio e-commerce ha perso 15K il primo anno. Il secondo ne ha fatti 100K. Non avrei avuto il secondo senza il primo. Share your failures, not just your wins. 📊',
      null,
      298,
      19,
      now() - interval '1 day'
    ),
    (
      user3_id,
      'Weekend di self-care che non costa nulla: ✨ Dormire 9 ore ✨ Camminata di 30 min ✨ Chiamata con la tua persona preferita ✨ Quel libro che hai comprato 3 mesi fa ✨ Niente social (sì, anche questo) ✨ Meal prep per la settimana. Lunedì ti ringrazierà.',
      'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg',
      567,
      42,
      now() - interval '2 days'
    ),
    (
      user1_id,
      'Le mie 3 regole non negoziabili per il 2025: 1. No meetings dopo le 17:00 2. Un giorno a settimana completamente offline 3. Se non è un HELL YES, è un no. Quali sono le vostre? 👇',
      null,
      445,
      67,
      now() - interval '2 days'
    ),
    (
      user2_id,
      'Plot twist: ho lasciato il mio lavoro dei sogni. Perché? Perché i sogni cambiano. E va bene così. A 25 anni sognavo corner office e stipendio a 6 cifre. A 30 sogno flessibilità e tempo per i miei progetti. Non sei incostante, stai evolvendo. 🦋',
      'https://images.pexels.com/photos/3760529/pexels-photo-3760529.jpeg',
      623,
      38,
      now() - interval '3 days'
    ),
    (
      user3_id,
      'Imprenditrici: avete un business plan? Un piano B? Un emergency fund? Bene. Ora avete anche un piano per la VOSTRA salute mentale? Non è un optional, è il fondamento su cui costruite tutto il resto. 🧠💚',
      null,
      389,
      27,
      now() - interval '3 days'
    ),
    (
      user1_id,
      'Oggi ho presentato il mio progetto a un panel di investitori. Ero l''unica donna. Mi hanno interrotta 7 volte. Ho finito la presentazione comunque. Non hanno investito. Riproverò la prossima settimana con altri investitori. Il gioco è questo. 💼🔥',
      null,
      512,
      44,
      now() - interval '4 days'
    ),
    (
      user2_id,
      'Unpopular opinion: Non tutti devono diventare imprenditrici. Essere employee di un''azienda che ti valorizza è VALIDISSIMO. Non c''è un unico percorso verso il successo. C''è il TUO percorso. E quello è l''unico che conta. 🛤️',
      null,
      478,
      53,
      now() - interval '4 days'
    ),
    (
      user3_id,
      'Ho appena finito una sessione di coaching con una cliente che mi ha detto "tu rendi tutto così semplice". Spoiler: non è semplice. Sono 10 anni di errori, fallimenti, corsi, terapia, libri e notti insonni. Il "semplice" che vedi è il risultato del complesso che non vedi. 📚✨',
      'https://images.pexels.com/photos/3760529/pexels-photo-3760529.jpeg',
      691,
      35,
      now() - interval '5 days'
    ),
    (
      user1_id,
      'Reminder: Il tuo LinkedIn non deve essere perfetto per iniziare a postare. Il tuo sito non deve essere perfetto per lanciare il servizio. Il tuo prodotto non deve essere perfetto per fare la prima vendita. Done is better than perfect. Sempre. 🚀',
      null,
      534,
      29,
      now() - interval '5 days'
    ),
    (
      user2_id,
      'Le soft skills che mi hanno fatto crescere più di qualsiasi certificazione: 1. Saper dire "non lo so" 2. Chiedere feedback (vero) 3. Ascoltare più di quanto parlo 4. Ammettere gli errori velocemente 5. Essere curiosa, sempre. Qual è la tua numero 1? 💡',
      null,
      712,
      81,
      now() - interval '6 days'
    ),
    (
      user3_id,
      'Ho detto no a un progetto da 20K perché non era allineato con i miei valori. Tre mesi dopo ho firmato un contratto da 50K con un cliente che rappresenta esattamente ciò in cui credo. L''allineamento paga sempre. Non subito, ma sempre. 🎯✨',
      'https://images.pexels.com/photos/3760373/pexels-photo-3760373.jpeg',
      823,
      46,
      now() - interval '7 days'
    )
  ON CONFLICT DO NOTHING;

END $$;
