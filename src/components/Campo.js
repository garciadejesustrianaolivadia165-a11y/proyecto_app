import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colores, espacio, radio } from '../theme';

// Input con etiqueta opcional y mensaje de error en rojo debajo (validación visual).
export default function Campo({ etiqueta, error, style, multiline, ...props }) {
  return (
    <View style={s.contenedor}>
      {!!etiqueta && <Text style={s.etiqueta}>{etiqueta}</Text>}
      <TextInput
        style={[s.input, multiline && s.multilinea, !!error && s.inputError, style]}
        placeholderTextColor={colores.placeholder}
        autoCapitalize="none"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  contenedor: { marginBottom: espacio.md },
  etiqueta: { fontSize: 13, fontWeight: '600', color: colores.textoSuave, marginBottom: espacio.xs },
  input: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radio.md,
    paddingHorizontal: espacio.md,
    paddingVertical: espacio.md,
    backgroundColor: colores.superficie,
    fontSize: 16,
    color: colores.texto,
  },
  multilinea: { minHeight: 110 },
  inputError: { borderColor: colores.error, borderWidth: 1.5 },
  error: { color: colores.error, fontSize: 12, marginTop: espacio.xs },
});
