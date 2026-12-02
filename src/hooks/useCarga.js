import { useCallback, useEffect, useRef, useState } from 'react';

// Hook para pantallas que cargan datos del API. Maneja los tres estados que pide la
// rúbrica (cargando, error con el texto del API, datos) y el "jalar para refrescar".
//
// Uso:
//   const { datos, cargando, refrescando, error, recargar, refrescar } =
//     useCarga(() => listarNoticias(), (data) => data.noticias);
export default function useCarga(llamada, extraer = (d) => d, { automatico = true } = {}) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(automatico);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);
  const llamadaRef = useRef(llamada);
  const extraerRef = useRef(extraer);
  llamadaRef.current = llamada;
  extraerRef.current = extraer;

  const ejecutar = useCallback(async (modo = 'carga') => {
    if (modo === 'refresco') setRefrescando(true);
    else setCargando(true);
    setError(null);
    try {
      const res = await llamadaRef.current();
      const data = res?.data ?? res;
      if (data && data.ok === false) {
        setError(data.error || 'Ocurrió un error.');
      } else {
        setDatos(extraerRef.current(data));
      }
    } catch (e) {
      setError(textoError(e));
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    if (automatico) ejecutar();
  }, [automatico, ejecutar]);

  return {
    datos,
    setDatos,
    cargando,
    refrescando,
    error,
    recargar: () => ejecutar('carga'),
    refrescar: () => ejecutar('refresco'),
  };
}

// Texto claro para el usuario a partir de un error (usa `error` del API; en 429 agrega la espera).
export function textoError(e) {
  if (!e) return 'Ocurrió un error.';
  if (e.status === 429 && e.reintentarEn) {
    return `${e.message} Espera ${e.reintentarEn} segundos e intenta de nuevo.`;
  }
  return e.message || 'Ocurrió un error.';
}
