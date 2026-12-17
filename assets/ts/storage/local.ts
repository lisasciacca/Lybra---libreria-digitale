// ===== SALVATAGGIO NEL BROWSER (localStorage) =====
// Tutto quello che Lybra legge o scrive in localStorage passa da qui:
// libri, utente e token, tema e modalità semplificata

import type { Sessione, LibroSalvato } from "../tipi.js";
import { Libro } from "../classes/Libro.js";          // "../" = sali di una cartella
import { LibroLetto } from "../classes/LibroLetto.js";
import { LibroInLettura } from "../classes/LibroInLettura.js";

// ----- Utente e token -----

// Chiavi di localStorage della slide: il token e i dati dell'utente
const CHIAVE_TOKEN = "auth.token";
const CHIAVE_UTENTE = "auth.user";

// Il token salvato, oppure null se non c'è
export const getToken = () => localStorage.getItem(CHIAVE_TOKEN);

// I dati dell'utente salvati. ?? "null": se la chiave non esiste, JSON.parse("null") dà null
export const getUtente = (): Sessione | null => JSON.parse(localStorage.getItem(CHIAVE_UTENTE) ?? "null");

// Dopo il login: salvo il token (per le richieste protette) e i dati dell'utente (nome, foto...)
export const salvaSessione = (dati: Sessione) => {
    localStorage.setItem(CHIAVE_TOKEN, dati.accessToken);
    localStorage.setItem(CHIAVE_UTENTE, JSON.stringify(dati));
};

// Al logout: cancello token e utente
export const cancellaSessione = () => {
    localStorage.removeItem(CHIAVE_TOKEN);
    localStorage.removeItem(CHIAVE_UTENTE);
};

// ----- Libri -----

// Nome della "casella" in cui il browser conserva i libri: una per ogni utente
// ("libri.emilys" per Emily), più "libri" per chi non è loggato
const chiaveLibri = (): string => {
    const utente = getUtente();
    return utente ? `libri.${utente.username}` : "libri";
};

// localStorage salva solo testo: JSON.stringify trasforma l'array di libri in una stringa
export function salvaLibri(libri: Libro[]): void {
    localStorage.setItem(chiaveLibri(), JSON.stringify(libri));
}

// Legge i libri salvati e li ritrasforma in oggetti delle classi giuste
export function caricaLibri(): Libro[] {
    // getItem restituisce null se la chiave non esiste: ?? sceglie allora "[]" (array vuoto)
    const dati: LibroSalvato[] = JSON.parse(localStorage.getItem(chiaveLibri()) ?? "[]");

    // JSON.parse restituisce oggetti "semplici", senza metodi (niente getValore, descriviStato...).
    // map li ricrea con la classe giusta, riconosciuta dalle proprietà che hanno
    return dati.map(d => {
        if (d.valutazione !== undefined) return LibroLetto.fromJSON(d);
        if (d.percentuale !== undefined) return LibroInLettura.fromJSON(d);
        return Libro.fromJSON(d);
    });
}

// "Svuota tutto": cancella la chiave dal browser (solo quella di questo utente)
export function cancellaLibri(): void {
    localStorage.removeItem(chiaveLibri());
}

// ----- Tema e modalità semplificata -----

// Nomi delle "caselle" di localStorage (diverse da quella dei libri)
const CHIAVE_TEMA = "tema";
const CHIAVE_SEMPLIFICATA = "semplificata";

// Tema salvato oppure, se non c'è (null), quello chiaro
export const leggiTema = () => localStorage.getItem(CHIAVE_TEMA) ?? "light";
export const salvaTema = (tema: string) => localStorage.setItem(CHIAVE_TEMA, tema);

// localStorage salva testo: "true" === "true" dà il booleano true
export const leggiSemplificata = () => localStorage.getItem(CHIAVE_SEMPLIFICATA) === "true";
export const salvaSemplificata = (attiva: boolean) => localStorage.setItem(CHIAVE_SEMPLIFICATA, String(attiva));
