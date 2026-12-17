// ===== creaLibro =====
import { Libro } from "./Libro.js";
import { LibroLetto } from "./LibroLetto.js";
import { LibroInLettura } from "./LibroInLettura.js";
// Crea un libro della classe giusta in base allo stato scelto.
// Usata sia dal form di inserimento sia dal salvataggio della modifica.
export const creaLibro = (stato, titolo, autore, anno, genere, testo, valore) => {
    if (stato === 'read') {
        return new LibroLetto(titolo, autore, anno, genere, testo, valore);
    }
    else if (stato === 'reading') {
        return new LibroInLettura(titolo, autore, anno, genere, testo, valore);
    }
    else {
        // "Voglio leggere": libro semplice in wishlist
        return new Libro(titolo, autore, anno, genere);
    }
};
