import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores, espacio, tipografia } from '../theme';

// Título de sección con enlace opcional a la derecha (ej. "Promociones · Ver más").
export default function Encabezado({ titulo, subtitulo, accion, onAccion, style }) {
  return (
    <View style={[s.caja, style]}>
      <View style={s.fila}>
        <Text style={tipografia.titulo}>{titulo}</Text>
        {!!accion && (
          <TouchableOpacity onPress={onAccion} hitSlop={8}>
            <Text style={s.accion}>{accion}</Text>
          </TouchableOpacity>
        )}
      </View>
      {!!subtitulo && <Text style={s.sub}>{subtitulo}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { marginBottom: espacio.lg },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accion: { color: colores.primario, fontWeight: '700', fontSize: 14 },
  sub: { color: colores.textoSuave, marginTop: espacio.xs, fontSize: 15, lineHeight: 21 },
});
