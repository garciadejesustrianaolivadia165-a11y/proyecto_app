import api from './client';

// Obtener listado de facturas.
export const obtenerFacturas = async ({
  pagina = 1,
  porPagina = 20,
  tipoEcf,
} = {}) => {
  const params = {
    pagina,
    por_pagina: porPagina,
  };

  if (tipoEcf) {
    params.tipo_ecf = tipoEcf;
  }

  const response = await api.get('/facturas', {
    params,
  });

  return response.data;
};

// Obtener el detalle de una factura.
export const obtenerFacturaPorId = async (id) => {
  const response = await api.get(
    `/facturas/${encodeURIComponent(id)}`
  );

  return response.data;
};

// Obtener el PDF de una factura.
export const obtenerFacturaPDF = async (id) => {
  const response = await api.get(
    `/facturas/${encodeURIComponent(id)}/pdf`,
    {
      responseType: 'arraybuffer',
      headers: {
        Accept: 'application/pdf',
      },
    }
  );

  return response.data;
};

// Generar un enlace temporal para compartir.
export const compartirFactura = async (
  id,
  horas = 24
) => {
  const response = await api.post(
    `/facturas/${encodeURIComponent(id)}/compartir`,
    { horas }
  );

  return response.data;
};