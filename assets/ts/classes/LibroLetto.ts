// ===== CLASSE LibroLetto =====

// import: prendo la classe Libro dal suo file. "./" = nella stessa cartella di questo file
import type { StatoLibro, Valore } from "../tipi.js";
import { Libro } from "./Libro.js";

// EREDITARIETÀ: LibroLetto eredita proprietà e metodi da Libro e aggiunge recensione e valutazione
export class LibroLetto extends Libro {
    // Sovrascrive il campo di Libro: viene applicato subito dopo super(), quindi nasce già "letto"
    stato: StatoLibro = 'read';
    recensione: string;
    declare valutazione: Valore;

    constructor(titolo: string, autore: string, anno: Valore, genere: string, recensione: string, valutazione: Valore) {
        // Chiama il constructor di Libro: deve essere la prima istruzione, prima di usare this
        super(titolo, autore, anno, genere);
        this.recensione = recensione;
        this.valutazione = valutazione;
    }

    // POLIMORFISMO (override): stesso nome del metodo di Libro, risultato diverso.
    // super.descriviStato() riusa la versione di Libro e aggiunge la valutazione.
    descriviStato(): string {
        // Senza voto (libro letto aggiunto senza valutazione) solo "Letto", senza " -  ★"
        if (this.valutazione === "" || this.valutazione === undefined) {
            return super.descriviStato();
        }
        return `${super.descriviStato()} - ${this.valutazione} ★`;
    }

    // POLIMORFISMO: per un libro letto il valore è il voto e il testo la recensione
    getValore(): Valore {
        return this.valutazione;
    }

    getTesto(): string {
        return this.recensione;
    }
}
