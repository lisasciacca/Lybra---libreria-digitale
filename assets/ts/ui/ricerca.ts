// ===== RICERCA SU OPEN LIBRARY =====
// La ricerca sta nella modale "Aggiungi libro": i risultati riempiono il form,
// poi l'utente sceglie lo scaffale e aggiunge il libro come sempre.
// La richiesta vera e propria la fa api/openlibrary.js: qui c'è solo quello che si vede

import type { DocumentoRicerca, DatiRisultato } from "../tipi.js";
import { cercaLibri, edizioneItaliana } from "../api/openlibrary.js";
import { stato } from "../stato.js";
import { creaElemento } from "./dom.js";
import { mostraDettagli } from "./dettagli.js";

const campoCerca = document.querySelector<HTMLInputElement>("#cerca")!;
const spinner = document.querySelector<HTMLElement>("#spinner")!;
const errore = document.querySelector<HTMLElement>("#errore")!;
const risultati = document.querySelector<HTMLUListElement>("#risultati")!;
const avvisoScaffale = document.querySelector<HTMLElement>("#avvisoScaffale")!;

// Campi del form che "Usa" riempie
const valoreTitle = document.querySelector<HTMLInputElement>("#title")!;
const valoreAuthor = document.querySelector<HTMLInputElement>("#author")!;
const valoreYear = document.querySelector<HTMLInputElement>("#year")!;
const selettoreShelf = document.querySelector<HTMLSelectElement>("#shelf")!;

// --- 3 helper per gli stati della ricerca ---

// Caricamento: mostro lo spinner e nascondo un eventuale errore della ricerca precedente
const mostraSpinner = () => {
    spinner.hidden = false;
    errore.hidden = true;
};

const nascondiSpinner = () => {
    spinner.hidden = true;
};

// Errore: scrivo il messaggio (con textContent, mai innerHTML) e lo mostro
const mostraErrore = (msg: string): void => {
    errore.textContent = msg;
    errore.hidden = false;
};

// L'AbortController della ricerca in corso: serve per annullarla se ne parte una nuova
let controller: AbortController | undefined;

// Id del timer in attesa (debounce): serve per annullarlo se l'utente scrive ancora
let timeoutId: number | undefined;

// Riporta la ricerca allo stato iniziale: campo vuoto, nessun risultato, nessun messaggio.
// Usata dopo l'aggiunta di un libro (ui/formLibro.js) e dopo "Usa"
export const svuotaRicerca = () => {
    clearTimeout(timeoutId);   // una ricerca in attesa (debounce) non deve più partire
    controller?.abort();       // e quella eventualmente in corso viene annullata
    campoCerca.value = "";
    risultati.replaceChildren();
    nascondiSpinner();
    errore.hidden = true;
};

// --- cerca(query) ---

// async: la funzione può usare await (e restituisce una Promise)
async function cerca(query: string): Promise<void> {
    // ?. (optional chaining): chiama abort() solo se controller esiste già.
    // Alla prima ricerca controller è undefined e non succede niente
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller; // destrutturazione: come const signal = controller.signal
    mostraSpinner();

    try {
        // await "mette in pausa" cerca finché i dati non arrivano, ma NON blocca la pagina:
        // intanto si può continuare a scrivere
        const docs = await cercaLibri(query, { signal });
        renderRisultati(docs);
    } catch (err) {
        // Qui arrivano TUTTI gli errori del try: rete, HTTP (lanciati da getJSON), annullamento.
        // Ricerca annullata da una più recente: non è un vero errore, esco in silenzio
        const problema = err as Error;
        if (problema.name === "AbortError") return;
        risultati.replaceChildren(); // via i risultati vecchi, che non c'entrano più
        mostraErrore(`Ricerca non riuscita (${problema.message}). Controlla la connessione e riprova.`);
    } finally {
        // finally parte SEMPRE: dopo il try, dopo il catch e anche dopo il return del catch.
        // Se questa ricerca è stata annullata, ne è già partita un'altra che sta
        // usando lo spinner: non devo nasconderlo io
        if (!signal.aborted) nascondiSpinner();
    }
}

// --- renderRisultati(docs) ---

// Disegna i risultati. Tutto con createElement + textContent: i dati arrivano da un sito
// esterno, e con innerHTML un titolo contenente codice HTML verrebbe eseguito (attacco XSS)
function renderRisultati(docs: DocumentoRicerca[]): void {
    if (docs.length === 0) {
        // replaceChildren sostituisce TUTTO il contenuto della lista con questo solo <li>
        risultati.replaceChildren(
            creaElemento("li", "list-group-item fst-italic text-body-secondary", "Nessun risultato.")
        );
        return;
    }

    // map trasforma ogni documento di Open Library in un <li>
    const righe = docs.map(d => {
        // ?.[0]: primo autore, ma solo se author_name esiste (alcuni libri non ce l'hanno).
        // ?? sceglie il valore a destra se a sinistra c'è null o undefined
        const autore = d.author_name?.[0] ?? "Autore sconosciuto";
        const anno = d.first_publish_year ?? "?";

        // Titolo italiano se c'è un'edizione italiana, altrimenti quello originale
        const italiana = edizioneItaliana(d);
        const titolo = italiana?.titolo ?? d.title;

        const li = creaElemento("li", "list-group-item d-flex justify-content-between align-items-center gap-2");

        // I dati del libro stanno sul <li>: li leggono sia "Usa" sia l'apertura dei dettagli.
        // dataset accetta solo stringhe: i valori mancanti diventano ""
        li.dataset.titolo = titolo ?? "";
        li.dataset.titoloOriginale = d.title ?? "";  // per mostrarlo nei dettagli se è diverso
        li.dataset.edizione = italiana?.olid ?? "";  // codice dell'edizione italiana (per la copertina)
        li.dataset.autore = d.author_name?.[0] ?? "";
        li.dataset.anno = String(d.first_publish_year ?? "");
        li.dataset.key = d.key;                      // es. "/works/OL27448W", serve per i dettagli
        li.dataset.copertina = String(d.cover_i ?? "");      // numero dell'immagine di copertina
        li.dataset.edizioni = String(d.edition_count ?? "");

        // Parte sinistra: titolo + "autore - anno", cliccabile per aprire i dettagli.
        // data-bs-toggle/target: è Bootstrap ad aprire la modale dei dettagli (e chiudere questa),
        // il nostro listener la riempie prima che compaia
        const info = creaElemento("button", "info btn text-start p-0 border-0 flex-grow-1");
        info.type = "button";
        info.dataset.azione = "dettagli";
        info.dataset.bsToggle = "modal";            // diventa data-bs-toggle="modal"
        info.dataset.bsTarget = "#modaleDettagli";  // diventa data-bs-target="#modaleDettagli"
        info.append(
            creaElemento("span", "titoloRisultato d-block", titolo),
            creaElemento("span", "meta d-block small text-body-secondary", `${autore} - ${anno}`)
        );

        // Parte destra: "Usa" copia i dati nel form
        const usa = creaElemento("button", "btn btn-sm btn-lybra rounded-pill", "Usa");
        usa.type = "button";
        usa.dataset.azione = "usa";

        li.append(info, usa);
        return li;
    });

    // ...righe (spread): passa ogni <li> dell'array come argomento separato
    risultati.replaceChildren(...righe);
}

// --- "Usa": copia i dati di un risultato nel form ---

const usaLibro = (dati: DatiRisultato): void => {
    // slice: rispetta gli stessi limiti di lunghezza del form (maxlength vale solo per
    // quello che scrive l'utente, non per i valori assegnati dal JS)
    valoreTitle.value = dati.titolo.slice(0, 100);
    valoreAuthor.value = dati.autore.slice(0, 60);
    valoreYear.value = dati.anno;

    // Ricordo da quale libro di Open Library arrivano i dati (li usa il form, in ui/formLibro.js)
    stato.datiOpenLibrary = { olKey: dati.key, copertina: dati.copertina, edizione: dati.edizione };

    // Il libro è scelto: chiudo la ricerca (campo vuoto, risultati spariti)
    svuotaRicerca();

    // Lo scaffale resta da scegliere (è obbligatorio): mostro l'avviso e ci porto il cursore
    avvisoScaffale.hidden = false;
    selettoreShelf.focus();
};

// --- Dettagli di un RISULTATO ---

let libroInDettaglio: DatiRisultato | undefined; // dati del risultato aperto nei dettagli (per "Usa questo libro")

// Dati letti dal dataset del <li>. La modale la apre Bootstrap, grazie a data-bs-toggle sul bottone
const apriDettagli = (dati: DatiRisultato): void => {
    libroInDettaglio = dati;

    let info = `Prima pubblicazione: ${dati.anno || "?"} · Edizioni: ${dati.edizioni || "?"}`;
    // Titolo italiano diverso dall'originale: mostro anche l'originale
    if (dati.titoloOriginale && dati.titoloOriginale !== dati.titolo) {
        info += ` · Titolo originale: ${dati.titoloOriginale}`;
    }

    mostraDettagli({
        titolo: dati.titolo,
        autore: dati.autore,
        copertina: dati.copertina,
        edizione: dati.edizione,
        key: dati.key,
        info: info,
    }, "ricerca");
};

export const initRicerca = () => {
    // --- Debounce sull'input ---
    campoCerca.addEventListener("input", (e) => {
        const query = (e.target as HTMLInputElement).value.trim();

        // Annullo SEMPRE il timer precedente (la slide lo fa solo nell'else): così, se scrivi
        // "tol" e cancelli subito, la ricerca di "tol" non parte più
        clearTimeout(timeoutId);

        if (query.length < 3) {
            // Testo troppo corto: niente ricerca, lista vuota e via spinner ed errore
            controller?.abort();
            nascondiSpinner();
            errore.hidden = true;
            risultati.replaceChildren();
            return;
        }

        // DEBOUNCE: la ricerca parte solo dopo 400 ms senza nuove lettere.
        // Ogni lettera annulla il timer di prima (clearTimeout qui sopra) e ne fa partire uno nuovo
        timeoutId = setTimeout(() => cerca(query), 400);
    });

    // --- Click sui risultati (event delegation) ---
    // Un solo listener sulla lista, invece di uno per ogni bottone: funziona anche
    // per i risultati creati dopo, a ogni nuova ricerca
    risultati.addEventListener("click", (e) => {
        const bottone = (e.target as HTMLElement).closest<HTMLElement>("[data-azione]");
        if (!bottone) return;

        const dati = bottone.closest("li")!.dataset as unknown as DatiRisultato; // titolo, autore, anno, key...

        if (bottone.dataset.azione === "usa") {
            usaLibro(dati);
        } else if (bottone.dataset.azione === "dettagli") {
            apriDettagli(dati); // la modale la apre Bootstrap (data-bs-toggle sul bottone)
        }
    });

    // "Usa questo libro" nella modale dei dettagli: copia i dati nel form.
    // Il ritorno alla modale "Aggiungi" lo fa Bootstrap (data-bs-toggle sul bottone)
    document.querySelector<HTMLButtonElement>("#usaDaDettagli")!.addEventListener("click", () => {
        usaLibro(libroInDettaglio!);
    });
};
