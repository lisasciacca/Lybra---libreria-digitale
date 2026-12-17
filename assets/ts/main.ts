// ===== MAIN: l'"orchestratore" =====
// È l'unico file caricato dall'HTML (<script type="module" src="assets/js/main.js">).
// Non contiene logica: importa le parti dagli altri file e le fa partire nell'ordine giusto.
//
// Come è organizzato il codice:
//   classes/  → le classi dei libri (Libro, LibroLetto, LibroInLettura) e creaLibro
//   api/      → parla con i server (Open Library, DummyJSON): restituisce dati, non tocca la pagina
//   storage/  → parla con localStorage (libri, token, tema)
//   ui/       → tutto ciò che legge o scrive nella pagina (DOM)
//   stato.js  → i dati condivisi tra i file (la libreria in memoria)
//
// type="module": ogni file ha le sue variabili, invisibili agli altri; quello che serve fuori
// si esporta (export) e si importa (import) dove serve. Il browser scarica da solo i file importati.
// I moduli partono quando la pagina è già stata letta (come uno script in fondo al <body>)

import { initTema } from "./ui/tema.js";
import { initMenu } from "./ui/menu.js";
import { initLibreria, cambiaLibreria } from "./ui/libreria.js";
import { initFormLibro } from "./ui/formLibro.js";
import { initRicerca } from "./ui/ricerca.js";
import { initDettagli } from "./ui/dettagli.js";
import { caricaLibroDelMese } from "./ui/libroDelMese.js";
import { initProfilo, renderAuthBox, mostraProfilo } from "./ui/profilo.js";

// ===== TUTTE LE PAGINE =====
// Tema, modalità semplificata e menu ☰ ci sono sia in index.html sia in aboutUs.html
initTema();
initMenu();

// ===== PAGINA DELLA LIBRERIA =====
// Il resto usa elementi che esistono solo in index.html (form, liste, modali).
// Su aboutUs.html querySelector restituirebbe null e il primo addEventListener darebbe errore,
// quindi lo faccio partire solo se nella pagina c'è la lista dei libri.
if (document.querySelector("#ulLista")) {
    initLibreria();
    initFormLibro();
    initRicerca();
    initDettagli();
    initProfilo();
    caricaLibroDelMese();
    avvio();
}

// Tutto quello che serve all'apertura della pagina, in ordine.
// "function" e non "const": così si può chiamare qui sopra, prima della riga in cui è scritta (hoisting)
async function avvio(): Promise<void> {
    cambiaLibreria();      // la libreria (contatori e liste)
    renderAuthBox();       // "Accedi" oppure "Ciao Emily"
    await mostraProfilo(); // il profilo, se sei loggata
}
