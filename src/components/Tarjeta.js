import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { colores, espacio, radio, sombra } from '../theme';

// Contenedor blanco muy redondeado con sombra suave. Si recibe onPress, se puede tocar.
export default function Tarjeta({ children, onPress, style }) {
  if (onPress) {
    return (
      <TouchableOpacity style={[s.tarjeta, style]} onPress={onPress} activeOpacity={0.85}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[s.tarjeta, style]}>{children}</View>;
}

const s = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: radio.lg,
    padding: espacio.lg,
    marginBottom: espacio.md,
    ...sombra,
  },
});
