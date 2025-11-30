/*
  # Add preview excerpts to books table

  1. Changes
    - Add `preview_excerpt` column to books table to store sample text from the book
    - Add sample excerpts for poetry books so readers can preview the content
  
  2. Details
    - Text field for storing preview content (poems, first pages, etc.)
    - Allows readers to experience the writing before purchasing
*/

ALTER TABLE books ADD COLUMN IF NOT EXISTS preview_excerpt text;

UPDATE books 
SET preview_excerpt = 'Sono petali che cadono
ma non muoiono mai,
sono lacrime che scendono
e diventano perle.

Sono la donna che cade
e si rialza più forte,
sono la voce che trema
ma non smette di cantare.

In ogni cicatrice
c''è una storia di coraggio,
in ogni lacrima
c''è un oceano di forza.

Non temere di cadere,
sei fatta per rinascere,
petalo dopo petalo,
sempre più bella,
sempre più te.'
WHERE title = 'Petali di Rinascita';

UPDATE books 
SET preview_excerpt = 'Non chiederò il permesso
per essere chi sono,
non abbasserò la voce
per farti sentire più forte.

Le mie parole sono fulmini,
la mia presenza è tempesta,
non mi farò piccola
per stare nel tuo spazio ristretto.

Sono nata libera
e libera resterò,
con o senza le tue catene,
con o senza il tuo consenso.

Le mie ali non conoscono gabbie,
il mio cuore non conosce padroni,
sono mia e di nessun altro,
sono voce senza catene.'
WHERE title = 'Voci Senza Catene';

UPDATE books 
SET preview_excerpt = 'Luna piena nel cielo
luna piena nel cuore,
cicli che si ripetono
come maree che sanno tornare.

Sono la madre che culla,
sono la figlia che sogna,
sono tutte le donne
che mi hanno preceduto.

Nel mio grembo c''è vita,
nei miei occhi c''è luna,
nelle mie mani c''è terra
che sa far fiorire speranza.

Non ho paura del buio,
sono fatta di luce lunare,
conosco il potere del ciclo,
conosco il dono di rinascere.'
WHERE title = 'Luna Piena di Speranza';

UPDATE books 
SET preview_excerpt = 'Sono stata silenziosa troppo a lungo,
ho ingoiato parole che bruciavano,
ho trattenuto urla che volevano uscire.

Ma oggi la mia voce è rombo,
oggi le mie parole sono tuono,
oggi il mio silenzio è finito.

Parlo per tutte quelle che non possono,
grido per tutte quelle che hanno paura,
canto per tutte quelle che hanno dimenticato
di avere una voce.

Questa è la mia rivoluzione silenziosa
che diventa ruggito,
queste sono le mie parole
che diventano azione.'
WHERE title = 'Sussurri di Rivoluzione';

UPDATE books 
SET preview_excerpt = 'C''era una volta una bambina
che sognava di volare,
le dissero che le ali
erano solo per gli angeli.

Ma lei non smise di sognare,
costruì ali di carta e poesia,
di coraggio e testardaggine,
di sogni e realtà.

E quando finalmente volò,
si accorsero tutti
che non servivano ali d''angelo,
bastava credere di poterlo fare.

Ora vola alta nel cielo,
lasciando scie di possibilità,
dimostrando a ogni bambina
che i sogni sono fatti per essere vissuti.'
WHERE title = 'Ali di Carta';
