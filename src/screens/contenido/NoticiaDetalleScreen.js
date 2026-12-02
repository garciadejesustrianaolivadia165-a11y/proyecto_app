import React from 'react';
import { Image, Linking, StyleSheet, Text } from 'react-native';
import { Boton, Cargando, MensajeError, Pantalla } from '../../components';
import useCarga from '../../hooks/useCarga';
import { verNoticia } from '../../api/contenido';
import { fechaCorta } from '../../utils/formato';
import { colores, espacio, radio, tipografia } from '../../theme';

// Detalle de una noticia: GET /noticias/{id} trae el `contenido` completo.
export default function NoticiaDetalleScreen({ route }) {
  const { id, noticia: previa } = route.params;
  const { datos, cargando, error, recargar } = useCarga(
    () => verNoticia(id),
    (data) => data.noticia ?? data
  );
  const n = { ...previa, ...(datos || {}) };

  return (
    <Pantalla>
      {!!n.imagen && <Image source={{ uri: n.imagen }} style={s.imagen} resizeMode="cover" />}
      <Text style={tipografia.titulo}>{n.titulo}</Text>
      <Text style={s.fecha}>{fechaCorta(n.fecha)}</Text>
      <MensajeError texto={error} onReintentar={recargar} />
      {cargando ? (
        <Cargando enLinea texto="Cargando contenido..." />
      ) : (
        <Text style={s.contenido}>{n.contenido || n.descripcion}</Text>
      )}
      {!!n.url && <Boton titulo="Ver noticia original" variante="secundario" onPress={() => Linking.openURL(n.url)} />}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  imagen: { width: '100%', height: 210, borderRadius: radio.lg, marginBottom: espacio.lg, backgroundColor: colores.borde },
  fecha: { ...tipografia.pequeno, marginTop: espacio.xs, marginBottom: espacio.lg },
  contenido: { ...tipografia.cuerpo, marginBottom: espacio.lg },
});
