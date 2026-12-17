// ===== CLASSE LibroInLettura =====
import { Libro } from "./Libro.js";
// EREDITARIETÀ: LibroInLettura eredita da Libro e aggiunge note e percentuale di completamento
export class LibroInLettura extends Libro {
    stato = 'reading';
    note;
    percentuale;
    constructor(titolo, autore, anno, genere, note, percentuale) {
        super(titolo, autore, anno, genere);
        this.note = note;
        this.percentuale = percentuale;
    }
    // POLIMORFISMO (override): aggiunge la percentuale solo se il libro è ancora in lettura.
    // Se è stato chiamato segnaComeLetto(), usa la versione base ("Letto").
    descriviStato() {
        // Anche qui: la percentuale solo se è stata inserita
        if (this.stato === 'reading' && this.percentuale !== "" && this.percentuale !== undefined) {
            return `${super.descriviStato()} - ${this.percentuale}%`;
        }
        return super.descriviStato();
    }
    // POLIMORFISMO: per un libro in lettura il valore è la percentuale e il testo le note
    getValore() {
        return this.percentuale;
    }
    getTesto() {
        return this.note;
    }
}
