# LYBRA - Diario di lettura

**Lybra** è un'applicazione web per chi ama leggere: permette di creare una libreria personale, dividere i libri tra letti, in corso e da leggere, seguire i progressi e conservare recensioni e note. I libri si possono cercare su Open Library, le descrizioni arrivano in italiano da Wikipedia quando disponibili, e tutto viene salvato nel browser. Il codice è scritto in **TypeScript** e compilato in JavaScript.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Bootstrap 5.3.8](https://img.shields.io/badge/Bootstrap-5.3.8-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![Font Awesome 6.5.2](https://img.shields.io/badge/Font_Awesome-6.5.2-528DD7?style=flat-square&logo=fontawesome&logoColor=white) ![Google Fonts](https://img.shields.io/badge/Google_Fonts-4285F4?style=flat-square&logo=googlefonts&logoColor=white) ![Open Library API](https://img.shields.io/badge/Open_Library-API-6B4F31?style=flat-square) ![Wikipedia API](https://img.shields.io/badge/Wikipedia-API-000000?style=flat-square&logo=wikipedia&logoColor=white) ![DummyJSON](https://img.shields.io/badge/DummyJSON-auth-333333?style=flat-square)

---

> 🟡 **Stato del progetto:** funzionalità principali completate, in fase di rifinitura.

## 📑 Indice

- [Funzionalità](#-funzionalità)
- [Tecnologie Utilizzate](#-tecnologie-utilizzate)
- [Come Eseguire il Progetto Locale](#-come-eseguire-il-progetto-locale)
- [Struttura del progetto](#-struttura-del-progetto)
- [Architettura, Responsive Design e Media Query](#-architettura-responsive-design-e-media-query)
- [Albero del dom](#-albero-del-dom)
- [Validazione dei Campi del Form](#-validazione-dei-campi-del-form)
- [Come funziona](#-come-funziona)
- [Aspetto grafico](#-aspetto-grafico)
- [Extra e dettagli](#-extra-e-dettagli)
- [Convenzioni di codice](#-convenzioni-di-codice)
- [FAQ](#-faq)
- [Risoluzione dei problemi](#-risoluzione-dei-problemi)
- [Realizzato da](#-realizzato-da)

---

## ✨ Funzionalità

- **Libreria a scaffali**: schede Tutti, Sto leggendo, Letti e Voglio leggere, con il numero di libri.
- **Schede dei libri**: copertina, dati, voto o percentuale con barra, recensione o note apribili, menu **⋯** per modificare ed eliminare.
- **Ricerca e ordinamento**: filtro in tempo reale per titolo o autore; ordine per titolo, anno, voto o completamento.
- **Aggiunta da Open Library**: ricerca con debounce di 400ms, da almeno 3 caratteri; il pulsante **Usa** compila il form.
- **Controllo dei duplicati**: avviso se il libro è già in libreria, con la possibilità di aggiungerlo comunque.
- **Descrizioni in italiano**: prese da Wikipedia, con la fonte; se la pagina non c'è si usa Open Library.
- **Libro del mese**: un classico diverso ogni mese, con descrizione limitata a 5 righe e "Leggi tutto".
- **Login e profilo**: accesso di prova con DummyJSON, una libreria separata per ogni utente e le letture preferite.
- **Tema chiaro / scuro** e **Modalità semplificata**, con le scelte salvate.

---

## 🛠️ Tecnologie Utilizzate

- **HTML5**: struttura semantica delle pagine.
- **CSS**: variabili, CSS annidato, Grid e colori in OKLCH.
- **TypeScript 7**: modalità `strict`, moduli ES e classi.
- **Bootstrap 5.3.8**: griglia, modali, dropdown, collapse e validazione; i tipi arrivano da `@types/bootstrap`.
- **Open Library API**: ricerca, copertine, descrizioni e libro del mese.
- **Wikipedia in italiano (MediaWiki API)**: descrizioni in italiano.
- **DummyJSON**: login e profilo di prova.
- **Font Awesome 6.5.2** e **Google Fonts** (Pinyon Script, Spectral).

---

## 🚀 Come Eseguire il Progetto Locale

1. **Clona il repository**:
   ```bash
   git clone https://github.com/lisasciacca/Lybra---libreria-digitale
   ```

2. **Apri l'applicazione**:
   avvia `index.html` con **Live Server** su VS Code. I moduli ES non funzionano aprendo il file direttamente (`file://`). Il JavaScript è già compilato in `assets/js`.

3. **Per modificare il codice**, installa le dipendenze e compila:
   ```bash
   npm install
   npx tsc          # compila una volta
   npm run watch    # ricompila a ogni salvataggio
   ```

   Si modificano solo i file in `assets/ts`: quelli in `assets/js` vengono rigenerati.

---

## 📁 Struttura del progetto

```text
.
├── .vscode/                  impostazioni di Live Server
├── assets/
│   ├── css/style.css         colori, font e dettagli personali
│   ├── img/                  immagini
│   ├── js/                   JavaScript generato (non modificare)
│   └── ts/
│       ├── main.ts           avvia le parti nell'ordine giusto
│       ├── stato.ts          libreria in memoria, condivisa tra i file
│       ├── tipi.d.ts         tipi condivisi
│       ├── bootstrap.d.ts    collega i tipi di Bootstrap
│       ├── classes/          Libro, LibroLetto, LibroInLettura, creaLibro
│       ├── api/
│       │   ├── http.ts           getJSON
│       │   ├── openlibrary.ts    ricerca, opera, copertine
│       │   ├── descrizione.ts    Wikipedia, poi Open Library
│       │   └── auth.ts           login e profilo
│       ├── storage/local.ts  localStorage
│       └── ui/               tutto ciò che legge o scrive nel DOM
├── index.html                pagina principale
├── aboutUs.html              About us, Terms, Privacy, Help
├── package.json              dipendenze e script
├── tsconfig.json             impostazioni del compilatore
└── README.md
```

---

## 📱 Architettura, Responsive Design e Media Query

Il progetto ha **due pagine** (`index.html` e `aboutUs.html`) con la stessa barra e lo stesso footer.

- **Mobile (<576px)**: "Aggiungi libro" diventa **+**, i link stanno nel menu ☰ e la home ha una sola colonna.
- **Tablet (576px - 991px)**: una colonna; da 768px il testo della hero passa a sinistra e il footer sta su una riga.
- **Desktop (≥992px)**: link nella barra, libreria a sinistra (due terzi) e Libro del mese a destra.

---

## 🌳 Albero del dom

- **`<header>`**
  - `#navBar`: logo, link, `#azioniBarra` (Aggiungi libro e `#menuAccount`), menu `#menuPrincipale`
- **`<main>`** di `index.html`
  - `#hero`
  - `#profilo-section` (solo dopo il login)
  - `#colonneHome`
    - `#secLibrary`: `#searchInput`, `#schedeScaffali`, `#ordinamento`, `#ulLista`
    - `#bookMonth`: `#meseContenuto`
- **`<main>`** di `aboutUs.html`: hero ridotta, `#aboutUs`, `#terms`, `#privacy`, `#help`
- **`<footer>`**: `#info`, `#social`, `#copyright`
- **Modali**: `#modaleLibro`, `#modaleSvuota`, `#modaleDuplicato`, `#modaleDettagli`

---

## ✅ Validazione dei Campi del Form

| Campo | Regola | Cosa controlla il browser |
| :--- | :--- | :--- |
| **Titolo** | `required`, `pattern=".*\S.*"`, `maxlength="100"` | Che non sia vuoto o fatto solo di spazi |
| **Autore** | `maxlength="60"` | Lunghezza massima |
| **Anno** | `type="number"`, `max` (anno attuale) | Che non sia nel futuro |
| **Scaffale** | `required` | Che ne sia stato scelto uno |
| **Recensione / Note** | `maxlength="1000"` | Lunghezza massima |
| **Valutazione / Percentuale** | `min="0"`, `max="100"` | Che sia tra 0 e 100 |

```ts
formLibro.classList.add("was-validated");

if (!formLibro.checkValidity()) {
    return; // i messaggi di errore li mostra Bootstrap
}
```

**Sequenza di invio:**
> Invia → `preventDefault()` → `checkValidity()` → controllo dei duplicati → `creaLibro()` → `salvaLibri()` → la modale si chiude e compare la notifica.

---

## ⚙️ Come funziona

1. **`main.ts`**: fa partire tema e menu in entrambe le pagine, il resto solo in `index.html`.
2. **`classes/`**: `LibroLetto` e `LibroInLettura` ereditano da `Libro`; `getValore()`, `getTesto()` e `descriviStato()` cambiano in base alla classe (polimorfismo).
3. **`storage/local.ts`**: salva libri, sessione, tema e Modalità semplificata in `localStorage`; ogni utente ha la sua chiave (`libri.<username>`).
4. **`api/openlibrary.ts`**: `cercaLibri()`, `caricaDescrizione()` e `indirizziCopertina()`.
5. **`api/descrizione.ts`**: `caricaDescrizioneLibro()` cerca su Wikipedia, controlla che la pagina sia davvero quel libro e altrimenti usa Open Library.
6. **`api/auth.ts`**: `login()` e `caricaProfilo()` su DummyJSON.
7. **`ui/libreria.ts`**: disegna le schede e gestisce filtri, ordinamento, modifica ed eliminazione.
8. **`ui/formLibro.ts`** e **`ui/ricerca.ts`**: aggiunta dei libri, duplicati e ricerca, annullata con `AbortController` se ne parte una nuova.
9. **`ui/dettagli.ts`** e **`ui/libroDelMese.ts`**: copertina e descrizione.
10. **`ui/profilo.ts`**, **`ui/tema.ts`**, **`ui/menu.ts`**: account, temi e menu.

---

## 🎨 Aspetto grafico

La palette nasce dalla foto della hero: toni caldi e poco saturi.

| Colore | Uso | Valore |
| :--- | :--- | :--- |
| Sfondo | pagina | `oklch(0.96 0.008 85)` |
| Testo | testo principale | `oklch(0.29 0.025 70)` |
| Accento | bottoni e dettagli | `oklch(0.42 0.055 70)` |
| Sabbia | barre di avanzamento | `oklch(0.61 0.045 78)` |
| Sfondo scuro | tema scuro | `oklch(0.23 0.015 70)` |

I titoli usano **Pinyon Script** e il testo **Spectral**. Barra e sezioni hanno un effetto vetro; la hero mostra la foto con il testo su una sfumatura.

---

## 💿 Extra e dettagli

- **Modalità semplificata**: colori blu adatti al daltonismo, titoli più leggibili, sottolineature e niente animazioni. Gestito da css e js.
- **Riduci movimento**: le animazioni si spengono anche se richiesto dal sistema operativo. Gestito da css.
- **Palette dalla foto**: colori ricavati dall'immagine della hero. Gestito da css.
- **Descrizioni in italiano**: Wikipedia con citazione della fonte. Gestito da html e js.
- **Copertine colorate**: se manca l'immagine, un riquadro con il titolo, di una tinta diversa per scaffale. Gestito da css e js.

---

## 📝 Convenzioni di codice

- **camelCase** per variabili e funzioni, **PascalCase** per classi e tipi, **UPPER_SNAKE_CASE** per le costanti di configurazione.
- **const** di default, `let` solo se serve riassegnare.
- Niente `innerHTML`: il DOM si costruisce con `createElement` e `textContent`.
- Nomi descrittivi e commenti in italiano.

---

## ❓ FAQ

**Dove vengono salvati i libri?**
Nel `localStorage` del browser: non si spostano su altri dispositivi.

**Devo fare il login?**
No. Il login è facoltativo e usa l'utente di prova di DummyJSON, già scritto nel form.

**Perché dopo il login la libreria è diversa?**
Ogni utente ha la sua libreria, separata da quella dell'ospite.

**Perché alcune descrizioni sono in inglese?**
Wikipedia in italiano non ha una pagina per quel libro, quindi arriva il testo di Open Library.

---

## 🔧 Risoluzione dei problemi

| Problema | Soluzione |
| :--- | :--- |
| La pagina si apre ma i pulsanti non funzionano | Usa Live Server: i moduli ES non partono da `file://` |
| Le modifiche ai file `.ts` non si vedono | Compila con `npx tsc` o `npm run watch` |
| Ricerca o Libro del mese non disponibili | Controlla la connessione; Open Library può essere temporaneamente irraggiungibile |
| Il login non riesce | Controlla la connessione: serve DummyJSON |
| I libri sembrano spariti | Controlla di usare lo stesso browser, lo stesso indirizzo e lo stesso utente |

---

## 👥 Realizzato da

| Persona | Ruolo |
| :--- | :--- |
| [Lisa Irene Sciacca](https://github.com/lisasciacca) | README, HTML, CSS, TypeScript |
