# Creare una demo DDS

Il sistema genera siti statici adatti a Vercel. Ogni demo usa componenti
condivisi, un preset di categoria e un solo file principale di configurazione.
Non richiede dipendenze esterne né un processo di build.

## 1. Scegliere il preset

| Preset | Attività | Temi disponibili |
| --- | --- | --- |
| `food` | panifici, rosticcerie, pizzerie, bar, pasticcerie, ristoranti | `tradizionale`, `street-food`, `premium` |
| `beauty` | estetica, nail art, hair styling, wellness, make-up | `light`, `rose-gold`, `dark-minimal` |
| `salon` | barber shop e saloni uomo/donna | `vintage`, `urban`, `premium` |
| `professional` | avvocati, commercialisti, consulenti, studi tecnici | `institutional`, `modern`, `dark-premium` |
| `local-service` | tecnici, artigiani, manutentori e servizi locali | `technical`, `reliable`, `emergency` |

I preset non sono intercambiabili soltanto per colore: ciascuno ha gerarchia,
tipografia, forma delle schede e sezioni adatte alla categoria.

## 2. Generare una demo

Dalla root del progetto:

```bash
npm run create-demo -- --preset food --slug panificio-esempio
```

Lo slug ammette lettere minuscole, numeri e trattini. Il comando:

1. crea `demos/panificio-esempio`;
2. collega il renderer e il CSS del preset;
3. copia un `config.js` iniziale;
4. crea `assets` e i segnaposto WebP;
5. aggiorna `demos/manifest.json`;
6. si interrompe se la cartella esiste già.

I WebP creati dal comando sono soltanto segnaposto tecnici. Prima di mostrare
la demo a un potenziale cliente devono essere sostituiti con fotografie
originali generate per il concept o con materiali locali autorizzati. Una demo
commerciale non è considerata pronta se presenta immagini vuote, icone rotte o
sole campiture di fallback.

## 3. Modificare i contenuti

Aprire soltanto `demos/<slug>/config.js`. Le proprietà principali sono:

- identità: `businessName`, `shortName`, `category`, `tagline`, `description`;
- contatti: `address`, `headerAddress`, `city`, `phone`, `whatsapp`, `email`;
- collegamenti: `mapUrl`, `menuUrl`, `instagramUrl`, `facebookUrl`,
  `tiktokUrl`;
- contenuti: `services`, `products`, `catalog`, `openingHours`, `reviews`,
  `deliveryLinks`, `gallery`;
- identità visiva: `theme` e i quattro colori opzionali;
- visibilità: `showPrices`, `showReviews`, `showGallery`, `showMap`;
- stato commerciale: `demoDisclaimer`.

Un prezzo, un orario o una recensione non verificati devono contenere
esplicitamente “dimostrativo”, “da confermare” o una formula equivalente.

## 4. Aggiungere immagini

Sostituire i file nella cartella `assets` della demo:

```text
hero.webp
service-01.webp
service-02.webp
service-03.webp
gallery-01.webp
gallery-02.webp
gallery-03.webp
logo.svg
```

Usare solo immagini locali, autorizzate e ottimizzate. Indicativamente:

- hero: 1600×1100 px;
- servizi e gallery: 1200×900 px;
- formato preferito: WebP, qualità 75–85%;
- testo alternativo: compilare `alt` in ogni elemento di `gallery`.

Se un file manca o non viene caricato, il renderer mostra un gradiente di
fallback e il layout resta stabile. Per usare un logo impostare
`logoType:"image"` e `logoPath:"assets/logo.svg"`. Il nome dell'attività resta
sempre visibile accanto al logo. Se il logo non è ancora autorizzato, usare un
segno tipografico con `logoMonogram:"A"` invece di copiare quello ufficiale.

Il fallback evita rotture durante lo sviluppo, ma non sostituisce gli asset
finali di una proposta commerciale.

## 5. Cambiare tema e colori

Scegliere un tema valido, per esempio:

```js
theme: "street-food"
```

Per una personalizzazione puntuale valorizzare `primaryColor`,
`secondaryColor`, `accentColor` e `backgroundColor`. Lasciandoli vuoti vengono
usati i colori del tema.

## 6. Mostrare o nascondere sezioni

I controlli più comuni sono proprietà booleane:

```js
showPrices: false,
showReviews: true,
showGallery: true,
showMap: false,
sections: {
  team: false,
  faq: true,
  offers: false
}
```

Una lista vuota non produce una sezione vuota. Il renderer controlla sempre
anche la presenza dei dati.

### Menu, servizi, recensioni e delivery

- Nel preset `food`, `catalog.type` deve essere `menu`; negli altri preset deve
  essere `services`.
- Ogni voce può avere `name`, `description` e `price`. Usare
  `price:"Da confermare"` quando non esiste un listino pubblico affidabile.
- Le recensioni mostrate devono provenire da Google e avere `rating:4` oppure
  `rating:5`. Il renderer esclude automaticamente le altre valutazioni.
- Per una sintesi non letterale usare `summary`; per ogni recensione indicare
  `sourceUrl`. Non trasformare una sintesi in una falsa citazione.
- `deliveryLinks` accetta collegamenti verificati, per esempio
  `{platform:"Just Eat",url:"..."}`. La sezione resta nascosta se la lista è
  vuota.
- Prima di collegare Just Eat, MyLillo o Deliveroo verificare che nome,
  indirizzo e città coincidano esattamente. Un risultato omonimo non basta.
- Facebook, Instagram e TikTok compaiono nella barra superiore soltanto quando
  il relativo URL è valorizzato e verificato.

### Menu del giorno e area amministrativa

Il menu del giorno è disponibile soltanto per le attività che lo richiedono:

```js
dailyMenu: {
  enabled: false,
  title: "Menu del giorno",
  dateLabel: "",
  validUntil: "",
  image: "",
  alt: "",
  note: ""
}
```

Con `enabled:false` la sezione non viene generata. `validUntil` accetta una data
ISO `YYYY-MM-DD` e nasconde automaticamente un menu scaduto.

Ogni nuova demo riceve:

- `content-backend.js`, che contiene URL pubblico, chiave pubblicabile e slug;
- `/admin/`, con login protetto, caricamento dell'immagine e gestione visuale
  di categorie, pietanze/servizi, descrizioni e prezzi;
- fallback locale in `config.js`, usato quando il backend non è configurato o
  temporaneamente non raggiungibile.

Il backend previsto è Supabase Auth + Postgres + Storage. Applicare la
migrazione in `supabase/migrations`, creare l'amministratore senza abilitare
registrazioni pubbliche e assegnargli in `app_metadata` il ruolo
`dds_admin`. Nel browser va inserita soltanto la chiave pubblicabile: una
`service_role` non deve mai comparire nei file del sito.

Le fotografie social autorizzate devono essere copiate localmente, ottimizzate
e registrate in `assets/SOURCES.md` con URL di origine e data
dell'autorizzazione.

## 7. Provare il sito in locale

```bash
npm run serve
```

Aprire `http://127.0.0.1:4173/demos/<slug>/`. Prima della consegna eseguire:

```bash
npm run validate
```

Controllare almeno 320 px, tablet e desktop; navigazione da tastiera; console
senza errori; telefono, WhatsApp, menu, mappa e immagini mancanti.

## 8. Pubblicare su Vercel

Importare il repository in Vercel e selezionare:

- Framework Preset: `Other`;
- Build Command: vuoto;
- Output Directory: vuota.

Ogni demo è raggiungibile da `/demos/<slug>/`. Se una sola demo deve diventare
un sito autonomo, è preferibile creare un repository dedicato mantenendo
`shared`, il preset scelto e la cartella della demo con gli stessi percorsi.

## 9. Trasformare la demo in sito definitivo

Prima della pubblicazione ufficiale:

1. far confermare tutti i dati dal titolare;
2. sostituire immagini e logo con materiali autorizzati;
3. rimuovere testi “dimostrativi” solo dopo verifica;
4. impostare `demoDisclaimer:false`;
5. cambiare il meta robots da `noindex,nofollow` a una direttiva indicizzabile
   solo nel sito definitivo autorizzato;
6. verificare privacy, cookie e modulo contatti se presenti;
7. effettuare un controllo finale mobile e desktop.

Il generatore mantiene volutamente `noindex,nofollow`: la rimozione è un atto
separato e consapevole.

## 10. Aggiungere un nuovo preset

1. creare `presets/<nome>/index.html`, `preset.css` e `config.js`;
2. aggiungere una composizione in `shared/js/app.js`;
3. estendere l’elenco consentito in `scripts/create-demo.mjs` e
   `scripts/validate.mjs`;
4. predisporre almeno tre temi distinti nel CSS;
5. creare una demo campione;
6. documentare pubblico, sezioni e temi in questo file;
7. verificare retrocompatibilità, responsive, fallback e accessibilità.

Non copiare l’intero renderer o `base.css`: estendere i componenti condivisi in
modo retrocompatibile.
