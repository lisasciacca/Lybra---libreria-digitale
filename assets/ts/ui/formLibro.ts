// ===== FORM "AGGIUNGI LIBRO" =====
// Il form nella modale, il controllo dei duplicati e l'aggiunta alla libreria

import type { Libro } from "../classes/Libro.js";
import { stato } from "../stato.js";
import { salvaLibri } from "../storage/local.js";
import { creaLibro } from "../classes/creaLibro.js";
import { limitaAnno } from "./dom.js";
import { mostraLibri, aggiornaContatore } from "./libreria.js";
import { svuotaRicerca } from "./ricerca.js";
import { mostraNotifica } from "./notifica.js";

// ===== ELEMENTI DELLA PAGINA =====

const valoreTitle = document.querySelector<HTMLInputElement>("#title")!;
const valoreAuthor = document.querySelector<HTMLInputElement>("#author")!;
const valoreYear = document.querySelector<HTMLInputElement>("#year")!; // campo "Anno" del form
const formLibro = document.querySelector<HTMLFormElement>("#formLibro")!; // il form, per la validazione con Bootstrap
const valoreNoteRe = document.querySelector<HTMLTextAreaElement>("#noteRecensione")!;
const valoreRating = document.querySelector<HTMLInputElement>("#rating")!;
const selettoreShelf = document.querySelector<HTMLSelectElement>("#shelf")!;
const selettoreGenre = document.querySelector<HTMLSelectElement>("#genre")!;
const sezioneRecensione = document.querySelector<HTMLElement>("#noteRe")!;
const labelNoteRe = document.querySelector<HTMLElement>('label[for="noteRecensione"]')!;
const labelRating = document.querySelector<HTMLElement>('label[for="rating"]')!;
const modaleLibro = document.querySelector<HTMLElement>("#modaleLibro")!; // la modale con il form
const campoCerca = document.querySelector<HTMLInputElement>("#cerca")!;        // ricerca di Open Library (primo campo)
const avvisoScaffale = document.querySelector<HTMLElement>("#avvisoScaffale")!;

const modaleDuplicato = document.querySelector<HTMLElement>("#modaleDuplicato")!;
const duplicatoTitolo = document.querySelector<HTMLElement>("#duplicatoTitolo")!;
const duplicatoInfo = document.querySelector<HTMLElement>("#duplicatoInfo")!;

// ===== AGGIUNTA =====

// Aggiunge il libro scritto nel form (se c'è un titolo) e poi ridisegna le liste
const aggiungiTitle = (): void => {
    const titolo = valoreTitle.value.trim();
    const author = valoreAuthor.value.trim();

    // Il controllo dei campi lo fa l'HTML (required, min, max, pattern) con Bootstrap
    if (titolo !== "") {

        // Crea il libro con la classe corrispondente allo scaffale scelto (vedi creaLibro)
        const newBook = creaLibro(
            selettoreShelf.value, titolo, author, valoreYear.value,
            selettoreGenre.value, valoreNoteRe.value, valoreRating.value
        );

        // Libro preso da Open Library con "Usa": conservo la sua chiave e la copertina,
        // così dalla libreria i dettagli potranno mostrare copertina e descrizione.
        // Object.assign aggiunge a newBook le proprietà olKey e copertina
        if (stato.datiOpenLibrary) {
            Object.assign(newBook, stato.datiOpenLibrary);
            stato.datiOpenLibrary = null; // usati: il prossimo libro parte senza
        }

        stato.books.push(newBook);
        salvaLibri(stato.books); // salva nel browser prima di ridisegnare
        valoreTitle.value = "";
        valoreAuthor.value = "";
        valoreYear.value = ""; // svuota anche il campo anno dopo l'invio
        valoreNoteRe.value = "";
        valoreRating.value = "";

        aggiornaContatore();
    }

    mostraLibri();
};

// --- Controllo dei duplicati ---

// Testo "normalizzato": senza spazi ai lati e tutto minuscolo,
// così "Siddharta " e "siddharta" risultano uguali
const normalizza = (testo: string | undefined): string => (testo ?? "").trim().toLowerCase();

// Cerca nella libreria un libro uguale a quello del form. Restituisce il libro trovato
// (find) oppure undefined se non c'è. È un duplicato se:
// - è la stessa opera di Open Library (stessa chiave, quando il libro arriva da "Usa"), oppure
// - ha lo stesso titolo e lo stesso autore (se uno dei due autori manca, basta il titolo)
const trovaDuplicato = (titolo: string, autore: string): Libro | undefined => stato.books.find(book => {
    if (stato.datiOpenLibrary && book.olKey === stato.datiOpenLibrary.olKey) return true;

    const stessoTitolo = normalizza(book.titolo) === normalizza(titolo);
    const autoreLibro = normalizza(book.autore);
    const autoreForm = normalizza(autore);
    const stessoAutore = autoreLibro === autoreForm || autoreLibro === "" || autoreForm === "";
    return stessoTitolo && stessoAutore;
});

// --- Aggiunta vera e propria ---

// Aggiunge il libro del form e rimette tutto in ordine. La usano sia l'invio normale
// sia "Aggiungi comunque" nella modale dei duplicati
const completaAggiunta = (): void => {
    // Salvo il titolo PRIMA di aggiungiTitle(), che svuota i campi
    const titolo = valoreTitle.value.trim();
    aggiungiTitle();

    // Libro aggiunto: form pulito per la prossima volta
    formLibro.classList.remove("was-validated"); // via i colori rosso/verde
    formLibro.reset();                           // svuota tutti i campi, compresi i select
    avvisoScaffale.hidden = true;                // via l'avviso "scegli lo scaffale" della ricerca
    svuotaRicerca();                             // e svuota la ricerca di Open Library
    sezioneRecensione.classList.add("d-none");   // e nasconde recensione/valutazione

    mostraNotifica(`Il libro "${titolo}" è stato aggiunto alla libreria!`);
};

// --- Modale "Libro già presente" ---

// Riempie la modale con il libro già presente e la mostra al posto di "Aggiungi"
const mostraAvvisoDuplicato = (libro: Libro): void => {
    duplicatoTitolo.textContent = `"${libro.titolo}"`;
    // Info tra parentesi: autore (se c'è) e scaffale, es. " (di Hermann Hesse, Letto - 98 ★)"
    const parti: string[] = [];
    if (libro.autore) parti.push(`di ${libro.autore}`);
    parti.push(libro.descriviStato()); // polimorfismo
    duplicatoInfo.textContent = ` (${parti.join(", ")})`;

    // Due modali non possono stare aperte insieme: prima chiudo "Aggiungi" e,
    // SOLO quando è chiusa del tutto (hidden.bs.modal), apro l'avviso.
    // { once: true }: il listener si cancella da solo dopo la prima volta
    modaleLibro.addEventListener("hidden.bs.modal", () => {
        bootstrap.Modal.getOrCreateInstance(modaleDuplicato).show();
    }, { once: true });
    bootstrap.Modal.getOrCreateInstance(modaleLibro).hide();
};

// ===== AVVIO DEL FORM =====
// La chiama main.js, solo in index.html

export const initFormLibro = () => {
    // --- Scaffale ---
    // Cambia la visualizzazione di recensione e valutazione in base allo scaffale.
    // Registrato UNA volta sola (prima stava dentro aggiungiTitle e si
    // aggiungeva un listener nuovo a ogni aggiornamento della lista).
    selettoreShelf.addEventListener('change', () => {
        const valoreScelto = selettoreShelf.value;

        if (valoreScelto === 'read') {
            sezioneRecensione.classList.remove('d-none');
            labelNoteRe.textContent = "Recensione";
            labelRating.textContent = "Valutazione";
        } else if (valoreScelto === 'reading') {
            sezioneRecensione.classList.remove('d-none');
            labelNoteRe.textContent = "Note";
            labelRating.textContent = "Percentuale completamento";
        } else {
            sezioneRecensione.classList.add('d-none');
        }
    });

    // --- Campo anno ---
    // Anno: non può essere nel futuro. Impostato dal JS così si aggiorna da solo ogni anno.
    valoreYear.max = String(new Date().getFullYear());
    limitaAnno(valoreYear); // niente e, +, - e al massimo 4 cifre (vedi dom.js)

    // --- Invio del form ---
    // Il bottone "Invia" ora è dentro il form (type="submit"): ascolto l'evento submit,
    // che parte sia cliccando il bottone sia premendo Invio in un campo
    formLibro.addEventListener("submit", (e) => {
        e.preventDefault(); // impedisce il ricaricamento della pagina

        // Bootstrap colora i campi solo se il form ha la classe was-validated
        formLibro.classList.add("was-validated");

        // checkValidity() controlla required, min, max, pattern... e restituisce true o false
        if (!formLibro.checkValidity()) {
            return; // ci sono errori: i messaggi rossi li mostra Bootstrap
        }

        // Libro già presente? Invece di aggiungerlo chiedo conferma
        const duplicato = trovaDuplicato(valoreTitle.value, valoreAuthor.value);
        if (duplicato) {
            mostraAvvisoDuplicato(duplicato);
            return;
        }

        // Chiude la modale. getOrCreateInstance restituisce l'oggetto Modal di Bootstrap
        // collegato a quell'elemento (o lo crea se non esiste ancora)
        bootstrap.Modal.getOrCreateInstance(modaleLibro).hide();
        completaAggiunta();
    });

    // --- Modale "Libro già presente" ---

    // "Aggiungi comunque": chiudo l'avviso e aggiungo il libro (i dati sono ancora nel form)
    document.querySelector<HTMLButtonElement>("#confermaDuplicato")!.addEventListener("click", () => {
        bootstrap.Modal.getOrCreateInstance(modaleDuplicato).hide();
        completaAggiunta();
    });

    // Click fuori dall'avviso (backdrop statico): come "Annulla", si torna al form
    modaleDuplicato.addEventListener("hidePrevented.bs.modal", (e) => {
        e.preventDefault();
        document.querySelector<HTMLButtonElement>("#annullaDuplicato")!.click();
    });

    // --- Modale "Aggiungi libro" ---
    // Bootstrap "lancia" degli eventi sulla modale: li ascoltiamo come un normale click

    // Quando la modale ha finito di aprirsi: cursore direttamente nel campo giusto
    modaleLibro.addEventListener("shown.bs.modal", () => {
        // Se si torna dai dettagli dopo "Usa questo libro" (avviso visibile e scaffale ancora vuoto)
        // il cursore va sullo scaffale; altrimenti sulla ricerca, che ora è il primo campo
        if (!avvisoScaffale.hidden && selettoreShelf.value === "") {
            selettoreShelf.focus();
        } else {
            campoCerca.focus();
        }
    });

    // Quando la modale si chiude (anche con Annulla o la X): via i messaggi di errore
    modaleLibro.addEventListener("hidden.bs.modal", () => {
        formLibro.classList.remove("was-validated");
    });
};
