// Tema único de la app (integrante 7 - UI/UX). Estilo fintech morado inspirado en el kit Coinpay.
// Todas las pantallas deben usar estos valores en vez de escribir colores a mano.

export const colores = {
  primario: '#7B2CF5', // morado principal (botones, íconos activos)
  primarioOscuro: '#4B0FA8',
  primarioSuave: '#F1E9FF', // fondo lila de íconos y chips
  degradado: ['#3A0A8C', '#6A1FE0', '#8B3DFF'], // encabezados tipo "Home"
  acento: '#00C2A8',
  fondo: '#F8F7FC',
  superficie: '#FFFFFF',
  campo: '#F5F4FA', // fondo de los inputs
  borde: '#ECEBF3',
  texto: '#14142B',
  textoSuave: '#8A8AA3',
  textoInverso: '#FFFFFF',
  placeholder: '#A9A8BD',
  error: '#E5484D',
  errorFondo: '#FDECEC',
  exito: '#1DB954',
  exitoFondo: '#E6F8EC',
  aviso: '#F59E0B',
  avisoFondo: '#FEF5E1',
};

export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radio = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

export const tipografia = {
  hero: { fontSize: 34, fontWeight: '800', color: colores.textoInverso, letterSpacing: 0.3 },
  titulo: { fontSize: 22, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 16, fontWeight: '700', color: colores.texto },
  cuerpo: { fontSize: 15, color: colores.texto, lineHeight: 22 },
  pequeno: { fontSize: 13, color: colores.textoSuave },
  etiqueta: { fontSize: 15, fontWeight: '700', color: colores.texto },
};

export const sombra = {
  shadowColor: '#2A0A6B',
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

// Sombra morada para botones principales y el botón central de la barra.
export const sombraPrimaria = {
  shadowColor: colores.primario,
  shadowOpacity: 0.35,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};

// Colores para los estados DGII (los usa el integrante 4 en la lista de facturas).
export const colorEstado = (estado = '') => {
  const e = String(estado).toLowerCase();
  if (['aceptado', 'aceptada', 'aceptado condicional'].includes(e)) return colores.exito;
  if (['rechazado', 'rechazada', 'error'].includes(e)) return colores.error;
  return colores.aviso; // enviado, en proceso, pendiente...
};

const tema = { colores, espacio, radio, tipografia, sombra, sombraPrimaria, colorEstado };
export default tema;
