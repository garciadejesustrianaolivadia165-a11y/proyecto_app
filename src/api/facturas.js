import api from './client';

export const emitirFactura = (data) => api.post('/facturas', data);

export const obtenerFactura = (id) => api.get(`/facturas/${id}`);

export function construirCuerpo({ tipo, cliente, lineas, ubicacion }) {
  const cuerpo = {
    tipo_ecf: tipo,
    latitud: ubicacion.latitud,
    longitud: ubicacion.longitud,
    items: lineas.map((l) => ({
      producto_id: l.producto.id,
      cantidad: l.cantidad,
    })),
  };
  if (cliente) cuerpo.cliente_id = cliente.id;
  return cuerpo;
}

// ===== Mis facturas (Integrante 4) =====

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