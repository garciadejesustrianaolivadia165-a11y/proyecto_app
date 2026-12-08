// Validaciones reutilizables (el integrante 2 amplía este archivo).
export const esCorreoValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());
export const claveValida = (v) => (v || '').length >= 6;
