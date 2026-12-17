// ===== LIBRERIA =====
// La lista dei libri con le recensioni, i filtri, l'ordinamento, i contatori, Modifica/Elimina e "Svuota tutto"

import type { Libro } from "../classes/Libro.js";
import { stato } from "../stato.js";
import { salvaLibri, caricaLibri, cancellaLibri } from "../storage/local.js";
import { creaLibro } from "../classes/creaLibro.js";
import { creaElemento, creaBottone, caricaCopertina } from "./dom.js";
import { indirizziCopertina } from "../api/openlibrary.js";
import { creaFormModifica } from "./modifica.js";
import { apriDettagliLibro } from "./dettagli.js";
import { mostraPreferiti } from "./preferiti.js";
import { mostraNotifica } from "./notifica.js";

// ===== ELEMENTI DELLA PAGINA =====

const lista = document.querySelector<HTMLUListElement>("#ulLista")!;
const schedeScaffali = document.querySelector<HTMLElement>("#schedeScaffali")!; // schede degli scaffali
const ordinamento = document.querySelector<HTMLSelectElement>("#ordinamento")!;       // select dell'ordinamento
const searchInput = document.querySelector<HTMLInputElement>("#searchInput")!;
const modaleSvuota = document.querySelector<HTMLElement>("#modaleSvuota")!;  // modale di conferma
const bottoneSvuota = document.querySelector<HTMLButtonElement>("#svuotaTutto")!;  // bottone che la apre

// Lo scaffale scelto: "tutti", "reading", "read" o "wishlist"
let scaffaleAttivo = "tutti";

// Cambia scaffale e accende la scheda corrispondente
const scegliScaffale = (scaffale: string): void => {
    scaffaleAttivo = scaffale;
    schedeScaffali.querySelectorAll<HTMLButtonElement>("button").forEach(scheda => {
        const attiva = scheda.dataset.scaffale === scaffale;
        scheda.classList.toggle("active", attiva);
        scheda.setAttribute("aria-pressed", String(attiva));
    });
};

// ===== SCHEDE DELLA LISTA =====

// true se il libro ha un voto o una percentuale (anche 0 conta come valore inserito)
const haValore = (book: Libro): boolean => {
    const valore = book.getValore();
    return valore !== "" && valore !== undefined && valore !== null;
};

// Crea lo span del valore con la stellina (letti) o il % (in lettura)
const creaSpanValore = (book: Libro, classiExtra = ""): HTMLSpanElement => {
    const span = creaElemento("span", `rating ${classiExtra}`, book.getValore());
    // Senza valore niente "★" o "%" da soli
    if (haValore(book)) {
        if (book.stato === 'reading') span.classList.add("percentuale");
        if (book.stato === 'read') span.classList.add("stellina");
    }
    return span;
};

// Nome dello scaffale scritto sulla scheda
const NOMI_SCAFFALI = { read: "Letto", reading: "Sto leggendo", wishlist: "Voglio leggere" };

// Copertina della scheda: sotto c'è un riquadro colorato con il titolo,
// sopra l'immagine di Open Library (se il libro ce l'ha)
const creaCopertinaScheda = (book: Libro): HTMLDivElement => {
    const copertina = creaElemento("div", "copertinaScheda");
    copertina.setAttribute("aria-hidden", "true"); // decorativa: il titolo è già scritto accanto
    copertina.appendChild(creaElemento("span", "", book.titolo));

    const indirizzi = indirizziCopertina(book.copertina, book.edizione);
    if (indirizzi.length > 0) {
        const immagine = creaElemento("img");
        immagine.alt = "";
        copertina.appendChild(immagine);
        caricaCopertina(immagine, indirizzi);
    }
    return copertina;
};

// Menu ⋯ con Modifica ed Elimina (dropdown di Bootstrap)
const creaMenuAzioni = (book: Libro): HTMLDivElement => {
    const menu = creaElemento("div", "dropdown");

    const apri = creaElemento("button", "btn btn-sm bottoneAzioni", "⋯");
    apri.type = "button";
    apri.dataset.bsToggle = "dropdown";
    apri.setAttribute("aria-expanded", "false");
    apri.setAttribute("aria-label", `Azioni per ${book.titolo}`);

    const voci = creaElemento("div", "dropdown-menu dropdown-menu-end");
    [["Modifica", "modifica"], ["Elimina", "elimina"]].forEach(([testo, azione]) => {
        const voce = creaElemento("button", "dropdown-item", testo);
        voce.type = "button";
        voce.dataset.azione = azione;
        voci.appendChild(voce);
    });

    menu.append(apri, voci);
    return menu;
};

// Recensione (libri letti) o note (libri in lettura) dentro la scheda.
// <details>/<summary>: il blocco apribile dell'HTML, si apre e chiude senza JavaScript
const creaRecensioneScheda = (book: Libro): HTMLElement => {
    const inLettura = book.stato === "reading";
    const testo = book.getTesto(); // risponde per ogni classe (polimorfismo)

    // Niente testo: al suo posto un invito a scriverlo, che apre il form di modifica
    if (!testo) {
        const invito = creaBottone(inLettura ? "Aggiungi le tue note" : "Aggiungi una recensione", "modifica");
        invito.prepend(creaElemento("i", "fa-solid fa-pen me-1")); // prepend: icona PRIMA del testo
        invito.dataset.focus = "testo"; // aperto il form, il cursore andrà sulla recensione
        invito.classList.add("mt-2", "me-2");
        return invito;
    }

    const nome = inLettura ? "note" : "recensione";
    const dettagli = creaElemento("details", "recensioneScheda mt-2");
    const titolo = creaElemento("summary", "small");
    // Due scritte: il CSS mostra quella giusta se il blocco è aperto o chiuso
    titolo.append(
        creaElemento("span", "quandoChiusa", `Mostra ${nome}`),
        creaElemento("span", "quandoAperta", `Nascondi ${nome}`)
    );
    dettagli.append(titolo, creaElemento("p", "small fst-italic mt-1 mb-0 ps-2", testo));
    return dettagli;
};

// Scheda della LIBRERIA: copertina a sinistra, dati a destra
const creaRigaLibreria = (book: Libro): HTMLLIElement => {
    const li = creaElemento("li", "schedaLibro d-flex gap-3 rounded-4 p-3");
    li.classList.add(book.stato);
    li.dataset.id = book.id; // l'id sta sulla scheda: tutti i bottoni dentro lo trovano con closest

    // Titolo, autore e anno sono un bottone: cliccandolo si aprono i dettagli del libro
    const bookDiv = creaElemento("button", "divbook btn text-start p-0 border-0");
    bookDiv.type = "button";
    bookDiv.dataset.azione = "dettagli";
    bookDiv.append(
        creaElemento("span", "title d-block", book.titolo),
        creaElemento("span", "d-block small text-body-secondary",
            [book.autore, book.anno].filter(Boolean).join(", "))
    );

    const intestazione = creaElemento("div", "d-flex justify-content-between align-items-start gap-2");
    intestazione.append(bookDiv, creaMenuAzioni(book));

    const etichette = creaElemento("div", "d-flex flex-wrap gap-1 mt-2");
    [NOMI_SCAFFALI[book.stato], book.genere].filter(Boolean).forEach(testo => {
        etichette.appendChild(creaElemento("span", "badge rounded-pill fw-normal text-reset border", testo));
    });

    const dati = creaElemento("div", "flex-grow-1 datiScheda");
    dati.append(intestazione, etichette);

    // Voto o percentuale con la barra di avanzamento (componente "progress" di Bootstrap)
    if (book.stato !== "wishlist" && haValore(book)) {
        const barraContenitore = creaElemento("div", "progress barra flex-grow-1");
        barraContenitore.setAttribute("role", "progressbar");
        barraContenitore.setAttribute("aria-label", book.stato === "read" ? "Voto" : "Completamento");
        barraContenitore.setAttribute("aria-valuemin", "0");
        barraContenitore.setAttribute("aria-valuemax", "100");
        barraContenitore.setAttribute("aria-valuenow", String(book.getValore()));
        const barraRiempimento = creaElemento("div", "progress-bar");
        barraRiempimento.style.width = `${book.getValore()}%`;
        barraContenitore.appendChild(barraRiempimento);

        const gruppoValore = creaElemento("div", "d-flex align-items-center gap-2 mt-2");
        gruppoValore.append(creaSpanValore(book), barraContenitore);
        dati.appendChild(gruppoValore);
    }

    // La wishlist non ha recensione
    if (book.stato !== "wishlist") {
        dati.appendChild(creaRecensioneScheda(book));
    }

    // Solo per i libri in lettura: apre la modifica con il cursore sulla percentuale
    if (book.stato === "reading") {
        const aggiorna = creaBottone("Aggiorna progresso", "modifica");
        aggiorna.classList.add("mt-2");
        aggiorna.dataset.focus = "valore";
        dati.appendChild(aggiorna);
    }

    li.append(creaCopertinaScheda(book), dati);
    return li;
};

// ===== FILTRI, RICERCA E ORDINAMENTO =====

// Restituisce i libri da mostrare in libreria: filtrati (scaffale + ricerca) e ordinati
const libriDaMostrare = (): Libro[] => {
    const scaffale = scaffaleAttivo;
    const testoRicerca = searchInput.value.toLowerCase();

    // filter crea un NUOVO array: stato.books non viene toccato
    const filtrati = stato.books.filter(book => {
        const scaffaleOk = scaffale === "tutti" || book.stato === scaffale;
        const ricercaOk = book.titolo.toLowerCase().includes(testoRicerca)
            || book.autore.toLowerCase().includes(testoRicerca);
        return scaffaleOk && ricercaOk;
    });

    // sort riceve una funzione di confronto (a, b):
    // risultato negativo = a prima di b, positivo = b prima di a.
    // Number(...) trasforma "88" in 88; un valore vuoto diventa 0
    // Il valore della select è tipo "titolo-asc": split("-") lo divide in due parti
    // e la destrutturazione [criterio, direzione] le mette in due variabili.
    // Con "nessuno" direzione resta undefined e non si ordina niente
    // La destrutturazione [criterio, direzione] mette il primo elemento in criterio e il secondo in direzione.
    const [criterio, direzione] = ordinamento.value.split("-");

    // Confronta due libri secondo il criterio scelto (dal più piccolo al più grande)
    const confronta = (a: Libro, b: Libro): number => {
        if (criterio === "titolo") {
            // localeCompare confronta le stringhe in ordine alfabetico italiano
            // (gestisce accenti e maiuscole meglio di < e >)
            return a.titolo.localeCompare(b.titolo, "it");
        }
        if (criterio === "anno") {
            return Number(a.anno) - Number(b.anno);
        }
        // voto o percentuale: entrambi con getValore() (polimorfismo)
        return Number(a.getValore()) - Number(b.getValore());
    };

    if (criterio !== "nessuno") {
        filtrati.sort((a, b) => {
            // Libri senza anno sempre in fondo, in entrambe le direzioni
            if (criterio === "anno" && (!a.anno || !b.anno)) {
                return Number(!a.anno) - Number(!b.anno); // true/false diventano 1/0: chi non ha l'anno va dopo
            }
            // "desc": basta scambiare a e b per invertire l'ordine
            return direzione === "asc" ? confronta(a, b) : confronta(b, a);
        }); //ascending
    }
    // "nessuno": nessun sort, resta l'ordine in cui i libri sono stati aggiunti

    return filtrati;
};

// ===== VISUALIZZAZIONE =====

// Ridisegna la lista
export const mostraLibri = (): void => {
    lista.textContent = "";

    // Solo i libri filtrati e ordinati
    const libri = libriDaMostrare();

    if (libri.length === 0) {
        // Lista vuota: un messaggio al posto dei libri.
        // Se stato.books è vuoto non c'è proprio nessun libro, altrimenti sono i filtri a escluderli tutti
        const messaggio = stato.books.length === 0
            ? "Nessun libro salvato"
            : "Nessun libro corrisponde ai filtri scelti";
        lista.appendChild(creaElemento("li", "listaVuota text-center py-4", messaggio));
    } else {
        libri.forEach(book => lista.appendChild(creaRigaLibreria(book)));
    }

    mostraPreferiti(); // la libreria è cambiata: aggiorno anche i preferiti
};

// ===== CONTATORI =====

export const aggiornaContatore = (): void => {
    const tutti = stato.books.length;
    // Si conta per stato e non con instanceof: un LibroInLettura segnato come letto
    // resta della sua classe, ma il suo stato diventa 'read'
    const letti = stato.books.filter(book => book.stato === 'read').length;
    const inCorso = stato.books.filter(book => book.stato === 'reading').length;
    const wishlist = stato.books.filter(book => book.stato === 'wishlist').length;

    // Il numero di libri compare dentro il testo di ogni scheda
    const conteggi = { tutti: ["Tutti", tutti], reading: ["Sto leggendo", inCorso],
        read: ["Letti", letti], wishlist: ["Voglio leggere", wishlist] };
    Object.entries(conteggi).forEach(([scaffale, [nome, numero]]) => {
        schedeScaffali.querySelector(`[data-scaffale="${scaffale}"]`)!.textContent = `${nome} (${numero})`;
    });

    // Niente da svuotare: il bottone si disattiva
    bottoneSvuota.disabled = stato.books.length === 0;
};

// Ricarica la libreria dell'utente attuale (o dell'ospite) e la mostra.
// Si usa all'avvio, dopo il login e dopo il logout: cambia l'utente,
// quindi cambia la "casella" dei libri in localStorage
export const cambiaLibreria = (): void => {
    stato.books = caricaLibri();
    aggiornaContatore();
    mostraLibri();
};

// ===== MODIFICA, ELIMINA, DETTAGLI =====

// Gestione dei click unificata per Modifica, Annulla, Salva ed Elimina.
// Un solo ascoltatore sulla lista per tutti i bottoni delle schede
const gestisciClick = (e: Event): void => {
    // closest risale dall'elemento cliccato fino al primo che ha data-azione.
    // Funziona anche cliccando su un'icona o un testo DENTRO il bottone
    const bottone = (e.target as HTMLElement).closest<HTMLElement>("[data-azione]");
    if (!bottone) return; // click fuori dai bottoni: non faccio niente

    const azione = bottone.dataset.azione;  // "modifica", "elimina", "salva", "annulla"
    const li = bottone.closest<HTMLLIElement>("li[data-id]")!;
    const id = li.dataset.id;                // l'id sta sulla riga
    // find restituisce il libro con quell'id. È un RIFERIMENTO all'oggetto nell'array,
    // non una copia: modificare libro modifica il libro dentro stato.books.
    const libro = stato.books.find(book => book.id === id)!;

    // switch: confronta azione con ogni "case" ed esegue quello uguale
    switch (azione) {
        case "elimina":
            // filter crea un array NUOVO senza quel libro
            stato.books = stato.books.filter(book => book.id !== id);
            salvaLibri(stato.books);
            aggiornaContatore();
            mostraLibri();
            break; // senza break continuerebbe con il case successivo

        case "modifica": {
            // La riga diventa il form di modifica (il <li> e il suo data-id restano)
            li.textContent = "";
            li.classList.add("inModifica"); // il form occupa tutta la riga
            const formModifica = creaFormModifica(libro);
            li.appendChild(formModifica);

            // Arrivati da "Aggiungi una recensione": cursore direttamente nella recensione
            if (bottone.dataset.focus === "testo") {
                formModifica.querySelector<HTMLTextAreaElement>(".modTesto")!.focus();
            }
            // Arrivati da "Aggiorna progresso": cursore sulla percentuale
            if (bottone.dataset.focus === "valore") {
                formModifica.querySelector<HTMLInputElement>(".modValore")!.focus();
            }
            break;
        }

        case "dettagli":
            // Click su titolo/autore di un libro della libreria
            apriDettagliLibro(libro);
            break;

        case "annulla":
            // Ridisegna la lista: la riga torna normale
            mostraLibri();
            break;

        case "salva": {
            // Le graffe creano un blocco: così le const qui dentro non si "scontrano"
            // con variabili con lo stesso nome in altri case
            const formModifica = bottone.closest("form")!;
            formModifica.classList.add("was-validated");
            if (!formModifica.checkValidity()) {
                return; // errori: li mostra Bootstrap sotto i campi
            }

            // Nuovo oggetto della classe giusta: lo scaffale potrebbe essere cambiato
            // e un oggetto non può cambiare classe dopo essere stato creato
            const libroModificato = creaLibro(
                formModifica.querySelector<HTMLSelectElement>(".modStato")!.value,
                formModifica.querySelector<HTMLInputElement>(".modTitolo")!.value.trim(),
                formModifica.querySelector<HTMLInputElement>(".modAutore")!.value.trim(),
                formModifica.querySelector<HTMLInputElement>(".modAnno")!.value,
                formModifica.querySelector<HTMLSelectElement>(".modGenere")!.value,
                formModifica.querySelector<HTMLTextAreaElement>(".modTesto")!.value,
                formModifica.querySelector<HTMLInputElement>(".modValore")!.value
            );
            libroModificato.id = libro.id; // stesso id del libro originale
            // Se il libro arriva da Open Library, chiave e copertina restano anche dopo la modifica
            if (libro.olKey) {
                libroModificato.olKey = libro.olKey;
                libroModificato.copertina = libro.copertina;
                libroModificato.edizione = libro.edizione;
            }

            // map crea un array nuovo: il libro con quell'id viene sostituito, gli altri restano uguali
            // (stessa posizione nella lista, come faceva prima splice con 3 argomenti)
            stato.books = stato.books.map(book => book.id === id ? libroModificato : book);
            salvaLibri(stato.books);

            aggiornaContatore();
            mostraLibri();
            mostraNotifica(`Il libro "${libroModificato.titolo}" è stato modificato!`);
            break;
        }
    }
};

// ===== AVVIO DELLA LIBRERIA =====
// La chiama main.js, solo in index.html

export const initLibreria = () => {
    lista.addEventListener('click', gestisciClick); // bottoni delle schede

    // Scegliendo un ordinamento, lo scaffale si adatta da solo:
    // il voto ce l'hanno solo i libri letti, la percentuale solo quelli in lettura
    ordinamento.addEventListener("change", () => {
        if (ordinamento.value.startsWith("voto")) {
            scegliScaffale("read");
        } else if (ordinamento.value.startsWith("perc")) {
            scegliScaffale("reading");
        }
        mostraLibri();
    });

    // Click su una scheda: cambio scaffale. Se l'ordinamento scelto non ha più senso
    // (es. ordinamento per voto e poi "Sto leggendo") torna su "nessuno"
    schedeScaffali.addEventListener("click", (e) => {
        const scheda = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-scaffale]");
        if (!scheda) return;
        scegliScaffale(scheda.dataset.scaffale!);

        const sempreOk = ordinamento.value.startsWith("titolo") || ordinamento.value.startsWith("anno");
        const votoOk = scaffaleAttivo === "read" && ordinamento.value.startsWith("voto");
        const percOk = scaffaleAttivo === "reading" && ordinamento.value.startsWith("perc");

        if (!sempreOk && !votoOk && !percOk) {
            ordinamento.value = "nessuno";
        }
        mostraLibri();
    });

    // Ricerca nella libreria: fa parte di libriDaMostrare(), basta ridisegnare a ogni lettera
    searchInput.addEventListener("input", mostraLibri);

    // Svuota tutto: parte solo dal bottone rosso DENTRO la modale, cioè dopo la conferma
    document.querySelector<HTMLButtonElement>("#confermaSvuota")!.addEventListener("click", () => {
        stato.books = [];
        cancellaLibri(); // cancella la chiave dal browser (solo quella di questo utente)
        aggiornaContatore();
        mostraLibri();
        bootstrap.Modal.getOrCreateInstance(modaleSvuota).hide();
        mostraNotifica("La libreria è stata svuotata.");
    });
};
