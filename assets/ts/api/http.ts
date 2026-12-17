// ===== RICHIESTE AL SERVER =====

// Fa una fetch e restituisce i dati JSON. È "async": dentro si può usare await.
// Se il server risponde con un errore (404, 401, 500...) lancia un Error con lo status,
// così chi la usa può riconoscere ad esempio il 401.
// La usano sia Open Library (openlibrary.js) sia il profilo (auth.js)
// <T> = il tipo dei dati che mi aspetto: lo decide chi chiama la funzione
import type { ErroreHttp } from "../tipi.js";

export async function getJSON<T>(url: string | URL, opzioni: RequestInit = {}): Promise<T> {
    const r = await fetch(url, opzioni); // await: aspetta la risposta prima di andare avanti
    // fetch NON va in errore per un 404 o 500: lo controllo io con r.ok
    if (!r.ok) {
        const errore: ErroreHttp = new Error(`HTTP ${r.status}`);
        errore.status = r.status; // es. 401: serve per il logout automatico
        throw errore;             // throw: l'errore finisce nel catch di chi ha chiamato getJSON
    }
    return r.json() as Promise<T>; // anche json() è asincrono: chi chiama getJSON lo aspetta con await
}
