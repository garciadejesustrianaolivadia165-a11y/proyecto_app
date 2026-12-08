import api from './client';

export const registrarUsuario = (data) => api.post('/usuarios', data); // {correo, nombre, apellido, clave}
export const login = (correo, clave) => api.post('/auth/login', { correo, clave });
export const resetClave = (correo) => api.post('/auth/reset', { correo });
export const cambiarClave = (actual, nueva) =>
  api.post('/auth/cambiar-clave', actual ? { actual, nueva } : { nueva });
export const logoutApi = () => api.post('/auth/logout');
export const me = () => api.get('/auth/me');
