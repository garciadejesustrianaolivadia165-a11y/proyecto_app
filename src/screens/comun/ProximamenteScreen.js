import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, tipografia } from '../../theme';

// Pantalla temporal: cada integrante reemplaza la suya en RootNavigator/MainTabs
// cambiando `component={...}` por su pantalla real.
export function crearProximamente(titulo, integrante, icono = 'construct-outline') {
  const Pantalla = () => (
    <View style={s.caja}>
      <View style={s.circulo}>
        <Ionicons name={icono} size={44} color={colores.primario} />
      </View>
      <Text style={[tipografia.titulo, s.titulo]}>{titulo}</Text>
      <View style={s.chip}>
        <Text style={s.chipTxt}>En construcción · {integrante}</Text>
      </View>
    </View>
  );
  Pantalla.displayName = `Proximamente(${titulo})`;
  return Pantalla;
}

const s = StyleSheet.create({
  caja: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espacio.xl, backgroundColor: colores.fondo },
  circulo: { width: 110, height: 110, borderRadius: 55, backgroundColor: colores.primarioSuave, alignItems: 'center', justifyContent: 'center' },
  titulo: { marginTop: espacio.lg, textAlign: 'center' },
  chip: { marginTop: espacio.md, backgroundColor: colores.superficie, paddingHorizontal: espacio.lg, paddingVertical: espacio.sm, borderRadius: 999 },
  chipTxt: { color: colores.textoSuave, fontWeight: '600', fontSize: 13 },
});
