import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio } from '../theme';

// Estado vacío para listas sin registros.
export default function Vacio({ texto = 'No hay registros todavía.', icono = 'file-tray-outline', children }) {
  return (
    <View style={s.caja}>
      <View style={s.circulo}>
        <Ionicons name={icono} size={40} color={colores.primario} />
      </View>
      <Text style={s.texto}>{texto}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { alignItems: 'center', justifyContent: 'center', padding: espacio.xxl },
  circulo: { width: 96, height: 96, borderRadius: 48, backgroundColor: colores.primarioSuave, alignItems: 'center', justifyContent: 'center' },
  texto: { color: colores.textoSuave, marginTop: espacio.lg, textAlign: 'center', fontSize: 15, lineHeight: 22 },
});
