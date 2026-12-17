// ===== TEMA CHIARO / SCURO E MODALITÀ SEMPLIFICATA =====
// Valgono per TUTTE le pagine (index.html e aboutUs.html).
// Il tema usa il sistema di Bootstrap 5.3: l'attributo data-bs-theme su <html>
// scurisce automaticamente form, bottoni e componenti. I colori di Lybra sono nel CSS.
// Le scelte vengono salvate in localStorage (storage/local.js): restano passando
// da una pagina all'altra e anche dopo aver ricaricato.

import { leggiTema, salvaTema, leggiSemplificata, salvaSemplificata } from "../storage/local.js";

const bottoneTema = document.querySelector<HTMLButtonElement>("#themeButton")!;
const bottoneSemplificata = document.querySelector<HTMLButtonElement>("#semplificataButton")!;

// Applica un tema ("light" o "dark") alla pagina e aggiorna la scritta del bottone
const applicaTema = (tema: string): void => {
    document.documentElement.dataset.bsTheme = tema; // l'elemento <html>
    const scuro = tema === "dark";
    // Il bottone dice a quale tema PASSA: nel tema chiaro "Tema scuro", nello scuro "Tema chiaro"
    bottoneTema.textContent = scuro ? "Tema chiaro" : "Tema scuro";
};

// Modalità semplificata: per chi è daltonico o soffre di motion sickness (colori blu, niente animazioni).
// Come il tema: un attributo su <html> che il CSS usa
const applicaSemplificata = (attiva: boolean): void => {
    document.documentElement.dataset.semplificata = String(attiva); // <html data-semplificata="true">
    bottoneSemplificata.textContent = attiva ? "Modalità normale" : "Modalità semplificata";
};

// La chiama main.js all'apertura di ogni pagina
export const initTema = () => {
    // All'apertura della pagina: le scelte salvate
    applicaTema(leggiTema());
    applicaSemplificata(leggiSemplificata());

    // Click sul bottone: cambio tema e salvo la scelta
    bottoneTema.addEventListener("click", () => {
        const nuovoTema = document.documentElement.dataset.bsTheme === "dark" ? "light" : "dark";
        applicaTema(nuovoTema);
        salvaTema(nuovoTema);
    });

    bottoneSemplificata.addEventListener("click", () => {
        const attiva = document.documentElement.dataset.semplificata !== "true";
        applicaSemplificata(attiva);
        salvaSemplificata(attiva);
    });
};
