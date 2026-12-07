import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, radio } from '../theme';

// Ícono morado sobre cuadro lila con texto debajo (como "Top Up", "Send", "Internet" del kit).
export default function IconoAccion({ icono, texto, onPress, color = colores.primario, fondo = colores.primarioSuave, style }) {
  return (
    <TouchableOpacity style={[s.caja, style]} onPress={onPress} activeOpacity={0.8}>
      <View style={[s.icono, { backgroundColor: fondo }]}>
        <Ionicons name={icono} size={24} color={color} />
      </View>
      <Text style={s.texto} numberOfLines={1}>{texto}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  caja: { alignItems: 'center', width: 76 },
  icono: { width: 52, height: 52, borderRadius: radio.md, alignItems: 'center', justifyContent: 'center' },
  texto: { marginTop: espacio.sm, fontSize: 12, fontWeight: '600', color: colores.texto },
});
