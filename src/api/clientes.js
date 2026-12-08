import api from './client';

// Módulo II - Clientes (integrante 2). Campos según el Swagger del API.

// GET /clientes?q=&orden=&pagina=&por_pagina= -> { ok, total, pagina, por_pagina, clientes:[Cliente] }
// q busca en nombre, nombre comercial, RNC o correo.
export const listarClientes = ({ q, pagina = 1, porPagina = 20, orden = 'nombre' } = {}) =>
  api.get('/clientes', { params: { q: q || undefined, pagina, por_pagina: porPagina, orden } });

// GET /clientes/{id} -> { ok, cliente }
export const verCliente = (id) => api.get(`/clientes/${id}`);

// POST /clientes { nombre, rnc, nombre_comercial, telefono, correo, direccion, notas } -> 201 { ok, cliente }
export const crearCliente = (datos) => api.post('/clientes', datos);

// PUT /clientes/{id} (solo los campos enviados) -> { ok, cliente }
export const editarCliente = (id, datos) => api.put(`/clientes/${id}`, datos);

// DELETE /clientes/{id} -> { ok, mensaje }
export const eliminarCliente = (id) => api.delete(`/clientes/${id}`);

// GET /rnc/{rnc} -> { ok, contribuyente:{ rnc, nombre, nombre_comercial, estado, actividad_economica, ... } }
// Límite del API: 20 consultas por minuto.
export const consultarRnc = (rnc) => api.get(`/rnc/${rnc}`);
