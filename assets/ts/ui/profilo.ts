// ===== LOGIN, SALUTO E PROFILO =====
// Le richieste a DummyJSON le fa api/auth.js, il token lo salva storage/local.js:
// qui c'è quello che si vede (form, saluto, profilo) e il collegamento tra le parti

import type { Profilo, ErroreHttp } from "../tipi.js";
import { login, caricaProfilo } from "../api/auth.js";
import { getToken, getUtente, salvaSessione, cancellaSessione } from "../storage/local.js";
import { creaElemento } from "./dom.js";
import { cambiaLibreria } from "./libreria.js";
import { mostraPreferiti } from "./preferiti.js";
import { mostraNotifica } from "./notifica.js";
import { chiudiMenu } from "./menu.js";

const authOspite = document.querySelector<HTMLElement>("#authOspite")!;
const authUtente = document.querySelector<HTMLElement>("#authUtente")!;
const salutoUtente = document.querySelector<HTMLElement>("#salutoUtente")!;
const formLogin = document.querySelector<HTMLFormElement>("#form-login")!;
const loginErrore = document.querySelector<HTMLElement>("#loginErrore")!;
const bottoneAccedi = document.querySelector<HTMLButtonElement>("#bottoneAccedi")!;
const bottoneAccount = document.querySelector<HTMLButtonElement>("#bottoneAccount")!;
const iconaAccount = document.querySelector<HTMLSpanElement>("#iconaAccount")!;
const inizialeAccount = document.querySelector<HTMLSpanElement>("#inizialeAccount")!;
const bottoneEsci = document.querySelector<HTMLButtonElement>("#bottoneEsci")!;
const sezioneProfilo = document.querySelector<HTMLElement>("#profilo-section")!;

const linkProfilo = document.querySelector<HTMLElement>("#linkProfilo")!;
const collapseProfilo = document.querySelector<HTMLElement>("#collapseProfilo")!;
const testoBottoneProfilo = document.querySelector<HTMLSpanElement>("#btnProfilo .testoBottone")!;

// Menu account: saluto, profilo ed Esci se c'è un utente salvato, altrimenti il form di accesso
export const renderAuthBox = (): void => {
    const utente = getUtente();
    if (utente) salutoUtente.textContent = `Ciao ${utente.firstName}`;
    authUtente.hidden = !utente;
    bottoneEsci.hidden = !utente;
    authOspite.hidden = !!utente; // !! trasforma l'utente (o null) in true/false

    // Sul bottone: l'iniziale del nome da loggata, l'icona della persona altrimenti
    inizialeAccount.textContent = utente ? utente.firstName.charAt(0) : "";
    inizialeAccount.hidden = !utente;
    iconaAccount.hidden = !!utente;
};

// Esci: cancella token e utente, nasconde il profilo e rimette il form di accesso
const logout = (): void => {
    cancellaSessione();
    cambiaLibreria();      // ora non c'è un utente: torna la libreria dell'ospite
    sezioneProfilo.hidden = true;
    // Chiudo il profilo: al prossimo login riparte chiuso
    bootstrap.Collapse.getOrCreateInstance(collapseProfilo, { toggle: false }).hide();
    renderAuthBox();
};

// Carica il profilo da DummyJSON (solo se c'è un token) e lo mostra
export async function mostraProfilo(): Promise<void> {
    const token = getToken();
    if (!token) return; // non loggata: la sezione resta nascosta

    let profilo: Profilo;
    try {
        profilo = await caricaProfilo(token);
    } catch (err) {
        // 401 Unauthorized: il token è scaduto o non è valido → logout automatico
        // (err.status lo attacca getJSON quando la risposta non è ok)
        if ((err as ErroreHttp).status === 401) {
            logout();
            mostraNotifica("La sessione è scaduta: accedi di nuovo.");
        } else {
            console.error(err);
            mostraNotifica("Impossibile caricare il profilo. Riprova più tardi.");
        }
        return; // senza profilo non c'è niente da mostrare
    }

    // --- Chi sei ---
    const img = creaElemento("img", "rounded-circle");
    img.src = profilo.image;
    img.alt = `Foto di ${profilo.firstName}`;
    img.width = 80;
    img.height = 80;

    const info = creaElemento("div", "info");
    info.append(
        creaElemento("p", "fw-semibold m-0", `${profilo.firstName} ${profilo.lastName}`),
        creaElemento("p", "small m-0", `@${profilo.username}`),
        creaElemento("p", "small m-0", profilo.email),
        // ?. : se address mancasse, niente errore
        creaElemento("p", "small m-0", `${profilo.address?.city}, ${profilo.address?.country}`)
    );
    document.querySelector<HTMLDivElement>("#profilo")!.replaceChildren(img, info);

    mostraPreferiti(); // "Le tue letture preferite"
    sezioneProfilo.hidden = false;
}

async function gestisciLogin(e: SubmitEvent): Promise<void> {
    e.preventDefault(); // niente ricaricamento della pagina

    // FormData legge tutti i campi del form per "name"; Object.fromEntries lo trasforma
    // in un oggetto { username: "...", password: "..." }, che destrutturiamo subito
    const { username, password } = Object.fromEntries(new FormData(e.target as HTMLFormElement)) as
        { username: string; password: string };

    loginErrore.hidden = true;
    bottoneAccedi.disabled = true; // niente doppio click mentre la richiesta è in corso

    try {
        const dati = await login(username, password); // POST a DummyJSON (api/auth.js)
        salvaSessione(dati); // token e utente in localStorage (storage/local.js)
        cambiaLibreria();    // ora c'è un utente: la sua libreria ("libri.<username>")
        bootstrap.Dropdown.getOrCreateInstance(bottoneAccount).hide(); // chiude il menu account
        chiudiMenu(); // chiude anche il menu ☰, se era aperto
        renderAuthBox();
        await mostraProfilo(); // carica e mostra la sezione profilo
    } catch (err) {
        // TypeError = la richiesta non è proprio partita (niente connessione, server irraggiungibile)
        const problema = err as Error;
        loginErrore.textContent = problema.name === "TypeError"
            ? "Impossibile contattare il server. Controlla la connessione."
            : problema.message; // "Credenziali non valide"
        loginErrore.hidden = false;
    } finally {
        bottoneAccedi.disabled = false;
    }
}

// La chiama main.js, solo in index.html
export const initProfilo = () => {
    formLogin.addEventListener("submit", gestisciLogin);
    bottoneEsci.addEventListener("click", logout);
    // Cliccando "Il tuo profilo" il menu account si chiude
    linkProfilo.addEventListener("click", () => bootstrap.Dropdown.getOrCreateInstance(bottoneAccount).hide());

    // Profilo (collapse): come per le recensioni, il testo del bottone cambia,
    // la freccia gira con il CSS
    collapseProfilo.addEventListener("show.bs.collapse", () => {
        testoBottoneProfilo.textContent = "Nascondi profilo";
    });

    collapseProfilo.addEventListener("hide.bs.collapse", () => {
        testoBottoneProfilo.textContent = "Mostra profilo";
    });
};
