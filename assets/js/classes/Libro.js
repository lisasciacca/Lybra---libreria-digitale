// ===== CLASSE Libro =====
export class Libro {
    // CAMPO DI CLASSE: fuori dal constructor perché è uguale per ogni libro appena creato.
    // Valori possibili: 'read', 'reading', 'wishlist' (gli stessi usati come classi CSS).
    stato = 'wishlist';
    id;
    titolo;
    autore;
    anno;
    genere;
    constructor(titolo, autore, anno, genere) {
        // Identificativo unico, usato da Modifica ed Elimina per trovare il libro giusto
        this.id = crypto.randomUUID();
        this.titolo = titolo;
        this.autore = autore;
        this.anno = anno;
        this.genere = genere;
    }
    // Cambia lo stato solo dell'oggetto su cui viene chiamato (this)
    segnaComeLetto() {
        this.stato = 'read';
    }
    // Restituisce lo stato in italiano. Non si chiama stato() perché
    // la proprietà this.stato "coprirebbe" un metodo con lo stesso nome.
    descriviStato() {
        if (this.stato === 'read') {
            return 'Letto';
        }
        else if (this.stato === 'reading') {
            return 'Sto leggendo';
        }
        else {
            return 'Voglio leggere';
        }
    }
    // Valore numerico del libro (voto o percentuale) e testo (recensione o note).
    // Un libro in wishlist non li ha: restituisce stringhe vuote.
    // Le sottoclassi SOVRASCRIVONO questi metodi (polimorfismo): così chi li usa
    // non deve più chiedersi di che classe è il libro con instanceof.
    // LibroLetto.getValore() restituisce this.valutazione;
    // LibroInLettura.getValore() restituisce this.percentuale;
    // Libro.getValore(), restituisce '', perché un libro in wishlist non ha né voto né percentuale.
    // Questi due metodi sono la versione “predefinita” per i libri che non hanno valore né testo. Grazie a loro tutti i libri rispondono alle stesse domande, e il codice non deve più controllarne la classe con instanceof.
    getValore() {
        return '';
    }
    getTesto() {
        return '';
    }
    // Metodo STATICO: si chiama sulla classe (Libro.fromJSON(...)), non su un libro.
    // Dentro un metodo statico "this" è la classe su cui lo chiami:
    // LibroLetto.fromJSON(d) crea un LibroLetto, Libro.fromJSON(d) un Libro.
    // Object.assign copia poi TUTTI i dati salvati (id, stato, recensione...) nel nuovo oggetto.
    // Le sottoclassi lo ereditano: non serve riscriverlo
    static fromJSON(dati) {
        return Object.assign(new this(dati.titolo, dati.autore, dati.anno, dati.genere), dati);
    } //                                                                        ↑ sorgente (i dati salvati)
}
