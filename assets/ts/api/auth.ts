// ===== LOGIN E PROFILO (DummyJSON) =====
// Questo file parla SOLO con DummyJSON. Salvare il token è compito di storage/local.js,
// mostrare saluto e profilo è compito di ui/profilo.js

import type { Sessione, Profilo } from "../tipi.js";
import { getJSON } from "./http.js";

// Login: POST a DummyJSON con username e password.
// Restituisce i dati dell'utente (con accessToken, firstName, image...)
export async function login(username: string, password: string): Promise<Sessione> {
    // response = la RISPOSTA del server (un oggetto Response): status, ok, headers e il corpo ancora da leggere
    const response = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",                                      // POST: invio dati al server
        headers: { "Content-Type": "application/json" },     // il corpo è in formato JSON
        body: JSON.stringify({ username, password }),        // { username: username, password: password }
    });
    if (!response.ok) throw new Error("Credenziali non valide"); // ok è false con status 400, 401, 500...

    return response.json(); // legge il corpo e lo trasforma in oggetto
}

// Chiede a DummyJSON "chi sono io?" mostrando il token.
// Authorization: Bearer <token> è il "pass": senza, o con un token scaduto, il server risponde 401
export async function caricaProfilo(token: string): Promise<Profilo> {
    return getJSON<Profilo>("https://dummyjson.com/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
    });
}
