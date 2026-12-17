// ===== DESCRIZIONE DI UN LIBRO: prima in italiano (Wikipedia), altrimenti Open Library =====
// Come openlibrary.ts, chiede i dati e li restituisce: non tocca la pagina

import { getJSON } from "./http.js";
import { caricaDescrizione } from "./openlibrary.js";

// Il testo da mostrare e, se arriva da Wikipedia, l'indirizzo della pagina (la fonte va citata)
export interface Descrizione {
    testo: string | undefined;
    fonte?: string;
}

// Una pagina trovata da Wikipedia: posizione nei risultati, titolo, introduzione e indirizzo
interface PaginaWiki {
    index: number;
    title: string;
    extract?: string;
    fullurl: string;
}

// Toglie accenti, maiuscole e punteggiatura, per confrontare due testi: "Émile!" → "emile"
const semplifica = (testo: string): string =>
    testo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
        .replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();

// Parole che dicono di cosa parla la pagina: conta la PRIMA che compare nella prima frase
const TIPO_DI_PAGINA = /\b(romanzo|romanzi|libro|libri|raccolta|saggio|poema|racconto|racconti|novella|tragedia|commedia|fiaba|diario|autobiografia|trattato|opera|film|serie|miniserie|album|brano|singolo|videogioco|fumetto|scrittore|scrittrice|poeta|poetessa)\b/i;
const NON_E_UN_LIBRO = ["film", "serie", "miniserie", "album", "brano", "singolo", "videogioco", "fumetto", "scrittore", "scrittrice", "poeta", "poetessa"];

// La pagina parla proprio di questo libro? Controllo tipo, autore e titolo
const eIlLibro = (pagina: PaginaWiki, titolo: string, cognome: string): boolean => {
    const introduzione = pagina.extract ?? "";
    const tipo = introduzione.split(". ")[0].match(TIPO_DI_PAGINA)?.[0].toLowerCase();
    if (!tipo || NON_E_UN_LIBRO.includes(tipo)) return false;
    if (!semplifica(introduzione).includes(cognome)) return false;

    // "Persone normali (romanzo)" → "Persone normali"
    const titoloPagina = semplifica(pagina.title.replace(/\s*\(.*\)$/, ""));
    // Se ho il titolo originale (es. inglese), Wikipedia lo scrive all'inizio tra parentesi
    return titoloPagina === semplifica(titolo)
        || semplifica(introduzione.slice(0, 200)).includes(semplifica(titolo));
};

// Cerca il libro su Wikipedia in italiano. undefined se non trova la pagina giusta
const cercaSuWikipedia = async (titolo: string, autore: string, signal?: AbortSignal): Promise<Descrizione | undefined> => {
    // Il cognome è l'ultima parola; bastano le prime 6 lettere (es. Dostoevsky / Dostoevskij)
    const cognome = semplifica(autore).split(" ").pop()!.slice(0, 6);
    if (!titolo || !cognome) return undefined;

    // Prima "titolo autore"; se non basta, solo il titolo (l'autore può essere scritto
    // in un altro modo, es. "Fyodor" invece di "Fëdor")
    for (const parole of [`${titolo} ${autore}`, titolo]) {
        const url = new URL("https://it.wikipedia.org/w/api.php");
        Object.entries({
            action: "query", format: "json", origin: "*", // origin=* serve per chiamarla dal browser (CORS)
            generator: "search", gsrsearch: parole, gsrlimit: "5",
            prop: "extracts|info", exintro: "1", explaintext: "1", exlimit: "max", inprop: "url",
        }).forEach(([nome, valore]) => url.searchParams.set(nome, valore));

        const dati = await getJSON<{ query?: { pages: Record<string, PaginaWiki> } }>(url, { signal });
        const pagina = Object.values(dati.query?.pages ?? {})
            .sort((a, b) => a.index - b.index) // nell'ordine della ricerca
            .find(candidata => eIlLibro(candidata, titolo, cognome));

        if (pagina) return { testo: pagina.extract!.trim(), fonte: pagina.fullurl };
    }
    return undefined;
};

// La usano i dettagli e il libro del mese
export async function caricaDescrizioneLibro(
    titolo: string, autore: string, key: string, signal?: AbortSignal
): Promise<Descrizione> {
    try {
        const italiana = await cercaSuWikipedia(titolo, autore, signal);
        if (italiana) return italiana;
    } catch (err) {
        if ((err as Error).name === "AbortError") throw err; // richiesta annullata: non continuo
        console.error("Wikipedia:", err);                     // altro errore: provo con Open Library
    }
    return { testo: await caricaDescrizione(key, signal) };
}
