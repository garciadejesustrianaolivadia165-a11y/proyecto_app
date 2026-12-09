import { useCallback, useEffect, useRef, useState } from 'react';
import { textoError } from './useCarga';

// Lista paginada del API con búsqueda (integrante 2: clientes y productos).
// Carga la página 1, pide la siguiente al llegar al final y descarta respuestas viejas
// (si el usuario escribe rápido en el buscador, solo cuenta la última búsqueda).
//
// Uso:
//   const lista = useListaPaginada(
//     (pagina) => listarClientes({ q: buscar, pagina }),
//     (data) => ({ items: data.clientes, total: data.total }),
//     [buscar]
//   );
export default function useListaPaginada(llamada, extraer, deps = [], { retardo = 400 } = {}) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);
  const [extra, setExtra] = useState(null); // datos adicionales de la respuesta (ej. categorías)

  const llamadaRef = useRef(llamada);
  const extraerRef = useRef(extraer);
  llamadaRef.current = llamada;
  extraerRef.current = extraer;
  const peticion = useRef(0);
  const ocupado = useRef(false);

  const cargar = useCallback(async (modo = 'carga', numPagina = 1) => {
    const id = ++peticion.current;
    ocupado.current = true;
    if (modo === 'mas') setCargandoMas(true);
    else if (modo === 'refresco') setRefrescando(true);
    else setCargando(true);
    setError(null);
    try {
      const { data } = await llamadaRef.current(numPagina);
      if (id !== peticion.current) return; // llegó una búsqueda más nueva
      if (data?.ok === false) throw new Error(data.error);
      const r = extraerRef.current(data);
      setItems((prev) => (numPagina === 1 ? r.items : [...prev, ...r.items]));
      setTotal(r.total ?? 0);
      setPagina(numPagina);
      setExtra(data);
    } catch (e) {
      if (id === peticion.current) setError(textoError(e));
    } finally {
      if (id === peticion.current) {
        ocupado.current = false;
        setCargando(false);
        setCargandoMas(false);
        setRefrescando(false);
      }
    }
  }, []);

  // Primera carga y cada vez que cambia la búsqueda o el filtro (con retardo para no
  // gastar una llamada por cada letra).
  useEffect(() => {
    const t = setTimeout(() => cargar('carga', 1), retardo);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const hayMas = items.length < total;

  return {
    items,
    setItems,
    total,
    setTotal,
    extra,
    cargando,
    cargandoMas,
    refrescando,
    error,
    hayMas,
    recargar: () => cargar('carga', 1),
    refrescar: () => cargar('refresco', 1),
    cargarMas: () => {
      if (hayMas && !ocupado.current && !error) cargar('mas', pagina + 1);
    },
  };
}
