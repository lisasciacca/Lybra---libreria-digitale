// ===== LE TUE LETTURE PREFERITE =====
// Sta in un file suo perché la usano sia la libreria (a ogni modifica) sia il profilo (al login)

import type { Libro } from "../classes/Libro.js";
import { stato } from "../stato.js";
import { creaElemento } from "./dom.js";

// Trova il valore più frequente di un campo (autore o genere) tra i libri dati.
// Restituisce [valore, quante volte] oppure null se non ce n'è nessuno
const piuFrequente = (lista: Libro[], campo: "autore" | "genere"): [string, number] | null => {
    const conteggi: Record<string, number> = {};                      // es. { "Tolkien": 3, "Camus": 1 }
    for (const libro of lista) {
        const valore = libro[campo];          // libro["autore"] = libro.autore
        if (valore) conteggi[valore] = (conteggi[valore] ?? 0) + 1;
    }
    // Object.entries → [["Tolkien", 3], ["Camus", 1]]; ordino dal conteggio più alto
    const classifica = Object.entries(conteggi).sort((a, b) => b[1] - a[1]);
    return classifica[0] ?? null;
};

// Una riga della lista: etichetta in grassetto + testo
const creaPreferito = (etichetta: string, testo: string): HTMLLIElement => {
    const li = creaElemento("li", "mb-2");
    li.append(creaElemento("strong", "", `${etichetta}: `), testo);
    return li;
};

// Riempie "Le tue letture preferite" con i libri della libreria.
// Non chiede niente a DummyJSON: usa solo la libreria, quindi si può chiamare a ogni modifica
export function mostraPreferiti(): void {
    const letti = stato.books.filter((libro) => libro.stato === "read");
    const preferiti = document.querySelector<HTMLUListElement>("#preferiti")!;

    if (letti.length === 0) {
        preferiti.replaceChildren(creaElemento("li", "", "Segna qualche libro come letto per vedere i tuoi preferiti."));
        return;
    }

    const righe = [];

    // Libro con il voto più alto (solo quelli con un voto)
    const votati = letti.filter((libro) => libro.valutazione !== "" && libro.valutazione !== undefined);
    if (votati.length > 0) {
        // [...votati]: ordino una COPIA, perché sort modifica l'array
        const migliore = [...votati].sort((a, b) => Number(b.valutazione) - Number(a.valutazione))[0];
        righe.push(creaPreferito("Libro preferito", `${migliore.titolo} (${migliore.valutazione} ★)`));
    }

    const autore = piuFrequente(letti, "autore");
    if (autore) righe.push(creaPreferito("Autore preferito", `${autore[0]} (${autore[1]} letti)`));

    const genere = piuFrequente(letti, "genere");
    if (genere) righe.push(creaPreferito("Genere preferito", `${genere[0]} (${genere[1]} letti)`));

    preferiti.replaceChildren(...righe);
}
