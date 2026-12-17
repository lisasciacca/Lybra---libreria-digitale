// ===== FORM DI MODIFICA =====
// Crea il form che prende il posto di una riga della libreria quando premi "Modifica".
// Cosa succede con "Salva" e "Annulla" lo decide ui/libreria.js (gestisciClick)

import type { Libro } from "../classes/Libro.js";
import { creaElemento, creaColonna, creaSelect, limitaAnno } from "./dom.js";

// Crea il form di modifica di un libro, già compilato con i suoi dati
export const creaFormModifica = (libro: Libro): HTMLFormElement => {
    const form = document.createElement("form");
    // row g-2: griglia di Bootstrap, i campi si affiancano su più colonne; w-100: tutta la riga
    form.className = "formModifica row g-2 w-100";
    form.noValidate = true; // come novalidate nell'HTML: errori mostrati da Bootstrap

    const classiEtichetta = "form-label small mb-0";

    // --- Titolo ---
    const inputTitolo = creaElemento("input", "form-control form-control-sm modTitolo");
    inputTitolo.type = "text";
    inputTitolo.maxLength = 100;
    // In una stringa normale "\\S" diventa \S: almeno un carattere che non sia uno spazio
    inputTitolo.pattern = ".*\\S.*";
    inputTitolo.required = true;
    inputTitolo.value = libro.titolo; // .value inserisce il testo così com'è, virgolette comprese

    // --- Autore ---
    const inputAutore = creaElemento("input", "form-control form-control-sm modAutore");
    inputAutore.type = "text";
    inputAutore.maxLength = 60;
    inputAutore.value = libro.autore;

    // --- Anno: stesso massimo e stessi limiti del form principale ---
    const inputAnno = creaElemento("input", "form-control form-control-sm modAnno");
    inputAnno.type = "number";
    inputAnno.max = String(new Date().getFullYear());
    inputAnno.value = String(libro.anno);
    limitaAnno(inputAnno);

    // --- Genere ---
    const selectGenere = creaSelect("form-select form-select-sm modGenere", [
        ["", " "],              // opzione vuota (  è lo spazio "invisibile", come &nbsp)
        ["narrativa", "Narrativa"],
        ["poesia", "Poesia"],
        ["saggistica", "Saggistica"],
        ["romantico", "Romantico"],
        ["altro", "Altro"],
    ]);
    selectGenere.value = libro.genere;

    // --- Scaffale ---
    const selectStato = creaSelect("form-select form-select-sm modStato", [
        ["read", "Letto"],
        ["reading", "Sto leggendo"],
        ["wishlist", "Voglio leggere"],
    ]);
    selectStato.value = libro.stato;

    // --- Recensione/note e valutazione/percentuale ---
    const textareaTesto = creaElemento("textarea", "form-control form-control-sm modTesto");
    textareaTesto.rows = 3;
    textareaTesto.maxLength = 1000;

    const inputValore = creaElemento("input", "form-control form-control-sm modValore");
    inputValore.type = "number";
    inputValore.min = "0";
    inputValore.max = "100";

    // getTesto() e getValore(): ogni classe sa da sola cosa restituire (polimorfismo)
    textareaTesto.value = libro.getTesto();
    inputValore.value = String(libro.getValore());

    // Etichette che cambiano testo in base allo scaffale: le tengo in una variabile
    const etichettaTesto = creaElemento("label", classiEtichetta);
    const etichettaValore = creaElemento("label", classiEtichetta);

    const colonnaTesto = creaColonna("col-md-9", etichettaTesto, textareaTesto);
    const colonnaValore = creaColonna("col-md-3", etichettaValore, inputValore, "Da 0 a 100.");

    // --- Bottoni ---
    // data-azione: le azioni che il listener gestisce (l'id lo prende dal <li> che contiene il form)
    const bottoneSalva = creaElemento("button", "btn btn-sm btn-lybra rounded-pill", "Salva");
    bottoneSalva.type = "button";
    bottoneSalva.dataset.azione = "salva";

    const bottoneAnnulla = creaElemento("button", "btn btn-sm btn-outline-secondary rounded-pill", "Annulla");
    bottoneAnnulla.type = "button";
    bottoneAnnulla.dataset.azione = "annulla";

    const colonnaBottoni = creaElemento("div", "col-12 d-flex justify-content-end gap-2");
    colonnaBottoni.append(bottoneSalva, bottoneAnnulla); // append accetta più elementi insieme

    // --- Montaggio del form, nell'ordine in cui compare ---
    form.append(
        creaColonna("col-md-5", creaElemento("label", classiEtichetta, "Titolo *"), inputTitolo, "Inserisci il titolo."),
        creaColonna("col-md-4", creaElemento("label", classiEtichetta, "Autore"), inputAutore),
        creaColonna("col-md-3", creaElemento("label", classiEtichetta, "Anno"), inputAnno, "Anno non valido."),
        creaColonna("col-md-6", creaElemento("label", classiEtichetta, "Genere"), selectGenere),
        creaColonna("col-md-6", creaElemento("label", classiEtichetta, "Scaffale"), selectStato),
        colonnaTesto,
        colonnaValore,
        colonnaBottoni
    );

    // Mostra/nasconde recensione e valutazione in base allo scaffale scelto.
    // Avendo già gli elementi in variabili, non serve cercarli con querySelector
    const aggiornaCampiExtra = () => {
        const statoScelto = selectStato.value;
        // toggle con 2 argomenti: aggiunge d-none se la condizione è vera, lo toglie se è falsa
        colonnaTesto.classList.toggle("d-none", statoScelto === "wishlist");
        colonnaValore.classList.toggle("d-none", statoScelto === "wishlist");
        etichettaTesto.textContent = statoScelto === "reading" ? "Note" : "Recensione";
        etichettaValore.textContent = statoScelto === "reading" ? "Percentuale" : "Valutazione";
    };
    selectStato.addEventListener("change", aggiornaCampiExtra);
    aggiornaCampiExtra(); // la prima volta, per lo stato attuale del libro

    return form;
};
