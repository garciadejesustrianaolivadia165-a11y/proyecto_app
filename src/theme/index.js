// Tema único de la app (integrante 7 - UI/UX).
// Todas las pantallas deben usar estos valores en vez de escribir colores a mano.

export const colores = {
  primario: '#1e3a5f', // azul marino (botones, encabezados)
  primarioClaro: '#2f5d8a',
  acento: '#0ea5a4', // verde azulado (íconos activos, detalles)
  fondo: '#f4f6fa',
  superficie: '#ffffff', // tarjetas, inputs
  borde: '#d8dee8',
  texto: '#0f172a',
  textoSuave: '#5b6b80',
  textoInverso: '#ffffff',
  placeholder: '#94a3b8',
  error: '#dc2626',
  errorFondo: '#fee2e2',
  exito: '#16a34a',
  exitoFondo: '#dcfce7',
  aviso: '#d97706',
  avisoFondo: '#fef3c7',
};

export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radio = { sm: 6, md: 10, lg: 16, pill: 999 };

export const tipografia = {
  titulo: { fontSize: 24, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 18, fontWeight: '600', color: colores.texto },
  cuerpo: { fontSize: 15, color: colores.texto, lineHeight: 22 },
  pequeno: { fontSize: 13, color: colores.textoSuave },
  etiqueta: { fontSize: 13, fontWeight: '600', color: colores.textoSuave },
};

export const sombra = {
  shadowColor: '#0f172a',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};

// Colores para los estados DGII (los usa el integrante 4 en la lista de facturas).
export const colorEstado = (estado = '') => {
  const e = String(estado).toLowerCase();
  if (['aceptado', 'aceptada', 'aceptado condicional'].includes(e)) return colores.exito;
  if (['rechazado', 'rechazada', 'error'].includes(e)) return colores.error;
  return colores.aviso; // enviado, en proceso, pendiente...
};

const tema = { colores, espacio, radio, tipografia, sombra, colorEstado };
export default tema;
