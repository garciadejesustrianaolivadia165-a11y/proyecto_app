import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import { listarNoticias } from '../../api/contenido';
import { textoError } from '../../hooks/useCarga';
import { fechaCorta } from '../../utils/formato';
import { colores, espacio, radio, tipografia } from '../../theme';

const POR_PAGINA = 10;

// Lista de noticias con foto, paginada (carga más al llegar al final) y "jalar para refrescar".
export default function NoticiasScreen({ navigation }) {
  const [noticias, setNoticias] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);

  const cargar = useCallback(async (pag, modo) => {
    if (modo === 'mas') setCargandoMas(true);
    else if (modo === 'refresco') setRefrescando(true);
    else setCargando(true);
    setError(null);
    try {
      const { data } = await listarNoticias(pag, POR_PAGINA);
      if (data.ok === false) throw new Error(data.error);
      const nuevas = data.noticias ?? [];
      setNoticias((prev) => (pag === 1 ? nuevas : [...prev, ...nuevas]));
      setTotal(data.total ?? 0);
      setPagina(pag);
    } catch (e) {
      setError(textoError(e));
    } finally {
      setCargando(false);
      setCargandoMas(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar(1);
  }, [cargar]);

  const hayMas = noticias.length < total;
  const cargarMas = () => {
    if (hayMas && !cargandoMas && !cargando && !error) cargar(pagina + 1, 'mas');
  };

  if (cargando) return <Cargando texto="Cargando noticias..." />;

  return (
    <FlatList
      style={s.lista}
      contentContainerStyle={s.contenido}
      data={noticias}
      keyExtractor={(n) => String(n.id)}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => cargar(1, 'refresco')} />}
      onEndReached={cargarMas}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={<MensajeError texto={error} onReintentar={() => cargar(noticias.length ? pagina + 1 : 1)} />}
      ListEmptyComponent={!error ? <Vacio texto="No hay noticias por ahora." icono="newspaper-outline" /> : null}
      ListFooterComponent={cargandoMas ? <Cargando enLinea texto="Cargando más..." /> : null}
      renderItem={({ item }) => (
        <Tarjeta style={s.tarjeta} onPress={() => navigation.navigate('NoticiaDetalle', { id: item.id, noticia: item })}>
          {item.imagen ? (
            <Image source={{ uri: item.imagen }} style={s.imagen} resizeMode="cover" />
          ) : null}
          <View style={s.cuerpo}>
            <Text style={tipografia.subtitulo} numberOfLines={2}>{item.titulo}</Text>
            {!!item.descripcion && <Text style={s.descripcion} numberOfLines={3}>{item.descripcion}</Text>}
            <Text style={tipografia.pequeno}>{fechaCorta(item.fecha)}</Text>
          </View>
        </Tarjeta>
      )}
    />
  );
}

const s = StyleSheet.create({
  lista: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg },
  tarjeta: { padding: 0, overflow: 'hidden' },
  imagen: { width: '100%', height: 170, backgroundColor: colores.borde, borderTopLeftRadius: radio.lg, borderTopRightRadius: radio.lg },
  cuerpo: { padding: espacio.lg, gap: espacio.xs },
  descripcion: { color: colores.textoSuave, fontSize: 14, lineHeight: 20 },
});
