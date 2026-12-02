import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colores, espacio, tipografia } from '../theme';

// Título y subtítulo de sección dentro de una pantalla.
export default function Encabezado({ titulo, subtitulo, style }) {
  return (
    <View style={[s.caja, style]}>
      <Text style={tipografia.titulo}>{titulo}</Text>
      {!!subtitulo && <Text style={s.sub}>{subtitulo}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { marginBottom: espacio.lg },
  sub: { color: colores.textoSuave, marginTop: espacio.xs, fontSize: 15 },
});
