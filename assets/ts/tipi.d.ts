// ===== TIPI condivisi =====
// File .d.ts: contiene solo tipi, quindi non produce nessun .js

// I tre scaffali possibili
export type StatoLibro = "read" | "reading" | "wishlist";

// Anno, voto e percentuale: testo (dal form) oppure numero
export type Valore = string | number;

// Un libro com'è salvato in localStorage (solo dati, senza metodi)
export interface LibroSalvato {
    id: string;
    titolo: string;
    autore: string;
    anno: Valore;
    genere: string;
    stato: StatoLibro;
    recensione?: string;
    valutazione?: Valore;
    note?: string;
    percentuale?: Valore;
    olKey?: string;
    copertina?: string;
    edizione?: string;
}

export interface DatiOpenLibrary {
    olKey: string;
    copertina: string;
    edizione: string;
}

// Un risultato della ricerca di Open Library
export interface DocumentoRicerca {
    key: string;
    title: string;
    author_name?: string[];
    first_publish_year?: number;
    cover_i?: number;
    edition_count?: number;
    editions?: { docs?: { key: string; title: string; language?: string[] }[] };
}

// I dati di un risultato scritti nel dataset del <li>
export interface DatiRisultato {
    titolo: string;
    titoloOriginale: string;
    edizione: string;
    autore: string;
    anno: string;
    key: string;
    copertina: string;
    edizioni: string;
}

// Quello che serve alla modale dei dettagli
export interface DatiDettagli {
    titolo: string;
    autore: string;
    copertina: string;
    edizione: string;
    key: string;
    info: string;
    titoloPersonale?: string;
    testoPersonale?: string;
}

// Risposta del login di DummyJSON
export interface Sessione {
    accessToken: string;
    username: string;
    firstName: string;
}

export interface Profilo {
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    image: string;
    address?: { city: string; country: string };
}

// Errore con lo status HTTP (lo aggiunge getJSON)
export interface ErroreHttp extends Error {
    status?: number;
}
