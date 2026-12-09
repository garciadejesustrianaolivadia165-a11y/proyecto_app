import api from './client';

// Módulo II - Productos (integrante 2). Campos según el Swagger del API.

// GET /productos?q=&tipo=&pagina=&por_pagina=&orden=
//   -> { ok, total, pagina, por_pagina, categorias:[string], productos:[Producto] }
// q busca en nombre, código o descripción. tipo: 'producto' | 'servicio'.
export const listarProductos = ({ q, tipo, pagina = 1, porPagina = 20, orden = 'nombre' } = {}) =>
  api.get('/productos', {
    params: { q: q || undefined, tipo: tipo || undefined, pagina, por_pagina: porPagina, orden },
  });

// GET /productos/{id} -> { ok, producto }
export const verProducto = (id) => api.get(`/productos/${id}`);

// POST /productos { nombre, precio, codigo, descripcion, categoria, tasa_itbis, unidad_medida, bien_servicio, activo }
export const crearProducto = (datos) => api.post('/productos', datos);

// PUT /productos/{id} (solo los campos enviados)
export const editarProducto = (id, datos) => api.put(`/productos/${id}`, datos);

// DELETE /productos/{id}
export const eliminarProducto = (id) => api.delete(`/productos/${id}`);

// GET /catalogos/unidades_medida -> { ok, items:[{ codigo, nombre }] }  (47 = Unidad)
export const listarUnidades = () => api.get('/catalogos/unidades_medida');
