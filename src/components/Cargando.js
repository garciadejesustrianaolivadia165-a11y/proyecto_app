import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colores, espacio } from '../theme';

// Indicador de carga a pantalla completa o en línea.
export default function Cargando({ texto = 'Cargando...', enLinea = false }) {
  return (
    <View style={enLinea ? s.linea : s.completo}>
      <ActivityIndicator size={enLinea ? 'small' : 'large'} color={colores.primario} />
      {!!texto && <Text style={s.texto}>{texto}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  completo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espacio.xl },
  linea: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: espacio.lg, gap: espacio.sm },
  texto: { color: colores.textoSuave, marginTop: espacio.sm },
});
