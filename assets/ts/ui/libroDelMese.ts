// ===== LIBRO DEL MESE (da Open Library) =====
// Ogni mese un libro diverso, scelto tra i classici di Open Library.
// Due richieste in fila: la ricerca (titolo, autore, copertina) e poi la scheda dell'opera (descrizione).
// Se Open Library non risponde compare un messaggio

import type { DocumentoRicerca } from "../tipi.js";
import { cercaLibri, edizioneItaliana, indirizziCopertina } from "../api/openlibrary.js";
import { caricaDescrizioneLibro } from "../api/descrizione.js";
import { caricaCopertina } from "./dom.js";

const meseCorrente = document.querySelector<HTMLElement>("#meseCorrente")!;
const meseSpinner = document.querySelector<HTMLElement>("#meseSpinner")!;
const meseErrore = document.querySelector<HTMLElement>("#meseErrore")!;
const meseContenuto = document.querySelector<HTMLElement>("#meseContenuto")!;
const meseTitolo = document.querySelector<HTMLElement>("#meseTitolo")!;
const meseAutore = document.querySelector<HTMLElement>("#meseAutore")!;
const meseCopertina = document.querySelector<HTMLImageElement>("#meseCopertina")!;
const meseDescrizione = document.querySelector<HTMLElement>("#meseDescrizione")!;

const meseLeggiTutto = document.querySelector<HTMLButtonElement>("#meseLeggiTutto")!;

const meseFonte = document.querySelector<HTMLAnchorElement>("#meseFonte")!;

const NOMI_MESI = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];

// ----- Descrizione limitata a 5 righe (classe "limitata", nel CSS) -----
// "Leggi tutto" serve solo se c'è testo nascosto: scrollHeight è l'altezza di tutto il testo,
// clientHeight quella che si vede. ResizeObserver ricontrolla quando il paragrafo cambia misura
// Si avvia da caricaLibroDelMese (non quando il file viene importato): su aboutUs.html questi elementi non ci sono
const limitaDescrizione = (): void => {
    new ResizeObserver(() => {
        const aperta = meseLeggiTutto.getAttribute("aria-expanded") === "true";
        meseLeggiTutto.hidden = !aperta && meseDescrizione.scrollHeight <= meseDescrizione.clientHeight;
    }).observe(meseDescrizione);

    meseLeggiTutto.addEventListener("click", () => {
        const limitata = meseDescrizione.classList.toggle("limitata"); // true se ora è di nuovo limitata
        meseLeggiTutto.setAttribute("aria-expanded", String(!limitata));
        meseLeggiTutto.textContent = limitata ? "Leggi tutto" : "Mostra meno";
    });
};

// La chiama main.js, solo in index.html
export const caricaLibroDelMese = async () => {
    limitaDescrizione();
    const oggi = new Date();
    const mese = oggi.getMonth();   // da 0 (gennaio) a 11 (dicembre)
    const anno = oggi.getFullYear();
    meseCorrente.textContent = `${NOMI_MESI[mese]} ${anno}`;

    // 1) La ricerca: se fallisce non c'è nessun libro da mostrare.
    // Classici di Open Library: sempre la stessa lista (stessa ricerca, stesso ordine),
    // quindi lo stesso mese dà sempre lo stesso libro (non cambia a ogni ricaricamento)
    let libro: DocumentoRicerca;
    try {
        const docs = await cercaLibri("subject:classics", { limit: 50 });
        // Quale libro della lista? Conto i mesi passati dall'anno 0 (anno * 12 + mese)
        // e con % (resto della divisione) resto dentro la lista: il mese prossimo
        // l'indice cresce di 1, quindi il libro cambia ogni mese
        const indice = (anno * 12 + mese) % docs.length;
        libro = docs[indice];
        if (!libro) throw new Error("nessun libro trovato");
    } catch (err) {
        // Scrivo l'errore nella console (F12 → Console): serve per capire cosa è successo
        console.error("Libro del mese:", err);
        meseErrore.hidden = false;
        meseSpinner.hidden = true;
        return; // niente libro: mi fermo qui
    }

    // Titolo (italiano se possibile), autore e copertina: li mostro subito
    const italiana = edizioneItaliana(libro);
    const titolo = italiana?.titolo ?? libro.title;
    meseTitolo.textContent = titolo;
    meseAutore.textContent = `· ${libro.author_name?.[0] ?? "Autore sconosciuto"}`;
    meseCopertina.alt = `Copertina del libro ${titolo}`;
    caricaCopertina(meseCopertina, indirizziCopertina(libro.cover_i, italiana?.olid));
    meseDescrizione.textContent = "Caricamento della descrizione...";
    meseContenuto.hidden = false; // il libro compare

    // 2) La descrizione: un secondo try, così se fallisce solo questa il libro resta.
    // Con await le due richieste si scrivono una dopo l'altra, senza catena di then
    try {
        const { testo, fonte } = await caricaDescrizioneLibro(titolo, libro.author_name?.[0] ?? "", libro.key);
        meseDescrizione.textContent = testo || "Nessuna descrizione disponibile.";
        if (fonte) {
            meseFonte.href = fonte;
            meseFonte.hidden = false;
        }
    } catch (err) {
        console.error("Libro del mese, descrizione:", err);
        meseDescrizione.textContent = "Descrizione non disponibile.";
    } finally {
        meseSpinner.hidden = true;
    }
};
