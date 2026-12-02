import React from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import useCarga from '../../hooks/useCarga';
import { listarVideos } from '../../api/contenido';
import { colores, espacio, radio, tipografia } from '../../theme';

// Lista de videos con miniatura; al tocar se reproduce dentro de la app.
export default function VideosScreen({ navigation }) {
  const { datos, cargando, refrescando, error, recargar, refrescar } = useCarga(
    () => listarVideos(),
    (data) => data.videos ?? []
  );

  if (cargando) return <Cargando texto="Cargando videos..." />;

  return (
    <FlatList
      style={s.lista}
      contentContainerStyle={s.contenido}
      data={datos || []}
      keyExtractor={(v, i) => String(v.id ?? v.codigo_youtube ?? i)}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
      ListHeaderComponent={<MensajeError texto={error} onReintentar={recargar} />}
      ListEmptyComponent={!error ? <Vacio texto="No hay videos por ahora." icono="videocam-outline" /> : null}
      renderItem={({ item }) => (
        <Tarjeta style={s.tarjeta} onPress={() => navigation.navigate('Video', { video: item })}>
          <View>
            <Image
              source={{ uri: item.miniatura || `https://img.youtube.com/vi/${item.codigo_youtube}/hqdefault.jpg` }}
              style={s.miniatura}
            />
            <View style={s.play}>
              <Ionicons name="play" size={30} color="#fff" />
            </View>
          </View>
          <Text style={[tipografia.subtitulo, s.nombre]} numberOfLines={2}>{item.nombre}</Text>
        </Tarjeta>
      )}
    />
  );
}

const s = StyleSheet.create({
  lista: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.lg },
  tarjeta: { padding: 0, overflow: 'hidden' },
  miniatura: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colores.borde, borderTopLeftRadius: radio.lg, borderTopRightRadius: radio.lg },
  play: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -30,
    marginTop: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(15,23,42,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nombre: { padding: espacio.lg },
});
