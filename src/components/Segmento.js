import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores, espacio, radio, sombra } from '../theme';

// Selector de opciones en una barra (ej. Todos / Productos / Servicios, ITBIS 18 / 16 / 0).
// opciones: [{ valor, texto }]
export default function Segmento({ opciones, valor, onCambiar, style }) {
  return (
    <View style={[s.barra, style]} accessibilityRole="radiogroup">
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <TouchableOpacity
            key={String(o.valor)}
            style={[s.opcion, activo && s.activa]}
            onPress={() => onCambiar(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
          >
            <Text style={[s.texto, activo && s.textoActivo]}>{o.texto}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  barra: { flexDirection: 'row', backgroundColor: colores.borde, borderRadius: radio.md, padding: 3, marginBottom: espacio.md },
  opcion: { flex: 1, paddingVertical: espacio.sm, borderRadius: radio.sm, alignItems: 'center' },
  activa: { backgroundColor: colores.superficie, ...sombra },
  texto: { color: colores.textoSuave, fontWeight: '600' },
  textoActivo: { color: colores.primario },
});
