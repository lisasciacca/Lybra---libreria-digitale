// ===== DETTAGLI DI UN LIBRO (modale + seconda fetch) =====
// La stessa modale si apre da due posti: dai risultati della ricerca (ui/ricerca.js)
// e dai libri della libreria (ui/libreria.js)
import { indirizziCopertina } from "../api/openlibrary.js";
import { caricaDescrizioneLibro } from "../api/descrizione.js";
import { caricaCopertina } from "./dom.js";
const titoloDettagli = document.querySelector("#titoloDettagli");
const dettagliCopertina = document.querySelector("#dettagliCopertina");
const dettagliNoCopertina = document.querySelector("#dettagliNoCopertina");
const dettagliAutore = document.querySelector("#dettagliAutore");
const dettagliInfo = document.querySelector("#dettagliInfo");
const dettagliSpinner = document.querySelector("#dettagliSpinner");
const dettagliErrore = document.querySelector("#dettagliErrore");
const dettagliDescrizione = document.querySelector("#dettagliDescrizione");
const dettagliFonte = document.querySelector("#dettagliFonte");
const modaleDettagli = document.querySelector("#modaleDettagli");
const dettagliPersonale = document.querySelector("#dettagliPersonale");
const dettagliPersonaleTitolo = document.querySelector("#dettagliPersonaleTitolo");
const dettagliPersonaleTesto = document.querySelector("#dettagliPersonaleTesto");
const bottoneTornaRicerca = document.querySelector("#tornaRicerca");
const bottoneUsaDaDettagli = document.querySelector("#usaDaDettagli");
const bottoneChiudiDettagli = document.querySelector("#chiudiDettagli");
let controllerDettagli; // per annullare la richiesta dei dettagli se ne apri un altro
let modalitaDettagli = "ricerca"; // da dove è stata aperta: "ricerca" o "libreria"
// Riempie la modale dei dettagli. La usano sia la ricerca sia la libreria:
// "dati" contiene titolo, autore, info, copertina, key ed eventuale testo personale;
// "modalita" dice da dove è stata aperta, e cambia bottoni e click fuori
// async anche con le funzioni freccia: si scrive prima delle parentesi
export const mostraDettagli = async (dati, modalita) => {
    modalitaDettagli = modalita;
    // Bottoni in basso: dalla ricerca "Torna alla ricerca" e "Usa questo libro",
    // dalla libreria solo "Chiudi"
    const daLibreria = modalita === "libreria";
    bottoneTornaRicerca.hidden = daLibreria;
    bottoneUsaDaDettagli.hidden = daLibreria;
    bottoneChiudiDettagli.hidden = !daLibreria;
    // 1) Quello che sappiamo già: compare subito
    titoloDettagli.textContent = dati.titolo;
    dettagliAutore.textContent = dati.autore || "Autore sconosciuto";
    dettagliInfo.textContent = dati.info;
    // Copertina: prima quella dell'edizione italiana, poi quella dell'opera.
    // Se nessuna si carica compare "Copertina non disponibile"
    dettagliCopertina.alt = `Copertina di ${dati.titolo}`;
    dettagliNoCopertina.hidden = true;
    caricaCopertina(dettagliCopertina, indirizziCopertina(dati.copertina, dati.edizione), () => {
        dettagliNoCopertina.hidden = false;
    });
    // Recensione o note scritte da te (solo per i libri della libreria che le hanno)
    if (dati.testoPersonale) {
        dettagliPersonaleTitolo.textContent = dati.titoloPersonale ?? "";
        dettagliPersonaleTesto.textContent = dati.testoPersonale;
        dettagliPersonale.hidden = false;
    }
    else {
        dettagliPersonale.hidden = true;
    }
    // Svuoto la descrizione del libro visto prima e annullo una richiesta ancora in corso
    dettagliDescrizione.textContent = "";
    dettagliFonte.hidden = true;
    dettagliErrore.hidden = true;
    controllerDettagli?.abort();
    // Libro inserito a mano: non ha una scheda su Open Library, niente seconda fetch
    if (!dati.key) {
        dettagliSpinner.hidden = true;
        dettagliDescrizione.textContent = "Nessuna descrizione: il libro è stato inserito a mano.";
        return;
    }
    // 2) Descrizione: seconda fetch alla scheda dell'opera (stessa struttura della ricerca)
    controllerDettagli = new AbortController();
    const { signal } = controllerDettagli;
    dettagliSpinner.hidden = false;
    try {
        // In italiano da Wikipedia, altrimenti da Open Library (api/descrizione.js)
        const { testo, fonte } = await caricaDescrizioneLibro(dati.titolo, dati.autore, dati.key, signal);
        dettagliDescrizione.textContent = testo || "Nessuna descrizione.";
        if (fonte) {
            dettagliFonte.href = fonte;
            dettagliFonte.hidden = false;
        }
    }
    catch (err) {
        const errore = err;
        if (errore.name === "AbortError")
            return;
        dettagliErrore.textContent = `Descrizione non disponibile (${errore.message}).`;
        dettagliErrore.hidden = false;
    }
    finally {
        if (!signal.aborted)
            dettagliSpinner.hidden = true;
    }
};
// Dettagli di un libro della LIBRERIA (un oggetto delle nostre classi).
// Qui la modale la apriamo noi con show(), perché non c'è un'altra modale da cui passare
export const apriDettagliLibro = (libro) => {
    // Info in una riga, solo con i dati presenti, separati da " · "
    const parti = [];
    if (libro.anno)
        parti.push(`Anno: ${libro.anno}`);
    if (libro.genere)
        parti.push(`Genere: ${libro.genere}`);
    parti.push(`Scaffale: ${libro.descriviStato()}`); // polimorfismo: es. "Letto - 90 ★"
    mostraDettagli({
        titolo: libro.titolo,
        autore: libro.autore,
        copertina: libro.copertina ?? "", // ci sono solo se il libro arriva da Open Library
        edizione: libro.edizione ?? "",
        key: libro.olKey ?? "",
        info: parti.join(" · "), // join unisce gli elementi dell'array in una stringa
        titoloPersonale: libro.stato === "reading" ? "Le tue note" : "La tua recensione",
        testoPersonale: libro.getTesto(), // polimorfismo: recensione, note o "" (wishlist)
    }, "libreria");
    bootstrap.Modal.getOrCreateInstance(modaleDettagli).show();
};
export const initDettagli = () => {
    // Click FUORI dalla modale dei dettagli.
    // Con data-bs-backdrop="static" Bootstrap non chiude la modale: lancia invece l'evento
    // hidePrevented.bs.modal, che intercettiamo qui
    modaleDettagli.addEventListener("hidePrevented.bs.modal", (e) => {
        e.preventDefault(); // niente "scossone" che Bootstrap fa di solito con il backdrop statico
        if (modalitaDettagli === "libreria") {
            // Aperta dalla libreria: il click fuori chiude e basta
            bootstrap.Modal.getInstance(modaleDettagli).hide();
        }
        else {
            // Aperta dalla ricerca: simulo il click su "Torna alla ricerca"
            // (Bootstrap chiude i dettagli e riapre "Aggiungi")
            bottoneTornaRicerca.click();
        }
    });
};
