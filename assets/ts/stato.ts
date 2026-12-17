// ===== STATO (i dati condivisi tra i file) =====
// Una variabile importata si può LEGGERE ma non RIASSEGNARE: in un altro file
// "books = []" darebbe errore. Per questo i dati stanno dentro un oggetto:
// stato.books = [] si può fare, perché cambio una proprietà, non la variabile stato.

import type { Libro } from "./classes/Libro.js";
import type { DatiOpenLibrary } from "./tipi.js";
import { caricaLibri } from "./storage/local.js";

export const stato: { books: Libro[]; datiOpenLibrary: DatiOpenLibrary | null } = {
    // I libri dell'utente attuale (o dell'ospite), già trasformati in oggetti delle classi
    books: caricaLibri(),

    // Dati di Open Library dell'ultimo libro scelto con "Usa" (null = libro scritto a mano).
    // Li scrive la ricerca (ui/ricerca.js) e li usa il form (ui/formLibro.js)
    datiOpenLibrary: null,
};

// ===== LIBRI DI ESEMPIO =====
// Non più usati: ora i libri arrivano da localStorage (vedi caricaLibri).
// Li tengo commentati per poterli rimettere al volo durante le prove
// (servono anche gli import di LibroLetto, LibroInLettura e Libro).
// Ordine degli argomenti: titolo, autore, anno, genere, (recensione/note), (valutazione/percentuale)
/*
stato.books = [
    new LibroLetto(
        "L'importanza di chiamarsi Ernesto", 'Oscar Wilde', 1895, 'narrativa',
        "Una commedia teatrale brillante, ricca di ironia, equivoci ed eleganza stilistica. Wilde svela l'ipocrisia della società borghese dell'epoca con dialoghi incalzanti e aforismi memorabili.",
        78
    ),
    new LibroLetto(
        'Siddharta', 'Hermann Hesse', 1922, 'narrativa',
        "Un capolavoro spirituale ed filosofico che racconta il viaggio interiore di un giovane alla ricerca del senso della vita e della vera illuminazione, attraverso l'esperienza diretta e la riscoperta della pace interiore.",
        98
    ),
    new LibroInLettura(
        'Il delitto di Lord Arthur Savile', 'Oscar Wilde', 1891, 'narrativa',
        'Sono a buon punto :D',
        50
    ),
    new Libro('Silenzi', 'Emily Dickinson', 1890, 'poesia'),
    new Libro('Persone normali', 'Sally Rooney', 2018, 'romantico'),
    new LibroLetto(
        "L'arte di amare", 'Erich Fromm', 1956, 'saggistica',
        "Un saggio fondamentale che analizza l'amore non come un semplice sentimento passivo, ma come un'arte che richiede impegno, consapevolezza, maturità e pratica quotidiana nei confronti di sé stessi e degli altri.",
        90
    ),
];
*/
