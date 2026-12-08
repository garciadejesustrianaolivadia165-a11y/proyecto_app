const redondear = (n) => Math.round(n * 100) / 100;

export function calcularTotales(items) {
  let subtotal = 0;
  let itbis = 0;

  for (const item of items) {
    const base = item.cantidad * item.precio_unitario;
    subtotal += base;
    itbis += (base * item.tasa_itbis) / 100;
  }

  return {
    subtotal: redondear(subtotal),
    itbis: redondear(itbis),
    total: redondear(subtotal + itbis),
  };
}