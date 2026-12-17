// ===== NOTIFICA =====
const notifica = document.querySelector("#notifica"); // riquadro di conferma (alert di Bootstrap)
// Mostra un messaggio nella notifica e lo nasconde dopo 3 secondi
export const mostraNotifica = (messaggio) => {
    notifica.textContent = messaggio;
    notifica.classList.remove("d-none");
    setTimeout(() => {
        notifica.classList.add("d-none");
    }, 3000);
};
