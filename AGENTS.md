# Istruzioni permanenti per Codex

## Ambito

- Il sito principale DDS in root è produzione: conservarne comportamento,
  contenuti e percorsi salvo richiesta esplicita.
- Ogni nuova attività deve partire da uno dei preset in `presets/`.
- Non duplicare interi CSS, renderer o componenti se una modifica condivisa e
  retrocompatibile risolve il caso.
- I nuovi preset devono avere un'identità autonoma, almeno tre temi e
  documentazione aggiornata.

## Dati e materiali

- Usare soltanto immagini locali e autorizzate.
- Non usare loghi ufficiali o fotografie social senza autorizzazione.
- Non inventare dati reali. Dati di esempio devono essere dichiarati
  dimostrativi.
- Prezzi, recensioni e orari non confermati devono essere marcati come
  “dimostrativi” o “da confermare”.
- Collegare social e piattaforme di delivery soltanto dopo aver verificato che
  nome, indirizzo e identità coincidano con l'attività; gli omonimi non sono
  fonti sufficienti.
- Le recensioni commerciali devono provenire da Google, mostrare soltanto
  valutazioni di 4 o 5 stelle e indicare la fonte. Eventuali sintesi non devono
  essere presentate come citazioni letterali.
- Quando il titolare autorizza fotografie social, conservarle localmente,
  ottimizzarle e documentare URL di origine e data dell'autorizzazione in
  `assets/SOURCES.md`; non dipendere dagli URL CDN temporanei del social.
- Menu e listini devono riportare prezzi verificati; quando il prezzo non è
  pubblico, usare esplicitamente “Da confermare”. Nei preset food il catalogo
  è un menu, negli altri preset è un catalogo servizi.
- Il menu del giorno è opzionale e disattivato nei preset. Se gestito
  dall'area admin, proteggerne le scritture con autenticazione e RLS: una pagina
  nascosta o un PIN lato client non costituiscono protezione.

## Demo commerciali

- Ogni demo commerciale deve includere
  `<meta name="robots" content="noindex,nofollow">`.
- Il disclaimer DDS deve restare visibile finché `demoDisclaimer` è `true`.
- Una demo destinata a essere mostrata a un cliente non può essere consegnata
  con WebP segnaposto o sole campiture: deve includere immagini originali
  generate oppure fotografie locali autorizzate, già ottimizzate e inserite.
- Le pagine commerciali devono avere una hero visivamente forte, gerarchia
  editoriale completa, sezioni ricche e una posizione realmente consultabile;
  i fallback restano soltanto una protezione tecnica.
- Il passaggio a sito definitivo richiede conferma dei dati e una decisione
  esplicita sull'indicizzazione.

## Qualità

- Tutte le demo devono essere mobile-first e prive di overflow orizzontale.
- Controllare almeno 320 px, tablet e desktop.
- Mantenere pulsanti accessibili, focus visibile, testo leggibile e `alt`
  descrittivi.
- Verificare console, link relativi, percorsi e comportamento senza immagini.
- I componenti condivisi devono restare retrocompatibili con tutte le demo.
- Eseguire `npm run validate` dopo modifiche a preset, renderer o generatore.
