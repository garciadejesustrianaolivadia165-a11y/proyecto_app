import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { colores, espacio } from '../theme';

// Contenedor base de cada pantalla: fondo, márgenes y teclado.
// scroll=false cuando la pantalla usa su propia FlatList.
export default function Pantalla({ children, scroll = true, centrado = false, style }) {
  const contenido = scroll ? (
    <ScrollView
      contentContainerStyle={[s.contenido, centrado && s.centrado, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[s.fijo, style]}>{children}</View>
  );
  return (
    <KeyboardAvoidingView style={s.raiz} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {contenido}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  contenido: { flexGrow: 1, padding: espacio.lg },
  centrado: { justifyContent: 'center' },
  fijo: { flex: 1 },
});
