import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio } from '../theme';

// Estado vacío para listas sin registros.
export default function Vacio({ texto = 'No hay registros todavía.', icono = 'file-tray-outline', children }) {
  return (
    <View style={s.caja}>
      <Ionicons name={icono} size={48} color={colores.placeholder} />
      <Text style={s.texto}>{texto}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { alignItems: 'center', justifyContent: 'center', padding: espacio.xxl },
  texto: { color: colores.textoSuave, marginTop: espacio.md, textAlign: 'center', fontSize: 15 },
});
