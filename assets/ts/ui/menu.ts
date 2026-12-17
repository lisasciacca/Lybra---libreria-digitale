// ===== MENU A TENDINA (☰) =====

const menuPrincipale = document.querySelector<HTMLElement>("#menuPrincipale")!;

// Chiude il menu ☰. "show" c'è solo quando il menu è aperto.
// toggle: false → getOrCreateInstance non lo apre per sbaglio mentre crea l'istanza
export const chiudiMenu = () => {
    if (menuPrincipale.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(menuPrincipale, { toggle: false }).hide();
    }
};

// La chiama main.js all'apertura di ogni pagina
export const initMenu = () => {
    // Delegazione: un solo listener per tutto il menu, che si chiude cliccando un link
    menuPrincipale.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest("a")) chiudiMenu();
    });
};
