import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, tipografia } from '../../theme';

// Pantalla temporal: cada integrante reemplaza la suya en RootNavigator/MainTabs
// cambiando `component={...}` por su pantalla real.
export function crearProximamente(titulo, integrante, icono = 'construct-outline') {
  const Pantalla = () => (
    <View style={s.caja}>
      <Ionicons name={icono} size={56} color={colores.placeholder} />
      <Text style={[tipografia.subtitulo, s.titulo]}>{titulo}</Text>
      <Text style={s.texto}>En construcción · {integrante}</Text>
    </View>
  );
  Pantalla.displayName = `Proximamente(${titulo})`;
  return Pantalla;
}

const s = StyleSheet.create({
  caja: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espacio.xl, backgroundColor: colores.fondo },
  titulo: { marginTop: espacio.md },
  texto: { color: colores.textoSuave, marginTop: espacio.xs },
});
