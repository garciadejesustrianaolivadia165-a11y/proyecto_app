import api from './client';

export const listarClientes = () => api.get('/clientes');

export const listarProductos = () => api.get('/productos');