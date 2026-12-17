// ===== OPEN LIBRARY =====
// Questo file parla SOLO con Open Library: chiede i dati e li restituisce.
// Non tocca la pagina (spinner, risultati, errori): quello lo fanno i file in ui/

import type { DocumentoRicerca } from "../tipi.js";
import { getJSON } from "./http.js";

// Campi da chiedere a Open Library. "editions" e "editions.*" aggiungono a ogni libro
// l'edizione che corrisponde meglio alla ricerca: con lang=it, preferibilmente quella italiana.
// Indicando fields, Open Library restituisce SOLO questi campi (risposta più leggera)
const CAMPI_RICERCA = "key,title,author_name,first_publish_year,cover_i,edition_count," +
    "editions,editions.key,editions.title,editions.language";

// --- Ricerca ---

// Cerca dei libri e restituisce l'array dei risultati (dati.docs).
// { limit = 10, signal } = {}: secondo argomento facoltativo, con valori predefiniti.
// signal serve per annullare la richiesta (AbortController) se ne parte una più recente
export async function cercaLibri(
    query: string,
    { limit = 10, signal }: { limit?: number; signal?: AbortSignal } = {}
): Promise<DocumentoRicerca[]> {
    // URL costruisce l'indirizzo in modo sicuro: searchParams aggiunge ?q=...&limit=10
    // e codifica da solo spazi e caratteri speciali (es. "il signore" → il+signore)
    const url = new URL("https://openlibrary.org/search.json");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", String(limit));
    url.searchParams.set("lang", "it");            // preferisci le edizioni italiane
    url.searchParams.set("fields", CAMPI_RICERCA); // e restituisci anche l'edizione

    const dati = await getJSON<{ docs: DocumentoRicerca[] }>(url, { signal });
    return dati.docs; // i libri sono nell'array docs
}

// --- Descrizione di un'opera ---

// Chiede la scheda dell'opera (es. key = "/works/OL27448W") e restituisce la descrizione
// già pulita, oppure undefined se l'opera non ne ha una
export async function caricaDescrizione(key: string, signal?: AbortSignal): Promise<string | undefined> {
    // description può essere una stringa oppure un oggetto
    const opera = await getJSON<{ description?: string | { value?: string } }>(`https://openlibrary.org${key}.json`, { signal });
    // description può essere una stringa oppure un oggetto { type, value }:
    // typeof controlla quale dei due casi è arrivato
    const descrizione = typeof opera.description === "string"
        ? opera.description
        : opera.description?.value;
    return pulisciDescrizione(descrizione);
}

// --- Edizioni italiane e copertine ---

// Restituisce titolo e codice dell'edizione italiana, oppure null se non ce n'è una.
// lang=it PREFERISCE l'italiano ma non lo garantisce: per questo controllo la lingua
export const edizioneItaliana = (d: DocumentoRicerca) => {
    const edizione = d.editions?.docs?.[0];             // l'edizione scelta da Open Library
    if (!edizione?.language?.includes("ita")) return null;
    return {
        titolo: edizione.title,
        olid: edizione.key.split("/").pop()!, // "/books/OL123M" → split("/") → ["", "books", "OL123M"] → pop() → "OL123M"
    };
};

// Indirizzi delle copertine da provare, in ordine: prima quella dell'edizione italiana,
// poi quella dell'opera. ?default=false: se la copertina non esiste Open Library risponde
// con un errore (e non con un'immagine vuota), così passiamo alla successiva
export const indirizziCopertina = (copertina?: string | number, edizione?: string): string[] => {
    const indirizzi: string[] = [];
    if (edizione) indirizzi.push(`https://covers.openlibrary.org/b/olid/${edizione}-L.jpg?default=false`);
    if (copertina) indirizzi.push(`https://covers.openlibrary.org/b/id/${copertina}-L.jpg?default=false`);
    return indirizzi;
};

// --- Pulizia delle descrizioni ---

// Su Open Library le descrizioni sono scritte in Markdown (un formato con simboli per link,
// titoli...). Noi mostriamo testo semplice, quindi tolgo i simboli che si vedrebbero.
// replace con un'espressione regolare (/.../g) trova TUTTI i pezzi che seguono quello schema.
// Senza export: la usa solo caricaDescrizione, qui dentro
const pulisciDescrizione = (testo: string | undefined): string | undefined => {
    if (!testo) return testo;
    return testo
        // Tutto ciò che viene dopo una riga di trattini "---" (di solito "See also" e link) va via:
        // split divide il testo in quel punto e [0] tiene solo la parte prima
        .split(/-{3,}/)[0]
        // "([source](https://...))": la fonte tra parentesi, la tolgo del tutto
        .replace(/\(\[source\]\([^)]*\)\)/gi, "")
        // [testo](https://...) → testo: tengo le parole del link e tolgo l'indirizzo
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .trim(); // via spazi e a capo rimasti alla fine
};
