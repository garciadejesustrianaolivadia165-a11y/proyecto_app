import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colores, espacio, radio } from '../theme';

// variante: 'primario' (relleno) | 'secundario' (borde) | 'texto' (solo texto) | 'peligro'
export default function Boton({ titulo, onPress, cargando, disabled, variante = 'primario', style }) {
  const inactivo = disabled || cargando;
  const v = estilosVariante[variante] || estilosVariante.primario;
  return (
    <TouchableOpacity
      style={[s.base, v.caja, inactivo && s.inactivo, style]}
      onPress={onPress}
      disabled={inactivo}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: !!cargando }}
    >
      {cargando ? (
        <ActivityIndicator color={v.texto.color} />
      ) : (
        <Text style={[s.texto, v.texto]}>{titulo}</Text>
      )}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: espacio.lg,
    borderRadius: radio.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: espacio.sm,
  },
  texto: { fontSize: 16, fontWeight: '600' },
  inactivo: { opacity: 0.5 },
});

const estilosVariante = {
  primario: { caja: { backgroundColor: colores.primario }, texto: { color: colores.textoInverso } },
  secundario: {
    caja: { backgroundColor: colores.superficie, borderWidth: 1.5, borderColor: colores.primario },
    texto: { color: colores.primario },
  },
  texto: { caja: { backgroundColor: 'transparent' }, texto: { color: colores.primario } },
  peligro: { caja: { backgroundColor: colores.error }, texto: { color: colores.textoInverso } },
};
