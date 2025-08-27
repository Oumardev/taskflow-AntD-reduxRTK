import '@testing-library/jest-dom'

// (optionnel) si tu utilises fetch côté test et que ta version de Node ne l’a pas
// import 'whatwg-fetch'
// Mock pour getComputedStyle afin d'éviter l'erreur jsdom
window.getComputedStyle = vi.fn().mockImplementation(() => ({
    getPropertyValue: () => '',
}));
