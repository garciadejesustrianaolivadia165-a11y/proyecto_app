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