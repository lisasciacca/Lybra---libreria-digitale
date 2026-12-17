// ===== RICHIESTE AL SERVER =====
export async function getJSON(url, opzioni = {}) {
    const r = await fetch(url, opzioni); // await: aspetta la risposta prima di andare avanti
    // fetch NON va in errore per un 404 o 500: lo controllo io con r.ok
    if (!r.ok) {
        const errore = new Error(`HTTP ${r.status}`);
        errore.status = r.status; // es. 401: serve per il logout automatico
        throw errore; // throw: l'errore finisce nel catch di chi ha chiamato getJSON
    }
    return r.json(); // anche json() è asincrono: chi chiama getJSON lo aspetta con await
}
