/*
  # Add Demo Advice Content

  This migration adds sample advice posts from women to women:

  ## Demo Advice (10 posts)
  1. Come negoziare il tuo stipendio con fiducia
  2. Il potere di dire no senza sensi di colpa
  3. Costruire la tua rete professionale da zero
  4. Superare la sindrome dell'impostore
  5. Gestire il burnout prima che arrivi
  6. Investire: I primi passi per principianti
  7. Come chiedere una promozione
  8. Bilanciare maternità e carriera
  9. Costruire un personal brand autentico
  10. L'arte del self-care non negoziabile

  ## Categories Covered
  - Carriera
  - Business
  - Benessere
  - Finanze
  - Relazioni
*/

DO $$
DECLARE
  user1_id uuid := 'a1111111-1111-1111-1111-111111111111';
  user2_id uuid := 'b2222222-2222-2222-2222-222222222222';
  user3_id uuid := 'c3333333-3333-3333-3333-333333333333';
BEGIN
  INSERT INTO advice (author_id, title, content, category, tags, likes_count, featured) VALUES
    (
      user1_id,
      'Come Negoziare il Tuo Stipendio con Fiducia',
      E'La negoziazione salariale può sembrare intimidatoria, ma è un''abilità che si può imparare. Ecco i miei consigli:\n\n1. **Fai le tue ricerche**: Prima di ogni negoziazione, studia gli stipendi medi per la tua posizione e settore. Usa siti come Glassdoor, LinkedIn Salary, o chiedi nella tua rete professionale.\n\n2. **Conosci il tuo valore**: Fai una lista dei tuoi risultati concreti, certificazioni, e competenze uniche. Quantifica quando possibile (es. "Ho aumentato le vendite del 30%").\n\n3. **Pratica ad alta voce**: Esercitati a dire la cifra che vuoi davanti allo specchio. Deve suonare naturale e fiduciosa.\n\n4. **Aspetta il momento giusto**: Idealmente durante un''offerta di lavoro o durante la valutazione annuale. Mai di lunedì mattina o venerdì pomeriggio!\n\n5. **Non giustificarti**: Non dire "Ho bisogno di più soldi perché...". Invece: "In base alla mia esperienza e ai risultati ottenuti, ritengo appropriata una retribuzione di X".\n\n6. **Considera il pacchetto totale**: Se lo stipendio base non è negoziabile, chiedi bonus, smart working, giorni di ferie extra, formazione.\n\n7. **Non accettare al volo**: È sempre ok dire "Grazie per l''offerta. Vorrei prendermi 24 ore per valutarla".\n\nRicorda: chiedere più soldi non ti rende avida, ti rende professionale. Gli uomini lo fanno sistematicamente - dobbiamo farlo anche noi!',
      'Carriera',
      ARRAY['stipendio', 'negoziazione', 'carriera', 'lavoro'],
      234,
      true
    ),
    (
      user1_id,
      'Il Potere di Dire No Senza Sensi di Colpa',
      E'Dire "no" è una delle abilità più potenti che puoi sviluppare, specialmente come donna professionista.\n\n**Perché è così difficile per noi?**\nSiamo cresciute con l''aspettativa di essere sempre disponibili, gentili, accomodanti. Dire no ci fa sentire egoiste. Ma la verità è: ogni "sì" che dici quando vuoi dire "no" è un tradimento verso te stessa.\n\n**Quando dire no:**\n- Quando mette a rischio le tue priorità\n- Quando non hai il tempo o l''energia\n- Quando ti viene chiesto di fare il lavoro di qualcun altro\n- Quando compromette il tuo work-life balance\n- Quando ti viene offerto qualcosa sotto il tuo valore\n\n**Come dirlo con grazia:**\n1. "Apprezzo l''opportunità, ma non posso impegnarmi in questo momento"\n2. "Non è in linea con le mie priorità attuali"\n3. "Ti consiglio di chiedere a [nome], che sarebbe più adatta"\n4. "No" (senza spiegazioni - è una frase completa!)\n\n**Pro tip:** Se ti senti in colpa, ricorda che quando dici no a qualcosa che non vuoi, stai dicendo sì a qualcosa che vuoi davvero.',
      'Benessere',
      ARRAY['boundaries', 'work-life balance', 'auto-cura', 'assertività'],
      187,
      true
    ),
    (
      user2_id,
      'Costruire la Tua Rete Professionale da Zero',
      E'Il networking non è facoltativo - è essenziale. La maggior parte delle opportunità arriva da connessioni, non da application. Ecco come iniziare:\n\n**Per introverse (come me!):**\n- Inizia online: LinkedIn, community Slack, gruppi Facebook\n- One-to-one è meno stressante dei grandi eventi\n- Prepara 3-4 domande da fare in anticipo\n- Follow-up scritto invece che telefonico\n\n**Strategie concrete:**\n1. **Coffee chat virtuali**: Chiedi 20 minuti, non un''ora. "Mi piacerebbe conoscere la tua esperienza in [campo]"\n2. **Offri valore prima**: Condividi un articolo utile, fai un''introduzione, dai feedback\n3. **Eventi mirati**: Meglio 3 eventi nel tuo settore che 20 eventi generici\n4. **Segui la regola del 3**: Dopo un evento, ricontatta almeno 3 persone\n5. **Crea contenuti**: Post su LinkedIn, articoli, commenti. Le persone verranno da te\n\n**Cosa NON fare:**\n- Non chiedere lavori al primo messaggio\n- Non essere generica ("Prendiamo un caffè?" - per parlare di cosa?)\n- Non sparire dopo aver ottenuto ciò che volevi\n\n**Mantenere le relazioni:**\nMetti reminder per ricontattare persone ogni 3-6 mesi. Un messaggio veloce: "Ho pensato a te quando ho visto [cosa]. Come va [progetto]?"',
      'Business',
      ARRAY['networking', 'carriera', 'relazioni professionali', 'linkedin'],
      156,
      true
    ),
    (
      user1_id,
      'Superare la Sindrome dell''Impostore',
      E'Se pensi "Non merito di essere qui" o "Prima o poi scopriranno che non sono abbastanza brava", benvenuta nel club. Il 70% delle persone di successo l''ha provato.\n\n**Cos''è:** La sindrome dell''impostore è la sensazione persistente di non meritare i tuoi successi e che stai "bluffando".\n\n**Perché colpisce più le donne:**\n- Riceviamo meno feedback positivi sul lavoro\n- Tendiamo ad attribuire successi alla fortuna e fallimenti a noi stesse\n- Siamo spesso le uniche donne in stanza\n\n**Come combatterla:**\n1. **Tieni un "Success Journal"**: Scrivi ogni vittoria, complimento, risultato positivo. Rileggilo nei momenti di dubbio\n2. **Esternalizza i pensieri**: Dì ad alta voce "Sto avendo pensieri da sindrome dell''impostore". Nominarli li disinnesca\n3. **Normalizza il non sapere**: "Non lo so ancora, ma lo scoprirò" è una risposta forte, non debole\n4. **Trova la tua tribù**: Parla con altre donne. Ti renderai conto che non sei sola\n5. **Reframe**: Invece di "Sono una fraud", prova "Sto imparando e crescendo"\n\n**Una verità:** Se ti senti un''impostora, probabilmente sei nel posto giusto. I veri impostori non si fanno questi dubbi!',
      'Carriera',
      ARRAY['sindrome impostore', 'fiducia', 'crescita personale', 'mindset'],
      203,
      false
    ),
    (
      user3_id,
      'Gestire il Burnout Prima Che Arrivi',
      E'Il burnout non arriva all''improvviso. È un fuoco lento che coviamo ignorando i segnali. Impariamo a riconoscerli:\n\n**Segnali precoci:**\n- Fatica cronica che il sonno non risolve\n- Cinismo verso il lavoro che amavi\n- Difficoltà a concentrarti\n- Piccole cose ti fanno scoppiare in lacrime\n- Ti trascini invece di camminare\n\n**Prevenzione quotidiana:**\n1. **Micro-pause**: 5 minuti ogni ora per respirare, allungarti, guardare fuori\n2. **Hard stop alla fine della giornata**: Chiudi tutto alle 18:00. Davvero.\n3. **Un giorno sacro**: Un giorno alla settimana senza check email/Slack\n4. **Movimento non negoziabile**: 20 minuti al giorno, non importa cosa\n5. **Sleep hygiene**: 7-8 ore, sempre. Non è negoziabile.\n\n**Se sei già in burnout:**\n- Parla col tuo manager. Prima di quanto pensi.\n- Prendi ferie. Vere ferie, senza laptop.\n- Considera la terapia. Non è debolezza, è manutenzione.\n- Rivaluta priorità: cosa puoi delegare/eliminare/ridurre?\n\n**Verità scomoda:** Nessun lavoro vale la tua salute mentale. Nessuno. Se l''ambiente è tossico, inizia a cercare altrove mentre ti riprendi.',
      'Benessere',
      ARRAY['burnout', 'salute mentale', 'work-life balance', 'auto-cura'],
      178,
      true
    ),
    (
      user2_id,
      'Investire: I Primi Passi per Principianti',
      E'Parliamo di soldi. Non di budgeting o risparmiare per la borsa - di far crescere i tuoi soldi attraverso investimenti.\n\n**Perché le donne investono meno:**\n- Ci dicono che la finanza è "roba da uomini"\n- Abbiamo paura di fare errori\n- Pensiamo di non avere abbastanza soldi\n\n**La verità:** Le donne che investono ottengono risultati migliori degli uomini. Siamo più disciplinate e meno impulsive.\n\n**Da dove iniziare:**\n1. **Emergency fund prima**: 3-6 mesi di spese in un conto liquido\n2. **Elimina debiti ad alto interesse**: Carte di credito sopra il 10%\n3. **Inizia piccolo**: Anche 50€ al mese fanno differenza\n\n**Strumenti per principianti:**\n- **ETF**: Fondi che replicano il mercato. Bassi costi, diversificazione automatica\n- **PAC (Piano di Accumulo)**: Investi automaticamente ogni mese, senza pensarci\n- **App friendly**: Moneyfarm, Tinaba, Revolut hanno sezioni investimenti semplici\n\n**Regola base:**\nNon investire soldi di cui hai bisogno nei prossimi 5 anni. Il mercato fluttua, ma storicamente cresce nel lungo periodo.\n\n**Inizia oggi:**\n1. Apri un conto con broker online\n2. Scegli un ETF globale (es. MSCI World)\n3. Imposta 50-100€ automatici al mese\n4. Non guardarlo ogni giorno!\n\n**Ricorda:** Il tempo nel mercato batte il timing del mercato. Prima inizi, meglio è.',
      'Finanze',
      ARRAY['investimenti', 'finanza personale', 'risparmio', 'ETF'],
      142,
      false
    ),
    (
      user1_id,
      'Come Chiedere una Promozione',
      E'Aspetti che te la offrano? Cattive notizie: probabilmente non succederà. Le promozioni vanno chieste, negoziate, guadagnate attivamente.\n\n**Quando chiederla:**\n- Hai superato gli obiettivi per 6+ mesi\n- Stai già facendo il lavoro del livello superiore\n- Hai ricevuto feedback positivi costanti\n- Sono passati 18-24 mesi dall''ultimo avanzamento\n- L''azienda sta andando bene finanziariamente\n\n**Come prepararti (3 mesi prima):**\n1. **Documenta tutto**: Risultati, progetti completati, impatto sul business\n2. **Parla con la manager**: "Il mio obiettivo è crescere al livello X. Cosa serve?"\n3. **Richiedi più responsabilità**: Dimostra che sei pronta\n4. **Trova alleati**: Chi ti supporterebbe?\n5. **Conosci il processo**: Ogni azienda è diversa\n\n**La conversazione:**\n"Vorrei discutere della mia crescita professionale. Nell''ultimo anno ho [risultato 1], [risultato 2], [risultato 3]. Ritengo di essere pronta per il ruolo di [titolo]. Come possiamo procedere?"\n\n**NON dire:**\n- "Lavoro qui da tanto tempo"\n- "Faccio già il lavoro di..."\n- "Ne ho bisogno perché..."\n\n**Se dicono no:**\nChiedi feedback specifico: "Cosa devo fare nei prossimi 6 mesi per essere promossa?" Metti per iscritto. Follow up tra 3 mesi.\n\nSe dopo 12-18 mesi sei ancora bloccata? Trova un''azienda che ti valorizzi.',
      'Carriera',
      ARRAY['promozione', 'carriera', 'crescita professionale', 'negoziazione'],
      167,
      false
    ),
    (
      user3_id,
      'Bilanciare Maternità e Carriera',
      E'Parliamo dell''elefante nella stanza: è possibile "avere tutto"? La risposta onesta: dipende dalla tua definizione di "tutto".\n\n**Verità scomode:**\n- Qualcosa deve cedere. Non puoi essere al 100% ovunque.\n- La società ti giudicherà comunque: troppo career-focused o non abbastanza ambiziosa.\n- Il carico mentale della casa ricade ancora principalmente sulle donne.\n- È più difficile di quanto pensassi. E va bene ammetterlo.\n\n**Cosa aiuta davvero:**\n1. **Partner che fa il 50%**: Non "aiuta" - fa il suo 50%. Non negoziabile.\n2. **Supporto esterno**: Babysitter, nonni, asilo nido, aiuto pulizie. Non è fallimento, è strategia.\n3. **Datore di lavoro flessibile**: Remote work, orari flessibili fanno differenza enorme.\n4. **Lower standards**: Casa perfetta o carriera? Choose one. (O nessuno dei due va bene!)\n5. **Rete di mamme**: Online o offline, trovale. Ti salveranno.\n\n**Tornare al lavoro:**\n- Non scusarti per la maternità\n- Negozia flessibilità fin dall''inizio\n- Ricorda che un anno a casa ≠ gap nel CV. Hai acquisito 1000 competenze.\n- Chiedi part-time o remote work se serve\n\n**Per non mamme che leggono:**\nSupportate le colleghe mamme. Non fate commenti su quando se ne vanno o chiamate dei figli. Un giorno potreste essere voi.\n\n**Bottom line:** Non esiste equilibrio perfetto. Esiste sopravvivere, adattarsi, e andare avanti. E va benissimo così.',
      'Relazioni',
      ARRAY['maternità', 'work-life balance', 'carriera', 'famiglia'],
      198,
      false
    ),
    (
      user2_id,
      'Costruire un Personal Brand Autentico',
      E'Personal branding non significa essere fake o "vendere" te stessa. Significa far sapere alle persone chi sei e cosa fai. Ecco come:\n\n**Cos''è il personal brand:**\nCiò che le persone dicono di te quando non ci sei. La tua reputazione professionale online e offline.\n\n**Perché è importante:**\n- Le opportunità trovano te\n- Ti differenzi in un mercato competitivo\n- Costruisci credibilità nel tuo campo\n- Aumenti il tuo valore percepito\n\n**I 3 pilastri:**\n1. **Expertise**: In cosa sei brava? Non serve essere la migliore al mondo, solo condividere ciò che sai.\n2. **Autenticità**: Mostra anche le difficoltà, i dietro le quinte, le lezioni imparate.\n3. **Consistenza**: Stesso messaggio su tutte le piattaforme. Non sparire per 6 mesi.\n\n**Come iniziare su LinkedIn:**\n1. **Profilo ottimizzato**: Foto professionale, headline che dice cosa fai (non solo il titolo)\n2. **Posta 2-3 volte a settimana**: Consigli, esperienze, opinioni nel tuo campo\n3. **Engagement**: Commenta post altrui in modo sostanziale\n4. **Articoli long-form**: Una volta al mese, approfondisci un tema\n\n**Cosa condividere:**\n- Lezioni da progetti recenti\n- Behind the scenes del tuo lavoro\n- Hot takes nel tuo settore\n- Risorse utili per il tuo pubblico\n- Errori e cosa hai imparato\n\n**Cosa evitare:**\n- Posting ogni giorno solo per postare\n- Copiare trend senza aggiungere la tua voce\n- Vendere sempre\n- Toxic positivity ("Sveglia alle 5am!")\n\n**Ricorda:** Autenticità batte perfezione. Sempre.',
      'Business',
      ARRAY['personal branding', 'linkedin', 'social media', 'marketing personale'],
      145,
      false
    ),
    (
      user3_id,
      'L''Arte del Self-Care Non Negoziabile',
      E'Self-care non è maschere viso e bubble bath (anche se va benissimo!). È mettere te stessa nella tua lista di priorità.\n\n**Self-care vero:**\n- Dire no quando sei esausta\n- Andare a dormire invece di scrollare\n- Mangiare qualcosa di nutriente\n- Muovere il corpo\n- Andare al controllo medico che rimandi da mesi\n- Tagliare relazioni tossiche\n- Chiedere aiuto quando serve\n\n**I pilastri non negoziabili:**\n1. **Sonno**: 7-8 ore. Tutto il resto dipende da questo.\n2. **Movimento**: 20-30 minuti al giorno. Camminata conta.\n3. **Nutrizione**: Non dieta - cibo che ti fa sentire bene.\n4. **Connessione**: Tempo con persone che ti ricaricano.\n5. **Solitudine**: Tempo senza input esterni. No phone.\n\n**Come inserirlo nella routine:**\n- **Mattina**: 10 min di stretching/meditazione prima di guardare il telefono\n- **Pranzo**: Vera pausa, lontana dalla scrivania\n- **Sera**: "Wind down" routine di 30 min: no schermi, luci soffuse, libro o bagno\n- **Weekend**: Un''attività solo per te, non produttiva\n\n**Se ti senti egoista:**\nRicorda l''analogia dell''aereo: metti la tua maschera d''ossigeno prima. Non puoi prenderti cura di altri (lavoro, famiglia, amici) se sei vuota.\n\n**Inizia piccolo:**\nNon serve rivoluzionare tutto. Scegli UNA cosa questa settimana. Poi aggiungine un''altra. Piccoli passi consistenti battono grandi cambiamenti che abbandoni.\n\n**Promise to yourself:** "Mi tratto con la stessa gentilezza che darei alla mia migliore amica."',
      'Benessere',
      ARRAY['self-care', 'benessere', 'salute mentale', 'routine'],
      212,
      true
    )
  ON CONFLICT DO NOTHING;

END $$;
