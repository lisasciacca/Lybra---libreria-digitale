// ===== FUNZIONI DI SUPPORTO PER CREARE ELEMENTI =====
// Piccoli "attrezzi" usati da tutti i file di ui/
export const creaElemento = (tag, classi = "", testo = "") => {
    const elemento = document.createElement(tag);
    if (classi)
        elemento.className = classi;
    // Controllo esplicito: con "if (testo)" un voto pari a 0 non verrebbe scritto (0 vale "falso")
    if (testo !== "" && testo !== undefined && testo !== null)
        elemento.textContent = String(testo);
    return elemento;
};
// Crea una colonna della griglia con etichetta, campo ed eventuale messaggio d'errore.
// L'ordine conta: invalid-feedback deve stare SUBITO DOPO il campo (Bootstrap lo trova così)
export const creaColonna = (classiColonna, etichetta, campo, messaggioErrore = "") => {
    const colonna = creaElemento("div", classiColonna);
    colonna.appendChild(etichetta);
    colonna.appendChild(campo);
    if (messaggioErrore) {
        colonna.appendChild(creaElemento("div", "invalid-feedback", messaggioErrore));
    }
    return colonna;
};
// Crea un <select> a partire da un array di coppie [valore, testo]
export const creaSelect = (classi, opzioni) => {
    const select = creaElemento("select", classi);
    opzioni.forEach(([valore, testo]) => {
        const opzione = document.createElement("option");
        opzione.value = valore;
        opzione.textContent = testo;
        select.appendChild(opzione);
    });
    return select;
};
// Crea un bottone con un'azione (data-azione): il listener legge l'azione, non la classe.
// L'id del libro invece sta sul <li> della riga (li.dataset.id)
export const creaBottone = (testo, azione) => {
    const bottone = creaElemento("button", "btn btn-sm btn-lybra rounded-pill", testo);
    bottone.type = "button";
    bottone.dataset.azione = azione; // diventa data-azione="modifica" nell'HTML
    return bottone;
};
// Limita un campo anno: niente e, +, -, virgole e al massimo 4 cifre
// (maxlength non funziona sugli input type="number").
// È una funzione così si può usare sia nel form sia nella modifica.
export const limitaAnno = (campo) => {
    campo.addEventListener("keydown", (e) => {
        if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
            e.preventDefault();
        }
    });
    campo.addEventListener("input", () => {
        if (campo.value.length > 4) {
            campo.value = campo.value.slice(0, 4);
        }
    });
};
// Mostra in img la prima copertina dell'elenco che si carica davvero.
// Se nessuna funziona, l'immagine resta nascosta e viene chiamata quandoManca (se c'è)
export const caricaCopertina = (img, indirizzi, quandoManca) => {
    const daProvare = [...indirizzi]; // copia dell'array: shift() la svuoterà man mano
    img.hidden = true; // nascosta finché una copertina non arriva
    const provaProssima = () => {
        const indirizzo = daProvare.shift(); // shift toglie e restituisce il PRIMO elemento
        if (indirizzo === undefined) { // finiti gli indirizzi: nessuna copertina
            img.removeAttribute("src");
            quandoManca?.(); // ?.() chiama la funzione solo se è stata passata
            return;
        }
        img.src = indirizzo;
    };
    // onload/onerror come PROPRIETÀ (e non addEventListener): ogni nuova chiamata
    // sostituisce i gestori della copertina precedente invece di aggiungerne altri
    img.onload = () => { img.hidden = false; };
    img.onerror = provaProssima; // errore: provo l'indirizzo successivo
    provaProssima();
};
