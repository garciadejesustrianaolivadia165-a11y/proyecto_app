import api from './client';

// Módulo VII - Contenido y comunidad (integrante 7). Campos según el Swagger del API.

// GET /noticias?pagina=&por_pagina= -> { ok, total, pagina, noticias:[{id, titulo, descripcion, imagen, fecha, url}] }
export const listarNoticias = (pagina = 1, porPagina = 10) =>
  api.get('/noticias', { params: { pagina, por_pagina: porPagina } });

// GET /noticias/{id} -> incluye `contenido` en texto limpio
export const verNoticia = (id) => api.get(`/noticias/${id}`);

// GET /videos -> { ok, videos:[{id, nombre, codigo_youtube, url, embed, miniatura}] }
export const listarVideos = () => api.get('/videos');

// GET /foro/preguntas?buscar=&alcance=todos|matricula&pagina= -> { ok, total, preguntas:[Pregunta] }
export const listarPreguntas = ({ buscar, alcance = 'todos', pagina = 1 } = {}) =>
  api.get('/foro/preguntas', { params: { buscar: buscar || undefined, alcance, pagina } });

// GET /foro/preguntas/{id} -> { ok, pregunta:{..., respuestas:[...]} }
export const verPregunta = (id) => api.get(`/foro/preguntas/${id}`);

// POST /foro/preguntas { titulo, contenido }  (requiere token)
export const crearPregunta = (titulo, contenido) => api.post('/foro/preguntas', { titulo, contenido });

// POST /foro/preguntas/{id}/respuestas { contenido }  (requiere token)
export const responderPregunta = (id, contenido) =>
  api.post(`/foro/preguntas/${id}/respuestas`, { contenido });
