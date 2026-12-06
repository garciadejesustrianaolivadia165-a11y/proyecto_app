import api from './client';

/**
 * Obtiene las estadísticas del usuario autenticado.
 * Permite filtrar por fecha inicial y final.
 */
export const obtenerEstadisticas = async (filtros = {}) => {
  const params = {};

  if (filtros.desde) {
    params.desde = filtros.desde;
  }

  if (filtros.hasta) {
    params.hasta = filtros.hasta;
  }

  const response = await api.get('/estadisticas', { params });

  if (!response.data?.ok) {
    throw new Error(
      response.data?.error || 'No se pudieron obtener las estadísticas.'
    );
  }

  return response.data;
};

