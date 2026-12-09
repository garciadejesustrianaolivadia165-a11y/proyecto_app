// Validaciones reutilizables (el integrante 2 amplía este archivo).
export const esCorreoValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());
export const claveValida = (v) => (v || '').length >= 6;

// ===== Integrante 2: clientes y productos =====

// Deja solo los dígitos: "131-88068-1" -> "131880681".
export const soloDigitos = (v) => String(v ?? '').replace(/\D/g, '');

// RNC de empresa (9 dígitos) o cédula (11 dígitos).
export const esRncValido = (v) => {
  const d = soloDigitos(v);
  return d.length === 9 || d.length === 11;
};

// Teléfono dominicano: 10 dígitos que empiezan por 809, 829 o 849 (acepta guiones, espacios y paréntesis).
export const esTelefonoValido = (v) => /^8[024]9\d{7}$/.test(soloDigitos(v));

// "8095551234" -> "809-555-1234" (formato que muestra el API en sus ejemplos).
export const formatearTelefono = (v) => {
  const d = soloDigitos(v);
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : String(v ?? '').trim();
};

// Convierte el texto del precio a número ("1,250.50" -> 1250.5). Devuelve NaN si no es válido.
export const leerPrecio = (v) => {
  const t = String(v ?? '').replace(/,/g, '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return NaN;
  return Number(t);
};

// Errores del formulario de cliente. Devuelve { campo: 'mensaje' } solo con los campos que fallan.
export function validarCliente(f) {
  const e = {};
  const nombre = (f.nombre || '').trim();
  if (!nombre) e.nombre = 'El nombre o razón social es obligatorio.';
  else if (nombre.length < 3) e.nombre = 'Mínimo 3 caracteres.';
  else if (nombre.length > 150) e.nombre = 'Máximo 150 caracteres.';

  if (f.rnc && !esRncValido(f.rnc)) e.rnc = 'El RNC debe tener 9 dígitos (u 11 si es cédula).';
  if (f.telefono && !esTelefonoValido(f.telefono)) e.telefono = 'Teléfono de 10 dígitos que empiece por 809, 829 o 849.';
  if (f.correo && !esCorreoValido(f.correo)) e.correo = 'Correo inválido.';
  return e;
}

// Errores del formulario de producto.
export function validarProducto(f) {
  const e = {};
  const nombre = (f.nombre || '').trim();
  if (!nombre) e.nombre = 'El nombre es obligatorio.';
  else if (nombre.length < 2) e.nombre = 'Mínimo 2 caracteres.';
  else if (nombre.length > 80) e.nombre = 'Máximo 80 caracteres (es el texto que sale en la factura).';

  const precio = leerPrecio(f.precio);
  if (!String(f.precio ?? '').trim()) e.precio = 'El precio es obligatorio.';
  else if (Number.isNaN(precio)) e.precio = 'Escribe un número con hasta 2 decimales (ej. 850.00).';
  else if (precio <= 0) e.precio = 'El precio debe ser mayor que 0.';

  if (f.codigo && !/^[A-Za-z0-9._-]{1,30}$/.test(f.codigo.trim()))
    e.codigo = 'Solo letras, números, punto, guion o guion bajo (máx. 30).';
  if (![0, 16, 18].includes(Number(f.tasa_itbis))) e.tasa_itbis = 'Elige una tasa de ITBIS.';
  return e;
}
